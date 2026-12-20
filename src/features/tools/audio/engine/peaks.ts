import type { Channels } from "../dsp/types";

/**
 * Multi-resolution waveform peaks: level 0 holds min/max per `BASE` samples
 * (per channel), each next level merges 4 bins. Drawing at any zoom reads the
 * coarsest level that still has at least one bin per pixel; closer than BASE
 * samples per pixel, the UI reads the samples themselves.
 *
 * Memory: 2 floats per 256 samples per channel per level (+1/3 for the upper
 * levels), about 3.6 MB per hour of stereo 48 kHz audio.
 */
export const BASE = 256;
const FACTOR = 4;

export interface PeakLevel {
  samplesPerBin: number;
  /** [channel] → interleaved [min0, max0, min1, max1, …]. */
  data: Float32Array[];
  bins: number;
}

export interface Peaks {
  length: number;
  channelCount: number;
  levels: PeakLevel[];
}

export function computePeaks(channels: Channels): Peaks {
  const length = channels[0]?.length ?? 0;
  const bins = Math.ceil(length / BASE);
  const level0: PeakLevel = { samplesPerBin: BASE, bins, data: [] };
  for (const ch of channels) {
    const d = new Float32Array(bins * 2);
    for (let b = 0; b < bins; b++) {
      let lo = Infinity;
      let hi = -Infinity;
      const end = Math.min(length, (b + 1) * BASE);
      for (let i = b * BASE; i < end; i++) {
        const v = ch[i];
        if (v < lo) lo = v;
        if (v > hi) hi = v;
      }
      d[2 * b] = lo === Infinity ? 0 : lo;
      d[2 * b + 1] = hi === -Infinity ? 0 : hi;
    }
    level0.data.push(d);
  }
  const levels = [level0];
  while (levels[levels.length - 1].bins > 64) {
    const prev = levels[levels.length - 1];
    const nb = Math.ceil(prev.bins / FACTOR);
    const next: PeakLevel = { samplesPerBin: prev.samplesPerBin * FACTOR, bins: nb, data: [] };
    for (const pd of prev.data) {
      const d = new Float32Array(nb * 2);
      for (let b = 0; b < nb; b++) {
        let lo = Infinity;
        let hi = -Infinity;
        const end = Math.min(prev.bins, (b + 1) * FACTOR);
        for (let i = b * FACTOR; i < end; i++) {
          if (pd[2 * i] < lo) lo = pd[2 * i];
          if (pd[2 * i + 1] > hi) hi = pd[2 * i + 1];
        }
        d[2 * b] = lo;
        d[2 * b + 1] = hi;
      }
      next.data.push(d);
    }
    levels.push(next);
  }
  return { length, channelCount: channels.length, levels };
}

/** The coarsest level with bins no larger than `samplesPerPixel`, or null when raw samples should be drawn. */
export function levelFor(peaks: Peaks, samplesPerPixel: number): PeakLevel | null {
  let best: PeakLevel | null = null;
  for (const l of peaks.levels) if (l.samplesPerBin <= samplesPerPixel) best = l;
  return best;
}

/**
 * Min/max of channel `ch` over the sample range [from, to), from the peaks
 * (exact at bin boundaries, slightly wider inside a bin) or the samples.
 */
export function rangeMinMax(peaks: Peaks, channel: Float32Array | null, ch: number, from: number, to: number, samplesPerPixel: number): [number, number] {
  const a = Math.max(0, Math.floor(from));
  const b = Math.min(peaks.length, Math.ceil(to));
  if (b <= a) return [0, 0];
  const level = levelFor(peaks, samplesPerPixel);
  if (!level || !channel) {
    if (!channel) return [0, 0];
    let lo = Infinity;
    let hi = -Infinity;
    for (let i = a; i < b; i++) {
      const v = channel[i];
      if (v < lo) lo = v;
      if (v > hi) hi = v;
    }
    return [lo, hi];
  }
  const d = level.data[ch];
  const b0 = Math.floor(a / level.samplesPerBin);
  const b1 = Math.max(b0 + 1, Math.ceil(b / level.samplesPerBin));
  let lo = Infinity;
  let hi = -Infinity;
  for (let i = b0; i < b1 && i < level.bins; i++) {
    if (d[2 * i] < lo) lo = d[2 * i];
    if (d[2 * i + 1] > hi) hi = d[2 * i + 1];
  }
  return lo === Infinity ? [0, 0] : [lo, hi];
}
