/**
 * Synthesised instruments. Each function returns a mono (or stereo where noted) Float32Array
 * that starts and ends at zero, ready to be placed on a bus.
 */
import { SR, TAU, Osc, SVF, Biquad, mono, stereo, ns, clamp, eq, svf, saturate, white } from "./dsp.mjs";

const fadeTail = (b, sec = 0.006) => {
  const n = Math.min(ns(sec), b.length);
  for (let i = 0; i < n; i++) b[b.length - 1 - i] *= i / n;
  return b;
};

// ---------------------------------------------------------------- drums

export function kick(rng, { f0 = 150, f1 = 48, pitchTau = 0.035, decay = 0.45, click = 0.35, drive = 2, vel = 1 } = {}) {
  const len = ns(decay * 1.4);
  const b = mono(len);
  let ph = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const f = f1 + (f0 - f1) * Math.exp(-t / pitchTau);
    ph += f / SR;
    const amp = Math.min(1, t / 0.0015) * Math.exp((-t * 5.5) / decay);
    b[i] = Math.sin(TAU * ph) * amp;
  }
  const c = white(ns(0.012), rng);
  eq(c, "hp", 1800, 0.7);
  for (let i = 0; i < c.length; i++) b[i] += c[i] * click * Math.exp(-i / SR / 0.0025);
  saturate(b, drive);
  for (let i = 0; i < len; i++) b[i] *= vel * 0.95;
  return fadeTail(b);
}

export function snare(rng, { tone = 185, decay = 0.18, noiseAmt = 0.75, toneAmt = 0.5, vel = 1, bright = 9000 } = {}) {
  const len = ns(decay * 2.2);
  const b = mono(len);
  const n = white(len, rng);
  eq(n, "hp", 1100, 0.7);
  eq(n, "lp", bright, 0.7);
  eq(n, "peak", 4500, 1, 3);
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const att = Math.min(1, t / 0.001);
    const tn = (Math.sin(TAU * tone * t * (1 + 0.15 * Math.exp(-t / 0.01))) + 0.6 * Math.sin(TAU * tone * 1.78 * t)) * Math.exp(-t / 0.045);
    b[i] = att * (tn * toneAmt + n[i] * noiseAmt * Math.exp(-t / (decay * 0.42))) * vel;
  }
  saturate(b, 1.5);
  return fadeTail(b);
}

export function clap(rng, { vel = 1, decay = 0.11, f = 1150 } = {}) {
  const len = ns(0.05 + decay * 3);
  const n = white(len, rng);
  svf(n, "bp", f, 1.1);
  eq(n, "hp", 600, 0.7);
  const b = mono(len);
  const bursts = [0, 0.0105, 0.0215, 0.0315];
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    let e = 0;
    for (let k = 0; k < 3; k++) if (t >= bursts[k]) e = Math.max(e, Math.exp(-(t - bursts[k]) / 0.0045));
    if (t >= bursts[3]) e = Math.max(e, Math.exp(-(t - bursts[3]) / decay));
    b[i] = n[i] * e * vel * 2.2 * Math.min(1, t / 0.0005);
  }
  return fadeTail(b);
}

const HAT_RATIOS = [2, 3, 4.16, 5.43, 6.79, 8.21];
export function hat(rng, { decay = 0.04, vel = 1, open = false, base = 330 } = {}) {
  const d = open ? Math.max(decay, 0.22) : decay;
  const len = ns(d * 5);
  const b = mono(len);
  const oscs = HAT_RATIOS.map(() => new Osc(rng()));
  const n = white(len, rng);
  for (let i = 0; i < len; i++) {
    let m = 0;
    for (let k = 0; k < oscs.length; k++) m += oscs[k].square(base * HAT_RATIOS[k]);
    b[i] = m * 0.12 + n[i] * 0.55;
  }
  eq(b, "hp", 7000, 0.7);
  eq(b, "hp", 7000, 0.7);
  eq(b, "peak", 10500, 1.2, 3);
  eq(b, "lp", 15500, 0.7);
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    b[i] *= vel * Math.min(1, t / 0.0006) * Math.exp(-t / d) * 1.4;
  }
  return fadeTail(b);
}

export function shaker(rng, { vel = 1, len: L = 0.09 } = {}) {
  const len = ns(L * 2);
  const b = white(len, rng);
  svf(b, "bp", 6200, 1.2);
  eq(b, "hp", 3500, 0.7);
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const e = t < L * 0.35 ? t / (L * 0.35) : Math.exp(-(t - L * 0.35) / (L * 0.3));
    b[i] *= e * e * vel * 1.3;
  }
  return fadeTail(b);
}

export function rim(rng, { vel = 1 } = {}) {
  const len = ns(0.06);
  const b = mono(len);
  const n = white(len, rng);
  eq(n, "bp", 2500, 2);
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    b[i] = (Math.sin(TAU * 1720 * t) * 0.6 + Math.sin(TAU * 480 * t) * 0.5 + n[i] * 0.6) * Math.exp(-t / 0.009) * vel * Math.min(1, t / 0.0004);
  }
  return fadeTail(b);
}

/** Pitched tom / timpani-like drum. */
export function tom(rng, { f = 90, decay = 0.6, vel = 1, noise = 0.25 } = {}) {
  const len = ns(decay * 3);
  const b = mono(len);
  const n = white(len, rng);
  eq(n, "lp", 1800, 0.7);
  let ph = 0, ph2 = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const ff = f * (1 + 0.25 * Math.exp(-t / 0.04));
    ph += ff / SR;
    ph2 += (ff * 1.5) / SR;
    b[i] = (Math.sin(TAU * ph) + 0.35 * Math.sin(TAU * ph2) * Math.exp(-t / (decay * 0.4)) + n[i] * noise * Math.exp(-t / 0.03)) * Math.exp(-t / decay) * Math.min(1, t / 0.001) * vel;
  }
  saturate(b, 1.6);
  return fadeTail(b);
}

// ---------------------------------------------------------------- melodic

/** Sine-ish sub/finger bass with optional filter "pluck". */
export function bass(rng, freq, dur, { vel = 1, cutoff = 700, envAmt = 1400, sub = 0.7, saw = 0.5, decay = 0.35, sustain = 0.6, release = 0.05, q = 1.1 } = {}) {
  const len = ns(dur + release * 6);
  const b = mono(len);
  const o1 = new Osc(0), o2 = new Osc(rng()), o3 = new Osc(rng());
  const f = new SVF();
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    if ((i & 15) === 0) f.set(cutoff + envAmt * Math.exp(-t / 0.07) * vel, q);
    const tone = f.run(o2.saw(freq) * 0.6 + o3.square(freq * 1.003, 0.45) * 0.4);
    let amp = Math.min(1, t / 0.004) * (sustain + (1 - sustain) * Math.exp(-t / decay));
    if (t > dur) amp *= Math.exp(-(t - dur) / release);
    b[i] = (o1.sine(freq) * sub + tone * saw) * amp * vel;
  }
  saturate(b, 1.4);
  return fadeTail(b);
}

/** FM electric piano (Rhodes-like): 1:1 FM with decaying index plus a tine transient. */
export function epiano(rng, freq, dur, { vel = 0.8, bright = 1, release = 0.25 } = {}) {
  const tau = clamp(2.8 * Math.sqrt(220 / freq), 0.9, 4.5);
  const len = ns(Math.min(dur + release * 5, dur + tau * 3));
  const b = mono(len);
  let pc = rng(), pm = rng(), pt = rng();
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const idx = (0.6 + 1.4 * vel * bright) * Math.exp(-t / 0.4) + 0.25;
    pm += freq / SR;
    pc += freq / SR;
    pt += (freq * 7.02) / SR;
    const mod = Math.sin(TAU * pm) * idx;
    let amp = Math.min(1, t / 0.0025) * (0.25 * Math.exp(-t / 0.15) + 0.75 * Math.exp(-t / tau));
    if (t > dur) amp *= Math.exp(-(t - dur) / release);
    const tine = Math.sin(TAU * pt) * 0.08 * vel * Math.exp(-t / 0.03);
    b[i] = (Math.sin(TAU * pc + mod) * 0.8 + tine) * amp * vel;
  }
  eq(b, "lowshelf", 250, 0.7, 2);
  return fadeTail(b);
}

/**
 * Piano-like additive voice: stretched partials (inharmonicity B), two slightly detuned
 * "strings" per partial, two-stage decay, hammer thump. Uses rotating phasors for speed.
 */
export function piano(rng, freq, dur, { vel = 0.8, release = 0.18, partials = 14, B = 0.00035 } = {}) {
  const tau0 = clamp(3.2 * Math.sqrt(261.6 / freq), 0.7, 7);
  const len = ns(Math.min(dur + release * 6, tau0 * 2.5 + 0.1));
  const out = new Float64Array(len);
  const holdN = ns(dur);
  const relK = Math.exp(-1 / (release * SR));
  const brightness = 0.55 - 0.3 * vel;
  for (let k = 1; k <= partials; k++) {
    const fk = k * freq * Math.sqrt(1 + B * k * k);
    if (fk > 15000) break;
    const a = (1 / k ** 1.05) * Math.exp(-(k - 1) * brightness) * (k === 1 ? 1 : 0.9);
    const tauK = tau0 / (1 + 0.32 * (k - 1) ** 1.15);
    for (const det of [-0.0007, 0.0007]) {
      const w = (TAU * fk * (1 + det)) / SR;
      const cw = Math.cos(w), sw = Math.sin(w);
      let ph = rng() * TAU;
      let c = Math.cos(ph), s = Math.sin(ph);
      const kFast = Math.exp(-1 / (tauK * 0.22 * SR)), kSlow = Math.exp(-1 / (tauK * SR));
      let eF = 0.55, eS = 0.45, rel = 1;
      for (let i = 0; i < len; i++) {
        const nc = c * cw - s * sw;
        s = c * sw + s * cw;
        c = nc;
        if (i > holdN) rel *= relK;
        out[i] += s * a * (eF + eS) * rel;
        eF *= kFast;
        eS *= kSlow;
      }
    }
  }
  const b = mono(len);
  const ham = white(ns(0.02), rng);
  eq(ham, "lp", 2500, 0.7);
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    b[i] = out[i] * 0.42 * Math.min(1, t / 0.0015) * vel + (i < ham.length ? ham[i] * 0.25 * vel * Math.exp(-t / 0.004) : 0);
  }
  eq(b, "hp", 60, 0.7);
  return fadeTail(b);
}

/** Karplus–Strong plucked string (ukulele / guitar-like) with a small body resonance. */
export function pluck(rng, freq, dur, { vel = 0.8, bright = 0.6, decay = 1.6, release = 0.08, body = true } = {}) {
  const len = ns(Math.min(dur + release * 8, decay * 2.2));
  const b = mono(len);
  const period = SR / freq - 0.5; // averaging filter adds half a sample
  const N = Math.floor(period);
  const frac = period - N;
  const C = (1 - frac) / (1 + frac);
  const line = new Float32Array(N + 2);
  const exc = white(N + 2, rng);
  // brightness: low-pass the excitation
  let y = 0;
  const a = 0.15 + 0.8 * (1 - bright);
  for (let i = 0; i < line.length; i++) line[i] = y = (1 - a) * exc[i] + a * y;
  let mean = 0;
  for (const v of line) mean += v / line.length;
  for (let i = 0; i < line.length; i++) line[i] -= mean;
  const rhoHold = Math.exp(-period / (decay * SR * 0.145)) ** 1;
  const rhoRel = Math.exp(-period / (release * SR));
  const holdN = ns(dur);
  let idx = 0, prev = 0, apX = 0, apY = 0;
  for (let i = 0; i < len; i++) {
    const cur = line[idx];
    const avg = 0.5 * (cur + prev);
    prev = cur;
    const ap = C * avg + apX - C * apY;
    apX = avg;
    apY = ap;
    const rho = i > holdN ? rhoRel : rhoHold;
    line[idx] = ap * Math.min(rho, 0.99995);
    idx = (idx + 1) % N;
    b[i] = cur * vel;
  }
  if (body) {
    eq(b, "hp", 110, 0.7);
    eq(b, "peak", 230, 2, 4);
    eq(b, "peak", 480, 2.5, 2);
    eq(b, "highshelf", 5000, 0.7, -3);
  }
  for (let i = 0; i < Math.min(len, 40); i++) b[i] *= i / 40;
  return fadeTail(b, 0.02);
}

/** Two-operator FM bell / glockenspiel / marimba. */
export function bell(rng, freq, dur, { vel = 0.8, ratio = 3.5, index = 2.2, decay = 1.4, indexDecay = 0.35, release = 0.3, attack = 0.002 } = {}) {
  const len = ns(Math.min(decay * 4.5, dur + release * 6 + decay));
  const b = mono(len);
  let pc = rng(), pm = rng();
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    pc += freq / SR;
    pm += (freq * ratio) / SR;
    const I = index * vel * Math.exp(-t / indexDecay);
    let amp = Math.min(1, t / attack) * Math.exp(-t / decay);
    if (t > dur) amp *= Math.exp(-(t - dur) / release);
    b[i] = Math.sin(TAU * pc + I * Math.sin(TAU * pm)) * amp * vel;
  }
  return fadeTail(b, 0.02);
}

/** Marimba-like: struck bar partials 1, 3.93, 9.2 with fast upper decays. */
export function marimba(rng, freq, { vel = 0.8, decay = 0.5 } = {}) {
  const len = ns(decay * 4);
  const b = mono(len);
  const parts = [[1, 1, decay], [3.93, 0.35, decay * 0.18], [9.2, 0.12, decay * 0.06]];
  for (const [r, a, d] of parts) {
    const ph0 = rng() * 0.1;
    for (let i = 0; i < len; i++) {
      const t = i / SR;
      b[i] += Math.sin(TAU * (freq * r * t + ph0)) * a * Math.exp(-t / d);
    }
  }
  for (let i = 0; i < len; i++) b[i] *= vel * Math.min(1, i / SR / 0.0012);
  return fadeTail(b);
}

/**
 * Analogue-style pad: detuned saws per note, low-pass with slow movement, panned voices.
 * `lfo(tAbs)` returns 0..1 and should be periodic over the loop. Returns stereo.
 */
export function pad(rng, freqs, dur, { vel = 0.6, voices = 5, detune = 14, cutoff = 1400, lfoDepth = 600, attack = 1.2, release = 2, t0 = 0, lfo = () => 0.5, q = 0.8, sub = 0 } = {}) {
  const len = ns(dur + release * 3);
  const out = stereo(len);
  const fl = new SVF(), fr = new SVF();
  const accL = new Float32Array(len), accR = new Float32Array(len);
  for (const f of freqs) {
    for (let v = 0; v < voices; v++) {
      const cents = voices === 1 ? 0 : ((v / (voices - 1)) * 2 - 1) * detune;
      const ff = f * 2 ** (cents / 1200);
      const pan = voices === 1 ? 0 : ((v / (voices - 1)) * 2 - 1) * 0.8;
      const gl = Math.min(1, 1 - pan), gr = Math.min(1, 1 + pan);
      const o = new Osc(rng());
      for (let i = 0; i < len; i++) {
        const s = o.saw(ff);
        accL[i] += s * gl;
        accR[i] += s * gr;
      }
    }
    if (sub) {
      const o = new Osc(0);
      for (let i = 0; i < len; i++) {
        const s = o.sine(f / 2) * sub * voices * 0.5;
        accL[i] += s;
        accR[i] += s;
      }
    }
  }
  const norm = 1 / Math.sqrt(voices * freqs.length) / 1.6;
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    if ((i & 15) === 0) {
      const fc = cutoff + lfoDepth * (lfo(t0 + t) - 0.5) * 2;
      fl.set(fc, q);
      fr.set(fc * 1.04, q);
    }
    let amp = t < attack ? Math.sin((Math.PI / 2) * (t / attack)) ** 2 : 1;
    if (t > dur) amp *= Math.exp(-(t - dur) / (release / 3));
    out[0][i] = fl.run(accL[i]) * amp * norm * vel;
    out[1][i] = fr.run(accR[i]) * amp * norm * vel;
  }
  fadeTail(out[0], 0.05);
  fadeTail(out[1], 0.05);
  return out;
}

/** Simple subtractive lead / pluck synth. wave: saw | square | tri | pulse. */
export function synth(rng, freq, dur, { vel = 0.8, wave = "saw", cutoff = 2000, envAmt = 3000, fdecay = 0.15, q = 1, attack = 0.004, decay = 0.25, sustain = 0.5, release = 0.12, pw = 0.5, vibrato = 0, vibRate = 5.5, glideFrom = 0, glideTime = 0.06, detune = 0 } = {}) {
  const len = ns(dur + release * 6);
  const b = mono(len);
  const o = new Osc(rng()), o2 = new Osc(rng());
  const f = new SVF();
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    let fr = freq;
    if (glideFrom) fr = freq + (glideFrom - freq) * Math.exp(-t / glideTime);
    if (vibrato) fr *= 1 + vibrato * Math.sin(TAU * vibRate * t) * Math.min(1, t / 0.3);
    if ((i & 15) === 0) f.set(cutoff + envAmt * Math.exp(-t / fdecay), q);
    let s;
    if (wave === "saw") s = o.saw(fr);
    else if (wave === "square") s = o.square(fr, 0.5);
    else if (wave === "pulse") s = o.square(fr, pw);
    else if (wave === "sine") s = o.sine(fr);
    else s = o.tri(fr);
    if (detune) s = (s + (wave === "saw" ? o2.saw(fr * 2 ** (detune / 1200)) : o2.square(fr * 2 ** (detune / 1200), pw))) * 0.6;
    let amp = Math.min(1, t / attack) * (sustain + (1 - sustain) * Math.exp(-t / decay));
    if (t > dur) amp *= Math.exp(-(t - dur) / (release / 3));
    b[i] = (wave === "tri" || wave === "sine" ? s : f.run(s)) * amp * vel;
  }
  return fadeTail(b);
}

/** Clavinet-ish funky keys: thin pulse through a resonant band with a fast decay. */
export function clav(rng, freq, dur, { vel = 0.8 } = {}) {
  const b = synth(rng, freq, dur, { vel, wave: "pulse", pw: 0.22, cutoff: 900, envAmt: 3200, fdecay: 0.06, q: 2.2, decay: 0.12, sustain: 0.25, release: 0.04 });
  eq(b, "hp", 220, 0.7);
  eq(b, "peak", 1800, 1.2, 4);
  return b;
}

/** Chip-tune pulse voice (no filter) for game sounds and the 8-bit loop. */
export function chip(rng, freq, dur, { vel = 0.5, pw = 0.25, release = 0.03, vibrato = 0, decay = 10 } = {}) {
  const len = ns(dur + release * 5);
  const b = mono(len);
  const o = new Osc(0);
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const f = freq * (1 + vibrato * Math.sin(TAU * 6 * t) * Math.min(1, t / 0.15));
    let amp = Math.min(1, t / 0.002) * Math.exp(-t / decay);
    if (t > dur) amp *= Math.exp(-(t - dur) / release);
    b[i] = o.square(f, pw) * amp * vel;
  }
  return fadeTail(b);
}

/** Supersaw-ish brass stab used for the braam and cinematic hits. Returns stereo. */
export function brassStab(rng, freqs, dur, { vel = 1, open = 2500, closed = 300, attack = 0.08, release = 0.9 } = {}) {
  const len = ns(dur + release * 4);
  const out = stereo(len);
  for (const f of freqs) {
    for (let v = 0; v < 6; v++) {
      const cents = (v - 2.5) * 7;
      const o = new Osc(rng());
      const pan = ((v % 2) * 2 - 1) * 0.6;
      const gl = Math.min(1, 1 - pan), gr = Math.min(1, 1 + pan);
      for (let i = 0; i < len; i++) {
        const s = o.saw(f * 2 ** (cents / 1200));
        out[0][i] += s * gl;
        out[1][i] += s * gr;
      }
    }
  }
  for (let ch = 0; ch < 2; ch++) {
    const fl = new SVF();
    const c = out[ch];
    for (let i = 0; i < len; i++) {
      const t = i / SR;
      if ((i & 15) === 0) {
        const open01 = t < attack ? t / attack : Math.exp(-(t - attack) / (dur * 0.6));
        fl.set(closed + (open - closed) * open01, 1.2);
      }
      let amp = Math.min(1, t / 0.02);
      if (t > dur) amp *= Math.exp(-(t - dur) / (release / 3));
      c[i] = fl.run(c[i]) * amp * vel * 0.12;
    }
    saturate(c, 2.5);
    fadeTail(c, 0.05);
  }
  return out;
}

export { Biquad };
