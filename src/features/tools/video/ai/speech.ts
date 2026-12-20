"use client";

import type { Project } from "../engine/model";
import { mixProject } from "../media/audio-mix";
import { STT_RATE } from "./transcribe";

/** Downmixes and resamples an AudioBuffer to 16 kHz mono for speech recognition. */
export async function toSpeechSamples(buf: AudioBuffer): Promise<Float32Array> {
  const len = Math.max(1, Math.ceil(buf.duration * STT_RATE));
  const ctx = new OfflineAudioContext(1, len, STT_RATE);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.connect(ctx.destination);
  src.start();
  const out = await ctx.startRendering();
  return out.getChannelData(0);
}

/** The project's mixed sound as 16 kHz mono samples (what auto-captions send). Null when the project is silent. */
export async function projectSpeech(p: Project, files: Map<string, Blob>, signal?: AbortSignal, onStage?: (s: string) => void): Promise<Float32Array | null> {
  const mix = await mixProject(p, files, { signal, onStage });
  if (!mix) return null;
  return toSpeechSamples(mix);
}
