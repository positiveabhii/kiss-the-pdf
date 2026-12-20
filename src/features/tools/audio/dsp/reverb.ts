/**
 * Deterministic stereo impulse responses for convolution reverb.
 *
 * The same parameters and seed always give the same IR (seeded mulberry32
 * noise, no Math.random), so live playback through a ConvolverNode and the
 * offline export render use identical reverb.
 *
 * Construction, per channel:
 * - `preDelayMs` of silence;
 * - 8 early reflections spread over the next 8–70 ms (deterministic times,
 *   decreasing gain, random signs, different per channel);
 * - a late tail of white noise shaped by (1 − t/T)^decay and low-passed by a
 *   one-pole filter whose cutoff falls from 18 kHz to 18 kHz·2^(−6·damping)
 *   over the tail (high frequencies die first);
 * - mid/side width: L, R = M ± stereoWidth·S;
 * - normalised so the mean per-channel energy Σh² is 1 (a broadband input
 *   keeps roughly its level in the wet signal).
 */
import type { Channels } from "./types";

export interface ReverbParams {
  /** IR length after the pre-delay, seconds. Default 1.8. */
  seconds?: number;
  /** ms. Default 12. */
  preDelayMs?: number;
  /** Envelope exponent: larger = faster decay. Default 2.5. */
  decay?: number;
  /** High-frequency loss over time, 0–1. Default 0.4. */
  damping?: number;
  /** 0 = mono, 1 = fully decorrelated. Default 1. */
  stereoWidth?: number;
  /** Default 1. */
  seed?: number;
}

export type ReverbPresetId = "room" | "studio" | "hall" | "plate";

export interface ReverbPreset {
  id: ReverbPresetId;
  name: string;
  params: Required<ReverbParams>;
}

export const REVERB_PRESETS: readonly ReverbPreset[] = [
  { id: "room", name: "Room", params: { seconds: 0.8, preDelayMs: 8, decay: 3, damping: 0.5, stereoWidth: 0.8, seed: 11 } },
  { id: "studio", name: "Studio", params: { seconds: 0.5, preDelayMs: 4, decay: 4, damping: 0.6, stereoWidth: 0.6, seed: 23 } },
  { id: "hall", name: "Hall", params: { seconds: 3, preDelayMs: 25, decay: 2, damping: 0.35, stereoWidth: 1, seed: 37 } },
  { id: "plate", name: "Plate", params: { seconds: 2, preDelayMs: 0, decay: 2.2, damping: 0.15, stereoWidth: 1, seed: 53 } },
];

/** Seeded PRNG (mulberry32), uniform in [0, 1). */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One channel of decaying, progressively darker noise plus early reflections. */
function tail(sampleRate: number, len: number, pre: number, decay: number, damping: number, rand: () => number): Float32Array {
  const h = new Float32Array(pre + len);
  const nyq = sampleRate / 2;
  let lp = 0;
  for (let i = 0; i < len; i++) {
    const t = i / len;
    const env = Math.pow(1 - t, decay);
    const fc = Math.min(nyq * 0.95, 18000 * Math.pow(2, -6 * damping * t));
    const c = 1 - Math.exp((-2 * Math.PI * fc) / sampleRate);
    lp += c * (rand() * 2 - 1 - lp);
    h[pre + i] = lp * env;
  }
  // early reflections
  for (let r = 0; r < 8; r++) {
    const ms = 8 + (r + rand()) * 7.75;
    const idx = pre + Math.round((ms / 1000) * sampleRate);
    if (idx >= h.length) continue;
    const gain = 0.6 * Math.pow(0.8, r) * (rand() < 0.5 ? -1 : 1);
    h[idx] += gain;
  }
  return h;
}

/** Generates a 2-channel impulse response at `sampleRate` Hz. */
export function generateImpulseResponse(sampleRate: number, params: ReverbParams = {}): Channels {
  const seconds = Math.max(0.05, params.seconds ?? 1.8);
  const pre = Math.round(((params.preDelayMs ?? 12) / 1000) * sampleRate);
  const decay = Math.max(0.1, params.decay ?? 2.5);
  const damping = Math.min(1, Math.max(0, params.damping ?? 0.4));
  const width = Math.min(1, Math.max(0, params.stereoWidth ?? 1));
  const seed = params.seed ?? 1;
  const len = Math.round(seconds * sampleRate);
  const l = tail(sampleRate, len, pre, decay, damping, mulberry32(seed));
  const r = tail(sampleRate, len, pre, decay, damping, mulberry32((seed * 2654435761 + 0x9e3779b9) >>> 0));
  let energy = 0;
  for (let i = 0; i < l.length; i++) {
    const m = (l[i] + r[i]) / 2;
    const s = ((l[i] - r[i]) / 2) * width;
    l[i] = m + s;
    r[i] = m - s;
    energy += l[i] * l[i] + r[i] * r[i];
  }
  const g = energy > 0 ? 1 / Math.sqrt(energy / 2) : 1;
  for (let i = 0; i < l.length; i++) {
    l[i] *= g;
    r[i] *= g;
  }
  return [l, r];
}
