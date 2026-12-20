import type { EqBand } from "../dsp/biquad";

/**
 * The editor's project model. Plain, serialisable data (no AudioBuffers):
 * audio lives in a store keyed by source id, so a project can be autosaved,
 * diffed for undo/redo and rendered anywhere. All times are seconds on the
 * timeline; gains are dB; pan is -1 (left) … 1 (right).
 */

export type FadeCurve = "linear" | "equal-power" | "exponential" | "s-curve";

export interface Fade {
  /** Seconds. 0 = no fade. */
  duration: number;
  curve: FadeCurve;
}

/** Offline processing baked into a derived copy of the clip's source (the original is kept). */
export interface ClipFx {
  /** Spectral noise reduction; profile learnt from the quietest parts ("auto") or from a region of the source (seconds). */
  denoise?: { reductionDb: number; sensitivity: number; profile: "auto" | { start: number; end: number } };
  /** Notch out mains hum and its harmonics. */
  hum?: { frequency: 50 | 60; harmonics: number };
  eq?: EqBand[];
  deess?: { thresholdDb: number; maxReductionDb: number; frequency: number };
  compressor?: { thresholdDb: number; ratio: number; attackMs: number; releaseMs: number; kneeDb: number; makeupDb: number };
  /** tempo 0.5–2 (2 = twice as fast); semitones -12…12; keepPitch false = tape-style (both change together). */
  speed?: { tempo: number; semitones: number; keepPitch: boolean };
  reverse?: boolean;
  normalize?: { mode: "peak" | "lufs"; target: number; ceilingDb: number };
}

export interface Clip {
  id: string;
  trackId: string;
  sourceId: string;
  name: string;
  /** Timeline position of the clip's first sample. */
  start: number;
  /** Where in the (processed) source the clip begins. */
  offset: number;
  duration: number;
  gainDb: number;
  fadeIn: Fade;
  fadeOut: Fade;
  muted: boolean;
  groupId?: string;
  fx: ClipFx;
}

/** Live (real-time) processing on a whole track: the same Web Audio nodes play it and render it. */
export interface TrackFx {
  eq?: EqBand[];
  compressor?: { thresholdDb: number; ratio: number; attackMs: number; releaseMs: number; kneeDb: number; makeupDb: number };
  reverb?: { preset: "room" | "studio" | "hall" | "plate"; mix: number };
}

export interface Track {
  id: string;
  name: string;
  gainDb: number;
  pan: number;
  mute: boolean;
  solo: boolean;
  fx: TrackFx;
  color: TrackColor;
}

export type TrackColor = "violet" | "mint" | "coral" | "sky" | "butter" | "pink" | "teal" | "peach";

export interface Marker {
  id: string;
  time: number;
  label: string;
}

export interface Project {
  version: 1;
  name: string;
  sampleRate: number;
  tracks: Track[];
  clips: Clip[];
  markers: Marker[];
  master: { gainDb: number };
}

/** Metadata about an audio source; its samples live in the source store. */
export interface SourceInfo {
  id: string;
  name: string;
  sampleRate: number;
  channelCount: number;
  /** Seconds. */
  duration: number;
}
