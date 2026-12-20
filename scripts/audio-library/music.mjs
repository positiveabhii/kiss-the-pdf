/**
 * Music beds and stingers. Loops are an exact number of bars at the stated BPM; reverb and
 * ringing notes past the loop end are folded back onto the start, so the loop point is seamless.
 */
import { SR, TAU, ns, mtof, note, notes, white, pink, eq, eqAll, svf, mixIn, scale, stereo, mono } from "./dsp.mjs";
import { kick, snare, clap, hat, shaker, rim, tom, bass, epiano, piano, pluck, bell, marimba, pad, synth, clav, chip } from "./instruments.mjs";
import { Song } from "./song.mjs";

// ---------------------------------------------------------------- helpers

/** Pre-renders k variations of a one-shot and returns a picker. */
function variants(rng, k, fn) {
  const list = Array.from({ length: k }, (_, i) => fn(i));
  return () => list[Math.floor(rng() * list.length)];
}

/**
 * Plays a step pattern. `pattern` has 16 steps per bar (spaces ignored) and repeats over `bars`.
 * x = hit, o = soft hit, X = accent. `fn(vel, t, stepIndex)` places the sound.
 */
function pattern(song, str, bars, fn, { from = 0 } = {}) {
  const p = str.replace(/\s+/g, "");
  if (p.length % 16) throw new Error(`pattern length ${p.length}: ${str}`);
  const steps = bars * 16;
  for (let s = 0; s < steps; s++) {
    const c = p[s % p.length];
    if (c === "." || c === "-") continue;
    const vel = c === "X" ? 1 : c === "x" ? 0.8 : c === "o" ? 0.45 : 0.8;
    fn(vel, song.step(from * 16 + s), s, c);
  }
}

const jitter = (rng, ms = 4) => ((rng() + rng() - 1) * ms) / 1000;

/** Drum kit helper bound to a song. */
function kit(song, rng, { kickOpts = {}, snareOpts = {}, hatOpts = {}, clapOpts = {}, bus = "drums" } = {}) {
  const K = variants(rng, 3, () => kick(rng, kickOpts));
  const S = variants(rng, 4, () => snare(rng, snareOpts));
  const C = variants(rng, 3, () => clap(rng, clapOpts));
  const H = variants(rng, 6, () => hat(rng, hatOpts));
  const O = variants(rng, 3, () => hat(rng, { ...hatOpts, open: true, decay: 0.25 }));
  const SH = variants(rng, 4, () => shaker(rng));
  const R = variants(rng, 3, () => rim(rng));
  return {
    kick: (bars, p, g = 1, o = {}) => pattern(song, p, bars, (v, t) => { song.add(bus, K(), t, g * v); song.kickAt(t); }, o),
    snare: (bars, p, g = 1, o = {}) => pattern(song, p, bars, (v, t) => song.add(bus, S(), t + jitter(rng, 3), g * v, 0.05), o),
    clap: (bars, p, g = 1, o = {}) => pattern(song, p, bars, (v, t) => song.add(bus, C(), t + jitter(rng, 2), g * v, -0.05), o),
    hat: (bars, p, g = 1, o = {}) => pattern(song, p, bars, (v, t, s, c) => song.add(bus, c === "O" ? O() : H(), t + jitter(rng, 3), g * v * (0.85 + 0.15 * rng()), 0.25), o),
    shaker: (bars, p, g = 1, o = {}) => pattern(song, p, bars, (v, t) => song.add(bus, SH(), t + jitter(rng, 4), g * v * (0.8 + 0.2 * rng()), -0.3), o),
    rim: (bars, p, g = 1, o = {}) => pattern(song, p, bars, (v, t) => song.add(bus, R(), t + jitter(rng, 2), g * v, 0.15), o),
  };
}

/** Plays a chord on an instrument with a small strum. */
function chord(song, rng, busName, midis, t, dur, inst, { vel = 0.7, strum = 0.012, gain = 1, spread = 0.5 } = {}) {
  midis.forEach((m, i) => {
    const pan = midis.length > 1 ? ((i / (midis.length - 1)) * 2 - 1) * spread : 0;
    song.add(busName, inst(mtof(m), dur, vel * (0.9 + 0.1 * rng())), t + i * strum + jitter(rng, 2), gain, pan);
  });
}

const lfoOver = (L, cycles, phase = 0) => (t) => 0.5 + 0.5 * Math.sin((TAU * cycles * t) / L + phase);

/** Vinyl hiss and crackle as a continuous loop layer. */
function vinyl(song, rng, busName = "vinyl", density = 6) {
  const b = song.bus(busName);
  const len = song.total;
  const h = [pink(len, rng), pink(len, rng)];
  eqAll(h, "hp", 1500, 0.7);
  eqAll(h, "lp", 7000, 0.7);
  for (let c = 0; c < 2; c++) for (let i = 0; i < len; i++) b[c][i] += h[c][i] * 0.05;
  const count = Math.round((len / SR) * density);
  for (let k = 0; k < count; k++) {
    const t = rng() * (len / SR);
    const d = rng.range(0.0003, 0.0012);
    const cr = white(ns(0.006), rng);
    eq(cr, "hp", 2000, 0.7);
    for (let i = 0; i < cr.length; i++) cr[i] *= Math.exp(-i / SR / d);
    mixIn(b, cr, ns(t), rng.range(0.1, 0.5) * rng(), rng.bi() * 0.5);
  }
  song.continuous(busName, 2);
}

// ---------------------------------------------------------------- tracks

function lofiSunday(rng) {
  const s = new Song({ bpm: 78, bars: 8, swing: 0.2 });
  const L = s.lengthSec;
  const d = kit(s, rng, { kickOpts: { f0: 120, f1: 50, decay: 0.42, click: 0.15, drive: 1.6 }, snareOpts: { tone: 200, decay: 0.16, bright: 6000 }, hatOpts: { decay: 0.03 } });
  d.kick(8, "x.....x.x....... x.........x.....");
  d.snare(8, "....x.......x...", 0.75);
  d.hat(8, "x.x.x.xox.x.x.xo", 0.35);
  d.shaker(8, "..o...o...o...o.", 0.25);
  const prog = [
    { bass: "G2", ch: notes("Bb3 D4 F4 A4") },
    { bass: "C3", ch: notes("Bb3 D4 E4 A4") },
    { bass: "F2", ch: notes("A3 C4 E4 G4") },
    { bass: "D3", ch: notes("F3 A3 C4 E4") },
  ];
  const ep = (f, dur, vel) => epiano(rng, f, dur, { vel, bright: 1.15 });
  for (let bar = 0; bar < 8; bar++) {
    const p = prog[bar % 4];
    chord(s, rng, "keys", p.ch, s.at(bar, 0), s.spb * 2.4, ep, { vel: 0.62, strum: 0.018 });
    chord(s, rng, "keys", p.ch.slice(1), s.at(bar, 2, 2), s.spb * 1.3, ep, { vel: 0.45, strum: 0.012 });
    const root = note(p.bass);
    s.add("bass", bass(rng, mtof(root), s.spb * 1.6, { cutoff: 380, envAmt: 300, saw: 0.25, sub: 0.9, vel: 0.85 }), s.at(bar, 0));
    s.add("bass", bass(rng, mtof(root + 7), s.spb * 0.6, { cutoff: 380, envAmt: 300, saw: 0.25, sub: 0.9, vel: 0.6 }), s.at(bar, 2, 3));
    s.add("bass", bass(rng, mtof(root + 12), s.spb * 0.5, { cutoff: 380, envAmt: 300, saw: 0.25, sub: 0.9, vel: 0.55 }), s.at(bar, 3, 2));
  }
  // a lazy pentatonic melody in the second half
  const mel = [["A4", 4, 0, 1.5], ["C5", 4, 2, 0.5], ["D5", 4, 2.5, 1.5], ["F5", 5, 1, 1], ["E5", 5, 2, 2], ["D5", 6, 0, 1], ["C5", 6, 1.5, 1.5], ["A4", 7, 0, 2.5], ["G4", 7, 3, 0.8]];
  for (const [n, bar, beat, len] of mel) s.add("lead", bell(rng, mtof(note(n)), s.spb * len, { ratio: 1, index: 1.1, decay: 1.4, vel: 0.5, release: 0.3 }), s.at(bar, beat) + jitter(rng, 8), 0.8, 0.2);
  vinyl(s, rng);
  eqAll(s.bus("keys"), "lp", 6500, 0.7);
  eqAll(s.bus("lead"), "lp", 5000, 0.7);
  eqAll(s.bus("drums"), "lp", 9000, 0.7);
  s.duck(["keys", "bass"], 0.25, 0.2);
  void L;
  return s.render(
    { drums: { level: -18, verb: 0.08 }, keys: { level: -19, verb: 0.3, chorus: { rate: 4 / L, depth: 0.0025, mix: 0.4 } }, bass: { level: -21 }, lead: { level: -25, verb: 0.4, delay: 0.25 }, vinyl: { level: -42 } },
    { verb: { size: 0.75, damp: 0.6, gain: 0.9, lp: 6000 }, delay: { time: s.spb * 0.75, feedback: 0.35, lp: 3000 }, master: { tapeDrive: 1.6, air: 0.5, target: -16 } },
  );
}

function lofiRain(rng) {
  const s = new Song({ bpm: 72, bars: 8, swing: 0.16 });
  const L = s.lengthSec;
  const d = kit(s, rng, { kickOpts: { f0: 110, f1: 48, decay: 0.5, click: 0.1, drive: 1.5 }, snareOpts: { tone: 190, decay: 0.2, bright: 5000, noiseAmt: 0.6 }, hatOpts: { decay: 0.025 } });
  d.kick(8, "x.........x..... x.....x...x.....");
  d.rim(8, "....x.......x...", 0.5);
  d.snare(8, "............x...", 0.4);
  d.hat(8, "x.xox.x.x.xox.x.", 0.28);
  const prog = [
    { bass: "A2", ch: notes("G3 C4 E4 B4") }, // Am9
    { bass: "F2", ch: notes("E3 A3 C4 G4") }, // Fmaj7(9)
    { bass: "D3", ch: notes("F3 A3 C4 E4") }, // Dm9
    { bass: "E2", ch: notes("G#3 B3 D4 F4") }, // E7b9
  ];
  for (let bar = 0; bar < 8; bar++) {
    const p = prog[bar % 4];
    chord(s, rng, "keys", p.ch, s.at(bar, 0), s.spb * 3.6, (f, dur, vel) => piano(rng, f, dur, { vel }), { vel: 0.45, strum: 0.03 });
    s.add("bass", bass(rng, mtof(note(p.bass)), s.spb * 3, { cutoff: 300, envAmt: 200, saw: 0.2, sub: 1, vel: 0.8 }), s.at(bar, 0));
    // little right-hand figure
    const top = p.ch[3];
    [[2, top + 2], [2.5, top], [3, p.ch[2]]].forEach(([beat, m]) => s.add("keys", piano(rng, mtof(m + 12), s.spb * 0.5, { vel: 0.3 }), s.at(bar, beat) + jitter(rng, 10), 0.7, 0.3));
  }
  // rain layer
  const r = s.bus("rain");
  const len = s.total;
  const rn = [pink(len, rng), pink(len, rng)];
  eqAll(rn, "hp", 500, 0.7);
  eqAll(rn, "lp", 7000, 0.7);
  for (let c = 0; c < 2; c++) for (let i = 0; i < len; i++) r[c][i] += rn[c][i] * 0.22;
  s.continuous("rain", 2.5);
  vinyl(s, rng, "vinyl", 4);
  eqAll(s.bus("keys"), "lp", 7500, 0.7);
  s.duck(["keys", "bass"], 0.2, 0.25);
  return s.render(
    { drums: { level: -20, verb: 0.1 }, keys: { level: -19, verb: 0.35, chorus: { rate: 2 / L, depth: 0.002, mix: 0.3 } }, bass: { level: -22 }, rain: { level: -33 }, vinyl: { level: -44 } },
    { verb: { size: 0.8, damp: 0.6, gain: 0.9, lp: 6000 }, master: { tapeDrive: 1.5, air: 0.5, target: -16 } },
  );
}

function popSunrise(rng) {
  const s = new Song({ bpm: 120, bars: 12 });
  const L = s.lengthSec;
  const d = kit(s, rng, { kickOpts: { f0: 170, f1: 50, decay: 0.32, click: 0.4, drive: 2.5 }, clapOpts: { decay: 0.12 }, hatOpts: { decay: 0.035 } });
  d.kick(12, "x...x...x...x...");
  d.clap(12, "....x.......x...", 0.8);
  d.hat(12, "..x...x...x...x.", 0.45);
  d.hat(12, "o.o.o.o.o.o.o.o.", 0.25);
  d.shaker(12, "xoxoxoxoxoxoxoxo", 0.3);
  const prog = [
    { r: "C3", ch: notes("E4 G4 C5"), arp: notes("C5 G4 E5 G4") },
    { r: "G2", ch: notes("D4 G4 B4"), arp: notes("B4 G4 D5 G4") },
    { r: "A2", ch: notes("E4 A4 C5"), arp: notes("C5 A4 E5 A4") },
    { r: "F2", ch: notes("F4 A4 C5"), arp: notes("C5 A4 F5 A4") },
  ];
  for (let bar = 0; bar < 12; bar++) {
    const p = prog[bar % 4];
    const root = note(p.r);
    for (let e = 0; e < 8; e++) s.add("bass", bass(rng, mtof(root + (e % 2 ? 12 : 0)), s.spb * 0.4, { cutoff: 500, envAmt: 1800, saw: 0.6, sub: 0.7, decay: 0.12, sustain: 0.4, vel: e % 2 ? 0.7 : 0.9 }), s.at(bar, e / 2));
    for (let six = 0; six < 16; six++) {
      const m = p.arp[six % 4] + (six >= 8 && bar % 2 ? 12 : 0);
      s.add("arp", synth(rng, mtof(m), s.spb * 0.2, { wave: "saw", cutoff: 900, envAmt: 4000, fdecay: 0.07, q: 1.4, decay: 0.12, sustain: 0.2, release: 0.08, vel: six % 4 === 0 ? 0.6 : 0.42, detune: 9 }), s.at(bar, 0, six), 1, 0);
    }
    s.addStereo("pad", pad(rng, p.ch.map((m) => mtof(m - 12)), s.spb * 4, { vel: 0.5, voices: 5, cutoff: 1800, attack: 0.05, release: 0.6, lfo: lfoOver(L, 3), t0: s.at(bar) }), s.at(bar));
    // piano offbeat stabs
    for (const beat of [0.5, 1.5, 2.5, 3.5]) chord(s, rng, "keys", p.ch, s.at(bar, beat), s.spb * 0.3, (f, dur, vel) => piano(rng, f, dur, { vel, release: 0.08 }), { vel: 0.4, strum: 0.004 });
  }
  // simple hook in bars 4–11
  const hook = [["E5", 0, 0.5], ["G5", 0.5, 0.5], ["A5", 1, 1], ["G5", 2, 0.5], ["E5", 2.5, 1.5], ["D5", 4, 0.5], ["E5", 4.5, 0.5], ["G5", 5, 1], ["E5", 6, 0.5], ["D5", 6.5, 0.5], ["C5", 7, 1]];
  for (const rep of [4, 8]) for (const [n, beat, len] of hook) s.add("lead", bell(rng, mtof(note(n)), s.spb * len, { ratio: 3.5, index: 1.3, decay: 0.7, vel: 0.5 }), s.at(rep, beat), 0.8, 0.1);
  s.duck(["bass", "pad", "arp", "keys"], 0.5, 0.15);
  return s.render(
    { drums: { level: -17, verb: 0.05 }, bass: { level: -21 }, arp: { level: -25, delay: 0.35, verb: 0.2 }, pad: { level: -26, verb: 0.3 }, keys: { level: -24, verb: 0.2 }, lead: { level: -24, verb: 0.3, delay: 0.2 } },
    { verb: { size: 0.7, damp: 0.5, gain: 0.8 }, delay: { time: s.spb * 0.75, feedback: 0.3, lp: 5000 }, master: { tapeDrive: 1.3, air: 1.5, target: -16 } },
  );
}

function corporateBright(rng) {
  const s = new Song({ bpm: 116, bars: 12 });
  const L = s.lengthSec;
  const d = kit(s, rng, { kickOpts: { f0: 150, f1: 52, decay: 0.35, click: 0.3, drive: 2 }, clapOpts: { decay: 0.13 }, hatOpts: { decay: 0.03 } });
  d.kick(12, "x.......x.x.....");
  d.clap(12, "....x.......x...", 0.7);
  d.hat(12, "x.x.x.x.x.x.x.xo", 0.3);
  d.shaker(12, "..x...x...x...x.", 0.35);
  const prog = [
    { r: "D3", ch: notes("D4 F#4 A4") },
    { r: "C#3", ch: notes("C#4 E4 A4") },
    { r: "B2", ch: notes("D4 F#4 B4") },
    { r: "G2", ch: notes("D4 G4 B4") },
  ];
  for (let bar = 0; bar < 12; bar++) {
    const p = prog[bar % 4];
    // piano 8th pulses, accents on 1 and the "and" of 2
    for (let e = 0; e < 8; e++) chord(s, rng, "keys", p.ch, s.at(bar, e / 2), s.spb * 0.38, (f, dur, vel) => piano(rng, f, dur, { vel, release: 0.1 }), { vel: e === 0 || e === 3 ? 0.55 : 0.36, strum: 0.003 });
    s.add("keys", piano(rng, mtof(note(p.r) - 12 + 12), s.spb * 3.5, { vel: 0.5 }), s.at(bar), 0.8, -0.2);
    s.add("bass", bass(rng, mtof(note(p.r)), s.spb * 1.8, { cutoff: 450, envAmt: 700, saw: 0.4, sub: 0.8, vel: 0.85 }), s.at(bar, 0));
    s.add("bass", bass(rng, mtof(note(p.r)), s.spb * 1.4, { cutoff: 450, envAmt: 700, saw: 0.4, sub: 0.8, vel: 0.7 }), s.at(bar, 2, 2));
    // guitar-like pluck arpeggio
    const arp = [p.ch[0] + 12, p.ch[1] + 12, p.ch[2] + 12, p.ch[1] + 12];
    for (let six = 0; six < 16; six += 2) s.add("pluck", pluck(rng, mtof(arp[(six / 2) % 4]), s.spb * 0.6, { vel: 0.5, bright: 0.55, decay: 1.2 }), s.at(bar, 0, six) + jitter(rng, 3), 1, 0.45);
    s.addStereo("pad", pad(rng, p.ch.map((m) => mtof(m)), s.spb * 4, { vel: 0.4, voices: 4, cutoff: 1500, attack: 0.3, release: 0.8, lfo: lfoOver(L, 2), t0: s.at(bar) }), s.at(bar));
  }
  const glock = [["A5", 0, 1], ["F#5", 1, 0.5], ["E5", 1.5, 0.5], ["D5", 2, 2], ["E5", 4, 1], ["F#5", 5, 1], ["A5", 6, 1.5], ["B5", 7.5, 0.5], ["A5", 8, 2], ["F#5", 10, 1], ["E5", 11, 1], ["D5", 12, 1], ["E5", 13, 1], ["F#5", 14, 2]];
  for (const [n, beat, len] of glock) s.add("lead", bell(rng, mtof(note(n) + 12), s.spb * len, { ratio: 3.5, index: 1.6, decay: 0.9, vel: 0.4 }), s.at(8, beat), 0.8, -0.15);
  s.duck(["bass", "pad", "keys", "pluck"], 0.35, 0.15);
  return s.render(
    { drums: { level: -19, verb: 0.06 }, keys: { level: -20, verb: 0.22 }, bass: { level: -22 }, pluck: { level: -23, delay: 0.25, verb: 0.2 }, pad: { level: -27, verb: 0.3 }, lead: { level: -24, verb: 0.35, delay: 0.2 } },
    { verb: { size: 0.72, damp: 0.45, gain: 0.8 }, delay: { time: s.spb * 0.5, feedback: 0.28, lp: 5000 }, master: { tapeDrive: 1.25, air: 1.5, target: -16 } },
  );
}

function cinematicHorizon(rng) {
  const s = new Song({ bpm: 70, bars: 8, tail: 7 });
  const L = s.lengthSec;
  const prog = [
    { r: "D2", ch: notes("D3 A3 F4 A4") },
    { r: "Bb1", ch: notes("D3 F3 Bb3 D4") },
    { r: "F2", ch: notes("C3 F3 A3 C4") },
    { r: "C2", ch: notes("C3 E3 G3 E4") },
  ];
  for (let i = 0; i < 4; i++) {
    const p = prog[i];
    const t = s.at(i * 2);
    s.addStereo("pad", pad(rng, p.ch.map(mtof), s.spb * 8, { vel: 0.55, voices: 6, detune: 18, cutoff: 1800, lfoDepth: 900, attack: 1.8, release: 3, lfo: lfoOver(L, 2), t0: t, sub: 0 }), t);
    s.addStereo("strings", pad(rng, [mtof(p.ch[3] + 12)], s.spb * 8, { vel: 0.4, voices: 5, detune: 10, cutoff: 3400, lfoDepth: 1200, attack: 2.5, release: 3, lfo: lfoOver(L, 4, 1), t0: t }), t);
    s.add("bass", synth(rng, mtof(note(p.r)), s.spb * 7.6, { wave: "tri", attack: 0.8, decay: 4, sustain: 0.8, release: 1.5, vel: 0.7 }), t);
    s.add("perc", tom(rng, { f: 55, decay: 0.9, vel: 0.8, noise: 0.4 }), t, 0.9);
    s.add("perc", tom(rng, { f: 62, decay: 0.6, vel: 0.5, noise: 0.3 }), s.at(i * 2, 3, 2), 0.6, -0.3);
    s.add("perc", tom(rng, { f: 55, decay: 0.6, vel: 0.6, noise: 0.3 }), s.at(i * 2 + 1, 2), 0.7, 0.3);
  }
  // sparse piano motif
  const mot = [["A4", 0, 0], ["D5", 0, 2], ["F5", 1, 0], ["E5", 1, 2], ["D5", 2, 0], ["F5", 3, 0], ["C5", 4, 0], ["A4", 5, 0], ["G4", 6, 0], ["E5", 7, 0], ["C5", 7, 2]];
  for (const [n, bar, beat] of mot) s.add("keys", piano(rng, mtof(note(n)), s.spb * 2, { vel: 0.5 }), s.at(bar, beat) + jitter(rng, 10), 0.9, 0.15);
  return s.render(
    { pad: { level: -20, verb: 0.45 }, strings: { level: -25, verb: 0.6 }, bass: { level: -23 }, perc: { level: -20, verb: 0.35 }, keys: { level: -22, verb: 0.7, delay: 0.25 } },
    { verb: { size: 0.93, damp: 0.5, gain: 1, predelay: 0.03 }, delay: { time: s.spb * 0.75, feedback: 0.4, lp: 3500 }, master: { tapeDrive: 1.1, air: 2, target: -16 } },
  );
}

function ambientDrift(rng) {
  const s = new Song({ bpm: 60, bars: 6, tail: 7 });
  const L = s.lengthSec;
  const chords = [
    { ch: notes("E3 B3 D#4 G#4 A#4"), r: "E2" }, // Emaj7#11
    { ch: notes("C#3 G#3 B3 E4 F#4"), r: "C#2" }, // C#m11
  ];
  chords.forEach((c, i) => {
    const t = s.at(i * 3);
    s.addStereo("pad", pad(rng, c.ch.map(mtof), s.spb * 12, { vel: 0.5, voices: 6, detune: 16, cutoff: 1900, lfoDepth: 900, attack: 3, release: 4, lfo: lfoOver(L, 1, i), t0: t }), t);
    s.add("bass", synth(rng, mtof(note(c.r)), s.spb * 11.5, { wave: "sine", attack: 1.5, decay: 6, sustain: 0.7, release: 2, vel: 0.5 }), t);
  });
  const scale_ = notes("E5 F#5 G#5 B5 C#6 D#6 E6 G#6");
  for (let k = 0; k < 18; k++) {
    const t = Math.floor(rng() * 48) * (s.spb / 2);
    s.add("bells", bell(rng, mtof(rng.pick(scale_)), 0.4, { ratio: 3.01, index: 1.2, decay: 2, vel: rng.range(0.2, 0.45) }), t, 1, rng.bi() * 0.7);
  }
  return s.render(
    { pad: { level: -18, verb: 0.5, chorus: { rate: 2 / L, depth: 0.003, mix: 0.4 } }, bass: { level: -25 }, bells: { level: -27, verb: 0.8, delay: 0.5 } },
    { verb: { size: 0.95, damp: 0.4, gain: 1, predelay: 0.04 }, delay: { time: s.spb * 1.5, feedback: 0.45, lp: 4000 }, master: { tapeDrive: 1.05, air: 0.5, target: -18 } },
  );
}

function inspiringPiano(rng) {
  const s = new Song({ bpm: 90, bars: 8 });
  const L = s.lengthSec;
  const prog = [
    { r: "G2", tones: notes("G3 D4 G4 B4") },
    { r: "F#2", tones: notes("F#3 D4 A4 D5") },
    { r: "E2", tones: notes("E3 B3 E4 G4") },
    { r: "C2", tones: notes("C3 G3 C4 E4") },
  ];
  const order = [0, 1, 2, 3, 2, 1, 2, 3, 0, 1, 2, 3, 2, 3, 2, 1];
  for (let bar = 0; bar < 8; bar++) {
    const p = prog[bar % 4];
    s.add("keys", piano(rng, mtof(note(p.r)), s.spb * 3.8, { vel: 0.6 }), s.at(bar), 0.9, -0.25);
    s.add("keys", piano(rng, mtof(note(p.r) + 12), s.spb * 1.8, { vel: 0.45 }), s.at(bar, 2), 0.7, -0.25);
    for (let six = 0; six < 16; six++) {
      const m = p.tones[order[six]] + (bar >= 4 && six >= 8 ? 12 : 0);
      s.add("keys", piano(rng, mtof(m + 12), s.spb * 0.5, { vel: (six % 4 === 0 ? 0.55 : 0.4) * (0.9 + 0.1 * rng()) }), s.at(bar, 0, six) + jitter(rng, 4), 0.75, 0.25);
    }
    s.addStereo("pad", pad(rng, p.tones.map(mtof), s.spb * 4, { vel: 0.35, voices: 4, cutoff: 1200, attack: 0.8, release: 1.2, lfo: lfoOver(L, 2), t0: s.at(bar) }), s.at(bar));
  }
  const d = kit(s, rng, { kickOpts: { f0: 120, f1: 48, decay: 0.5, click: 0.1 } });
  d.kick(8, "x.......x.......", 0.55, {});
  d.shaker(8, "..x...x...x...x.", 0.25);
  d.clap(8, "............x...", 0.25);
  s.duck(["pad"], 0.25, 0.2);
  return s.render(
    { keys: { level: -18, verb: 0.35 }, pad: { level: -25, verb: 0.4 }, drums: { level: -24, verb: 0.15 } },
    { verb: { size: 0.85, damp: 0.45, gain: 0.85, predelay: 0.025 }, master: { tapeDrive: 1.1, air: 1, target: -16 } },
  );
}

function techPulse(rng) {
  const s = new Song({ bpm: 124, bars: 12 });
  const L = s.lengthSec;
  const d = kit(s, rng, { kickOpts: { f0: 180, f1: 47, decay: 0.3, click: 0.45, drive: 2.8 }, hatOpts: { decay: 0.022 }, clapOpts: { decay: 0.09 } });
  d.kick(12, "x...x...x...x...");
  d.hat(12, "..x...x...x...xo", 0.5);
  d.hat(12, ".o.o.o.o.o.o.o.o", 0.2);
  d.rim(12, "...x..x....x..x.", 0.35);
  d.clap(12, "....x.......x...", 0.5);
  const bassLine = ["A1", "A1", "C2", "G1"];
  for (let bar = 0; bar < 12; bar++) {
    const root = note(bassLine[bar % 4]);
    pattern(s, "..x...x...x...xx", 1, (v, t, st) => s.add("bass", bass(rng, mtof(root + (st === 15 ? 12 : 0)), s.spb * 0.22, { cutoff: 300, envAmt: 2500, saw: 0.7, sub: 0.8, decay: 0.08, sustain: 0.2, q: 2, vel: 0.9 }), t), { from: bar });
  }
  const seqN = notes("A4 E5 C5 A5 E5 C5 G5 E5 A4 E5 C5 B5 E5 C5 G5 D5");
  for (let i = 0; i < 12 * 16; i++) {
    if (i % 16 === 5 || i % 16 === 13) continue;
    const t = s.step(i);
    const bright = 0.5 + 0.5 * Math.sin((TAU * 3 * t) / L);
    s.add("seq", bell(rng, mtof(seqN[i % 16]), s.spb * 0.15, { ratio: 2, index: 0.6 + 2 * bright, indexDecay: 0.05, decay: 0.12, vel: 0.5 }), t, 1, Math.sin(i * 0.9) * 0.5);
  }
  for (let i = 0; i < 3; i++) s.addStereo("pad", pad(rng, notes("A3 C4 E4 G4").map(mtof), s.spb * 16, { vel: 0.4, voices: 5, cutoff: 700, lfoDepth: 500, attack: 1.5, release: 2, lfo: lfoOver(L, 3), t0: s.at(i * 4) }), s.at(i * 4));
  s.duck(["bass", "pad", "seq"], 0.55, 0.13);
  return s.render(
    { drums: { level: -17, verb: 0.04 }, bass: { level: -21 }, seq: { level: -23, delay: 0.4, verb: 0.2 }, pad: { level: -27, verb: 0.4 } },
    { verb: { size: 0.75, damp: 0.5, gain: 0.8 }, delay: { time: s.spb * 0.75, feedback: 0.4, lp: 4000 }, master: { tapeDrive: 1.3, air: 1, target: -16 } },
  );
}

function funkyGroove(rng) {
  const s = new Song({ bpm: 104, bars: 12, swing: 0.1 });
  const d = kit(s, rng, { kickOpts: { f0: 140, f1: 55, decay: 0.32, click: 0.35, drive: 2 }, snareOpts: { tone: 210, decay: 0.15, bright: 10000 }, hatOpts: { decay: 0.03 } });
  d.kick(12, "x.....x...x..x..x.........x.....");
  d.snare(12, "....x..o.o..x..o....x..o....x.o.", 0.8);
  d.hat(12, "XoxoXoxoXoxoXoxO", 0.35);
  const prog = [
    { r: "E2", ch: notes("D4 G4 B4"), slap: [0, 12, 10, 7] },
    { r: "E2", ch: notes("D4 G4 B4"), slap: [0, 12, 10, 12] },
    { r: "A2", ch: notes("C#4 G4 B4"), slap: [0, 12, 7, 10] },
    { r: "A2", ch: notes("C#4 G4 B4"), slap: [0, 7, 10, 12] },
  ];
  const bassPat = "x..xx.x.x..x.x..";
  for (let bar = 0; bar < 12; bar++) {
    const p = prog[bar % 4];
    const root = note(p.r);
    let k = 0;
    pattern(s, bassPat, 1, (v, t) => {
      const m = root + p.slap[k++ % 4] * (k === 1 ? 0 : 1);
      s.add("bass", bass(rng, mtof(m), s.spb * 0.2, { cutoff: 500, envAmt: 2600, saw: 0.8, sub: 0.6, decay: 0.08, sustain: 0.35, q: 1.8, vel: 0.9 }), t);
    }, { from: bar });
    pattern(s, ".x..x.x..x..x.x.", 1, (v, t) => chord(s, rng, "keys", p.ch, t, s.spb * 0.15, (f, dur, vel) => clav(rng, f, dur, { vel }), { vel: 0.45, strum: 0.004 }), { from: bar });
    if (bar % 4 === 3) chord(s, rng, "brass", notes("B4 D5 E5"), s.at(bar, 3, 2), s.spb * 0.4, (f, dur, vel) => synth(rng, f, dur, { wave: "saw", cutoff: 1200, envAmt: 2200, fdecay: 0.1, decay: 0.2, sustain: 0.6, release: 0.1, vel, detune: 12 }), { vel: 0.5, strum: 0.005 });
  }
  s.duck(["bass", "keys"], 0.2, 0.12);
  return s.render(
    { drums: { level: -18, verb: 0.07 }, bass: { level: -20 }, keys: { level: -22, verb: 0.15, chorus: { rate: 0.5, depth: 0.002, mix: 0.3 } }, brass: { level: -24, verb: 0.25 } },
    { verb: { size: 0.6, damp: 0.5, gain: 0.8 }, master: { tapeDrive: 1.4, air: 1, target: -16 } },
  );
}

function newsTension(rng) {
  const s = new Song({ bpm: 100, bars: 12 });
  const L = s.lengthSec;
  const prog = ["C", "C", "Ab", "Ab", "F", "G"];
  const chords = { C: notes("C3 G3 Eb4 G4"), Ab: notes("Ab2 Eb3 C4 Eb4"), F: notes("F2 C3 Ab3 C4"), G: notes("G2 D3 B3 D4") };
  const ost = { C: notes("C3 C3 Eb3 C3 G3 C3 Eb3 C3"), Ab: notes("C3 C3 Eb3 C3 Ab3 C3 Eb3 C3"), F: notes("C3 C3 F3 C3 Ab3 C3 F3 C3"), G: notes("B2 B2 D3 B2 G3 B2 D3 B2") };
  for (let bar = 0; bar < 12; bar++) {
    const c = prog[bar % 6];
    for (let six = 0; six < 16; six++) {
      const m = ost[c][six % 8] + 12;
      s.add("ost", synth(rng, mtof(m), s.spb * 0.12, { wave: "saw", cutoff: 700 + 500 * (0.5 + 0.5 * Math.sin((TAU * 2 * s.at(bar, 0, six)) / L)), envAmt: 1800, fdecay: 0.05, q: 1.6, decay: 0.08, sustain: 0.2, release: 0.05, vel: six % 4 === 0 ? 0.6 : 0.42, detune: 7 }), s.at(bar, 0, six), 1, six % 2 ? 0.25 : -0.25);
    }
    if (bar % 2 === 0 || c === "F" || c === "G") s.addStereo("pad", pad(rng, chords[c].map(mtof), s.spb * (c === "F" || c === "G" ? 4 : 8), { vel: 0.45, voices: 5, cutoff: 900, lfoDepth: 400, attack: 0.6, release: 1.5, lfo: lfoOver(L, 2), t0: s.at(bar) }), s.at(bar));
    s.add("perc", tom(rng, { f: 68, decay: 0.55, vel: 0.8, noise: 0.4 }), s.at(bar), 0.7);
    if (bar % 2 === 1) s.add("perc", tom(rng, { f: 72, decay: 0.4, vel: 0.6, noise: 0.35 }), s.at(bar, 2, 2), 0.55, 0.2);
    let bm = chords[c][0];
    while (mtof(bm) > 110) bm -= 12;
    while (mtof(bm) < 55) bm += 12;
    s.add("bass", bass(rng, mtof(bm), s.spb * 3.6, { cutoff: 250, envAmt: 300, saw: 0.3, sub: 1, vel: 0.7, release: 0.2 }), s.at(bar));
  }
  const d = kit(s, rng, { hatOpts: { decay: 0.015 } });
  d.rim(12, "x.x.x.x.x.x.x.x.", 0.22);
  d.hat(12, ".x.x.x.x.x.x.x.x", 0.2);
  s.kickAt(0);
  return s.render(
    { ost: { level: -20, verb: 0.15, delay: 0.15 }, pad: { level: -24, verb: 0.4 }, perc: { level: -21, verb: 0.3 }, bass: { level: -23 }, drums: { level: -27, verb: 0.1 } },
    { verb: { size: 0.8, damp: 0.5, gain: 0.85 }, delay: { time: s.spb * 0.75, feedback: 0.3, lp: 3500 }, master: { tapeDrive: 1.3, air: 0.5, target: -16 } },
  );
}

function happyUkulele(rng) {
  const s = new Song({ bpm: 110, bars: 12, swing: 0.08 });
  const L = s.lengthSec;
  // re-entrant ukulele voicings (G C E A strings)
  const shapes = { C: notes("G4 C4 E4 C5"), Am: notes("A4 C4 E4 A4"), F: notes("A4 C4 F4 A4"), G: notes("G4 D4 G4 B4") };
  const roots = { C: "C3", Am: "A2", F: "F2", G: "G2" };
  const prog = ["C", "Am", "F", "G"];
  // D . D U . U D U
  const strum = [[0, "D", 0.85], [2, "D", 0.7], [3, "U", 0.5], [5, "U", 0.5], [6, "D", 0.75], [7, "U", 0.5]];
  for (let bar = 0; bar < 12; bar++) {
    const c = prog[bar % 4];
    const sh = shapes[c];
    for (const [eighth, dir, v] of strum) {
      const order = dir === "D" ? sh : [...sh].reverse();
      const t = s.at(bar, eighth / 2);
      order.forEach((m, i) => s.add("uke", pluck(rng, mtof(m), s.spb * 0.45, { vel: v * (0.85 + 0.15 * rng()), bright: dir === "D" ? 0.55 : 0.45, decay: 1.4 }), t + i * (dir === "D" ? 0.012 : 0.009) + jitter(rng, 2), 0.9, (i - 1.5) * 0.25));
    }
    s.add("bass", bass(rng, mtof(note(roots[c])), s.spb * 1.5, { cutoff: 400, envAmt: 500, saw: 0.2, sub: 1, vel: 0.75 }), s.at(bar));
    s.add("bass", bass(rng, mtof(note(roots[c]) + 7), s.spb * 1.2, { cutoff: 400, envAmt: 500, saw: 0.2, sub: 1, vel: 0.6 }), s.at(bar, 2));
  }
  const d = kit(s, rng, { kickOpts: { f0: 130, f1: 55, decay: 0.3, click: 0.15 }, clapOpts: { decay: 0.1 } });
  d.kick(12, "x.......x.......", 0.6);
  d.clap(12, "....x.......x...", 0.55);
  d.shaker(12, "xoxoxoxoxoxoxoxo", 0.3);
  const mel = [["E5", 0, 0.5], ["G5", 0.5, 0.5], ["A5", 1, 1], ["G5", 2, 1], ["E5", 3, 1], ["C5", 4, 0.5], ["E5", 4.5, 0.5], ["F5", 5, 1], ["E5", 6, 1], ["D5", 7, 1], ["E5", 8, 0.5], ["G5", 8.5, 0.5], ["A5", 9, 1], ["C6", 10, 1], ["A5", 11, 1], ["G5", 12, 1.5], ["E5", 13.5, 0.5], ["D5", 14, 1], ["C5", 15, 1]];
  for (const rep of [4, 8]) for (const [n, beat, len] of mel) s.add("lead", marimba(rng, mtof(note(n)), { vel: 0.6, decay: Math.min(0.5, 0.25 + len * 0.15) }), s.at(rep, beat), 1, 0.2);
  void L;
  return s.render(
    { uke: { level: -18, verb: 0.15 }, bass: { level: -22 }, drums: { level: -21, verb: 0.08 }, lead: { level: -23, verb: 0.25, delay: 0.15 } },
    { verb: { size: 0.6, damp: 0.5, gain: 0.8 }, delay: { time: s.spb * 0.5, feedback: 0.25, lp: 5000 }, master: { tapeDrive: 1.2, air: 1, target: -16 } },
  );
}

function pixelAdventure(rng) {
  const s = new Song({ bpm: 140, bars: 16 });
  const prog = [
    { r: "A2", arp: notes("A4 C5 E5") },
    { r: "F2", arp: notes("A4 C5 F5") },
    { r: "C3", arp: notes("G4 C5 E5") },
    { r: "G2", arp: notes("G4 B4 D5") },
  ];
  for (let bar = 0; bar < 16; bar++) {
    const p = prog[bar % 4];
    for (let e = 0; e < 8; e++) s.add("bass", chip(rng, mtof(note(p.r) + (e % 2 ? 12 : 0)), s.spb * 0.4, { pw: 0.5, vel: 0.35, release: 0.01 }).map((v, i, a) => v), s.at(bar, e / 2));
    for (let six = 0; six < 16; six++) s.add("arp", chip(rng, mtof(p.arp[six % 3]), s.spb * 0.2, { pw: 0.125, vel: 0.18, release: 0.01 }), s.at(bar, 0, six), 1, 0.3);
  }
  // triangle-ish bass smoothing
  eqAll(s.bus("bass"), "lp", 1500, 0.7);
  const melody = "E5:1 D5:0.5 C5:0.5 D5:1 E5:1 | F5:1 E5:0.5 D5:0.5 C5:2 | E5:1 G5:1 C6:1 G5:1 | B5:2 G5:1 D5:1";
  const mel = melody.split("|").map((b) => b.trim().split(/\s+/).map((x) => x.split(":")));
  for (const rep of [4, 8, 12]) {
    mel.forEach((barNotes, bi) => {
      let beat = 0;
      for (const [n, len] of barNotes) {
        s.add("lead", chip(rng, mtof(note(n)), s.spb * Number(len) * 0.9, { pw: 0.25, vel: 0.28, vibrato: Number(len) >= 1 ? 0.006 : 0, release: 0.02 }), s.at(rep + bi, beat), 1, -0.1);
        beat += Number(len);
      }
    });
  }
  // noise drums
  const nk = (dur, hp, vel) => {
    const b = white(ns(dur), rng);
    let h = 0;
    for (let i = 0; i < b.length; i++) { if (i % 3 === 0) h = b[i]; b[i] = h * Math.exp(-i / SR / (dur / 4)) * vel; }
    return eq(b, "hp", hp, 0.7);
  };
  const kickChip = () => {
    const b = mono(ns(0.15));
    let ph = 0;
    for (let i = 0; i < b.length; i++) { const t = i / SR; ph += (60 + 200 * Math.exp(-t / 0.02)) / SR; b[i] = Math.sign(Math.sin(TAU * ph)) * Math.exp(-t / 0.05) * 0.5; }
    return eq(b, "lp", 2000, 0.7);
  };
  pattern(s, "x.......x.x.....", 16, (v, t) => { s.add("drums", kickChip(), t, v); s.kickAt(t); });
  pattern(s, "....x.......x...", 16, (v, t) => s.add("drums", nk(0.15, 1500, 0.5), t, v));
  pattern(s, "x.x.x.x.x.x.x.xo", 16, (v, t) => s.add("drums", nk(0.04, 7000, 0.3), t, v));
  return s.render(
    { bass: { level: -22 }, arp: { level: -25, delay: 0.2 }, lead: { level: -19, verb: 0.08, delay: 0.15 }, drums: { level: -21 } },
    { verb: { size: 0.4, damp: 0.5, gain: 0.6 }, delay: { time: s.spb * 0.75, feedback: 0.25, lp: 6000 }, master: { tapeDrive: 1.05, air: 0, target: -16 } },
  );
}

// ---------------------------------------------------------------- stingers

function podcastIntro(rng) {
  const s = new Song({ bpm: 120, bars: 3, loop: false, tail: 3.2, length: 3.4 });
  // rising pluck arpeggio over two beats, then the downbeat hit and a short motif
  const up = notes("C4 E4 G4 C5 E5 G5 C6 E6");
  up.forEach((m, i) => s.add("arp", synth(rng, mtof(m), s.spb * 0.2, { wave: "saw", cutoff: 800, envAmt: 4500, fdecay: 0.06, decay: 0.1, sustain: 0.2, vel: 0.35 + i * 0.04, detune: 8 }), s.at(0, 0, i), 1, (i % 2 ? 0.3 : -0.3)));
  const r = white(ns(1), rng);
  svf(r, "bp", (i) => 500 * 14 ** (i / ns(1)), 1.5);
  for (let i = 0; i < r.length; i++) r[i] *= (i / r.length) ** 2 * 0.25;
  s.add("fx", r, 0);
  const hit = s.at(0, 2);
  s.add("drums", kick(rng, { f0: 170, f1: 45, decay: 0.8, click: 0.5, drive: 2.5 }), hit, 1);
  const crash = white(ns(2.5), rng);
  eq(crash, "hp", 4000, 0.7);
  for (let i = 0; i < crash.length; i++) crash[i] *= Math.exp(-i / SR / 0.6) * 0.25;
  s.add("drums", crash, hit, 0.6, 0.2);
  chord(s, rng, "keys", notes("C3 G3 C4 E4 G4 C5"), hit, 2.6, (f, dur, vel) => piano(rng, f, dur, { vel }), { vel: 0.65, strum: 0.008 });
  s.addStereo("pad", pad(rng, notes("C4 E4 G4 B4").map(mtof), 2.4, { vel: 0.5, voices: 5, cutoff: 2200, attack: 0.15, release: 1.2 }), hit);
  [["G5", 2.5], ["E5", 3], ["G5", 3.5], ["C6", 4]].forEach(([n, beat], i) => s.add("lead", bell(rng, mtof(note(n)), s.spb * (i === 3 ? 2 : 0.4), { ratio: 3.5, index: 1.4, decay: i === 3 ? 1.6 : 0.6, vel: 0.55 }), s.at(0, beat), 1, 0.1));
  s.add("bass", bass(rng, mtof(note("C2")), 2.2, { cutoff: 300, envAmt: 600, saw: 0.3, sub: 1, vel: 0.8, release: 0.6 }), hit);
  return s.render(
    { arp: { level: -24, delay: 0.3, verb: 0.2 }, fx: { level: -28, verb: 0.3 }, drums: { level: -18, verb: 0.2 }, keys: { level: -20, verb: 0.35 }, pad: { level: -25, verb: 0.4 }, lead: { level: -22, verb: 0.4, delay: 0.25 }, bass: { level: -23 } },
    { verb: { size: 0.85, damp: 0.45, gain: 0.85 }, delay: { time: s.spb * 0.75, feedback: 0.3, lp: 5000 }, master: { tapeDrive: 1.2, air: 1, target: -16, fadeOut: 0.8 } },
  );
}

function podcastOutro(rng) {
  const s = new Song({ bpm: 90, bars: 3, loop: false, tail: 3.5, length: 4.6 });
  const prog = [notes("F3 A3 C4 E4 G4"), notes("E3 G3 B3 D4"), notes("D3 F3 A3 C4 E4"), notes("C3 E3 G3 B3 D4")];
  const roots = notes("F2 E2 D2 C2");
  prog.forEach((ch, i) => {
    const t = s.at(0, i * 2) * 1;
    const dur = i === 3 ? 3.5 : s.spb * 2;
    chord(s, rng, "keys", ch, t, dur, (f, dd, vel) => epiano(rng, f, dd, { vel, bright: 1.2 }), { vel: i === 3 ? 0.6 : 0.5, strum: 0.02 });
    s.add("bass", bass(rng, mtof(roots[i]), dur, { cutoff: 350, envAmt: 300, saw: 0.2, sub: 1, vel: 0.7, release: i === 3 ? 0.8 : 0.1 }), t);
  });
  const d = kit(s, rng, { kickOpts: { f0: 120, f1: 50, decay: 0.4, click: 0.1 }, snareOpts: { decay: 0.16, bright: 6000 } });
  d.kick(1, "x.....x...x.....", 0.7);
  d.snare(1, "....x.......x...", 0.5);
  d.hat(1, "x.x.x.x.x.x.x.x.", 0.25);
  s.add("drums", kick(rng, { f0: 120, f1: 50, decay: 0.5, click: 0.1 }), s.at(0, 6), 0.7);
  s.add("lead", bell(rng, mtof(note("E5")), 2, { ratio: 1, index: 1, decay: 2.2, vel: 0.45 }), s.at(0, 6.5), 1, 0.2);
  s.add("lead", bell(rng, mtof(note("G5")), 2, { ratio: 1, index: 1, decay: 2.2, vel: 0.4 }), s.at(0, 7), 1, -0.2);
  eqAll(s.bus("keys"), "lp", 7500, 0.7);
  return s.render(
    { keys: { level: -18, verb: 0.4, chorus: { rate: 0.6, depth: 0.002, mix: 0.35 } }, bass: { level: -22 }, drums: { level: -22, verb: 0.1 }, lead: { level: -24, verb: 0.5, delay: 0.3 } },
    { verb: { size: 0.85, damp: 0.55, gain: 0.85 }, delay: { time: s.spb * 0.75, feedback: 0.35, lp: 3500 }, master: { tapeDrive: 1.4, air: 1, target: -16, fadeOut: 1.5 } },
  );
}

function logoSting(rng) {
  const s = new Song({ bpm: 120, bars: 1, loop: false, tail: 2.6, length: 0.6 });
  ["G5", "C6", "E6", "G6"].forEach((n, i) => s.add("lead", bell(rng, mtof(note(n)), 0.3, { ratio: 4, index: 1.5, decay: 1.1, vel: 0.5 + i * 0.05 }), i * 0.08, 1, (i - 1.5) * 0.3));
  chord(s, rng, "keys", notes("C4 G4 C5 E5"), 0.24, 1.6, (f, dur, vel) => piano(rng, f, dur, { vel }), { vel: 0.6, strum: 0.006 });
  s.addStereo("pad", pad(rng, notes("C4 E4 G4").map(mtof), 1.2, { vel: 0.4, voices: 5, cutoff: 2500, attack: 0.1, release: 1 }), 0.24);
  s.add("drums", kick(rng, { f0: 160, f1: 50, decay: 0.4, click: 0.3 }), 0.24, 0.7);
  return s.render(
    { lead: { level: -19, verb: 0.4, delay: 0.3 }, keys: { level: -20, verb: 0.3 }, pad: { level: -25, verb: 0.4 }, drums: { level: -22, verb: 0.1 } },
    { verb: { size: 0.8, damp: 0.45, gain: 0.9 }, delay: { time: 0.1875, feedback: 0.3, lp: 6000 }, master: { tapeDrive: 1.15, air: 1, target: -16, fadeOut: 0.8 } },
  );
}

// ---------------------------------------------------------------- definitions

export const musicDefs = [
  { id: "lofi-sunday-morning", name: "Sunday Morning (lo-fi)", category: "chill", bpm: 78, key: "F major", loop: true, tags: ["lofi", "chill", "study", "rhodes", "hip hop", "relaxed", "vlog"], render: lofiSunday },
  { id: "lofi-rainy-window", name: "Rainy Window (lo-fi)", category: "chill", bpm: 72, key: "A minor", loop: true, tags: ["lofi", "rain", "piano", "sad", "study", "calm", "night"], render: lofiRain },
  { id: "pop-sunrise", name: "Sunrise Pop", category: "upbeat", bpm: 120, key: "C major", loop: true, tags: ["pop", "upbeat", "happy", "dance", "energetic", "youtube", "commercial"], render: popSunrise },
  { id: "corporate-bright-ideas", name: "Bright Ideas (corporate)", category: "upbeat", bpm: 116, key: "D major", loop: true, tags: ["corporate", "business", "presentation", "positive", "explainer", "piano"], render: corporateBright },
  { id: "funky-groove", name: "Funky Groove", category: "upbeat", bpm: 104, key: "E dorian", loop: true, tags: ["funk", "groove", "bass", "clav", "retro", "fun"], render: funkyGroove },
  { id: "happy-ukulele", name: "Happy Ukulele", category: "upbeat", bpm: 110, key: "C major", loop: true, tags: ["ukulele", "happy", "acoustic", "kids", "sunny", "cheerful", "vlog"], render: happyUkulele },
  { id: "cinematic-horizon", name: "Horizon (cinematic)", category: "cinematic", bpm: 70, key: "D minor", loop: true, tags: ["cinematic", "epic", "trailer", "drums", "pads", "emotional", "documentary"], render: cinematicHorizon },
  { id: "ambient-drift", name: "Drift (ambient)", category: "cinematic", bpm: 60, key: "E lydian", loop: true, tags: ["ambient", "pad", "meditation", "calm", "space", "background", "relaxing"], render: ambientDrift },
  { id: "inspiring-piano", name: "Inspiring Piano", category: "cinematic", bpm: 90, key: "G major", loop: true, tags: ["piano", "inspiring", "motivational", "arpeggio", "hopeful", "emotional"], render: inspiringPiano },
  { id: "news-tension", name: "Breaking News (tension)", category: "cinematic", bpm: 100, key: "C minor", loop: true, tags: ["news", "tension", "suspense", "urgent", "documentary", "ostinato"], render: newsTension },
  { id: "tech-minimal-pulse", name: "Minimal Pulse (tech)", category: "electronic", bpm: 124, key: "A minor", loop: true, tags: ["tech", "minimal", "electronic", "house", "startup", "product", "futuristic"], render: techPulse },
  { id: "pixel-adventure", name: "Pixel Adventure (8-bit)", category: "electronic", bpm: 140, key: "A minor", loop: true, tags: ["8-bit", "chiptune", "game", "retro", "pixel", "arcade"], render: pixelAdventure },
  { id: "podcast-intro-sting", name: "Podcast intro sting", category: "stingers", bpm: 120, key: "C major", loop: false, tags: ["podcast", "intro", "sting", "opener", "jingle", "logo"], render: podcastIntro },
  { id: "podcast-outro", name: "Podcast outro", category: "stingers", bpm: 90, key: "F major", loop: false, tags: ["podcast", "outro", "ending", "closing", "jingle", "chill"], render: podcastOutro },
  { id: "logo-sting", name: "Logo sting", category: "stingers", bpm: 120, key: "C major", loop: false, tags: ["logo", "sting", "reveal", "brand", "short", "jingle"], render: logoSting },
].map((d) => ({ kind: "music", ...d }));

void scale;
void stereo;
