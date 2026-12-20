/**
 * Shared shapes for the pure audio DSP and format modules.
 *
 * Audio is planar float32: one Float32Array per channel, samples in -1..1
 * (values beyond are allowed mid-chain and clipped only at encode time).
 */
export type Channels = Float32Array[];

export interface Pcm {
  sampleRate: number;
  channels: Channels;
}

/** Called as work advances; `done` and `total` are in any consistent unit (usually samples). */
export type Progress = (done: number, total: number) => void;

/** Anything with an `aborted` flag, e.g. an AbortSignal. Long loops check it and throw `AbortError`. */
export interface Cancel {
  readonly aborted: boolean;
}

export class AbortError extends Error {
  constructor() {
    super("Cancelled");
    this.name = "AbortError";
  }
}

export function throwIfAborted(signal?: Cancel): void {
  if (signal?.aborted) throw new AbortError();
}

export const dbToGain = (db: number) => Math.pow(10, db / 20);
export const gainToDb = (g: number) => (g <= 0 ? -Infinity : 20 * Math.log10(g));
