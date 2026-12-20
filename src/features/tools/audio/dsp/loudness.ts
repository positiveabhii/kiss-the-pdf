/**
 * Loudness metering per ITU-R BS.1770-4 / EBU R128 (Tech 3341, 3342).
 *
 * - K-weighting: pre-filter high shelf + RLB high-pass, derived for any
 *   sample rate from the analog prototypes used by libebur128/pyloudnorm, so
 *   at 48 kHz they equal the coefficients published in BS.1770.
 * - Channel weights: 1.0 for channels 0–2 (L, R, C), 1.41 for surrounds;
 *   for 6-channel input channel 3 is treated as LFE (weight 0). Mono counts
 *   once (a mono file is NOT doubled).
 * - Everything is built from 100 ms sub-blocks (`round(0.1 · sampleRate)`
 *   samples; exact for all common rates):
 *   - momentary = last 4 sub-blocks (400 ms), short-term = last 30 (3 s);
 *     while fewer exist the window is zero-padded (as libebur128 does).
 *   - integrated: 400 ms blocks every 100 ms (75 % overlap), absolute gate
 *     −70 LUFS, relative gate −10 LU.
 *   - LRA (Tech 3342): 3 s short-term blocks every 100 ms, absolute gate
 *     −70 LUFS, relative gate −20 LU, LRA = P95 − P10 (nearest rank).
 *     Returns 0 when there are no gated short-term blocks.
 * - True peak: 4× oversampling, see `oversample.ts` (16 taps per phase).
 *
 * The streaming meter accumulates per channel in sample order, so results
 * are bit-identical whatever the chunk sizes.
 *
 * Speed (Node 22, Apple silicon): ~17 M samples/s, i.e. 60 s of 48 kHz stereo
 * in ~0.33 s (≈180× real time); true-peak interpolation dominates.
 */
import { segmentPeak, TP_AFTER, TP_BEFORE } from "./oversample";
import { gainToDb, throwIfAborted, type Cancel, type Channels, type Progress } from "./types";

export interface KWeighting {
  shelf: { b0: number; b1: number; b2: number; a1: number; a2: number };
  highpass: { b0: number; b1: number; b2: number; a1: number; a2: number };
}

/** K-weighting filter coefficients (normalised, a0 = 1) for `sampleRate` Hz. */
export function kWeighting(sampleRate: number): KWeighting {
  // Stage 1: high shelf (head acoustics)
  const f0 = 1681.974450955533;
  const G = 3.999843853973347;
  const Q = 0.7071752369554196;
  const K = Math.tan((Math.PI * f0) / sampleRate);
  const Vh = Math.pow(10, G / 20);
  const Vb = Math.pow(Vh, 0.4996667741545416);
  const a0 = 1 + K / Q + K * K;
  const shelf = {
    b0: (Vh + (Vb * K) / Q + K * K) / a0,
    b1: (2 * (K * K - Vh)) / a0,
    b2: (Vh - (Vb * K) / Q + K * K) / a0,
    a1: (2 * (K * K - 1)) / a0,
    a2: (1 - K / Q + K * K) / a0,
  };
  // Stage 2: RLB high-pass
  const f1 = 38.13547087602444;
  const Q1 = 0.5003270373238773;
  const K1 = Math.tan((Math.PI * f1) / sampleRate);
  const d = 1 + K1 / Q1 + K1 * K1;
  const highpass = { b0: 1, b1: -2, b2: 1, a1: (2 * (K1 * K1 - 1)) / d, a2: (1 - K1 / Q1 + K1 * K1) / d };
  return { shelf, highpass };
}

/** BS.1770 channel weight for channel `index` of `count`. */
export function channelWeight(index: number, count: number): number {
  if (count === 6 && index === 3) return 0; // LFE in 5.1 (L R C LFE Ls Rs)
  return index < 3 ? 1 : 1.41;
}

export interface LoudnessMeter {
  /** Feeds the next chunk (any length; all channels the same length). */
  push(chunk: Channels): void;
  /** Gated integrated loudness, LUFS. */
  integrated(): number;
  /** Momentary loudness (last 400 ms), LUFS. */
  momentary(): number;
  /** Short-term loudness (last 3 s), LUFS. */
  shortTerm(): number;
  /** Loudness range, LU. */
  lra(): number;
  /** Highest momentary value so far, LUFS. */
  momentaryMax(): number;
  /** Highest short-term value so far, LUFS. */
  shortTermMax(): number;
  /** Sample peak, dBFS. */
  samplePeakDb(): number;
  /** True peak (4× oversampled), dBTP. */
  truePeakDb(): number;
}

const ABS_GATE = -70;
const energyToLufs = (z: number) => (z > 0 ? -0.691 + 10 * Math.log10(z) : -Infinity);
const lufsToEnergy = (l: number) => Math.pow(10, (l + 0.691) / 10);

/** Creates a streaming BS.1770 meter for `channelCount` channels at `sampleRate` Hz. */
export function createLoudnessMeter(sampleRate: number, channelCount: number): LoudnessMeter {
  const k = kWeighting(sampleRate);
  const step = Math.max(1, Math.round(0.1 * sampleRate));
  const weights = Array.from({ length: channelCount }, (_, i) => channelWeight(i, channelCount));
  const filt = new Float64Array(4 * channelCount); // per channel: shelf z1 z2, hp z1 z2
  const acc = new Float64Array(channelCount); // Σ y² of the current sub-block
  let subPos = 0;
  let subs = new Float64Array(1024); // weighted Σ y² per completed sub-block
  let nSubs = 0;
  let samplePeak = 0;
  let interPeak = 0;
  const tailLen = TP_BEFORE + TP_AFTER;
  const tails = Array.from({ length: channelCount }, () => new Float32Array(tailLen));
  let ext = new Float32Array(0);
  let momMax = -Infinity;
  let stMax = -Infinity;
  // running sums over the last 4 / 30 sub-blocks for the max trackers
  let sum4 = 0;
  let sum30 = 0;

  const completeSub = () => {
    let e = 0;
    for (let c = 0; c < channelCount; c++) {
      e += weights[c] * acc[c];
      acc[c] = 0;
    }
    if (nSubs === subs.length) {
      const grown = new Float64Array(subs.length * 2);
      grown.set(subs);
      subs = grown;
    }
    subs[nSubs++] = e;
    sum4 += e - (nSubs > 4 ? subs[nSubs - 5] : 0);
    sum30 += e - (nSubs > 30 ? subs[nSubs - 31] : 0);
    // recompute exactly now and then to cancel drift of the running sums
    if (nSubs % 1000 === 0) {
      sum4 = windowSum(4);
      sum30 = windowSum(30);
    }
    const m = energyToLufs(Math.max(0, sum4) / (4 * step));
    const s = energyToLufs(Math.max(0, sum30) / (30 * step));
    if (m > momMax) momMax = m;
    if (s > stMax) stMax = s;
  };

  const windowSum = (len: number) => {
    let s = 0;
    for (let i = Math.max(0, nSubs - len); i < nSubs; i++) s += subs[i];
    return s;
  };

  const filterSegment = (c: number, x: Float32Array, from: number, to: number) => {
    const { shelf: s, highpass: h } = k;
    const o = 4 * c;
    let s1 = filt[o];
    let s2 = filt[o + 1];
    let h1 = filt[o + 2];
    let h2 = filt[o + 3];
    let sum = acc[c];
    let peak = samplePeak;
    for (let i = from; i < to; i++) {
      const v = x[i];
      const av = v < 0 ? -v : v;
      if (av > peak) peak = av;
      const y = s.b0 * v + s1;
      s1 = s.b1 * v - s.a1 * y + s2;
      s2 = s.b2 * v - s.a2 * y;
      const z = y + h1; // highpass b0 = 1
      h1 = -2 * y - h.a1 * z + h2;
      h2 = y - h.a2 * z;
      sum += z * z;
    }
    filt[o] = Math.abs(s1) < 1e-30 ? 0 : s1;
    filt[o + 1] = Math.abs(s2) < 1e-30 ? 0 : s2;
    filt[o + 2] = Math.abs(h1) < 1e-30 ? 0 : h1;
    filt[o + 3] = Math.abs(h2) < 1e-30 ? 0 : h2;
    acc[c] = sum;
    samplePeak = peak;
  };

  const truePeakChunk = (c: number, x: Float32Array) => {
    const need = tailLen + x.length;
    if (ext.length < need) ext = new Float32Array(Math.max(need, ext.length * 2));
    const tail = tails[c];
    ext.set(tail, 0);
    ext.set(x, tailLen);
    let peak = interPeak;
    for (let i = TP_BEFORE, end = need - TP_AFTER; i < end; i++) {
      const p = segmentPeak(ext, i);
      if (p > peak) peak = p;
    }
    interPeak = peak;
    tail.set(ext.subarray(need - tailLen, need));
  };

  const push = (chunk: Channels) => {
    if (chunk.length === 0) return;
    const len = chunk[0].length;
    let pos = 0;
    while (pos < len) {
      const n = Math.min(len - pos, step - subPos);
      for (let c = 0; c < channelCount; c++) filterSegment(c, chunk[c], pos, pos + n);
      pos += n;
      subPos += n;
      if (subPos === step) {
        subPos = 0;
        completeSub();
      }
    }
    for (let c = 0; c < channelCount; c++) truePeakChunk(c, chunk[c]);
  };

  const integrated = () => {
    if (nSubs < 4) return -Infinity;
    const absE = lufsToEnergy(ABS_GATE);
    const norm = 4 * step;
    let total = 0;
    let count = 0;
    for (let j = 3; j < nSubs; j++) {
      const z = (subs[j - 3] + subs[j - 2] + subs[j - 1] + subs[j]) / norm;
      if (z > absE) {
        total += z;
        count++;
      }
    }
    if (count === 0) return -Infinity;
    const relE = lufsToEnergy(energyToLufs(total / count) - 10);
    const gate = Math.max(absE, relE);
    total = 0;
    count = 0;
    for (let j = 3; j < nSubs; j++) {
      const z = (subs[j - 3] + subs[j - 2] + subs[j - 1] + subs[j]) / norm;
      if (z > gate) {
        total += z;
        count++;
      }
    }
    return count === 0 ? -Infinity : energyToLufs(total / count);
  };

  const lra = () => {
    if (nSubs < 30) return 0;
    const absE = lufsToEnergy(ABS_GATE);
    const norm = 30 * step;
    const st = new Float64Array(nSubs - 29);
    let s = 0;
    for (let i = 0; i < 30; i++) s += subs[i];
    for (let j = 29; ; j++) {
      st[j - 29] = s / norm;
      if (j + 1 >= nSubs) break;
      s += subs[j + 1] - subs[j - 29];
    }
    let total = 0;
    let count = 0;
    for (let i = 0; i < st.length; i++) {
      if (st[i] > absE) {
        total += st[i];
        count++;
      }
    }
    if (count === 0) return 0;
    const relE = lufsToEnergy(energyToLufs(total / count) - 20);
    const gate = Math.max(absE, relE);
    const kept: number[] = [];
    for (let i = 0; i < st.length; i++) if (st[i] > gate) kept.push(energyToLufs(st[i]));
    if (kept.length === 0) return 0;
    kept.sort((a, b) => a - b);
    const at = (p: number) => kept[Math.round((kept.length - 1) * p)];
    return at(0.95) - at(0.1);
  };

  const truePeakDb = () => {
    let peak = Math.max(samplePeak, interPeak);
    // finish the last segments against trailing silence (without touching state)
    const tmp = new Float32Array(tailLen + TP_AFTER);
    for (let c = 0; c < channelCount; c++) {
      tmp.fill(0);
      tmp.set(tails[c], 0);
      for (let i = TP_BEFORE; i < tailLen; i++) {
        const p = segmentPeak(tmp, i);
        if (p > peak) peak = p;
      }
    }
    return gainToDb(peak);
  };

  return {
    push,
    integrated,
    momentary: () => (nSubs === 0 ? -Infinity : energyToLufs(windowSum(4) / (4 * step))),
    shortTerm: () => (nSubs === 0 ? -Infinity : energyToLufs(windowSum(30) / (30 * step))),
    lra,
    momentaryMax: () => momMax,
    shortTermMax: () => stMax,
    samplePeakDb: () => gainToDb(samplePeak),
    truePeakDb,
  };
}

export interface LoudnessResult {
  /** Integrated loudness, LUFS. */
  integrated: number;
  /** Loudness range, LU. */
  lra: number;
  /** dBFS. */
  samplePeakDb: number;
  /** dBTP. */
  truePeakDb: number;
  /** LUFS. */
  momentaryMax: number;
  /** LUFS. */
  shortTermMax: number;
}

const CHUNK = 1 << 16;

/** Measures a whole buffer. `progress` is reported in samples (per channel). */
export function measureLoudness(channels: Channels, sampleRate: number, progress?: Progress, signal?: Cancel): LoudnessResult {
  const meter = createLoudnessMeter(sampleRate, channels.length);
  const len = channels.length ? channels[0].length : 0;
  for (let s = 0; s < len; s += CHUNK) {
    throwIfAborted(signal);
    const e = Math.min(len, s + CHUNK);
    meter.push(channels.map((ch) => ch.subarray(s, e)));
    progress?.(e, len);
  }
  return {
    integrated: meter.integrated(),
    lra: meter.lra(),
    samplePeakDb: meter.samplePeakDb(),
    truePeakDb: meter.truePeakDb(),
    momentaryMax: meter.momentaryMax(),
    shortTermMax: meter.shortTermMax(),
  };
}
