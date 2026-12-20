import { createLimiter, createLoudnessMeter } from "../dsp";
import { dbToGain, gainToDb, type Channels } from "../dsp/types";
import { createEncoder, estimateSize } from "../formats/encode";
import type { ExportFormat } from "../formats/types";
import { renderWindow, reverbTail } from "./graph";
import { projectDuration } from "./project";
import type { AudioStore } from "./store";
import type { Clip, Project } from "./types";

/**
 * Export: render (or take) audio in chunks, optionally normalise it (a first
 * pass measures loudness or peak), run it through a true-peak limiter, and
 * stream it into the chosen encoder. Memory stays around one chunk plus the
 * encoded file, except that short exports keep the first pass's chunks to
 * avoid rendering twice.
 */

export interface ExportSettings {
  format: ExportFormat;
  bitrateKbps?: number;
  bitDepth?: 16 | 24 | 32;
  sampleRate: number;
  channels: 1 | 2;
  /** Loudness (LUFS) or peak (dBFS) target; omitted = keep the level. */
  normalize?: { mode: "lufs" | "peak"; target: number };
  /** Brick-wall true-peak limiter ceiling in dBTP; null = no limiter. */
  ceilingDb: number | null;
}

export type ExportProgress = (fraction: number, label: string) => void;

const CHUNK_SEC = 30;
/** Keep first-pass chunks in memory below this many samples (≈ 15 min of 48 kHz stereo). */
const KEEP_LIMIT = 15 * 60 * 48000 * 2;

const abortErr = () => {
  const e = new Error("Cancelled");
  e.name = "AbortError";
  return e;
};
const check = (s?: AbortSignal) => {
  if (s?.aborted) throw abortErr();
};
const tick = () => new Promise<void>((r) => setTimeout(r, 0));

/** A source of consecutive chunks; called with increasing indexes. */
type ChunkSource = { count: number; read(i: number): Promise<Channels> };

async function runPipeline(src: ChunkSource, sampleRate: number, s: ExportSettings, onProgress: ExportProgress | undefined, signal: AbortSignal | undefined): Promise<{ blob: Blob; gainDb: number; truePeakDb: number }> {
  let gainDb = 0;
  let kept: Channels[] | null = null;
  const passes = s.normalize ? 2 : 1;
  if (s.normalize) {
    const meter = createLoudnessMeter(sampleRate, s.channels);
    let peak = 0;
    let keptSamples = 0;
    kept = [];
    for (let i = 0; i < src.count; i++) {
      check(signal);
      const c = await src.read(i);
      if (s.normalize.mode === "lufs") meter.push(c);
      else for (const ch of c) for (let k = 0; k < ch.length; k++) peak = Math.max(peak, Math.abs(ch[k]));
      keptSamples += c[0].length * c.length;
      if (kept && keptSamples <= KEEP_LIMIT) kept.push(c);
      else kept = null;
      onProgress?.((i + 1) / src.count / passes, "Measuring loudness");
      await tick();
    }
    const level = s.normalize.mode === "lufs" ? meter.integrated() : gainToDb(peak);
    if (!Number.isFinite(level)) throw new Error("The audio is silent, so it can't be normalised. Turn off normalising to export it as it is.");
    gainDb = s.normalize.target - level;
  }
  const enc = await createEncoder({ format: s.format, sampleRate, channelCount: s.channels, bitrateKbps: s.bitrateKbps, bitDepth: s.bitDepth });
  const limiter = s.ceilingDb !== null ? createLimiter(sampleRate, s.channels, { ceilingDb: s.ceilingDb, truePeak: true, releaseMs: 80, lookaheadMs: 5 }) : null;
  const outMeter = createLoudnessMeter(sampleRate, s.channels);
  const g = dbToGain(gainDb);
  try {
    for (let i = 0; i < src.count; i++) {
      check(signal);
      let c = kept?.[i] ?? (await src.read(i));
      if (gainDb !== 0) for (const ch of c) for (let k = 0; k < ch.length; k++) ch[k] *= g;
      if (limiter) c = limiter.process(c);
      if (c[0].length) {
        outMeter.push(c);
        await enc.write(c);
      }
      if (kept) kept[i] = [];
      onProgress?.((passes - 1 + (i + 1) / src.count) / passes, "Encoding");
      await tick();
    }
    if (limiter) {
      const rest = limiter.flush();
      if (rest[0].length) {
        outMeter.push(rest);
        await enc.write(rest);
      }
    }
    check(signal);
    const blob = await enc.finish();
    return { blob, gainDb, truePeakDb: outMeter.truePeakDb() };
  } catch (err) {
    enc.abort();
    throw err;
  }
}

/** Clips the export needs, processed (waits for effects still being applied). */
export async function prepareClips(project: Project, store: AudioStore, onProgress?: ExportProgress, signal?: AbortSignal): Promise<(c: Clip) => AudioBuffer | undefined> {
  const todo = project.clips.filter((c) => !c.muted);
  let done = 0;
  for (const c of todo) {
    check(signal);
    await store.ensure(c.sourceId, c.fx);
    done++;
    onProgress?.(done / Math.max(1, todo.length), "Applying effects");
  }
  return (c) => store.playable(c.sourceId, c.fx)?.audio.buffer;
}

export async function exportProject(
  project: Project,
  store: AudioStore,
  s: ExportSettings,
  range: { start: number; end: number } | null,
  onProgress?: ExportProgress,
  signal?: AbortSignal,
): Promise<{ blob: Blob; gainDb: number; truePeakDb: number; duration: number }> {
  const start = range?.start ?? 0;
  const end = range?.end ?? projectDuration(project);
  if (end - start <= 0.001) throw new Error("There is nothing to export yet: add some audio to the timeline first.");
  const bufferFor = await prepareClips(project, store, (f) => onProgress?.(f * 0.05, "Applying effects"), signal);
  const preroll = reverbTail(project) + 0.5;
  const count = Math.ceil((end - start) / CHUNK_SEC);
  const src: ChunkSource = {
    count,
    read: (i) => {
      const a = start + i * CHUNK_SEC;
      const b = Math.min(end, a + CHUNK_SEC);
      return renderWindow(project, bufferFor, a, b, s.sampleRate, s.channels, preroll);
    },
  };
  const r = await runPipeline(src, s.sampleRate, s, (f, l) => onProgress?.(0.05 + f * 0.95, l), signal);
  return { ...r, duration: end - start };
}

/** Exports ready audio (e.g. a focused tool's result) with the same normalise → limit → encode path. */
export async function exportChannels(channels: Channels, sampleRate: number, s: Omit<ExportSettings, "sampleRate"> & { sampleRate?: number }, onProgress?: ExportProgress, signal?: AbortSignal): Promise<{ blob: Blob; gainDb: number; truePeakDb: number }> {
  let ch = channels;
  if (s.channels === 1 && ch.length > 1) {
    const m = new Float32Array(ch[0].length);
    for (const c of ch) for (let i = 0; i < m.length; i++) m[i] += c[i] / ch.length;
    ch = [m];
  } else if (s.channels === 2 && ch.length === 1) ch = [ch[0], ch[0]];
  else if (ch.length > 2) ch = ch.slice(0, 2);
  const step = CHUNK_SEC * sampleRate;
  const len = ch[0].length;
  const src: ChunkSource = { count: Math.max(1, Math.ceil(len / step)), read: async (i) => ch.map((c) => c.slice(i * step, Math.min(len, (i + 1) * step))) };
  const settings: ExportSettings = { ...s, sampleRate };
  if (s.sampleRate && s.sampleRate !== sampleRate) {
    // Resample through an OfflineAudioContext once, then encode.
    const { toAudioBuffer } = await import("./decode");
    const buf = await toAudioBuffer(ch, sampleRate, s.sampleRate);
    const rs = Array.from({ length: buf.numberOfChannels }, (_, i) => buf.getChannelData(i));
    return exportChannels(rs, s.sampleRate, { ...s, sampleRate: s.sampleRate }, onProgress, signal);
  }
  return runPipeline(src, sampleRate, settings, onProgress, signal);
}

export function expectedSize(s: ExportSettings, durationSec: number) {
  return estimateSize(s.format, durationSec, s.sampleRate, s.channels, { bitrateKbps: s.bitrateKbps, bitDepth: s.bitDepth });
}

export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
