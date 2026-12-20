/**
 * Arrangement helpers: a Song holds named stereo buses on a bar/beat grid, renders
 * effects per bus, folds reverb tails into the loop start and masters the result.
 */
import { gainToDb, SR, ns, stereo, mixIn, mixStereo, reverb, pingPong, chorus, wrapLoop, limit, lufs, dbToGain, scale, circular, eqAll, saturate, loopWindow, fadeEdges, tape } from "./dsp.mjs";

/** Gated RMS in dB: mean power of 400 ms blocks within 20 dB of the loudest block. */
export function activeRms(chans, len = chans[0].length) {
  const B = ns(0.4);
  const p = [];
  for (let s = 0; s + B <= len; s += B) {
    let e = 0;
    for (const c of chans) for (let i = s; i < s + B; i++) e += c[i] * c[i];
    p.push(e / (B * chans.length));
  }
  const max = Math.max(...p, 1e-12);
  const g = p.filter((x) => x > max / 100);
  return 10 * Math.log10(g.reduce((a, b) => a + b, 0) / Math.max(1, g.length) + 1e-12);
}

export class Song {
  /** @param {{bpm:number, bars:number, beats?:number, tail?:number, loop?:boolean, swing?:number}} o */
  constructor({ bpm, bars, beats = 4, tail = 5, loop = true, swing = 0, length }) {
    this.bpm = bpm;
    this.bars = bars;
    this.beats = beats;
    this.spb = 60 / bpm;
    this.loop = loop;
    this.swing = swing;
    this.lengthSec = length ?? bars * beats * this.spb;
    this.N = ns(this.lengthSec);
    this.total = this.N + ns(tail);
    this.buses = new Map();
    this.ducked = new Set();
    this.kicks = [];
  }
  bus(name) {
    if (!this.buses.has(name)) this.buses.set(name, stereo(this.total));
    return this.buses.get(name);
  }
  /** Seconds for bar (0-based), beat, sixteenth; sixteenths are swung. */
  at(bar, beat = 0, six = 0) {
    const s16 = this.spb / 4;
    const idx = Math.round(six * 1000) / 1000;
    const swingOff = Math.floor(idx) % 2 === 1 ? this.swing * s16 : 0;
    return (bar * this.beats + beat) * this.spb + idx * s16 + swingOff;
  }
  /** Absolute 16th index → seconds (swung). */
  step(i) {
    return this.at(0, 0, i);
  }
  add(busName, buf, timeSec, gain = 1, pan = 0) {
    mixIn(this.bus(busName), buf, ns(timeSec), gain, pan);
  }
  addStereo(busName, st, timeSec, gain = 1) {
    mixStereo(this.bus(busName), st, ns(timeSec), gain);
  }
  /** Marks a kick hit for sidechain ducking. */
  kickAt(t) {
    this.kicks.push(t);
  }
  /** Sidechain-style gain (periodic over the loop) applied to the named buses. */
  duck(names, depth = 0.45, release = 0.16) {
    const env = new Float32Array(this.total);
    const kicks = [...this.kicks].sort((a, b) => a - b);
    if (!kicks.length) return;
    const L = this.lengthSec;
    for (let i = 0; i < this.total; i++) {
      let t = i / SR;
      if (this.loop) t %= L;
      // most recent kick at or before t (wrapping around for loops)
      let last = -1;
      for (let k = kicks.length - 1; k >= 0; k--) if (kicks[k] <= t) { last = kicks[k]; break; }
      if (last < 0) last = this.loop ? kicks[kicks.length - 1] - L : -10;
      const dt = t - last;
      const atk = Math.min(1, dt / 0.004);
      env[i] = 1 - depth * atk * Math.exp(-dt / release);
    }
    for (const n of names) {
      const b = this.buses.get(n);
      if (!b) continue;
      for (const c of b) for (let i = 0; i < c.length; i++) c[i] *= env[i];
    }
  }
  /** Equal-power loop window for a continuous layer bus (e.g. vinyl noise, rain). */
  continuous(name, x = 2) {
    loopWindow(this.bus(name), this.N, ns(x));
  }
  /**
   * Mixes buses with sends. `mix` = { bus: { gain, verb, delay, chorus } }.
   * Returns the folded, mastered stereo loop.
   */
  render(mix, { verb = {}, delay = null, chorusOpt = null, master = {} } = {}) {
    const out = stereo(this.total);
    const verbSend = stereo(this.total);
    const delaySend = stereo(this.total);
    for (const [name, b] of this.buses) {
      const m = mix[name] ?? {};
      let src = b;
      if (m.chorus) src = chorus(b, { ...(chorusOpt ?? {}), ...m.chorus });
      // `level` (dB) sets the bus to a target gated RMS while it plays; `gain` is a plain multiplier.
      const g = m.level != null ? dbToGain(m.level - activeRms(src, this.loop ? this.N : this.total)) : m.gain ?? 1;
      if (process.env.KP_DEBUG) console.log(`  bus ${name.padEnd(8)} active ${activeRms(src, this.loop ? this.N : this.total).toFixed(1)} dB -> gain ${gainToDb(g).toFixed(1)} dB`);
      mixStereo(out, src, 0, g);
      if (m.verb) mixStereo(verbSend, src, 0, g * m.verb);
      if (m.delay) mixStereo(delaySend, src, 0, g * m.delay);
    }
    if (delay) {
      const wet = pingPong(delaySend, delay.time, delay.feedback ?? 0.35, delay.lp ?? 4500, delay.hp ?? 300);
      mixStereo(out, wet, 0, delay.gain ?? 1);
      if (delay.verb) mixStereo(verbSend, wet, 0, delay.verb);
    }
    const wet = reverb(verbSend, verb);
    mixStereo(out, wet, 0, verb.gain ?? 1);
    let res;
    if (this.loop) {
      // make sure nothing is cut at the very end of the tail
      const fade = ns(0.4);
      for (const c of out) for (let i = 0; i < fade; i++) c[this.total - 1 - i] *= i / fade;
      res = wrapLoop(out, this.N);
    } else {
      res = out.map((c) => c.subarray(0, this.total));
      fadeEdges(res, 0.001, master.fadeOut ?? 0.5);
    }
    return masterBus(res, { loop: this.loop, ...master });
  }
}

/** Glue + tone + loudness normalisation + limiter. Loop-aware (circular processing). */
export function masterBus(chans, { loop = true, target = -16, ceiling = -1.5, lowCut = 30, tapeDrive = 1.15, air = 1, lowShelf = 0 } = {}) {
  const proc = (cs) => {
    eqAll(cs, "hp", lowCut, 0.707);
    if (air) eqAll(cs, "highshelf", 9000, 0.7, air);
    if (lowShelf) eqAll(cs, "lowshelf", 120, 0.7, lowShelf);
    for (const c of cs) tape(c, tapeDrive);
    eqAll(cs, "hp", 20, 0.707); // the asymmetric tape stage adds a little DC
  };
  if (loop) circular(chans, proc);
  else proc(chans);
  // two passes: gain to target, limit, correct for the limiter's loudness loss
  for (let pass = 0; pass < 3; pass++) {
    const l = lufs(chans);
    const g = dbToGain(target - l);
    for (const c of chans) scale(c, g);
    limit(chans, ceiling, { circular: loop });
    if (Math.abs(lufs(chans) - target) < 0.15) break;
  }
  return chans;
}

export { saturate };
