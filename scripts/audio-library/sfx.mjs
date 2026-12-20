/**
 * Sound effects. Every `render(rng)` returns an array of channels (1 = mono, 2 = stereo).
 * generate.mjs removes DC, fades the edges and normalises (peak or LUFS) afterwards.
 */
import { SR, TAU, Osc, SVF, mono, stereo, ns, white, pink, brown, svf, eq, eqAll, mixIn, mixStereo, reverb, pingPong, saturate, mtof, note, clamp, wrapLoop, loopWindow, scale } from "./dsp.mjs";
import { bell, marimba, chip, brassStab, kick, tom, synth, piano, pluck } from "./instruments.mjs";

// ---------------------------------------------------------------- helpers

/** Mono → stereo with a touch of reverb. */
function withVerb(m, { wet = 0.25, size = 0.6, damp = 0.5, tail = 0.6, predelay = 0.01, lp = 8000, hp = 300 } = {}) {
  const len = m.length + ns(tail);
  const dry = stereo(len);
  mixIn(dry, m, 0, 1, 0);
  const w = reverb(dry, { size, damp, predelay, lp, hp });
  mixStereo(dry, w, 0, wet);
  return dry;
}
function stereoVerb(st, opts = {}) {
  const { wet = 0.3, tail = 1, ...rest } = opts;
  const len = st[0].length + ns(tail);
  const dry = stereo(len);
  mixStereo(dry, st, 0, 1);
  const w = reverb(dry, { size: 0.75, damp: 0.45, ...rest });
  mixStereo(dry, w, 0, wet);
  return dry;
}
const seq = (len) => mono(ns(len));
const place = (dst, src, t, g = 1) => {
  const o = ns(t);
  for (let i = 0; i < src.length && i + o < dst.length; i++) dst[i + o] += src[i] * g;
};

/** Noise band sweep: centre `fc(t01)` Hz, amplitude `amp(t01)`, stereo pan `pan(t01)`. */
function noiseSweep(rng, dur, { fc, q = 1.2, amp, pan = () => 0, hp = 80, color = "white", tone = null }) {
  const len = ns(dur);
  const nL = color === "pink" ? pink(len, rng) : white(len, rng);
  const nR = color === "pink" ? pink(len, rng) : white(len, rng);
  const out = stereo(len);
  const fl = new SVF(), fr = new SVF();
  const o = new Osc(0);
  for (let i = 0; i < len; i++) {
    const u = i / len;
    if ((i & 15) === 0) {
      const f = fc(u);
      fl.set(f, typeof q === "function" ? q(u) : q);
      fr.set(f * 1.07, typeof q === "function" ? q(u) : q);
    }
    const a = amp(u);
    const p = pan(u);
    let l = fl.run(nL[i]) , r = fr.run(nR[i]);
    if (tone) {
      const s = o.sine(tone.f(u)) * tone.amp(u);
      l += s; r += s;
    }
    out[0][i] = l * a * Math.min(1, 1 - p);
    out[1][i] = r * a * Math.min(1, 1 + p);
  }
  eqAll(out, "hp", hp, 0.7);
  return out;
}
const bellCurve = (peakAt, sharp = 2) => (u) => (u < peakAt ? (u / peakAt) ** sharp : ((1 - u) / (1 - peakAt)) ** (sharp * 0.8));
const expMap = (a, b) => (u) => a * (b / a) ** clamp(u, 0, 1);

/** Pitch-glide oscillator voice. */
function glide(rng, dur, f, { wave = "sine", amp = () => 1, pw = 0.5, lp = 0 } = {}) {
  const len = ns(dur);
  const b = mono(len);
  const o = new Osc(0);
  const flt = lp ? new SVF() : null;
  if (flt) flt.set(lp, 0.7);
  for (let i = 0; i < len; i++) {
    const u = i / len;
    const fr = f(u, i / SR);
    let s = wave === "sine" ? o.sine(fr) : wave === "tri" ? o.tri(fr) : wave === "square" ? o.square(fr, pw) : o.saw(fr);
    if (flt) s = flt.run(s);
    b[i] = s * amp(u, i / SR);
  }
  return b;
}

/** Ambience loop: render(len) of L + X seconds; continuous layers crossfaded, events wrapped. */
function ambLoop(L, X, renderCont, renderEvents) {
  const N = ns(L), Xn = ns(X);
  const cont = renderCont(N + Xn);
  loopWindow(cont, N, Xn);
  let out = wrapLoop(cont, N);
  if (renderEvents) {
    const ev = renderEvents(N, N + ns(3));
    const w = wrapLoop(ev, N);
    for (let c = 0; c < 2; c++) for (let i = 0; i < N; i++) out[c][i] += w[c][i];
  }
  return out;
}

/** Periodic slow modulator over a loop of L seconds: sum of sines with whole cycles. */
function slowMod(rng, L, cycles = [1, 2, 3, 5]) {
  const parts = cycles.map((c) => ({ w: (TAU * c) / L, ph: rng() * TAU, a: rng() * 0.5 + 0.5 }));
  const sum = parts.reduce((a, p) => a + p.a, 0);
  return (t) => 0.5 + 0.5 * parts.reduce((a, p) => a + p.a * Math.sin(p.w * t + p.ph), 0) / sum;
}

// ---------------------------------------------------------------- UI

const ui = [
  {
    id: "click-soft", name: "Soft click", tags: ["click", "button", "tap", "interface", "subtle"],
    render: (rng) => {
      const b = seq(0.05);
      const n = white(b.length, rng);
      eq(n, "bp", 3200, 1.5);
      for (let i = 0; i < b.length; i++) {
        const t = i / SR;
        b[i] = (n[i] * 0.6 + Math.sin(TAU * 1900 * t) * 0.7) * Math.exp(-t / 0.0035) + Math.sin(TAU * 420 * t) * 0.3 * Math.exp(-t / 0.008);
      }
      return [b];
    },
  },
  {
    id: "click-crisp", name: "Crisp click", tags: ["click", "button", "mouse", "interface"],
    render: (rng) => {
      const b = seq(0.04);
      const n = white(b.length, rng);
      eq(n, "hp", 2500, 0.7);
      for (let i = 0; i < b.length; i++) {
        const t = i / SR;
        b[i] = n[i] * Math.exp(-t / 0.0018) + Math.sin(TAU * 3100 * t) * 0.5 * Math.exp(-t / 0.004);
      }
      return [b];
    },
  },
  {
    id: "tap-wood", name: "Wooden tap", tags: ["tap", "knock", "button", "wood", "interface"],
    render: (rng) => [marimba(rng, 880, { vel: 1, decay: 0.07 }).subarray(0, ns(0.2))],
  },
  {
    id: "toggle-on", name: "Toggle on", tags: ["switch", "toggle", "on", "interface"],
    render: (rng) => {
      const b = seq(0.16);
      place(b, marimba(rng, 1046.5, { vel: 0.8, decay: 0.05 }), 0);
      place(b, marimba(rng, 1568, { vel: 1, decay: 0.06 }), 0.055);
      return [b];
    },
  },
  {
    id: "toggle-off", name: "Toggle off", tags: ["switch", "toggle", "off", "interface"],
    render: (rng) => {
      const b = seq(0.16);
      place(b, marimba(rng, 1568, { vel: 0.8, decay: 0.05 }), 0);
      place(b, marimba(rng, 1046.5, { vel: 0.9, decay: 0.06 }), 0.055);
      return [b];
    },
  },
  {
    id: "pop-bubble", name: "Pop", tags: ["pop", "bubble", "interface", "cute"],
    render: () => [glide(null, 0.09, (u) => 320 + 900 * Math.min(1, u * 3), { amp: (u, t) => Math.min(1, t / 0.002) * Math.exp(-t / 0.022) })],
  },
  {
    id: "success-chime", name: "Success chime", tags: ["success", "done", "complete", "positive", "chime", "notification"],
    render: (rng) => {
      const b = seq(1.1);
      ["C6", "E6", "G6", "C7"].forEach((n, k) => place(b, bell(rng, mtof(note(n)), 0.4, { ratio: 4, index: 1.2, decay: 0.5, vel: 0.7 + k * 0.08 }), k * 0.07));
      return withVerb(b, { wet: 0.35, size: 0.65, tail: 0.8 });
    },
  },
  {
    id: "error-buzz", name: "Error tone", tags: ["error", "wrong", "fail", "denied", "negative", "alert"],
    render: (rng) => {
      const b = seq(0.42);
      const tone = (f, at) => place(b, synth(rng, f, 0.12, { wave: "square", cutoff: 900, envAmt: 600, q: 0.8, decay: 0.2, sustain: 0.7, release: 0.05, vel: 0.6 }), at);
      tone(mtof(note("E4")), 0);
      tone(mtof(note("Bb3")), 0.16);
      return withVerb(b, { wet: 0.15, tail: 0.3 });
    },
  },
  {
    id: "notification-ding", name: "Notification ding", tags: ["notification", "ding", "alert", "bell", "message"],
    render: (rng) => {
      const b = seq(1.6);
      place(b, bell(rng, mtof(note("A5")), 0.5, { ratio: 1.4, index: 1.6, decay: 0.9, indexDecay: 0.2, vel: 0.8 }), 0);
      place(b, bell(rng, mtof(note("E6")), 0.5, { ratio: 3.01, index: 0.8, decay: 0.6, vel: 0.35 }), 0);
      return withVerb(b, { wet: 0.3, tail: 0.6 });
    },
  },
  {
    id: "notification-bubble", name: "Bubbly notification", tags: ["notification", "message", "bubble", "chat", "friendly"],
    render: (rng) => {
      const b = seq(0.6);
      place(b, marimba(rng, mtof(note("G5")), { vel: 0.8, decay: 0.12 }), 0);
      place(b, marimba(rng, mtof(note("D6")), { vel: 1, decay: 0.18 }), 0.09);
      return withVerb(b, { wet: 0.25, tail: 0.5 });
    },
  },
  {
    id: "message-sent", name: "Message sent", tags: ["send", "message", "whoop", "swoosh", "chat"],
    render: (rng) => {
      const b = glide(rng, 0.22, (u) => 380 * 3.2 ** u, { amp: (u, t) => Math.min(1, t / 0.01) * (1 - u) ** 1.5 });
      const n = noiseSweep(rng, 0.22, { fc: expMap(1200, 6000), amp: (u) => 0.18 * Math.sin(Math.PI * u), q: 1 });
      const out = stereo(b.length);
      mixIn(out, b, 0, 0.8, 0);
      mixStereo(out, n, 0, 1);
      return stereoVerb(out, { wet: 0.2, tail: 0.4 });
    },
  },
  {
    id: "message-received", name: "Message received", tags: ["message", "receive", "incoming", "chat", "notification"],
    render: (rng) => {
      const b = seq(0.7);
      place(b, bell(rng, mtof(note("E6")), 0.12, { ratio: 2, index: 0.9, decay: 0.25, vel: 0.7 }), 0);
      place(b, bell(rng, mtof(note("B5")), 0.2, { ratio: 2, index: 0.9, decay: 0.35, vel: 0.8 }), 0.11);
      return withVerb(b, { wet: 0.25, tail: 0.5 });
    },
  },
  {
    id: "hover-tick", name: "Hover tick", tags: ["tick", "hover", "scroll", "interface", "subtle"],
    render: () => {
      const b = seq(0.03);
      for (let i = 0; i < b.length; i++) {
        const t = i / SR;
        b[i] = Math.sin(TAU * 5200 * t) * Math.exp(-t / 0.0016) + Math.sin(TAU * 2600 * t) * 0.4 * Math.exp(-t / 0.003);
      }
      return [b];
    },
  },
  {
    id: "delete-swipe", name: "Delete swipe", tags: ["delete", "trash", "remove", "swipe", "interface"],
    render: (rng) => {
      const n = noiseSweep(rng, 0.3, { fc: expMap(5000, 700), amp: bellCurve(0.25, 1.5), q: 1.4, pan: (u) => 0.6 * u - 0.3 });
      const thud = glide(rng, 0.12, (u) => 170 - 70 * u, { amp: (u, t) => Math.exp(-t / 0.03) * Math.min(1, t / 0.002) });
      mixIn(n, thud, ns(0.2), 0.35, 0);
      return n;
    },
  },
].map((d) => ({ ...d, category: "ui" }));

// ---------------------------------------------------------------- transitions

function whoosh(rng, dur, { lo = 250, hi = 3500, peakAt = 0.55, panW = 0.8, tone = false } = {}) {
  const fc = (u) => lo * (hi / lo) ** Math.sin(Math.PI * clamp(u / (peakAt * 2), 0, 1) * (u < peakAt ? 1 : 1)) ** 1;
  const st = noiseSweep(rng, dur, {
    fc: (u) => (u < peakAt ? lo * (hi / lo) ** (u / peakAt) : hi * (lo * 1.5 / hi) ** ((u - peakAt) / (1 - peakAt))),
    q: (u) => 0.9 + 1.2 * Math.sin(Math.PI * u),
    amp: bellCurve(peakAt, 2.2),
    pan: (u) => panW * (u * 2 - 1),
    color: "pink",
    tone: tone ? { f: (u) => 90 * (u < peakAt ? 2 ** (u / peakAt) : 2 ** ((1 - u) / (1 - peakAt))), amp: (u) => 0.25 * bellCurve(peakAt, 2)(u) } : null,
  });
  void fc;
  return stereoVerb(st, { wet: 0.18, tail: Math.min(1, dur), size: 0.55 });
}

function riser(rng, dur) {
  const st = noiseSweep(rng, dur, {
    fc: (u) => 250 * (9000 / 250) ** (u ** 1.6),
    q: (u) => 1.2 + 2.5 * u,
    amp: (u) => 0.08 + 0.92 * u ** 2.2,
    pan: () => 0,
    color: "white",
  });
  // rising detuned saw tone underneath (two octaves up over the length)
  const len = st[0].length;
  const oscs = [new Osc(rng()), new Osc(rng()), new Osc(rng())];
  const fl = new SVF();
  const tone = mono(len);
  for (let i = 0; i < len; i++) {
    const u = i / len;
    const f = 110 * 4 ** (u ** 1.3);
    if ((i & 15) === 0) fl.set(300 + 5000 * u ** 2, 1.5);
    const s = oscs[0].saw(f) + oscs[1].saw(f * 1.006) + oscs[2].saw(f * 0.994);
    const trem = 1 - 0.35 * (0.5 + 0.5 * Math.sin(TAU * (2 + 14 * u ** 2) * (i / SR)));
    tone[i] = fl.run(s) * 0.12 * u ** 1.8 * trem;
  }
  mixIn(st, tone, 0, 1, 0);
  const out = stereoVerb(st, { wet: 0.35, tail: 0.01, size: 0.8 });
  // end at the peak with a quick fade
  const f = ns(0.02);
  for (const c of out) for (let i = 0; i < f; i++) c[c.length - 1 - i] *= i / f;
  return out;
}

function downlifter(rng, dur) {
  const st = noiseSweep(rng, dur, {
    fc: (u) => 8000 * (180 / 8000) ** (u ** 0.7),
    q: (u) => 2.2 - 1.2 * u,
    amp: (u) => Math.min(1, u / 0.01) * (1 - u) ** 1.6,
    color: "white",
  });
  const sub = glide(rng, dur, (u) => 140 * (35 / 140) ** u, { amp: (u, t) => Math.min(1, t / 0.01) * (1 - u) ** 2 * 0.6 });
  mixIn(st, sub, 0, 1, 0);
  return stereoVerb(st, { wet: 0.3, tail: 0.8, size: 0.8 });
}

function impact(rng, { dur = 2.2, sub = 55, body = 1, metal = 0, verb = 0.45, size = 0.85 } = {}) {
  const len = ns(dur);
  const m = mono(len);
  const k = kick(rng, { f0: sub * 3.2, f1: sub * 0.62, pitchTau: 0.06, decay: dur * 0.7, click: 0.5, drive: 3 });
  place(m, k, 0, 1);
  const n = white(len, rng);
  eq(n, "lp", 2500, 0.7);
  for (let i = 0; i < len; i++) n[i] *= Math.exp(-i / SR / 0.09) * 0.7 * body;
  place(m, n, 0);
  if (metal) {
    const b = bell(rng, 187, 0.5, { ratio: 2.76, index: 4, decay: dur * 0.4, indexDecay: 0.2, vel: 0.5 * metal });
    place(m, b, 0);
    const b2 = bell(rng, 311, 0.5, { ratio: 1.41, index: 3, decay: dur * 0.3, indexDecay: 0.15, vel: 0.35 * metal });
    place(m, b2, 0);
  }
  saturate(m, 1.8);
  const out = withVerb(m, { wet: verb, size, damp: 0.55, tail: 1.2, hp: 150, lp: 5000 });
  return out;
}

function reverseSwell(rng, dur) {
  // a chord + noise hit drenched in reverb, reversed
  const len = ns(dur + 0.3);
  const m = mono(len);
  for (const n of ["A3", "E4", "A4", "C#5", "E5"]) place(m, piano(rng, mtof(note(n)), 0.4, { vel: 0.9 }), 0.02, 0.6);
  const nz = white(ns(0.3), rng);
  eq(nz, "bp", 3000, 0.8);
  for (let i = 0; i < nz.length; i++) nz[i] *= Math.exp(-i / SR / 0.05) * 0.5;
  place(m, nz, 0.02);
  const dry = stereo(len);
  mixIn(dry, m, 0, 1, 0);
  const w = reverb(dry, { size: 0.93, damp: 0.35, predelay: 0.02, hp: 200 });
  const st = stereo(len);
  mixStereo(st, dry, 0, 0.25);
  mixStereo(st, w, 0, 1.6);
  const out = st.map((c) => Float32Array.from(c).reverse().subarray(ns(0.3) * 0));
  // gentle fade-in from silence, abrupt-but-clean end
  const n = out[0].length;
  for (const c of out) for (let i = 0; i < n; i++) c[i] *= Math.min(1, (i / n) * 1.5) ** 1.5;
  return out.map((c) => c.subarray(c.length - ns(dur)));
}

const transitions = [
  { id: "whoosh-short", name: "Whoosh (short)", tags: ["whoosh", "swoosh", "transition", "fast", "swipe"], render: (rng) => whoosh(rng, 0.45, { lo: 400, hi: 5000, peakAt: 0.5 }) },
  { id: "whoosh-medium", name: "Whoosh (medium)", tags: ["whoosh", "transition", "pass by", "air"], render: (rng) => whoosh(rng, 0.9, { lo: 300, hi: 4000, peakAt: 0.55 }) },
  { id: "whoosh-long", name: "Whoosh (long)", tags: ["whoosh", "transition", "slow", "air", "cinematic"], render: (rng) => whoosh(rng, 1.8, { lo: 200, hi: 3000, peakAt: 0.6, tone: true }) },
  { id: "swoosh-fast", name: "Fast swoosh", tags: ["swoosh", "swish", "transition", "fast", "slide"], render: (rng) => whoosh(rng, 0.3, { lo: 900, hi: 7000, peakAt: 0.35, panW: 1 }) },
  { id: "whoosh-deep", name: "Deep whoosh", tags: ["whoosh", "transition", "deep", "low", "cinematic"], render: (rng) => whoosh(rng, 1.3, { lo: 120, hi: 1400, peakAt: 0.5, tone: true }) },
  { id: "riser-2s", name: "Riser (2 s)", tags: ["riser", "build up", "transition", "tension", "uplifter"], render: (rng) => riser(rng, 2) },
  { id: "riser-4s", name: "Riser (4 s)", tags: ["riser", "build up", "transition", "tension", "uplifter"], render: (rng) => riser(rng, 4) },
  { id: "riser-8s", name: "Riser (8 s)", maxSec: 8.1, tags: ["riser", "build up", "transition", "tension", "cinematic"], render: (rng) => riser(rng, 8) },
  { id: "reverse-swell", name: "Reverse swell", tags: ["reverse", "swell", "transition", "suck back", "cinematic"], render: (rng) => reverseSwell(rng, 2.5) },
  { id: "downlifter-2s", name: "Downlifter (2 s)", tags: ["downlifter", "fall", "transition", "drop", "sweep down"], render: (rng) => downlifter(rng, 2) },
  { id: "downlifter-4s", name: "Downlifter (4 s)", tags: ["downlifter", "fall", "transition", "cinematic"], render: (rng) => downlifter(rng, 4) },
  { id: "impact-boom", name: "Boom impact", tags: ["boom", "impact", "hit", "bass", "cinematic", "trailer"], render: (rng) => impact(rng, { dur: 3, sub: 50 }) },
  { id: "impact-punch", name: "Punchy hit", tags: ["hit", "impact", "punch", "logo", "short"], render: (rng) => impact(rng, { dur: 1, sub: 70, verb: 0.2, size: 0.5 }) },
  { id: "impact-cinematic", name: "Cinematic hit", tags: ["impact", "trailer", "hit", "metal", "cinematic", "dramatic"], render: (rng) => impact(rng, { dur: 4, sub: 45, metal: 1, verb: 0.6, size: 0.92 }) },
  {
    id: "braam", name: "Braam (lite)", tags: ["braam", "brass", "trailer", "cinematic", "dramatic", "horn"],
    render: (rng) => {
      const st = brassStab(rng, [mtof(note("A1")), mtof(note("A2")), mtof(note("E3")), mtof(note("A3"))], 2.4, { open: 2200, closed: 220, attack: 0.25 });
      const len = st[0].length;
      const hit = impact(rng, { dur: len / SR, sub: 48, verb: 0.2 });
      mixStereo(st, hit, 0, 0.5);
      return stereoVerb(st, { wet: 0.4, tail: 1.5, size: 0.9, damp: 0.6, lp: 4000 });
    },
  },
  {
    id: "sub-drop", name: "Sub drop", tags: ["sub drop", "bass drop", "low", "transition", "808"],
    render: (rng) => [glide(rng, 2, (u) => 95 * (28 / 95) ** (u ** 0.6), { amp: (u, t) => Math.min(1, t / 0.005) * Math.exp(-t / 0.7) }).map((v) => Math.tanh(v * 1.6))],
  },
  {
    id: "transition-sweep", name: "Filter sweep", tags: ["sweep", "transition", "filter", "noise", "edm"],
    render: (rng) => noiseSweep(rng, 1.6, { fc: (u) => 300 * (7000 / 300) ** Math.sin(Math.PI * u), q: 3, amp: (u) => Math.sin(Math.PI * u) ** 1.2, pan: (u) => 0.7 * Math.sin(TAU * u) }),
  },
].map((d) => ({ ...d, category: "transitions" }));

// ---------------------------------------------------------------- cartoon

const cartoon = [
  {
    id: "boing", name: "Boing", tags: ["boing", "spring", "bounce", "cartoon", "funny"],
    render: (rng) => {
      const b = glide(rng, 0.9, (u, t) => 150 * (1 + 0.6 * u) * 2 ** (0.55 * Math.sin(TAU * 13 * t) * Math.exp(-t / 0.4)), { wave: "square", pw: 0.35, lp: 1400, amp: (u, t) => Math.min(1, t / 0.003) * Math.exp(-t / 0.3) });
      eq(b, "peak", 700, 1.5, 6);
      return withVerb(b, { wet: 0.12, tail: 0.3 });
    },
  },
  {
    id: "slide-whistle-up", name: "Slide whistle up", tags: ["slide whistle", "up", "cartoon", "funny", "rise"],
    render: (rng) => whistle(rng, 0.8, (u) => 520 * 3 ** (u ** 0.9)),
  },
  {
    id: "slide-whistle-down", name: "Slide whistle down", tags: ["slide whistle", "down", "cartoon", "funny", "fall"],
    render: (rng) => whistle(rng, 0.9, (u) => 1600 * (1 / 3.2) ** (u ** 0.9)),
  },
  {
    id: "bubbles", name: "Bubble pops", tags: ["bubbles", "pop", "water", "cartoon", "cute"],
    render: (rng) => {
      const out = stereo(ns(1.6));
      for (let k = 0; k < 14; k++) {
        const t = rng() * 1.3;
        const f0 = rng.range(500, 1500);
        const d = rng.range(0.015, 0.04);
        const b = glide(rng, d * 5, (u, tt) => f0 * (1 + 6 * tt), { amp: (u, tt) => Math.min(1, tt / 0.0015) * Math.exp(-tt / d) });
        mixIn(out, b, ns(t), rng.range(0.4, 1), rng.bi() * 0.7);
      }
      return stereoVerb(out, { wet: 0.15, tail: 0.3 });
    },
  },
  {
    id: "cartoon-zip", name: "Zip away", tags: ["zip", "run", "dash", "cartoon", "fast"],
    render: (rng) => {
      const b = glide(rng, 0.35, (u, t) => 300 * 8 ** u * (1 + 0.08 * Math.sin(TAU * 40 * t)), { wave: "tri", amp: (u) => Math.sin(Math.PI * u) ** 0.5 * (1 - u * 0.5) });
      const out = stereo(b.length);
      mixIn(out, b, 0, 0.8, 0);
      mixStereo(out, noiseSweep(rng, 0.35, { fc: expMap(1500, 9000), amp: (u) => 0.25 * Math.sin(Math.PI * u), pan: (u) => u * 1.6 - 0.8 }), 0, 1);
      return out;
    },
  },
  {
    id: "wobble", name: "Wobble", tags: ["wobble", "jelly", "cartoon", "funny", "wiggle"],
    render: (rng) => {
      const b = glide(rng, 1, (u, t) => 260 * 2 ** (0.3 * Math.sin(TAU * (9 - 4 * u) * t)), { wave: "saw", lp: 1800, amp: (u, t) => Math.min(1, t / 0.01) * (1 - u) ** 1.3 });
      eq(b, "peak", 900, 2, 5);
      return [b];
    },
  },
  {
    id: "toy-squeak", name: "Toy squeak", tags: ["squeak", "toy", "rubber", "cartoon", "cute"],
    render: (rng) => {
      const b = seq(0.5);
      const sq = (t0, d, f) => place(b, glide(rng, d, (u, t) => f * (1 + 0.25 * Math.sin(Math.PI * u)) * (1 + 0.03 * Math.sin(TAU * 32 * t)), { wave: "saw", lp: 3500, amp: (u) => Math.sin(Math.PI * u) ** 0.7 }), t0);
      sq(0, 0.16, 1500);
      sq(0.2, 0.22, 1300);
      eq(b, "bp", 2000, 0.8);
      return [b];
    },
  },
].map((d) => ({ ...d, category: "cartoon" }));

function whistle(rng, dur, f) {
  const b = glide(rng, dur, (u, t) => f(u) * (1 + 0.012 * Math.sin(TAU * 6 * t)), { amp: (u, t) => Math.min(1, t / 0.04) * Math.min(1, (1 - u) / 0.1) });
  const n = white(b.length, rng);
  svf(n, "bp", (i) => f(i / b.length), 8);
  for (let i = 0; i < b.length; i++) b[i] = b[i] * 0.85 + n[i] * 0.25 * Math.min(1, i / ns(0.04));
  return withVerb(b, { wet: 0.12, tail: 0.3 });
}

// ---------------------------------------------------------------- tech

function bitcrush(buf, steps = 16, hold = 4) {
  let h = 0;
  for (let i = 0; i < buf.length; i++) {
    if (i % hold === 0) h = Math.round(buf[i] * steps) / steps;
    buf[i] = h;
  }
  return buf;
}

const tech = [
  {
    id: "glitch-stutter", name: "Glitch stutter", tags: ["glitch", "digital", "stutter", "error", "tech"],
    render: (rng) => glitch(rng, 0.9),
  },
  {
    id: "glitch-burst", name: "Glitch burst", tags: ["glitch", "digital", "noise", "distortion", "tech"],
    render: (rng) => glitch(rng, 0.45),
  },
  {
    id: "beep-short", name: "Short beep", tags: ["beep", "tone", "censor", "alert", "tech"],
    render: () => [glide(null, 0.16, () => 1000, { amp: (u, t) => Math.min(1, t / 0.004, (0.16 - t) / 0.01) })],
  },
  {
    id: "beep-double", name: "Double beep", tags: ["beep", "confirm", "device", "tech", "alert"],
    render: () => {
      const b = seq(0.32);
      const one = glide(null, 0.09, () => 1760, { wave: "tri", amp: (u, t) => Math.min(1, t / 0.003, (0.09 - t) / 0.008) });
      place(b, one, 0);
      place(b, one, 0.15);
      return [b];
    },
  },
  {
    id: "data-scanner", name: "Data scanner", tags: ["scan", "data", "computer", "processing", "sci-fi", "tech"],
    render: (rng) => {
      const dur = 2.2;
      const out = stereo(ns(dur));
      const step = 0.045;
      for (let t = 0, k = 0; t < dur - 0.05; t += step, k++) {
        const f = rng.pick([1200, 1500, 1800, 2400, 3000, 900]);
        const b = glide(rng, step * 0.8, () => f, { wave: "square", pw: 0.5, lp: 4000, amp: (u) => Math.min(1, u * 20, (1 - u) * 20) });
        mixIn(out, b, ns(t), 0.35 * (0.6 + 0.4 * rng()), Math.sin(k * 0.7) * 0.6);
      }
      const sweep = noiseSweep(rng, dur, { fc: (u) => 2000 + 1800 * Math.sin(TAU * 2 * u), q: 6, amp: (u) => 0.25 * Math.min(1, u * 10, (1 - u) * 10) });
      mixStereo(out, sweep, 0, 1);
      return stereoVerb(out, { wet: 0.15, tail: 0.3 });
    },
  },
  {
    id: "power-up", name: "Power up", tags: ["power up", "charge", "start", "boot", "sci-fi", "tech"],
    render: (rng) => {
      const dur = 1.6;
      const len = ns(dur);
      const o1 = new Osc(0), o2 = new Osc(0.3);
      const fl = new SVF();
      const b = mono(len);
      for (let i = 0; i < len; i++) {
        const u = i / len;
        const f = 70 * 10 ** (u ** 1.4);
        if ((i & 15) === 0) fl.set(200 + 6000 * u ** 1.5, 2);
        b[i] = (fl.run(o1.saw(f) + o2.saw(f * 1.5) * 0.5) * 0.5 + o1.sine(f / 2) * 0) * Math.min(1, u * 6) * (u > 0.92 ? (1 - u) / 0.08 : 1);
      }
      return withVerb(b, { wet: 0.3, tail: 0.8 });
    },
  },
  {
    id: "power-down", name: "Power down", tags: ["power down", "shut down", "off", "tape stop", "tech"],
    render: (rng) => {
      const dur = 1.6;
      const len = ns(dur);
      const o1 = new Osc(0), o2 = new Osc(0.3);
      const fl = new SVF();
      const b = mono(len);
      for (let i = 0; i < len; i++) {
        const u = i / len;
        const f = 700 * (1 - u) ** 2.2 + 25;
        if ((i & 15) === 0) fl.set(150 + 5000 * (1 - u) ** 2, 1.5);
        b[i] = fl.run(o1.saw(f) + o2.square(f * 0.5, 0.5) * 0.5) * 0.5 * Math.min(1, u * 60) * (1 - u) ** 0.6;
      }
      return withVerb(b, { wet: 0.25, tail: 0.6 });
    },
  },
  {
    id: "keyboard-typing", name: "Keyboard typing", tags: ["typing", "keyboard", "keys", "office", "computer", "writing"],
    render: (rng) => {
      const dur = 3.2;
      const out = stereo(ns(dur));
      let t = 0.05;
      let k = 0;
      while (t < dur - 0.25) {
        const space = k % rng.int(4, 7) === 0 && k > 0;
        const key = keyClick(rng, space);
        mixIn(out, key, ns(t), space ? 0.9 : rng.range(0.55, 0.9), rng.range(-0.3, 0.3) + (space ? 0 : 0.1));
        k++;
        t += rng() < 0.12 ? rng.range(0.25, 0.4) : rng.range(0.07, 0.16);
      }
      return stereoVerb(out, { wet: 0.08, tail: 0.2, size: 0.3 });
    },
  },
  {
    id: "camera-shutter", name: "Camera shutter", tags: ["camera", "shutter", "photo", "snapshot", "click", "screenshot"],
    render: (rng) => {
      const b = seq(0.25);
      const clack = (d, f, g) => {
        const n = white(ns(0.04), rng);
        eq(n, "bp", f, 1.2);
        for (let i = 0; i < n.length; i++) {
          const t = i / SR;
          n[i] = (n[i] * 1.2 + Math.sin(TAU * f * 0.7 * t) * 0.5) * Math.exp(-t / d);
        }
        return scale(n, g);
      };
      place(b, clack(0.004, 4200, 1), 0);
      place(b, clack(0.003, 6000, 0.5), 0.012);
      place(b, clack(0.006, 2600, 0.85), 0.075);
      return withVerb(b, { wet: 0.08, size: 0.3, tail: 0.15 });
    },
  },
  {
    id: "alarm-beeps", name: "Alarm beeps", tags: ["alarm", "warning", "alert", "beep", "siren"],
    render: (rng) => {
      const b = seq(1.8);
      for (let k = 0; k < 6; k++) place(b, synth(rng, k % 2 ? 880 : 1175, 0.12, { wave: "square", cutoff: 2500, envAmt: 0, decay: 1, sustain: 1, release: 0.02, vel: 0.5 }), k * 0.28);
      return withVerb(b, { wet: 0.2, tail: 0.4 });
    },
  },
  {
    id: "sci-fi-interface", name: "Sci-fi interface", tags: ["sci-fi", "hologram", "interface", "hud", "futuristic", "tech"],
    render: (rng) => {
      const b = seq(0.7);
      const ns_ = [2093, 2637, 3136, 2349];
      ns_.forEach((f, k) => place(b, bell(rng, f, 0.05, { ratio: 1.5, index: 1.5, decay: 0.12, vel: 0.5 }), k * 0.05));
      const s = glide(rng, 0.4, (u) => 600 + 1400 * u, { wave: "sine", amp: (u, t) => 0.25 * Math.sin(Math.PI * u) * (0.5 + 0.5 * Math.sin(TAU * 30 * t)) });
      place(b, s, 0.1);
      const out = stereo(b.length + ns(0.6));
      mixIn(out, b, 0, 1, 0);
      mixStereo(out, pingPong(out, 0.11, 0.4, 6000, 500), 0, 0.5);
      return out;
    },
  },
].map((d) => ({ ...d, category: "tech" }));

function keyClick(rng, space) {
  const len = ns(0.08);
  const b = mono(len);
  const n = white(len, rng);
  eq(n, "bp", space ? 2000 : rng.range(2800, 4200), 1.4);
  const thock = space ? 140 : rng.range(180, 260);
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    b[i] = n[i] * Math.exp(-t / 0.003) * 0.9 + Math.sin(TAU * thock * t) * Math.exp(-t / (space ? 0.02 : 0.012)) * 0.6;
    // key release click
    const tr = t - (space ? 0.045 : 0.035);
    if (tr > 0) b[i] += n[(i * 7) % len] * Math.exp(-tr / 0.002) * 0.35;
  }
  return b;
}

function glitch(rng, dur) {
  const out = stereo(ns(dur));
  let t = 0;
  while (t < dur - 0.04) {
    const seg = rng.pick([0.02, 0.03, 0.045, 0.06, 0.09]);
    const kind = rng.int(0, 3);
    let b;
    if (kind === 0) b = glide(rng, seg, () => rng.pick([110, 220, 440, 880, 1760]) * rng.range(0.98, 1.02), { wave: "square", amp: () => 0.7 });
    else if (kind === 1) { b = white(ns(seg), rng); bitcrush(b, 4, rng.int(4, 30)); scale(b, 0.5); }
    else if (kind === 2) b = glide(rng, seg, (u) => 3000 * (1 - u) + 200, { wave: "saw", amp: () => 0.6 });
    else b = mono(ns(seg)); // gap
    bitcrush(b, 8, rng.int(1, 6));
    const reps = rng() < 0.35 ? rng.int(2, 4) : 1;
    for (let r = 0; r < reps && t < dur - 0.04; r++) {
      const e = Float32Array.from(b);
      const f = Math.min(40, e.length >> 1);
      for (let i = 0; i < f; i++) { e[i] *= i / f; e[e.length - 1 - i] *= i / f; }
      mixIn(out, e, ns(t), 1, rng.bi() * 0.8);
      t += seg;
    }
  }
  eqAll(out, "lp", 9000, 0.7);
  return out;
}

// ---------------------------------------------------------------- game

const game = [
  {
    id: "coin", name: "Coin pickup", tags: ["coin", "collect", "pickup", "reward", "8-bit", "game"],
    render: (rng) => {
      const b = seq(0.5);
      place(b, chip(rng, mtof(note("B5")), 0.07, { pw: 0.5, vel: 0.5 }), 0);
      place(b, chip(rng, mtof(note("E6")), 0.35, { pw: 0.5, vel: 0.5, decay: 0.12 }), 0.07);
      return [b];
    },
  },
  {
    id: "jump", name: "Jump", tags: ["jump", "hop", "platformer", "8-bit", "game"],
    render: () => [glide(null, 0.22, (u) => 260 * 3 ** (u ** 0.6), { wave: "square", pw: 0.25, amp: (u, t) => Math.min(1, t / 0.003) * (1 - u) ** 0.8 * 0.6 })],
  },
  {
    id: "laser", name: "Laser zap", tags: ["laser", "zap", "shoot", "blaster", "sci-fi", "game"],
    render: (rng) => {
      const b = glide(rng, 0.3, (u, t) => 1800 * (180 / 1800) ** (u ** 0.5) * (1 + 0.3 * Math.sin(TAU * 60 * t)), { wave: "saw", lp: 6000, amp: (u, t) => Math.min(1, t / 0.002) * (1 - u) ** 1.2 });
      return withVerb(b, { wet: 0.2, tail: 0.3 });
    },
  },
  {
    id: "level-up", name: "Level up", tags: ["level up", "win", "achievement", "8-bit", "game", "success"],
    render: (rng) => {
      const b = seq(1.2);
      ["C5", "E5", "G5", "C6", "E6", "G6", "C7"].forEach((n, k) => place(b, chip(rng, mtof(note(n)), k === 6 ? 0.4 : 0.06, { pw: 0.5, vel: 0.45, vibrato: k === 6 ? 0.01 : 0, decay: k === 6 ? 0.4 : 10 }), k * 0.065));
      const out = stereo(b.length + ns(0.6));
      mixIn(out, b, 0, 1, 0);
      mixStereo(out, pingPong(out, 0.13, 0.3, 5000, 400), 0, 0.35);
      return out;
    },
  },
  {
    id: "game-over", name: "Game over", tags: ["game over", "lose", "fail", "sad", "8-bit", "game"],
    render: (rng) => {
      const b = seq(2.2);
      [["G4", 0, 0.22], ["F#4", 0.27, 0.22], ["F4", 0.54, 0.22], ["E4", 0.81, 0.9]].forEach(([n, t, d]) => place(b, chip(rng, mtof(note(n)), d, { pw: 0.5, vel: 0.5, vibrato: d > 0.5 ? 0.02 : 0, release: 0.08, decay: d > 0.5 ? 0.9 : 10 }), t));
      eq(b, "lp", 5000, 0.7);
      return withVerb(b, { wet: 0.18, tail: 0.5 });
    },
  },
  {
    id: "power-up-item", name: "Item power-up", tags: ["power up", "bonus", "item", "upgrade", "8-bit", "game"],
    render: () => [glide(null, 0.7, (u, t) => 300 * 4 ** u * (1 + 0.08 * Math.sign(Math.sin(TAU * 24 * t))), { wave: "square", pw: 0.5, amp: (u, t) => 0.5 * Math.min(1, t / 0.005) * (u > 0.85 ? (1 - u) / 0.15 : 1) })],
  },
  {
    id: "hit-damage", name: "Hit / damage", tags: ["hit", "damage", "hurt", "punch", "8-bit", "game"],
    render: (rng) => {
      const b = seq(0.3);
      const n = white(b.length, rng);
      bitcrush(n, 6, 6);
      for (let i = 0; i < n.length; i++) n[i] *= Math.exp(-i / SR / 0.04) * 0.6;
      place(b, n, 0);
      place(b, glide(rng, 0.2, (u) => 400 * (80 / 400) ** u, { wave: "square", amp: (u) => (1 - u) * 0.5 }), 0);
      return [b];
    },
  },
  {
    id: "explosion-8bit", name: "8-bit explosion", tags: ["explosion", "blast", "boom", "8-bit", "game"],
    render: (rng) => {
      const dur = 1.3;
      const b = white(ns(dur), rng);
      let h = 0;
      for (let i = 0; i < b.length; i++) {
        const u = i / b.length;
        const hold = Math.max(1, Math.round(4 + 60 * u));
        if (i % hold === 0) h = b[i];
        b[i] = h * Math.exp(-u * 4.5) * Math.min(1, i / 60);
      }
      eq(b, "lp", 4000, 0.7);
      return withVerb(b, { wet: 0.15, tail: 0.4 });
    },
  },
  {
    id: "menu-select", name: "Menu select", tags: ["select", "menu", "confirm", "blip", "8-bit", "game"],
    render: (rng) => {
      const b = seq(0.16);
      place(b, chip(rng, mtof(note("A5")), 0.04, { pw: 0.25, vel: 0.5 }), 0);
      place(b, chip(rng, mtof(note("A6")), 0.06, { pw: 0.25, vel: 0.5 }), 0.045);
      return [b];
    },
  },
].map((d) => ({ ...d, category: "game" }));

// ---------------------------------------------------------------- ambience (seamless loops)

const AMB = 22; // seconds per loop
const XF = 3; // crossfade at the loop point

const ambience = [
  {
    id: "rain-loop", name: "Rain (loop)", tags: ["rain", "storm", "weather", "relaxing", "nature", "loop"], lufs: -22,
    render: (rng) => ambLoop(AMB, XF,
      (len) => {
        const st = [pink(len, rng), pink(len, rng)];
        eqAll(st, "hp", 350, 0.7);
        eqAll(st, "lp", 9000, 0.7);
        eqAll(st, "peak", 3500, 0.8, 3);
        const rumble = brown(len, rng);
        eq(rumble, "lp", 250, 0.7);
        mixIn(st, rumble, 0, 0.12, 0);
        eqAll(st, "hp", 60, 0.7);
        return st;
      },
      (N, len) => {
        const st = stereo(len);
        const count = Math.round((N / SR) * 260);
        for (let k = 0; k < count; k++) {
          const t = rng() * (N / SR);
          const f0 = rng.range(1400, 5500);
          const d = rng.range(0.002, 0.006);
          const drop = glide(rng, d * 6, (u, tt) => f0 * (1 + 40 * tt), { amp: (u, tt) => Math.min(1, tt / 0.0005) * Math.exp(-tt / d) });
          mixIn(st, drop, ns(t), 0.03 * rng() ** 2, rng.bi() * 0.9);
        }
        return st;
      }),
  },
  {
    id: "wind-loop", name: "Wind (loop)", tags: ["wind", "breeze", "outdoor", "storm", "nature", "loop"], lufs: -23,
    render: (rng) => ambLoop(AMB, XF, (len) => {
      const L = AMB;
      const out = stereo(len);
      for (let ch = 0; ch < 2; ch++) {
        const n = pink(len, rng);
        const mod = slowMod(rng, L, [1, 2, 3, 5, 7]);
        const g = slowMod(rng, L, [1, 3, 4, 6]);
        svf(n, "bp", (i) => 250 + 900 * mod(i / SR), (i) => 1.2 + 1.5 * mod(i / SR));
        const w = white(len, rng);
        svf(w, "bp", (i) => 1600 + 900 * g(i / SR), 9);
        for (let i = 0; i < len; i++) out[ch][i] = n[i] * (0.4 + 0.9 * g(i / SR) ** 2) + w[i] * 0.05 * mod(i / SR) ** 3;
      }
      return out;
    }),
  },
  {
    id: "room-tone", name: "Room tone (loop)", tags: ["room tone", "silence", "background", "studio", "film", "loop"], lufs: -40,
    render: (rng) => ambLoop(AMB, XF, (len) => {
      const st = [pink(len, rng), pink(len, rng)];
      const b = brown(len, rng);
      mixIn(st, b, 0, 0.8, 0);
      eqAll(st, "lp", 3500, 0.6);
      eqAll(st, "hp", 60, 0.7);
      return st;
    }),
  },
  {
    id: "ocean-waves", name: "Ocean waves (loop)", tags: ["ocean", "waves", "sea", "beach", "relaxing", "nature", "loop"], lufs: -22,
    render: (rng) => {
      // 4 waves in 24 s, each a surge + wash; events wrap across the loop point
      const L = 24, N = ns(L);
      const out = ambLoop(L, XF,
        (len) => {
          const st = [brown(len, rng), brown(len, rng)];
          eqAll(st, "lp", 500, 0.7);
          eqAll(st, "hp", 50, 0.7);
          return st.map((c) => scale(c, 0.2));
        },
        (N_, len) => {
          const st = stereo(len);
          const starts = [0.5, 6.4, 12.1, 18.3];
          for (const [k, s] of starts.entries()) {
            const d = rng.range(6.5, 8);
            const surge = noiseSweep(rng, d, {
              fc: (u) => 450 + 4000 * Math.sin(Math.PI * Math.min(1, u * 1.4)) ** 2,
              q: 0.5,
              amp: (u) => (u < 0.38 ? (u / 0.38) ** 2 : Math.exp(-(u - 0.38) * 3.5)) * (0.8 + 0.2 * rng()),
              pan: (u) => (k % 2 ? -0.3 : 0.3) * (1 - u),
              color: "pink",
              hp: 60,
            });
            mixStereo(st, surge, ns(s), 1.2);
          }
          return st;
        });
      void N;
      return out;
    },
  },
  {
    id: "office-hum", name: "Office hum (loop)", tags: ["office", "hum", "brown noise", "hvac", "background", "focus", "loop"], lufs: -30,
    render: (rng) => ambLoop(AMB, XF, (len) => {
      const st = [brown(len, rng), brown(len, rng)];
      eqAll(st, "lp", 400, 0.7);
      const air = [pink(len, rng), pink(len, rng)];
      eqAll(air, "bp", 900, 0.5);
      for (let c = 0; c < 2; c++) for (let i = 0; i < len; i++) st[c][i] = st[c][i] + air[c][i] * 0.25;
      // faint mains-like hum, periodic over the loop (whole cycles)
      const h = mono(len);
      for (let i = 0; i < len; i++) {
        const t = i / SR;
        h[i] = (Math.sin(TAU * 100 * t) * 0.6 + Math.sin(TAU * 200 * t) * 0.25) * 0.012;
      }
      mixIn(st, h, 0, 1, 0);
      eqAll(st, "hp", 40, 0.7);
      return st;
    }),
  },
  {
    id: "night-crickets", name: "Night crickets (loop)", tags: ["crickets", "night", "summer", "nature", "insects", "loop"], lufs: -26,
    render: (rng) => ambLoop(AMB, XF,
      (len) => {
        const st = [pink(len, rng), pink(len, rng)];
        eqAll(st, "lp", 1200, 0.7);
        return st.map((c) => scale(c, 0.25));
      },
      (N, len) => {
        const st = stereo(len);
        const crickets = [
          { f: 4600, period: 0.62, pulses: 3, pan: -0.6, g: 0.5 },
          { f: 4250, period: 0.81, pulses: 4, pan: 0.5, g: 0.35 },
          { f: 5100, period: 0.47, pulses: 2, pan: 0.1, g: 0.2 },
        ];
        for (const c of crickets) {
          const chirp = mono(ns(0.06 * c.pulses + 0.02));
          for (let i = 0; i < chirp.length; i++) {
            const t = i / SR;
            const p = (t % 0.06) / 0.06;
            const inPulse = t < 0.06 * c.pulses ? Math.sin(Math.PI * Math.min(1, p / 0.7)) ** 2 * (p < 0.7 ? 1 : 0) : 0;
            chirp[i] = Math.sin(TAU * c.f * t) * inPulse;
          }
          for (let t = rng() * c.period; t < N / SR; t += c.period * rng.range(0.92, 1.08)) mixIn(st, chirp, ns(t), c.g * rng.range(0.7, 1), c.pan);
        }
        const w = reverb(st, { size: 0.7, damp: 0.6 });
        mixStereo(st, w, 0, 0.4);
        return st;
      }),
  },
  {
    id: "fireplace", name: "Fireplace (loop)", tags: ["fire", "fireplace", "crackle", "campfire", "cozy", "loop"], lufs: -24,
    render: (rng) => ambLoop(AMB, XF,
      (len) => {
        const st = [brown(len, rng), brown(len, rng)];
        eqAll(st, "lp", 700, 0.7);
        eqAll(st, "hp", 70, 0.7);
        const mod = slowMod(rng, AMB, [2, 3, 5, 8, 13]);
        for (const c of st) for (let i = 0; i < len; i++) c[i] *= 0.6 + 0.8 * mod(i / SR);
        return st;
      },
      (N, len) => {
        const st = stereo(len);
        const count = Math.round((N / SR) * 34);
        for (let k = 0; k < count; k++) {
          const t = rng() * (N / SR);
          const big = rng() < 0.15;
          const d = big ? rng.range(0.004, 0.01) : rng.range(0.0008, 0.003);
          const b = white(ns(d * 8), rng);
          eq(b, "bp", big ? rng.range(1500, 3000) : rng.range(2500, 7000), 1);
          for (let i = 0; i < b.length; i++) b[i] *= Math.exp(-i / SR / d);
          mixIn(st, b, ns(t), (big ? 1.4 : 0.6) * rng.range(0.4, 1), rng.bi() * 0.6);
        }
        return st;
      }),
  },
].map((d) => ({ ...d, category: "ambience", loop: true }));

export const sfxDefs = [...ui, ...transitions, ...cartoon, ...tech, ...game, ...ambience].map((d) => ({ kind: "sfx", ...d }));
