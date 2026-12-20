/**
 * Small, dependency-free DSP toolkit used to synthesise the KissThePDF sound library.
 * Everything works on Float32Array channels at 44.1 kHz. Deterministic: randomness
 * only comes from the seeded PRNG passed in.
 */
export const SR = 44100;
export const TAU = Math.PI * 2;

/** mulberry32: tiny seeded PRNG returning [0, 1). */
export function makeRng(seed) {
  let a = seed >>> 0;
  const r = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.range = (lo, hi) => lo + (hi - lo) * r();
  r.int = (lo, hi) => Math.floor(lo + (hi - lo + 1) * r());
  r.pick = (arr) => arr[Math.floor(r() * arr.length)];
  r.bi = () => r() * 2 - 1;
  /** Approximately normal (sum of 4 uniforms). */
  r.gauss = () => (r() + r() + r() + r() - 2) * 0.866;
  return r;
}

/** Stable string hash for per-sound seeds. */
export function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}

export const mtof = (m) => 440 * 2 ** ((m - 69) / 12);
export const dbToGain = (d) => 10 ** (d / 20);
export const gainToDb = (g) => 20 * Math.log10(Math.max(g, 1e-12));
export const ns = (sec) => Math.max(0, Math.round(sec * SR));
export const clamp = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);

const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** "C4", "F#3", "Bb2" → MIDI number. */
export function note(name) {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(name);
  if (!m) throw new Error(`bad note ${name}`);
  return 12 * (Number(m[3]) + 1) + NOTE[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
}
export const notes = (str) => str.trim().split(/\s+/).map(note);

export const mono = (len) => new Float32Array(len);
export const stereo = (len) => [new Float32Array(len), new Float32Array(len)];

// ---------------------------------------------------------------- oscillators

function blep(t, dt) {
  if (t < dt) {
    t /= dt;
    return t + t - t * t - 1;
  }
  if (t > 1 - dt) {
    t = (t - 1) / dt;
    return t * t + t + t + 1;
  }
  return 0;
}

/** Phase-accumulator oscillator with band-limited saw/square (polyBLEP). */
export class Osc {
  constructor(phase = 0) {
    this.p = phase;
  }
  step(f) {
    const dt = f / SR;
    this.p += dt;
    if (this.p >= 1) this.p -= Math.floor(this.p);
    else if (this.p < 0) this.p -= Math.floor(this.p);
    return dt;
  }
  sine(f) {
    const v = Math.sin(TAU * this.p);
    this.step(f);
    return v;
  }
  saw(f) {
    const dt = Math.abs(f) / SR;
    const v = 2 * this.p - 1 - blep(this.p, dt);
    this.step(f);
    return v;
  }
  square(f, pw = 0.5) {
    const dt = Math.abs(f) / SR;
    let v = this.p < pw ? 1 : -1;
    v += blep(this.p, dt);
    v -= blep((this.p + 1 - pw) % 1, dt);
    this.step(f);
    return v;
  }
  tri(f) {
    const v = 1 - 4 * Math.abs(this.p - 0.5);
    this.step(f);
    return v;
  }
}

// ---------------------------------------------------------------- noise

export function white(len, rng) {
  const b = mono(len);
  for (let i = 0; i < len; i++) b[i] = rng() * 2 - 1;
  return b;
}

/** Pink noise (Paul Kellet's refined filter), roughly unit RMS ~0.15. */
export function pink(len, rng) {
  const b = mono(len);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < len; i++) {
    const w = rng() * 2 - 1;
    b0 = 0.99886 * b0 + w * 0.0555179;
    b1 = 0.99332 * b1 + w * 0.0750759;
    b2 = 0.969 * b2 + w * 0.153852;
    b3 = 0.8665 * b3 + w * 0.3104856;
    b4 = 0.55 * b4 + w * 0.5329522;
    b5 = -0.7616 * b5 - w * 0.016898;
    b[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
    b6 = w * 0.115926;
  }
  return b;
}

/** Brown (red) noise: leaky integrated white noise. */
export function brown(len, rng) {
  const b = mono(len);
  let y = 0;
  for (let i = 0; i < len; i++) {
    y = 0.998 * y + (rng() * 2 - 1) * 0.06;
    b[i] = y;
  }
  return b;
}

// ---------------------------------------------------------------- filters

/** Topology-preserving state-variable filter: stable under fast modulation. */
export class SVF {
  constructor() {
    this.ic1 = 0;
    this.ic2 = 0;
    this.set(1000, 0.707);
  }
  set(fc, q) {
    const g = Math.tan((Math.PI * clamp(fc, 10, SR * 0.46)) / SR);
    this.k = 1 / q;
    this.a1 = 1 / (1 + g * (g + this.k));
    this.a2 = g * this.a1;
    this.a3 = g * this.a2;
  }
  run(v0) {
    const v3 = v0 - this.ic2;
    const v1 = this.a1 * this.ic1 + this.a2 * v3;
    const v2 = this.ic2 + this.a2 * this.ic1 + this.a3 * v3;
    this.ic1 = 2 * v1 - this.ic1;
    this.ic2 = 2 * v2 - this.ic2;
    this.lp = v2;
    this.bp = v1;
    this.hp = v0 - this.k * v1 - v2;
    return v2;
  }
}

/**
 * Filters `buf` in place. mode: lp | hp | bp | notch. `fc` and `q` may be numbers
 * or functions of the sample index (coefficients refreshed every 16 samples).
 */
export function svf(buf, mode, fc, q = 0.707, offset = 0) {
  const f = new SVF();
  const fcf = typeof fc === "function" ? fc : null;
  const qf = typeof q === "function" ? q : null;
  f.set(fcf ? fcf(offset) : fc, qf ? qf(offset) : q);
  for (let i = 0; i < buf.length; i++) {
    if ((fcf || qf) && (i & 15) === 0) f.set(fcf ? fcf(i + offset) : fc, qf ? qf(i + offset) : q);
    f.run(buf[i]);
    buf[i] = mode === "lp" ? f.lp : mode === "hp" ? f.hp : mode === "bp" ? f.bp : f.lp + f.hp;
  }
  return buf;
}

/** RBJ biquad (direct form I) for EQ shapes. */
export class Biquad {
  constructor(type, f, q = 0.707, gainDb = 0) {
    const A = 10 ** (gainDb / 40);
    const w = (TAU * f) / SR;
    const cw = Math.cos(w), sw = Math.sin(w);
    const alpha = sw / (2 * q);
    let b0, b1, b2, a0, a1, a2;
    switch (type) {
      case "lp": b0 = (1 - cw) / 2; b1 = 1 - cw; b2 = b0; a0 = 1 + alpha; a1 = -2 * cw; a2 = 1 - alpha; break;
      case "hp": b0 = (1 + cw) / 2; b1 = -(1 + cw); b2 = b0; a0 = 1 + alpha; a1 = -2 * cw; a2 = 1 - alpha; break;
      case "bp": b0 = alpha; b1 = 0; b2 = -alpha; a0 = 1 + alpha; a1 = -2 * cw; a2 = 1 - alpha; break;
      case "peak": b0 = 1 + alpha * A; b1 = -2 * cw; b2 = 1 - alpha * A; a0 = 1 + alpha / A; a1 = -2 * cw; a2 = 1 - alpha / A; break;
      case "lowshelf": {
        const s = 2 * Math.sqrt(A) * alpha;
        b0 = A * (A + 1 - (A - 1) * cw + s); b1 = 2 * A * (A - 1 - (A + 1) * cw); b2 = A * (A + 1 - (A - 1) * cw - s);
        a0 = A + 1 + (A - 1) * cw + s; a1 = -2 * (A - 1 + (A + 1) * cw); a2 = A + 1 + (A - 1) * cw - s;
        break;
      }
      case "highshelf": {
        const s = 2 * Math.sqrt(A) * alpha;
        b0 = A * (A + 1 + (A - 1) * cw + s); b1 = -2 * A * (A - 1 + (A + 1) * cw); b2 = A * (A + 1 + (A - 1) * cw - s);
        a0 = A + 1 - (A - 1) * cw + s; a1 = 2 * (A - 1 - (A + 1) * cw); a2 = A + 1 - (A - 1) * cw - s;
        break;
      }
      default: throw new Error(type);
    }
    this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = a1 / a0; this.a2 = a2 / a0;
    this.x1 = this.x2 = this.y1 = this.y2 = 0;
  }
  run(x) {
    const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2;
    this.x2 = this.x1; this.x1 = x; this.y2 = this.y1; this.y1 = y;
    return y;
  }
}

export function eq(buf, type, f, q = 0.707, gainDb = 0) {
  const bq = new Biquad(type, f, q, gainDb);
  for (let i = 0; i < buf.length; i++) buf[i] = bq.run(buf[i]);
  return buf;
}

/** Applies the same EQ to every channel. */
export function eqAll(chans, type, f, q, gainDb) {
  for (const c of chans) eq(c, type, f, q, gainDb);
  return chans;
}

export function onePoleLp(buf, fc) {
  const a = Math.exp((-TAU * fc) / SR);
  let y = 0;
  for (let i = 0; i < buf.length; i++) buf[i] = y = (1 - a) * buf[i] + a * y;
  return buf;
}

// ---------------------------------------------------------------- envelopes & gain

/** Multiplies in place by an envelope function of time in seconds. */
export function applyEnv(buf, fn) {
  for (let i = 0; i < buf.length; i++) buf[i] *= fn(i / SR);
  return buf;
}

/** Attack-decay-sustain-release value at time t for a note held `hold` seconds. */
export function adsr(t, a, d, s, r, hold) {
  let v;
  if (t < a) v = t / a;
  else v = s + (1 - s) * Math.exp(-(t - a) / Math.max(d, 1e-4));
  if (t > hold) {
    const held = hold < a ? hold / a : s + (1 - s) * Math.exp(-(hold - a) / Math.max(d, 1e-4));
    v = Math.min(v, held) * Math.exp(-(t - hold) / Math.max(r, 1e-4));
  }
  return v;
}

/** Equal-power fades at the edges (seconds). */
export function fadeEdges(chans, inSec = 0.002, outSec = 0.01) {
  for (const c of chans) {
    const a = Math.min(ns(inSec), c.length >> 1);
    const b = Math.min(ns(outSec), c.length >> 1);
    for (let i = 0; i < a; i++) c[i] *= Math.sin((Math.PI / 2) * (i / a));
    for (let i = 0; i < b; i++) c[c.length - 1 - i] *= Math.sin((Math.PI / 2) * (i / b));
  }
  return chans;
}

export function scale(buf, g) {
  for (let i = 0; i < buf.length; i++) buf[i] *= g;
  return buf;
}

export function peak(chans) {
  let p = 0;
  for (const c of chans) for (let i = 0; i < c.length; i++) p = Math.max(p, Math.abs(c[i]));
  return p;
}

export function rms(chans) {
  let s = 0, n = 0;
  for (const c of chans) for (let i = 0; i < c.length; i++) { s += c[i] * c[i]; n++; }
  return Math.sqrt(s / Math.max(1, n));
}

/** Adds mono `src` into stereo `dst` at sample offset with gain and pan (-1..1). */
export function mixIn(dst, src, offset = 0, gain = 1, pan = 0) {
  const gl = gain * Math.min(1, 1 - pan), gr = gain * Math.min(1, 1 + pan);
  const [L, R] = dst;
  const start = Math.max(0, -offset);
  const end = Math.min(src.length, L.length - offset);
  for (let i = start; i < end; i++) {
    L[i + offset] += src[i] * gl;
    R[i + offset] += src[i] * gr;
  }
}

/** Adds stereo `src` into stereo `dst`. */
export function mixStereo(dst, src, offset = 0, gain = 1) {
  for (let c = 0; c < 2; c++) {
    const d = dst[c], s = src[c];
    const start = Math.max(0, -offset);
    const end = Math.min(s.length, d.length - offset);
    for (let i = start; i < end; i++) d[i + offset] += s[i] * gain;
  }
}

/** Soft saturation (tanh), unity gain at small levels. `mix` blends dry/wet. */
export function saturate(buf, drive = 2, mix = 1) {
  for (let i = 0; i < buf.length; i++) {
    const x = buf[i];
    buf[i] = x * (1 - mix) + (Math.tanh(x * drive) / drive) * mix;
  }
  return buf;
}

/** Tape-style saturation: asymmetric soft clip plus gentle top-end roll-off. */
export function tape(buf, drive = 1.5) {
  for (let i = 0; i < buf.length; i++) {
    const x = buf[i] * drive;
    buf[i] = (Math.tanh(x + 0.08) - Math.tanh(0.08)) / drive;
  }
  return onePoleLp(buf, 14000);
}

// ---------------------------------------------------------------- effects

class Comb {
  constructor(size) { this.b = new Float32Array(size); this.i = 0; this.f = 0; }
  run(x, fb, damp) {
    const o = this.b[this.i];
    this.f = o * (1 - damp) + this.f * damp;
    this.b[this.i] = x + this.f * fb;
    if (++this.i >= this.b.length) this.i = 0;
    return o;
  }
}
class Allpass {
  constructor(size) { this.b = new Float32Array(size); this.i = 0; }
  run(x) {
    const bo = this.b[this.i];
    this.b[this.i] = x + bo * 0.5;
    if (++this.i >= this.b.length) this.i = 0;
    return bo - x;
  }
}
const COMBS = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617];
const APS = [556, 441, 341, 225];

/**
 * Freeverb-style stereo reverb. Returns the wet signal only (same length as input).
 * size 0..1 maps to comb feedback 0.7..0.98; damp 0..1 darkens the tail.
 */
export function reverb(chans, { size = 0.8, damp = 0.4, predelay = 0.015, hp = 250, lp = 9000, width = 1 } = {}) {
  const len = chans[0].length;
  const input = mono(len);
  for (const c of chans) for (let i = 0; i < len; i++) input[i] += c[i] / chans.length;
  eq(input, "hp", hp, 0.6);
  eq(input, "lp", lp, 0.6);
  const pd = ns(predelay);
  const fb = 0.7 + 0.28 * size;
  const out = stereo(len);
  for (let ch = 0; ch < 2; ch++) {
    const spread = ch ? 23 : 0;
    const combs = COMBS.map((s) => new Comb(s + spread));
    const aps = APS.map((s) => new Allpass(s + spread));
    const o = out[ch];
    for (let i = 0; i < len; i++) {
      const x = (i >= pd ? input[i - pd] : 0) * 0.015;
      let y = 0;
      for (const c of combs) y += c.run(x, fb, damp);
      for (const a of aps) y = a.run(y);
      o[i] = y;
    }
  }
  if (width < 1) {
    for (let i = 0; i < len; i++) {
      const m = (out[0][i] + out[1][i]) / 2, s = (out[0][i] - out[1][i]) / 2;
      out[0][i] = m + s * width;
      out[1][i] = m - s * width;
    }
  }
  return out;
}

/** Ping-pong delay, returns wet only. */
export function pingPong(chans, time, feedback = 0.35, lp = 5000, hp = 300) {
  const len = chans[0].length;
  const d = ns(time);
  const dl = new Float32Array(d), dr = new Float32Array(d);
  const out = stereo(len);
  let idx = 0;
  const fL = new Biquad("lp", lp), fR = new Biquad("lp", lp);
  const hL = new Biquad("hp", hp), hR = new Biquad("hp", hp);
  for (let i = 0; i < len; i++) {
    const x = ((chans[0][i] + (chans[1] ?? chans[0])[i]) / 2);
    const ol = dl[idx], or = dr[idx];
    out[0][i] = ol;
    out[1][i] = or;
    dl[idx] = hL.run(fL.run(x + or * feedback));
    dr[idx] = hR.run(fR.run(ol * feedback));
    if (++idx >= d) idx = 0;
  }
  return out;
}

/** Stereo chorus via two modulated delay lines. `rate` in Hz. Returns processed copy. */
export function chorus(chans, { rate = 0.5, depth = 0.004, base = 0.012, mix = 0.5 } = {}) {
  const len = chans[0].length;
  const out = stereo(len);
  const size = ns(base + depth) + 4;
  for (let ch = 0; ch < 2; ch++) {
    const src = chans[ch] ?? chans[0];
    const buf = new Float32Array(size);
    let w = 0;
    const ph = ch ? Math.PI / 2 : 0;
    for (let i = 0; i < len; i++) {
      buf[w] = src[i];
      const delay = (base + depth * Math.sin((TAU * rate * i) / SR + ph)) * SR;
      let r = w - delay;
      while (r < 0) r += size;
      const i0 = Math.floor(r), fr = r - i0;
      const v = buf[i0 % size] * (1 - fr) + buf[(i0 + 1) % size] * fr;
      out[ch][i] = src[i] * (1 - mix * 0.5) + v * mix;
      if (++w >= size) w = 0;
    }
  }
  return out;
}

// ---------------------------------------------------------------- loudness

function kBiquads() {
  const fs = SR;
  let K = Math.tan((Math.PI * 1681.974450955533) / fs);
  const Vh = 10 ** (3.999843853973347 / 20);
  const Vb = Vh ** 0.4996667741545416;
  let Q = 0.7071752369554196;
  let a0 = 1 + K / Q + K * K;
  const s1 = { b0: (Vh + (Vb * K) / Q + K * K) / a0, b1: (2 * (K * K - Vh)) / a0, b2: (Vh - (Vb * K) / Q + K * K) / a0, a1: (2 * (K * K - 1)) / a0, a2: (1 - K / Q + K * K) / a0 };
  K = Math.tan((Math.PI * 38.13547087602444) / fs);
  Q = 0.5003270373238773;
  a0 = 1 + K / Q + K * K;
  const s2 = { b0: 1, b1: -2, b2: 1, a1: (2 * (K * K - 1)) / a0, a2: (1 - K / Q + K * K) / a0 };
  return [s1, s2];
}
function runBq(c, x) {
  const out = new Float64Array(x.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const y = c.b0 * x[i] + c.b1 * x1 + c.b2 * x2 - c.a1 * y1 - c.a2 * y2;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = y;
    out[i] = y;
  }
  return out;
}

/** Integrated loudness (ITU-R BS.1770-4) in LUFS. */
export function lufs(chans) {
  const [s1, s2] = kBiquads();
  const filtered = chans.map((c) => runBq(s2, runBq(s1, c)));
  const block = ns(0.4), hop = ns(0.1);
  const len = chans[0].length;
  const powers = [];
  for (let start = 0; start + block <= len; start += hop) {
    let p = 0;
    for (const f of filtered) {
      let s = 0;
      for (let i = start; i < start + block; i++) s += f[i] * f[i];
      p += s / block;
    }
    powers.push(p * (chans.length === 1 ? 2 : 1)); // mono counts as dual-mono, like ffmpeg/players
  }
  if (!powers.length) return -70;
  const toL = (p) => -0.691 + 10 * Math.log10(p);
  const abs = powers.filter((p) => toL(p) > -70);
  if (!abs.length) return -70;
  const rel = toL(abs.reduce((a, b) => a + b, 0) / abs.length) - 10;
  const gated = abs.filter((p) => toL(p) > rel);
  return toL(gated.reduce((a, b) => a + b, 0) / gated.length);
}

/**
 * Look-ahead peak limiter (sample peak). Gain never exceeds what keeps |x| <= ceiling.
 * With `circular`, the signal is treated as a loop so the loop point stays seamless.
 */
export function limit(chans, ceilingDb = -1, { lookahead = 0.005, release = 0.12, circular = false } = {}) {
  const ceil = dbToGain(ceilingDb);
  const len = chans[0].length;
  const pad = circular ? Math.min(len, ns(1.5)) : 0;
  const ext = len + 2 * pad;
  const at = (c, i) => (circular ? c[(((i - pad) % len) + len) % len] : c[i]);
  const req = new Float32Array(ext);
  for (let i = 0; i < ext; i++) {
    let p = 0;
    for (const c of chans) p = Math.max(p, Math.abs(at(c, i)));
    req[i] = p > ceil ? ceil / p : 1;
  }
  const W = Math.max(1, ns(lookahead));
  // forward-looking min over [i, i+W)
  const m = new Float32Array(ext);
  const dq = [];
  for (let i = ext - 1; i >= 0; i--) {
    while (dq.length && req[dq[dq.length - 1]] >= req[i]) dq.pop();
    dq.push(i);
    while (dq[0] >= i + W) dq.shift();
    m[i] = req[dq[0]];
  }
  const rel = 1 - Math.exp(-1 / (release * SR));
  let g = 1;
  for (let i = 0; i < ext; i++) {
    g = Math.min(m[i], g + (1 - g) * rel);
    m[i] = g;
  }
  // box-average over (i-W, i] keeps gain below the requirement and smooths the ramp
  let acc = 0;
  const s = new Float32Array(ext);
  for (let i = 0; i < ext; i++) {
    acc += m[i];
    if (i >= W) acc -= m[i - W];
    s[i] = i >= W ? acc / W : Math.min(acc / (i + 1), m[i]);
  }
  for (const c of chans) {
    const src = Float32Array.from(c);
    for (let i = 0; i < len; i++) c[i] = src[i] * s[i + pad];
  }
  return chans;
}

/** Runs `fn(chans)` on a circularly padded copy so stateful filters see the loop as continuous. */
export function circular(chans, fn, padSec = 2) {
  const len = chans[0].length;
  const pad = Math.min(len, ns(padSec));
  const ext = chans.map((c) => {
    const e = new Float32Array(len + pad);
    e.set(c.subarray(len - pad), 0);
    e.set(c, pad);
    return e;
  });
  fn(ext);
  chans.forEach((c, i) => c.set(ext[i].subarray(pad)));
  return chans;
}

/** Removes DC and sub-sonic rumble (20 Hz high-pass). */
export function dcBlock(chans, loop = false) {
  const f = (cs) => eqAll(cs, "hp", 20, 0.707);
  return loop ? circular(chans, f) : f(chans);
}

/**
 * Turns a render of length loopLen + tail into a seamless loop: the tail (reverb, ringing
 * notes, crossfaded continuous layers) is folded back onto the start.
 */
export function wrapLoop(chans, loopLen) {
  return chans.map((c) => {
    const out = Float32Array.from(c.subarray(0, loopLen));
    for (let i = loopLen; i < c.length; i++) out[(i - loopLen) % loopLen] += c[i];
    return out;
  });
}

/**
 * Rotates a seamless loop so it starts where both channels are closest to zero with a
 * small slope: the encoder then sees no step at the file edges (MP3 rings on steps).
 */
export function rotateToQuietPoint(chans) {
  const len = chans[0].length;
  let best = 0, bestScore = Infinity;
  for (let i = 1; i < len; i++) {
    let s = 0;
    for (const c of chans) s += Math.abs(c[i]) + 2 * Math.abs(c[i] - c[i - 1]);
    if (s < bestScore) { bestScore = s; best = i; }
  }
  return chans.map((c) => {
    const o = new Float32Array(len);
    o.set(c.subarray(best), 0);
    o.set(c.subarray(0, best), len - best);
    return o;
  });
}

/**
 * Window for a continuous layer of a loop of length L rendered with `x` extra samples:
 * fades in over [0, x) and out over [L, L + x), equal power, so wrapLoop crossfades it.
 */
export function loopWindow(chans, L, x) {
  for (const c of chans) {
    for (let i = 0; i < c.length; i++) {
      if (i < x) c[i] *= Math.sin((Math.PI / 2) * (i / x));
      else if (i >= L + x) c[i] = 0;
      else if (i >= L) c[i] *= Math.cos((Math.PI / 2) * ((i - L) / x));
    }
  }
  return chans;
}
