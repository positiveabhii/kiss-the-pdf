/** Helpers shared by the DSP tests (not part of the public API). */

/** Deterministic PRNG (mulberry32) returning floats in [0, 1). */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Sine of `freq` Hz, `amp` peak, `seconds` long. */
export function sine(freq: number, sampleRate: number, seconds: number, amp = 1, phase = 0): Float32Array {
  const n = Math.round(seconds * sampleRate);
  const out = new Float32Array(n);
  const w = (2 * Math.PI * freq) / sampleRate;
  for (let i = 0; i < n; i++) out[i] = amp * Math.sin(w * i + phase);
  return out;
}

/** Uniform white noise with the given RMS. */
export function noise(n: number, rms: number, seed = 1): Float32Array {
  const r = rng(seed);
  const out = new Float32Array(n);
  const k = rms * Math.sqrt(3) * 2;
  for (let i = 0; i < n; i++) out[i] = (r() - 0.5) * k;
  return out;
}

export function concat(...parts: Float32Array[]): Float32Array {
  const out = new Float32Array(parts.reduce((s, p) => s + p.length, 0));
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
}

export function rms(x: Float32Array, from = 0, to = x.length): number {
  let s = 0;
  for (let i = from; i < to; i++) s += x[i] * x[i];
  return Math.sqrt(s / Math.max(1, to - from));
}

export const db = (x: number) => 20 * Math.log10(x);

export function peak(x: Float32Array, from = 0, to = x.length): number {
  let m = 0;
  for (let i = from; i < to; i++) m = Math.max(m, Math.abs(x[i]));
  return m;
}

/** Amplitude of the `freq` component (least-squares projection on sin/cos). */
export function toneAmplitude(x: Float32Array, freq: number, sampleRate: number, from = 0, to = x.length): number {
  let s = 0;
  let c = 0;
  const w = (2 * Math.PI * freq) / sampleRate;
  for (let i = from; i < to; i++) {
    s += x[i] * Math.sin(w * i);
    c += x[i] * Math.cos(w * i);
  }
  const n = to - from;
  return (2 / n) * Math.hypot(s, c);
}

/** Frequency estimate by counting rising zero crossings with linear interpolation. */
export function zeroCrossingFreq(x: Float32Array, sampleRate: number, from = 0, to = x.length): number {
  let first = -1;
  let last = -1;
  let count = 0;
  for (let i = from + 1; i < to; i++) {
    if (x[i - 1] < 0 && x[i] >= 0) {
      const t = i - 1 + -x[i - 1] / (x[i] - x[i - 1]);
      if (first < 0) first = t;
      else count++;
      last = t;
    }
  }
  return count > 0 ? (count * sampleRate) / (last - first) : 0;
}
