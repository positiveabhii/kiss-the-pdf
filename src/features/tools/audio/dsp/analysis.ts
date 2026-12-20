/** Whole-file statistics. */
import { gainToDb, type Channels } from "./types";

export interface AudioStats {
  /** Seconds. */
  durationSec: number;
  /** Sample peak over all channels, dBFS. */
  peakDb: number;
  /** RMS over all samples of all channels, dBFS. */
  rmsDb: number;
  /** Mean sample value over all channels (linear, −1…1). */
  dcOffset: number;
  /** Samples with |x| ≥ 0.999, summed over channels. */
  clippedSamples: number;
}

/** Computes duration, peak, RMS, DC offset and clipped-sample count in one pass. */
export function computeStats(channels: Channels, sampleRate: number): AudioStats {
  let peak = 0;
  let sq = 0;
  let sum = 0;
  let clipped = 0;
  let n = 0;
  for (const x of channels) {
    for (let i = 0; i < x.length; i++) {
      const v = x[i];
      const a = v < 0 ? -v : v;
      if (a > peak) peak = a;
      if (a >= 0.999) clipped++;
      sq += v * v;
      sum += v;
    }
    n += x.length;
  }
  return {
    durationSec: (channels[0]?.length ?? 0) / sampleRate,
    peakDb: gainToDb(peak),
    rmsDb: n === 0 || sq === 0 ? -Infinity : 10 * Math.log10(sq / n),
    dcOffset: n === 0 ? 0 : sum / n,
    clippedSamples: clipped,
  };
}
