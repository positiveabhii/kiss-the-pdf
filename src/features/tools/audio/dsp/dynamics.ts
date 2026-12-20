/**
 * Feed-forward dynamics: compressor and downward expander / noise gate.
 *
 * Both work in the log domain:
 *   level detector (linear) → dB → static gain curve (soft knee)
 *   → attack/release smoothing of the gain reduction (dB) → output gain.
 *
 * Detectors:
 * - "peak": instant-attack peak follower that decays with `releaseMs`
 *   (a steady tone therefore reads as its peak with < 0.1 dB ripple).
 * - "rms": one-pole mean-square follower with a 10 ms time constant.
 * With `stereoLink` (default) the detector takes the max across channels and
 * one gain is applied to all channels, which keeps the stereo image.
 *
 * Speed (Node 22, Apple silicon): ~57 M samples/s (60 s 48 kHz stereo in 0.1 s).
 */
import { throwIfAborted, type Cancel, type Channels } from "./types";

export interface CompressorOptions {
  /** dBFS. */
  thresholdDb: number;
  /** n:1, ≥ 1. */
  ratio: number;
  /** Knee width, dB (0 = hard knee). */
  kneeDb?: number;
  /** ms. */
  attackMs?: number;
  /** ms. */
  releaseMs?: number;
  /** dB added after compression. */
  makeupDb?: number;
  detector?: "peak" | "rms";
  stereoLink?: boolean;
}

export interface GateOptions {
  /** dBFS: below this the signal is attenuated. */
  thresholdDb: number;
  /** Expansion ratio (e.g. 2 = 1 dB under threshold becomes 2 dB under). Omit for a hard gate. */
  ratio?: number;
  /** Maximum attenuation, dB (positive). Default 40. */
  rangeDb?: number;
  /** Opening time, ms. Default 1. */
  attackMs?: number;
  /** Time the gate stays open after the level drops, ms. Default 50. */
  holdMs?: number;
  /** Closing time, ms. Default 100. */
  releaseMs?: number;
  stereoLink?: boolean;
}

/** One-pole smoothing coefficient for a time constant of `ms` milliseconds. */
export const timeCoef = (ms: number, sampleRate: number) => (ms <= 0 ? 0 : Math.exp(-1 / ((ms / 1000) * sampleRate)));

const LOG_SCALE = 20 / Math.LN10;
const BLOCK = 1 << 16;

/** Gain reduction (dB, ≤ 0) of a soft-knee compressor for input level `x` dB. */
export function compressorCurve(x: number, threshold: number, ratio: number, knee: number): number {
  const over = x - threshold;
  if (knee > 0 && 2 * Math.abs(over) <= knee) {
    const t = over + knee / 2;
    return ((1 / ratio - 1) * t * t) / (2 * knee);
  }
  return over > 0 ? over * (1 / ratio - 1) : 0;
}

/** Groups channels for detection: one linked group, or one group per channel. */
const groupsOf = (channels: Channels, link: boolean): Channels[] => (link ? [channels] : channels.map((c) => [c]));

/** Compresses `channels` in place. */
export function compress(channels: Channels, sampleRate: number, opts: CompressorOptions, signal?: Cancel): void {
  const threshold = opts.thresholdDb;
  const ratio = Math.max(1, opts.ratio);
  const knee = Math.max(0, opts.kneeDb ?? 0);
  const aA = timeCoef(opts.attackMs ?? 10, sampleRate);
  const aR = timeCoef(opts.releaseMs ?? 100, sampleRate);
  const aRms = timeCoef(10, sampleRate);
  const makeup = opts.makeupDb ?? 0;
  const rms = opts.detector === "rms";
  // below this level (dB) the curve is flat, so the gain computer can be skipped
  const flatBelow = threshold - knee / 2;

  for (const group of groupsOf(channels, opts.stereoLink !== false)) {
    const len = group[0]?.length ?? 0;
    const nc = group.length;
    let env = 0;
    let gr = 0; // smoothed gain reduction, dB
    for (let s = 0; s < len; s += BLOCK) {
      throwIfAborted(signal);
      const e = Math.min(len, s + BLOCK);
      for (let i = s; i < e; i++) {
        let lvl = 0;
        for (let c = 0; c < nc; c++) {
          const v = group[c][i];
          const a = rms ? v * v : v < 0 ? -v : v;
          if (a > lvl) lvl = a;
        }
        if (rms) env = aRms * env + (1 - aRms) * lvl;
        else env = lvl > env ? lvl : aR * env + (1 - aR) * lvl;
        const level = rms ? Math.sqrt(env) : env;
        const x = level > 1e-10 ? LOG_SCALE * Math.log(level) : -200;
        const target = x <= flatBelow ? 0 : compressorCurve(x, threshold, ratio, knee);
        gr = target < gr ? aA * gr + (1 - aA) * target : aR * gr + (1 - aR) * target;
        const db = gr + makeup;
        if (db !== 0) {
          const g = Math.exp(db / LOG_SCALE);
          for (let c = 0; c < nc; c++) group[c][i] *= g;
        }
      }
      if (Math.abs(gr) < 1e-9) gr = 0;
    }
  }
}

/** Downward expander / noise gate, in place. */
export function expandGate(channels: Channels, sampleRate: number, opts: GateOptions, signal?: Cancel): void {
  const threshold = opts.thresholdDb;
  const range = Math.abs(opts.rangeDb ?? 40);
  const ratio = opts.ratio;
  const aA = timeCoef(opts.attackMs ?? 1, sampleRate);
  const aR = timeCoef(opts.releaseMs ?? 100, sampleRate);
  const aDet = timeCoef(10, sampleRate); // detector decay
  const holdSamples = Math.round(((opts.holdMs ?? 50) / 1000) * sampleRate);

  for (const group of groupsOf(channels, opts.stereoLink !== false)) {
    const len = group[0]?.length ?? 0;
    const nc = group.length;
    let env = 0;
    let gr = -range; // start closed so leading noise is gated too
    let hold = 0;
    for (let s = 0; s < len; s += BLOCK) {
      throwIfAborted(signal);
      const e = Math.min(len, s + BLOCK);
      for (let i = s; i < e; i++) {
        let lvl = 0;
        for (let c = 0; c < nc; c++) {
          const v = group[c][i];
          const a = v < 0 ? -v : v;
          if (a > lvl) lvl = a;
        }
        env = lvl > env ? lvl : aDet * env + (1 - aDet) * lvl;
        const x = env > 1e-10 ? LOG_SCALE * Math.log(env) : -200;
        let target: number;
        if (x >= threshold) {
          target = 0;
          hold = holdSamples;
        } else if (hold > 0) {
          target = 0;
          hold--;
        } else if (ratio === undefined || !Number.isFinite(ratio)) {
          target = -range;
        } else {
          target = Math.max(-range, (x - threshold) * (Math.max(1, ratio) - 1));
        }
        // opening (gain rising) uses attack, closing uses release
        gr = target > gr ? aA * gr + (1 - aA) * target : aR * gr + (1 - aR) * target;
        if (gr < -1e-6) {
          const g = Math.exp(gr / LOG_SCALE);
          for (let c = 0; c < nc; c++) group[c][i] *= g;
        }
      }
    }
  }
}
