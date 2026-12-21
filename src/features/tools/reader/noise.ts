/** Generated focus sounds (no recordings): plain sample maths, used to fill Web Audio buffers. */

export type Rand = () => number;

/** Uniform white noise in [-amp, amp]. */
export function whiteNoise(length: number, rand: Rand = Math.random, amp = 0.5): Float32Array {
  const out = new Float32Array(length);
  for (let i = 0; i < length; i++) out[i] = (rand() * 2 - 1) * amp;
  return out;
}

/** Brown (red) noise: integrated white noise, leaky so it never drifts. Deep and soft. */
export function brownNoise(length: number, rand: Rand = Math.random, amp = 0.6): Float32Array {
  const out = new Float32Array(length);
  let last = 0;
  let peak = 1e-9;
  for (let i = 0; i < length; i++) {
    last = (last + 0.02 * (rand() * 2 - 1)) / 1.02;
    out[i] = last;
    peak = Math.max(peak, Math.abs(last));
  }
  const k = amp / peak;
  for (let i = 0; i < length; i++) out[i] *= k;
  return out;
}

/** Pink noise (Paul Kellet's economy filter): between white and brown. */
export function pinkNoise(length: number, rand: Rand = Math.random, amp = 0.5): Float32Array {
  const out = new Float32Array(length);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let peak = 1e-9;
  for (let i = 0; i < length; i++) {
    const w = rand() * 2 - 1;
    b0 = 0.99765 * b0 + w * 0.099046;
    b1 = 0.963 * b1 + w * 0.2965164;
    b2 = 0.57 * b2 + w * 1.0526913;
    const v = b0 + b1 + b2 + w * 0.1848;
    out[i] = v;
    peak = Math.max(peak, Math.abs(v));
  }
  const k = amp / peak;
  for (let i = 0; i < length; i++) out[i] *= k;
  return out;
}

/**
 * Make a buffer loop without a click: crossfade its last `fade` samples into
 * its first ones, then drop that tail. Returns a new, shorter array.
 */
export function makeSeamless(samples: Float32Array, fade: number): Float32Array {
  const f = Math.max(0, Math.min(Math.floor(fade), Math.floor(samples.length / 2)));
  if (f === 0) return samples.slice();
  const out = samples.slice(0, samples.length - f);
  for (let i = 0; i < f; i++) {
    const t = i / f;
    out[i] = samples[samples.length - f + i] * (1 - t) + samples[i] * t;
  }
  return out;
}

/**
 * Loop points that skip the near-silent padding MP3 encoders add at both ends.
 * Returns sample indices [start, end).
 */
export function loopPoints(samples: Float32Array, threshold = 0.003): { start: number; end: number } {
  let start = 0;
  while (start < samples.length && Math.abs(samples[start]) < threshold) start++;
  let end = samples.length;
  while (end > start && Math.abs(samples[end - 1]) < threshold) end--;
  if (end - start < samples.length * 0.5) return { start: 0, end: samples.length };
  return { start, end };
}
