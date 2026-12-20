/**
 * Level helpers: peak / RMS measurement and gain for peak or loudness targets.
 */
import { measureLoudness } from "./loudness";
import { dbToGain, gainToDb, throwIfAborted, type Cancel, type Channels } from "./types";

/** Highest |sample| over all channels, dBFS (−Infinity for silence). */
export function peakDb(channels: Channels): number {
  let m = 0;
  for (const x of channels) {
    for (let i = 0; i < x.length; i++) {
      const v = x[i] < 0 ? -x[i] : x[i];
      if (v > m) m = v;
    }
  }
  return gainToDb(m);
}

/** RMS over all samples of all channels, dBFS (−Infinity for silence). */
export function rmsDb(channels: Channels): number {
  let s = 0;
  let n = 0;
  for (const x of channels) {
    for (let i = 0; i < x.length; i++) s += x[i] * x[i];
    n += x.length;
  }
  return n === 0 || s === 0 ? -Infinity : 10 * Math.log10(s / n);
}

/** Gain (dB) that brings the sample peak to `targetDb` (0 for silence). */
export function gainForPeak(channels: Channels, targetDb: number): number {
  const p = peakDb(channels);
  return Number.isFinite(p) ? targetDb - p : 0;
}

export interface LoudnessGain {
  /** Gain to apply, dB (0 when the input is silent). */
  gainDb: number;
  /** True when the gain would push the true peak above `maxTruePeakDb`: limit after applying it. */
  needsLimiter: boolean;
  /** Measured integrated loudness before the gain, LUFS. */
  integrated: number;
  /** Measured true peak before the gain, dBTP. */
  truePeakDb: number;
}

/** Gain that brings integrated loudness to `targetLufs`, and whether a limiter must catch the peaks. */
export function gainForLoudness(
  channels: Channels,
  sampleRate: number,
  targetLufs: number,
  maxTruePeakDb?: number,
  signal?: Cancel,
): LoudnessGain {
  const m = measureLoudness(channels, sampleRate, undefined, signal);
  const gainDb = Number.isFinite(m.integrated) ? targetLufs - m.integrated : 0;
  const needsLimiter = maxTruePeakDb !== undefined && m.truePeakDb + gainDb > maxTruePeakDb;
  return { gainDb, needsLimiter, integrated: m.integrated, truePeakDb: m.truePeakDb };
}

/** Multiplies all channels by `gainDb` dB in place. */
export function applyGain(channels: Channels, gainDb: number, signal?: Cancel): void {
  if (gainDb === 0) return;
  const g = dbToGain(gainDb);
  for (const x of channels) {
    throwIfAborted(signal);
    for (let i = 0; i < x.length; i++) x[i] *= g;
  }
}
