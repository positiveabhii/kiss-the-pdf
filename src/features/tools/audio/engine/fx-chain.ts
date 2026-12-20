import {
  applyEq,
  applyGain,
  autoNoiseProfile,
  changeSpeed,
  compress,
  deEss,
  denoise,
  gainForLoudness,
  gainForPeak,
  learnNoiseProfile,
  limit,
  varispeed,
  type EqBand,
} from "../dsp";
import { throwIfAborted, type Cancel, type Channels } from "../dsp/types";
import type { ClipFx } from "./types";

/**
 * The offline effect chain for a clip, in a fixed order that suits voice:
 * noise reduction → hum notch → EQ → de-ess → compressor → speed/pitch →
 * reverse → normalize (with a true-peak limiter when the target needs it).
 * Pure: runs in the DSP worker and in tests. Returns new arrays.
 */
export interface ChainReport {
  /** Steps that did nothing, with why (e.g. no quiet part to learn noise from). */
  notes: string[];
  normalizeGainDb?: number;
}

export const STEP_LABELS = ["Noise reduction", "Hum removal", "EQ", "De-esser", "Compressor", "Speed and pitch", "Reverse", "Normalize"];

export function humBands(frequency: 50 | 60, harmonics: number): EqBand[] {
  const out: EqBand[] = [];
  for (let k = 1; k <= Math.max(1, Math.min(8, harmonics)); k++) out.push({ type: "notch", frequency: frequency * k, q: 18 + k * 4, gainDb: 0 });
  return out;
}

export function processChain(
  input: Channels,
  sampleRate: number,
  fx: ClipFx,
  onStep?: (label: string, index: number) => void,
  signal?: Cancel,
): { channels: Channels; report: ChainReport } {
  const notes: string[] = [];
  let ch: Channels = input.map((c) => new Float32Array(c));
  let normalizeGainDb: number | undefined;
  const step = (i: number) => {
    throwIfAborted(signal);
    onStep?.(STEP_LABELS[i], i);
  };

  if (fx.denoise && fx.denoise.reductionDb > 0) {
    step(0);
    const p = fx.denoise.profile;
    const profile =
      p === "auto"
        ? autoNoiseProfile(ch, sampleRate)
        : learnNoiseProfile(ch, sampleRate, Math.floor(p.start * sampleRate), Math.ceil(p.end * sampleRate));
    if (profile) ch = denoise(ch, sampleRate, profile, { reductionDb: fx.denoise.reductionDb, sensitivity: fx.denoise.sensitivity }, undefined, signal);
    else notes.push("Noise reduction skipped: no quiet part to learn the noise from. Select a stretch of noise only and use “Learn from selection”.");
  }
  if (fx.hum) {
    step(1);
    applyEq(ch, sampleRate, humBands(fx.hum.frequency, fx.hum.harmonics), signal);
  }
  if (fx.eq && fx.eq.some((b) => b.enabled !== false)) {
    step(2);
    applyEq(ch, sampleRate, fx.eq, signal);
  }
  if (fx.deess) {
    step(3);
    deEss(ch, sampleRate, { ...fx.deess, mode: "split" }, signal);
  }
  if (fx.compressor) {
    step(4);
    compress(ch, sampleRate, { ...fx.compressor, detector: "rms", stereoLink: true }, signal);
  }
  if (fx.speed && (Math.abs(fx.speed.tempo - 1) > 1e-6 || Math.abs(fx.speed.semitones) > 1e-6)) {
    step(5);
    ch = fx.speed.keepPitch ? changeSpeed(ch, sampleRate, { tempo: fx.speed.tempo, semitones: fx.speed.semitones }, undefined, signal) : varispeed(ch, fx.speed.tempo, signal);
  }
  if (fx.reverse) {
    step(6);
    for (const c of ch) c.reverse();
  }
  if (fx.normalize) {
    step(7);
    const n = fx.normalize;
    if (n.mode === "peak") {
      normalizeGainDb = gainForPeak(ch, n.target);
      if (Number.isFinite(normalizeGainDb)) applyGain(ch, normalizeGainDb);
    } else {
      const g = gainForLoudness(ch, sampleRate, n.target, n.ceilingDb, signal);
      if (Number.isFinite(g.gainDb)) {
        normalizeGainDb = g.gainDb;
        applyGain(ch, g.gainDb);
        if (g.needsLimiter) limit(ch, sampleRate, { ceilingDb: n.ceilingDb, truePeak: true }, signal);
      } else notes.push("Normalize skipped: the clip is silent.");
    }
  }
  return { channels: ch, report: { notes, normalizeGainDb } };
}

/** A stable key for caching a source processed with these effects. */
export function fxKey(sourceId: string, fx: ClipFx): string {
  const keys = Object.keys(fx).filter((k) => fx[k as keyof ClipFx] !== undefined && fx[k as keyof ClipFx] !== false).sort();
  if (keys.length === 0) return sourceId;
  return `${sourceId}|${JSON.stringify(fx, keys)}`;
}

/** The one-click "Clean up voice" chain (tuned for speech recorded on a phone or laptop). */
export function voiceCleanupFx(strength: "gentle" | "standard" | "strong" = "standard", targetLufs = -16): ClipFx {
  const nr = strength === "gentle" ? 8 : strength === "strong" ? 18 : 12;
  return {
    denoise: { reductionDb: nr, sensitivity: 1.5, profile: "auto" },
    eq: [
      { type: "highpass", frequency: 80, q: 0.7, gainDb: 0 },
      { type: "peaking", frequency: 300, q: 1, gainDb: -2 },
      { type: "peaking", frequency: 3200, q: 0.9, gainDb: 2.5 },
      { type: "highshelf", frequency: 9000, q: 0.7, gainDb: 1.5 },
    ],
    deess: { thresholdDb: -28, maxReductionDb: 6, frequency: 6500 },
    compressor: { thresholdDb: -22, ratio: 3, attackMs: 8, releaseMs: 140, kneeDb: 6, makeupDb: 0 },
    normalize: { mode: "lufs", target: targetLufs, ceilingDb: -1 },
  };
}
