/**
 * Time stretching, resampling and pitch shifting.
 *
 * `timeStretch` — WSOLA (waveform-similarity overlap-add, Verhelst & Roelands):
 * - frames of N = 40 ms (even), periodic Hann, synthesis hop N/2 (the window
 *   sums to exactly 1), analysis hop N/2 · tempo;
 * - each frame's input position may move by ±12 ms (tolerance Δ) to best match
 *   the natural continuation of the previous frame, scored by normalised
 *   cross-correlation over the whole frame on a mono mix: a coarse search on
 *   a block-averaged copy (decimated to ~6 kHz), then a full-rate refinement
 *   of ±1 decimation step around the coarse winner;
 * - the same offset is used for every channel, so stereo stays phase-coherent;
 * - frame k is centred at output time k·N/2 − N/2 and its ideal input centre
 *   is that time · tempo, so the start and end of the signal are reconstructed.
 *
 * `resample` — band-limited interpolation with a Kaiser-windowed sinc
 * (β = 8.5, 32 zero crossings each side at the cutoff; cutoff 0.945 of the
 * lower Nyquist, so downsampling is anti-aliased), read from a table with
 * 512 points per input sample and linear interpolation (table error < −100 dB).
 *
 * Speed (Node 22, Apple silicon, 60 s of 48 kHz stereo): timeStretch 0.2–0.35 s
 * (≈175–280× real time), resample 48→44.1 kHz 0.6 s (≈10 M output samples/s),
 * changeSpeed with a pitch shift ≈1.1 s.
 */
import { besselI0, hann } from "./fft";
import { throwIfAborted, type Cancel, type Channels, type Progress } from "./types";

/** Copies x[start … start+n) into dst with zero fill outside the signal. */
function readInto(x: Float32Array, start: number, n: number, dst: Float32Array | Float64Array): void {
  if (start >= 0 && start + n <= x.length) {
    for (let i = 0; i < n; i++) dst[i] = x[start + i];
    return;
  }
  for (let i = 0; i < n; i++) {
    const t = start + i;
    dst[i] = t >= 0 && t < x.length ? x[t] : 0;
  }
}

/** Mono mix of x[start … start+n) into dst (zero fill outside). */
function readMono(channels: Channels, start: number, n: number, dst: Float64Array): void {
  dst.fill(0, 0, n);
  const len = channels[0].length;
  const a = Math.max(0, -start);
  const b = Math.min(n, len - start);
  for (const x of channels) for (let i = a; i < b; i++) dst[i] += x[start + i];
}

/**
 * Index of the best normalised cross-correlation between `tmpl[0…n)` and
 * `cand[o … o+n)` for o in [0, count).
 */
function bestMatch(tmpl: Float64Array, cand: Float64Array, n: number, count: number): number {
  let best = 0;
  let bestScore = -Infinity;
  let energy = 0; // running energy of the candidate window
  for (let i = 0; i < n; i++) energy += cand[i] * cand[i];
  for (let o = 0; o < count; o++) {
    if (o > 0) {
      const leaving = cand[o - 1];
      const entering = cand[o + n - 1];
      energy += entering * entering - leaving * leaving;
    }
    let c = 0;
    for (let i = 0; i < n; i++) c += tmpl[i] * cand[o + i];
    const score = c / Math.sqrt(Math.max(0, energy) + 1e-12);
    if (score > bestScore) {
      bestScore = score;
      best = o;
    }
  }
  return best;
}

/**
 * Changes duration without changing pitch. `tempo` > 1 is faster (shorter):
 * output length = round(input length / tempo). Accepts 0.25–4.
 */
export function timeStretch(channels: Channels, sampleRate: number, tempo: number, progress?: Progress, signal?: Cancel): Channels {
  if (!(tempo >= 0.25 && tempo <= 4)) throw new RangeError(`tempo must be within 0.25–4, got ${tempo}`);
  const len = channels[0]?.length ?? 0;
  if (tempo === 1 || len === 0) return channels.map((c) => c.slice());
  const N = 2 * Math.max(16, Math.round(0.02 * sampleRate));
  const Hs = N / 2;
  const delta = Math.max(4, Math.round(0.012 * sampleRate));
  const D = Math.max(1, Math.round(sampleRate / 6000));
  const outLen = Math.round(len / tempo);
  const w = hann(N);
  const out: Channels = channels.map(() => new Float32Array(outLen));

  // block-averaged mono copy for the coarse search, padded on both sides
  const margin = Math.ceil((4 * N + 4 * delta) / D) + 8;
  const decLen = Math.ceil(len / D);
  const dec = new Float32Array(decLen + 2 * margin); // ~len/8 floats at 48 kHz
  const nc = channels.length;
  for (const x of channels) {
    for (let i = 0; i < decLen; i++) {
      const a = i * D;
      const b = Math.min(len, a + D);
      let s = 0;
      for (let t = a; t < b; t++) s += x[t];
      dec[margin + i] += s / (D * nc);
    }
  }

  const nD = Math.floor(N / D);
  const dD = Math.ceil(delta / D);
  const tmplD = new Float64Array(nD);
  const candD = new Float64Array(nD + 2 * dD + 1);
  const refineSpan = 2 * D + 1;
  const tmpl = new Float64Array(N);
  const cand = new Float64Array(N + refineSpan);
  const frame = new Float32Array(N);
  const frames = Math.ceil((outLen + Hs) / Hs);

  let prev = 0;
  for (let k = 0; k < frames; k++) {
    if ((k & 63) === 0) {
      throwIfAborted(signal);
      progress?.(k, frames);
    }
    const o = k * Hs - Hs;
    const ideal = Math.round((o + Hs) * tempo - Hs);
    let pos = ideal;
    if (k > 0) {
      const q = prev + Hs; // natural continuation of the previous frame
      // coarse search on the decimated copy
      const qd = Math.round(q / D);
      const cd = Math.round(ideal / D) - dD;
      for (let i = 0; i < nD; i++) tmplD[i] = dec[margin + qd + i] ?? 0;
      for (let i = 0; i < candD.length; i++) candD[i] = dec[margin + cd + i] ?? 0;
      const coarse = (bestMatch(tmplD, candD, nD, 2 * dD + 1) + cd) * D - ideal;
      // refine at full rate within ±D of the coarse winner (and within ±Δ)
      const lo = Math.max(-delta, coarse - D);
      const hi = Math.min(delta, coarse + D);
      if (hi >= lo) {
        readMono(channels, q, N, tmpl);
        readMono(channels, ideal + lo, N + (hi - lo), cand);
        pos = ideal + lo + bestMatch(tmpl, cand, N, hi - lo + 1);
      } else {
        pos = ideal + Math.max(-delta, Math.min(delta, coarse));
      }
    }
    prev = pos;
    // overlap-add
    const a = Math.max(0, -o);
    const b = Math.min(N, outLen - o);
    if (b <= a) continue;
    for (let c = 0; c < nc; c++) {
      readInto(channels[c], pos, N, frame);
      const y = out[c];
      for (let i = a; i < b; i++) y[o + i] += frame[i] * w[i];
    }
  }
  progress?.(frames, frames);
  return out;
}

// ---------------------------------------------------------------- resampling

const ZERO_CROSSINGS = 32;
const KAISER_BETA = 8.5;
const ROLLOFF = 0.945;
const TABLE_RES = 512;

interface Kernel {
  table: Float64Array;
  /** Taps on each side of the interpolation point. */
  K: number;
}

const kernelCache = new Map<number, Kernel>();

/** Windowed-sinc table for cutoff `fc` (fraction of the input Nyquist). */
function kernelFor(fc: number): Kernel {
  const key = Math.round(fc * 1e9);
  const hit = kernelCache.get(key);
  if (hit) return hit;
  const halfLen = ZERO_CROSSINGS / fc; // input samples
  const K = Math.ceil(halfLen);
  const size = K * TABLE_RES + 2;
  const table = new Float64Array(size);
  const i0b = besselI0(KAISER_BETA);
  for (let i = 0; i < size; i++) {
    const u = i / TABLE_RES;
    if (u >= halfLen) break;
    const r = u / halfLen;
    const win = besselI0(KAISER_BETA * Math.sqrt(1 - r * r)) / i0b;
    const s = u === 0 ? 1 : Math.sin(Math.PI * fc * u) / (Math.PI * fc * u);
    table[i] = fc * s * win;
  }
  const kernel = { table, K };
  if (kernelCache.size > 16) kernelCache.clear();
  kernelCache.set(key, kernel);
  return kernel;
}

/** Resamples one channel; output length = round(len · toRate / fromRate). */
function resampleChannel(x: Float32Array, step: number, outLen: number, kernel: Kernel, signal?: Cancel): Float32Array {
  const { table, K } = kernel;
  const P = TABLE_RES;
  const len = x.length;
  const y = new Float32Array(outLen);
  for (let j = 0; j < outLen; j++) {
    if ((j & 0xffff) === 0) throwIfAborted(signal);
    const t = j * step;
    const k0 = Math.floor(t);
    const fp = (t - k0) * P;
    const fi = Math.floor(fp);
    const a = fp - fi;
    const b = 1 - a;
    let acc = 0;
    if (k0 - K + 1 >= 0 && k0 + K < len) {
      for (let m = 0, idx = fi; m < K; m++, idx += P) acc += x[k0 - m] * (table[idx] * b + table[idx + 1] * a);
      for (let m = 1, idx = P - fi - 1; m <= K; m++, idx += P) acc += x[k0 + m] * (table[idx] * a + table[idx + 1] * b);
    } else {
      for (let m = 0, idx = fi; m < K; m++, idx += P) {
        const k = k0 - m;
        if (k >= 0 && k < len) acc += x[k] * (table[idx] * b + table[idx + 1] * a);
      }
      for (let m = 1, idx = P - fi - 1; m <= K; m++, idx += P) {
        const k = k0 + m;
        if (k >= 0 && k < len) acc += x[k] * (table[idx] * a + table[idx + 1] * b);
      }
    }
    y[j] = acc;
  }
  return y;
}

/** High-quality sample-rate conversion from `fromRate` to `toRate` (Hz, or any consistent units). */
export function resample(channels: Channels, fromRate: number, toRate: number, signal?: Cancel): Channels {
  if (!(fromRate > 0 && toRate > 0)) throw new RangeError("rates must be positive");
  if (fromRate === toRate) return channels.map((c) => c.slice());
  const fc = Math.min(1, toRate / fromRate) * ROLLOFF;
  const kernel = kernelFor(fc);
  const step = fromRate / toRate;
  return channels.map((x) => resampleChannel(x, step, Math.round((x.length * toRate) / fromRate), kernel, signal));
}

/** Tape-style speed change: `rate` 2 = twice as fast and an octave higher. */
export function varispeed(channels: Channels, rate: number, signal?: Cancel): Channels {
  if (!(rate > 0)) throw new RangeError("rate must be positive");
  return resample(channels, rate, 1, signal);
}

export interface SpeedOptions {
  /** Playback speed without pitch change (output duration = input / tempo). Default 1. */
  tempo?: number;
  /** Pitch shift in semitones, duration unchanged. Default 0. */
  semitones?: number;
}

/**
 * Independent tempo and pitch: stretch by tempo / r then resample by r, with
 * r = 2^(semitones/12). Output length = round(input / tempo).
 */
export function changeSpeed(channels: Channels, sampleRate: number, opts: SpeedOptions, progress?: Progress, signal?: Cancel): Channels {
  const tempo = opts.tempo ?? 1;
  const semis = opts.semitones ?? 0;
  const len = channels[0]?.length ?? 0;
  if (semis === 0) return timeStretch(channels, sampleRate, tempo, progress, signal);
  const r = Math.pow(2, semis / 12);
  const stretched = timeStretch(channels, sampleRate, tempo / r, progress, signal);
  const shifted = resample(stretched, r, 1, signal);
  const outLen = Math.round(len / tempo);
  return shifted.map((c) => {
    if (c.length === outLen) return c;
    const fixed = new Float32Array(outLen);
    fixed.set(c.subarray(0, outLen));
    return fixed;
  });
}
