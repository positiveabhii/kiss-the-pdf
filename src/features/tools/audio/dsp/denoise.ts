/**
 * Spectral-gating noise reduction.
 *
 * STFT: FFT size 2048 at 44.1/48 kHz, scaled with the sample rate to the
 * nearest power of two (1024 at 22.05 kHz, 4096 at 96 kHz); hop = size/4;
 * periodic Hann for analysis and synthesis (Σw² = 1.5 at 75 % overlap, which
 * the overlap-add divides out). Frames start size − hop samples before the
 * signal and run past its end, so every output sample — edges included — is
 * covered by exactly four frames: with `reductionDb = 0` the output equals
 * the input to float precision.
 *
 * Per bin the noise profile stores the mean and standard deviation of the
 * windowed magnitude. A bin's raw mask is 0 up to the threshold
 * `mean + sensitivity·std`, rises linearly to 1 at twice the threshold
 * (a 6 dB soft knee); the mask is box-smoothed over
 * ±`smoothingFreq` bins and ±`smoothingTime` frames (centred; the time
 * smoothing uses a ring of 2·smoothingTime + 1 frames, so memory stays
 * bounded), then mapped to a gain between −`reductionDb` and 0 dB. Bins ≥ 12 dB over
 * the threshold keep a mask of 1 in their own frame so smoothing cannot dull
 * strong partials.
 *
 * Speed (Node 22, Apple silicon): ~4.5 M samples/s, i.e. 60 s of 48 kHz
 * stereo in ~1.3 s (≈47× real time).
 */
import { hann, RealFFT } from "./fft";
import { throwIfAborted, type Cancel, type Channels, type Progress } from "./types";

export interface NoiseProfile {
  sampleRate: number;
  fftSize: number;
  /** Per channel, per bin (fftSize/2 + 1) mean windowed magnitude. */
  mean: Float32Array[];
  /** Per channel, per bin standard deviation of the magnitude. */
  std: Float32Array[];
}

export interface DenoiseOptions {
  /** Maximum attenuation of noise bins, dB. Default 12. */
  reductionDb?: number;
  /** Threshold = mean + sensitivity·std. Default 1.5. */
  sensitivity?: number;
  /** Mask smoothing half-width across frequency, bins. Default 2. */
  smoothingFreq?: number;
  /** Mask smoothing half-width across time, frames. Default 3. */
  smoothingTime?: number;
  /** Let frames with a sudden energy jump (≥ 6 dB over the previous frame) through more. */
  preserveTransients?: boolean;
}

/** STFT size used for `sampleRate`: 2048 at 44.1/48 kHz, scaled to the nearest power of two. */
export function denoiseFftSize(sampleRate: number): number {
  const exp = Math.round(Math.log2((2048 * sampleRate) / 48000));
  return 1 << Math.min(15, Math.max(8, exp));
}

/** Copies `x[start … start+n)` into `dst`, zero-filling outside the signal, and applies window `w`. */
function readFrame(x: Float32Array, start: number, w: Float64Array, dst: Float64Array): void {
  const n = w.length;
  if (start >= 0 && start + n <= x.length) {
    for (let i = 0; i < n; i++) dst[i] = x[start + i] * w[i];
    return;
  }
  for (let i = 0; i < n; i++) {
    const t = start + i;
    dst[i] = t >= 0 && t < x.length ? x[t] * w[i] : 0;
  }
}

/** Accumulates magnitude statistics over frames starting at `starts`. */
function profileFromFrames(channels: Channels, sampleRate: number, fftSize: number, starts: number[]): NoiseProfile {
  const fft = new RealFFT(fftSize);
  const w = hann(fftSize);
  const frame = new Float64Array(fftSize);
  const re = new Float64Array(fft.bins);
  const im = new Float64Array(fft.bins);
  const mean: Float32Array[] = [];
  const std: Float32Array[] = [];
  for (const x of channels) {
    const s1 = new Float64Array(fft.bins);
    const s2 = new Float64Array(fft.bins);
    for (const t of starts) {
      readFrame(x, t, w, frame);
      fft.forward(frame, re, im);
      for (let k = 0; k < fft.bins; k++) {
        const m = Math.hypot(re[k], im[k]);
        s1[k] += m;
        s2[k] += m * m;
      }
    }
    const n = Math.max(1, starts.length);
    const mu = new Float32Array(fft.bins);
    const sd = new Float32Array(fft.bins);
    for (let k = 0; k < fft.bins; k++) {
      mu[k] = s1[k] / n;
      sd[k] = Math.sqrt(Math.max(0, s2[k] / n - (s1[k] / n) ** 2));
    }
    mean.push(mu);
    std.push(sd);
  }
  return { sampleRate, fftSize, mean, std };
}

/** Learns a noise profile from the noise-only region [startSample, endSample) (default: whole buffer). */
export function learnNoiseProfile(channels: Channels, sampleRate: number, startSample = 0, endSample?: number): NoiseProfile {
  const len = channels[0]?.length ?? 0;
  const end = Math.min(len, endSample ?? len);
  const start = Math.max(0, Math.min(startSample, end));
  const size = denoiseFftSize(sampleRate);
  const hop = size / 4;
  const starts: number[] = [];
  for (let t = start; t + size <= end; t += hop) starts.push(t);
  if (starts.length === 0) starts.push(start); // shorter than one frame: one zero-padded frame
  return profileFromFrames(channels, sampleRate, size, starts);
}

/**
 * Finds the quietest part of the file and learns a profile from it.
 *
 * Frames (STFT size, hop size/4) are ranked by energy summed over channels;
 * digital silence (all-zero frames) is ignored. The quietest 15 % are used,
 * but never fewer than 0.5 s worth of hops. Returns null when the file is
 * shorter than 1 s, when there are not enough non-silent frames, when the
 * selection would need more than half the file, or when the selected frames
 * are not at least 6 dB quieter than the median frame (no distinct quiet part).
 */
export function autoNoiseProfile(channels: Channels, sampleRate: number): NoiseProfile | null {
  const len = channels[0]?.length ?? 0;
  if (len < sampleRate) return null;
  const size = denoiseFftSize(sampleRate);
  const hop = size / 4;
  const energies: number[] = [];
  const starts: number[] = [];
  for (let t = 0; t + size <= len; t += hop) {
    let e = 0;
    for (const x of channels) for (let i = t; i < t + size; i++) e += x[i] * x[i];
    energies.push(e);
    starts.push(t);
  }
  const total = energies.length;
  const minFrames = Math.ceil((0.5 * sampleRate) / hop);
  const order = energies
    .map((e, i) => i)
    .filter((i) => energies[i] > 1e-12 * size)
    .sort((a, b) => energies[a] - energies[b]);
  if (order.length < minFrames) return null;
  const want = Math.max(Math.ceil(0.15 * total), minFrames);
  if (want > total / 2) return null;
  const chosen = order.slice(0, want);
  const sorted = energies.slice().sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  const chosenMean = chosen.reduce((s, i) => s + energies[i], 0) / chosen.length;
  if (chosenMean * 4 > median) return null;
  return profileFromFrames(
    channels,
    sampleRate,
    size,
    chosen.map((i) => starts[i]),
  );
}

/** Box average over ±`half` bins with edge normalisation; `prefix` is scratch of length n + 1. */
function smoothBins(src: Float32Array, dst: Float32Array, half: number, prefix: Float64Array): void {
  const n = src.length;
  if (half <= 0) {
    dst.set(src);
    return;
  }
  prefix[0] = 0;
  for (let k = 0; k < n; k++) prefix[k + 1] = prefix[k] + src[k];
  for (let k = 0; k < n; k++) {
    const a = Math.max(0, k - half);
    const b = Math.min(n, k + half + 1);
    dst[k] = (prefix[b] - prefix[a]) / (b - a);
  }
}

/** Returns a denoised copy of `channels` using `profile`. */
export function denoise(
  channels: Channels,
  sampleRate: number,
  profile: NoiseProfile,
  opts: DenoiseOptions = {},
  progress?: Progress,
  signal?: Cancel,
): Channels {
  const N = profile.fftSize;
  const hop = N / 4;
  const fft = new RealFFT(N);
  const bins = fft.bins;
  const w = hann(N);
  const norm = 1 / 1.5; // Σ w² of periodic Hann at 75 % overlap
  const floor = Math.pow(10, -Math.max(0, opts.reductionDb ?? 12) / 20);
  const sens = opts.sensitivity ?? 1.5;
  const fHalf = Math.max(0, Math.round(opts.smoothingFreq ?? 2));
  const T = Math.max(0, Math.round(opts.smoothingTime ?? 3));
  const transients = opts.preserveTransients === true;
  const R = 2 * T + 1;

  const frame = new Float64Array(N);
  const rawMask = new Float32Array(bins);
  const prefix = new Float64Array(bins + 1);
  const ringRe = Array.from({ length: R }, () => new Float64Array(bins));
  const ringIm = Array.from({ length: R }, () => new Float64Array(bins));
  const ringMask = Array.from({ length: R }, () => new Float32Array(bins));
  const sum = new Float64Array(bins);
  const th = new Float64Array(bins);
  const knee = new Float64Array(bins);
  const strongAt = new Float64Array(bins);
  const strong = new Uint8Array(bins);
  const reOut = new Float64Array(bins);
  const imOut = new Float64Array(bins);

  const len = channels[0]?.length ?? 0;
  const F = len === 0 ? 0 : Math.ceil((len + N - hop) / hop);
  const out: Channels = channels.map(() => new Float32Array(len));
  const totalWork = F * channels.length;

  channels.forEach((x, c) => {
    const pc = Math.min(c, profile.mean.length - 1);
    const mu = profile.mean[pc];
    const sd = profile.std[pc];
    let noiseEnergy = 0;
    for (let k = 0; k < bins; k++) {
      th[k] = mu[k] + sens * sd[k];
      knee[k] = 2 * th[k];
      strongAt[k] = 4 * th[k];
      noiseEnergy += th[k] * th[k];
    }
    sum.fill(0);
    let prevEnergy = Infinity;
    const y = out[c];

    for (let f = 0; f < F + T; f++) {
      if ((f & 63) === 0) {
        throwIfAborted(signal);
        progress?.(c * F + Math.min(f, F), totalWork);
      }
      const slot = f % R;
      // drop the frame leaving the smoothing window (it shares this slot)
      if (f - R >= 0 && f - R < F) {
        const m = ringMask[slot];
        for (let k = 0; k < bins; k++) sum[k] -= m[k];
      }
      if (f < F) {
        readFrame(x, f * hop - (N - hop), w, frame);
        const re = ringRe[slot];
        const im = ringIm[slot];
        fft.forward(frame, re, im);
        let energy = 0;
        for (let k = 0; k < bins; k++) {
          const mag = Math.sqrt(re[k] * re[k] + im[k] * im[k]);
          energy += mag * mag;
          rawMask[k] = mag <= th[k] ? 0 : mag >= knee[k] ? 1 : (mag - th[k]) / th[k];
          strong[k] = mag >= strongAt[k] ? 1 : 0;
        }
        if (transients && energy > 4 * prevEnergy && energy > noiseEnergy) {
          for (let k = 0; k < bins; k++) if (Math.sqrt(re[k] * re[k] + im[k] * im[k]) > mu[k]) rawMask[k] = 1;
        }
        prevEnergy = energy;
        const m = ringMask[slot];
        smoothBins(rawMask, m, fHalf, prefix);
        // bins far above the threshold are signal: smoothing must not pull them down
        for (let k = 0; k < bins; k++) if (strong[k] === 1) m[k] = 1;
        for (let k = 0; k < bins; k++) sum[k] += m[k];
      }
      const g = f - T;
      if (g < 0 || g >= F) continue;
      const count = Math.min(g + T, F - 1) - Math.max(g - T, 0) + 1;
      const gs = ringRe[g % R];
      const gi = ringIm[g % R];
      const scale = (1 - floor) / count;
      for (let k = 0; k < bins; k++) {
        const gain = floor + scale * sum[k];
        reOut[k] = gs[k] * gain;
        imOut[k] = gi[k] * gain;
      }
      fft.inverse(reOut, imOut, frame);
      const t0 = g * hop - (N - hop);
      const a = Math.max(0, -t0);
      const b = Math.min(N, len - t0);
      for (let i = a; i < b; i++) y[t0 + i] += frame[i] * w[i] * norm;
    }
  });
  progress?.(totalWork, totalWork);
  return out;
}
