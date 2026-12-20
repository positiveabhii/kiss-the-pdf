/**
 * Shared shapes for the audio file-format layer (encoders, muxers, sniffing).
 *
 * Everything here runs on the user's device. Input audio is planar float32
 * (`Channels` from the DSP layer), samples nominally in -1..1; encoders clip.
 */
import type { Channels } from "../dsp/types";

export type ExportFormat = "wav" | "mp3" | "flac" | "opus" | "aac";

export interface EncodeOptions {
  format: ExportFormat;
  /** Sample rate of the audio passed to `write()`. */
  sampleRate: number;
  channelCount: number;
  /** mp3, opus, aac. */
  bitrateKbps?: number;
  /** wav: 16 | 24 | 32 (32 = IEEE float); flac: 16 | 24. */
  bitDepth?: 16 | 24 | 32;
}

/**
 * Push-style encoder. Call `write()` with consecutive chunks (any length, all
 * channels the same length, `channelCount` channels), awaiting each call; then
 * `finish()` once for the file. `abort()` drops everything (safe to call any
 * time, also after `finish()`); later calls reject.
 */
export interface StreamingEncoder {
  write(chunk: Channels): Promise<void>;
  finish(): Promise<Blob>;
  abort(): void;
}

export interface FormatInfo {
  format: ExportFormat;
  /** "MP3", "WAV", "FLAC", "M4A (AAC)", "Opus (Ogg)". */
  label: string;
  /** Without the dot: "mp3", "wav", "flac", "m4a", "opus". */
  ext: string;
  mime: string;
  lossy: boolean;
  supported: boolean;
  /** Why `supported` is false (user-facing sentence). */
  reason?: string;
  bitrates?: number[];
  defaultBitrate?: number;
}
