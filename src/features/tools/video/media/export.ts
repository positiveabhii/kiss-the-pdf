"use client";

/**
 * Renders a project to a file. Frames are decoded frame-accurately with
 * WebCodecs (through Mediabunny's CanvasSink), composited on a canvas with the
 * same renderer as the preview, and encoded with VideoEncoder/AudioEncoder
 * into MP4 or WebM. The file is assembled in memory and handed back as a Blob.
 */

import type { Layer, MediaLayer } from "../engine/compose";
import { frameLayers } from "../engine/compose";
import type { Project } from "../engine/model";
import { projectDuration } from "../engine/model";
import type { AudioCodecId, Container, VideoCodecId } from "../engine/plan";
import { frameCount } from "../engine/time";
import { Cancelled, MIX_RATE, mixProject } from "./audio-mix";
import { ensureFonts } from "./fonts";
import { ColorPass } from "./gl-color";
import { mediabunny } from "./mb";
import { renderLayers, type Ctx2D, type Picture } from "./render";

export interface FrameJob {
  width: number;
  height: number;
  fps: number;
  from?: number;
  to?: number;
  /** Leave burnt-in captions out. */
  captions?: boolean;
}

export interface Progress {
  stage: string;
  /** 0–1 overall. */
  fraction: number;
}

type AnyCanvas = HTMLCanvasElement | OffscreenCanvas;

function makeCanvas(w: number, h: number): AnyCanvas {
  if (typeof OffscreenCanvas !== "undefined") return new OffscreenCanvas(w, h);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

type CanvasIter = AsyncGenerator<{ canvas: AnyCanvas } | null, void, unknown>;

/**
 * Calls `onFrame` for every output frame of `p` in order, with the canvas
 * holding that frame. Decoders are opened per clip when it first appears and
 * closed after its last frame.
 */
export async function renderFrames(
  p: Project,
  files: Map<string, Blob>,
  job: FrameJob,
  onFrame: (canvas: AnyCanvas, index: number, total: number) => Promise<void>,
  signal?: AbortSignal
): Promise<number> {
  const mb = await mediabunny();
  const from = job.from ?? 0;
  const to = job.to ?? projectDuration(p);
  const total = frameCount(to - from, job.fps);
  if (total <= 0) throw new Error("There is nothing on the timeline to export.");
  const layersAt = (i: number): Layer[] => frameLayers(p, from + i / job.fps, { captions: job.captions });

  // Pass 1: which source times each clip needs, and its last frame.
  const stamps = new Map<string, number[]>();
  const last = new Map<string, number>();
  const usedImages = new Set<string>();
  const fonts = new Set<string>();
  for (let i = 0; i < total; i++) {
    for (const l of layersAt(i)) {
      if (l.kind === "text") fonts.add(l.style.font);
      if (l.kind !== "media") continue;
      if (l.asset.kind === "image") usedImages.add(l.asset.id);
      else {
        let arr = stamps.get(l.clip.id);
        if (!arr) stamps.set(l.clip.id, (arr = []));
        arr.push(l.srcTime);
        last.set(l.clip.id, i);
      }
    }
  }
  await ensureFonts(fonts);

  const images = new Map<string, ImageBitmap>();
  const inputs = new Map<string, InstanceType<typeof mb.Input>>();
  const iters = new Map<string, CanvasIter>();
  const current = new Map<string, Picture>();
  const color = ColorPass.create();
  const canvas = makeCanvas(job.width, job.height);
  const ctx = canvas.getContext("2d", { alpha: false }) as Ctx2D | null;
  if (!ctx) throw new Error("This browser couldn't create a drawing canvas.");
  ctx.imageSmoothingQuality = "high";

  try {
    for (const id of usedImages) {
      const f = files.get(id);
      if (f) images.set(id, await createImageBitmap(f));
    }
    const openIter = async (l: MediaLayer): Promise<CanvasIter | null> => {
      const file = files.get(l.asset.id);
      if (!file) return null;
      let input = inputs.get(l.asset.id);
      if (!input) {
        input = new mb.Input({ source: new mb.BlobSource(file), formats: mb.ALL_FORMATS });
        inputs.set(l.asset.id, input);
      }
      const track = await input.getPrimaryVideoTrack();
      if (!track) return null;
      // Decode no larger than needed: about the output size (times the layer's scale).
      const need = Math.max(job.width, job.height) * Math.max(1, l.transform.scale);
      const long = Math.max(l.asset.width, l.asset.height);
      const opts: { poolSize: number; width?: number; height?: number; fit?: "fill" } = { poolSize: 3 };
      if (long > need * 1.25) {
        const k = need / long;
        opts.width = Math.max(2, Math.round((l.asset.width * k) / 2) * 2);
        opts.height = Math.max(2, Math.round((l.asset.height * k) / 2) * 2);
        // Same aspect as the source, so "fill" doesn't distort.
        opts.fit = "fill";
      }
      const sink = new mb.CanvasSink(track, opts);
      return sink.canvasesAtTimestamps(stamps.get(l.clip.id) ?? []) as CanvasIter;
    };

    for (let i = 0; i < total; i++) {
      if (signal?.aborted) throw new Cancelled();
      const layers = layersAt(i);
      for (const l of layers) {
        if (l.kind !== "media" || l.asset.kind === "image") continue;
        let it = iters.get(l.clip.id);
        if (!it) {
          const opened = await openIter(l);
          if (!opened) continue;
          it = opened;
          iters.set(l.clip.id, it);
        }
        const r = await it.next();
        const frame = r.done ? null : r.value;
        if (frame) {
          const c = frame.canvas;
          current.set(l.clip.id, { image: c, width: c.width, height: c.height });
        }
      }
      renderLayers(ctx, layers, {
        width: job.width,
        height: job.height,
        background: p.canvas.background,
        color,
        picture: (l) => {
          if (l.asset.kind === "image") {
            const b = images.get(l.asset.id);
            return b ? { image: b, width: b.width, height: b.height } : null;
          }
          return current.get(l.clip.id) ?? null;
        },
      });
      await onFrame(canvas, i, total);
      // Close decoders of clips that won't appear again.
      for (const [id, lastFrame] of last) {
        if (lastFrame === i) {
          const it = iters.get(id);
          if (it) await it.return(undefined);
          iters.delete(id);
          current.delete(id);
          last.delete(id);
        }
      }
    }
    return total;
  } finally {
    for (const it of iters.values()) await it.return(undefined).catch(() => undefined);
    for (const input of inputs.values()) input.dispose();
    for (const b of images.values()) b.close();
    color?.dispose();
  }
}

export interface ExportSettings {
  container: Container;
  width: number;
  height: number;
  fps: number;
  videoCodec: VideoCodecId;
  /** null exports without sound. */
  audioCodec: AudioCodecId | null;
  videoBitrate: number;
  audioBitrate: number;
  from?: number;
  to?: number;
  captions?: boolean;
}

export interface ExportResult {
  blob: Blob;
  duration: number;
  hasAudio: boolean;
}

/** Slices `buf` from `start` for `len` frames as its own AudioBuffer. */
function chunk(buf: AudioBuffer, start: number, len: number): AudioBuffer {
  const n = Math.max(1, Math.min(len, buf.length - start));
  const out = new AudioBuffer({ length: n, numberOfChannels: buf.numberOfChannels, sampleRate: buf.sampleRate });
  for (let c = 0; c < buf.numberOfChannels; c++) out.copyToChannel(buf.getChannelData(c).subarray(start, start + n), c);
  return out;
}

export async function exportProject(p: Project, files: Map<string, Blob>, s: ExportSettings, onProgress: (pr: Progress) => void, signal?: AbortSignal): Promise<ExportResult> {
  const mb = await mediabunny();
  const from = s.from ?? 0;
  const to = s.to ?? projectDuration(p);
  const duration = to - from;
  if (duration <= 0) throw new Error("There is nothing on the timeline to export.");

  let mix: AudioBuffer | null = null;
  if (s.audioCodec) {
    onProgress({ stage: "Preparing sound…", fraction: 0 });
    mix = await mixProject(p, files, { from, to, signal, onStage: (stage) => onProgress({ stage, fraction: 0.02 }) });
  }
  if (signal?.aborted) throw new Cancelled();

  const target = new mb.BufferTarget();
  const format = s.container === "mp4" ? new mb.Mp4OutputFormat({ fastStart: "in-memory" }) : new mb.WebMOutputFormat();
  const output = new mb.Output({ format, target });
  let video: InstanceType<typeof mb.CanvasSource> | null = null;
  let audio: InstanceType<typeof mb.AudioBufferSource> | null = null;
  let audioPos = 0;
  const addAudioUntil = async (t: number) => {
    if (!audio || !mix) return;
    const until = Math.min(mix.length, Math.ceil(t * MIX_RATE));
    while (audioPos < until) {
      const len = Math.min(MIX_RATE, until - audioPos);
      await audio.add(chunk(mix, audioPos, len));
      audioPos += len;
    }
  };
  try {
    let started = false;
    await renderFrames(
      p,
      files,
      { width: s.width, height: s.height, fps: s.fps, from, to, captions: s.captions },
      async (canvas, i, total) => {
        if (!started) {
          video = new mb.CanvasSource(canvas, { codec: s.videoCodec, bitrate: s.videoBitrate, keyFrameInterval: 2, latencyMode: "quality" });
          output.addVideoTrack(video, { frameRate: s.fps });
          if (mix && s.audioCodec) {
            audio = new mb.AudioBufferSource({ codec: s.audioCodec, bitrate: s.audioBitrate });
            output.addAudioTrack(audio);
          }
          await output.start();
          started = true;
        }
        if (signal?.aborted) throw new Cancelled();
        await video!.add(i / s.fps, 1 / s.fps);
        if (i % s.fps === 0) await addAudioUntil(i / s.fps + 1);
        if (i % 3 === 0 || i === total - 1) onProgress({ stage: `Rendering frame ${i + 1} of ${total}`, fraction: 0.05 + 0.93 * ((i + 1) / total) });
      },
      signal
    );
    await addAudioUntil(duration + 1);
    onProgress({ stage: "Finishing the file…", fraction: 0.99 });
    await output.finalize();
    const buf = target.buffer;
    if (!buf) throw new Error("The encoder produced no data.");
    const mime = await output.getMimeType().catch(() => (s.container === "mp4" ? "video/mp4" : "video/webm"));
    return { blob: new Blob([buf], { type: mime.split(";")[0] }), duration, hasAudio: !!mix };
  } catch (e) {
    if (output.state !== "finalized" && output.state !== "canceled") await output.cancel().catch(() => undefined);
    throw friendlyEncodeError(e);
  }
}

/** Turns encoder failures into something a person can act on. */
export function friendlyEncodeError(e: unknown): Error {
  if (e instanceof Cancelled || (e instanceof Error && e.name === "AbortError")) return new Cancelled();
  const msg = e instanceof Error ? e.message : String(e);
  if (/memory|allocation|out of/i.test(msg)) return new Error("The browser ran out of memory. Choose a lower resolution or quality, or export a shorter part.");
  if (/encoder|config|unsupported|NotSupported/i.test(msg)) return new Error(`The video encoder refused these settings (${msg}). Try a lower resolution, a different format, or another browser.`);
  if (/decode/i.test(msg)) return new Error(`A clip couldn't be decoded (${msg}). Convert that file to H.264 MP4 and try again.`);
  return e instanceof Error ? e : new Error(msg);
}
