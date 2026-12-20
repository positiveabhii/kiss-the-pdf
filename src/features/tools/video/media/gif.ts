"use client";

/**
 * Video to animated GIF: frames come from the same renderer as the video
 * export, colours are reduced with gifenc (MIT) and written frame by frame.
 * GIF frame delays are whole hundredths of a second, so frame rates are
 * rounded to what GIF can time (e.g. 15 fps → 0.07 s per frame).
 */

import type { Project } from "../engine/model";
import { Cancelled } from "./audio-mix";
import { renderFrames } from "./export";

export interface GifJob {
  width: number;
  height: number;
  fps: number;
  from: number;
  to: number;
  colors: number;
  /** 0 = loop forever, -1 = play once. */
  repeat: number;
}

/** Delay per frame in ms as GIF stores it (multiples of 10 ms, at least 20 ms). */
export const gifDelay = (fps: number) => Math.max(20, Math.round(100 / fps) * 10);

export async function exportGif(p: Project, files: Map<string, Blob>, job: GifJob, onProgress: (fraction: number, stage: string) => void, signal?: AbortSignal): Promise<Blob> {
  const { GIFEncoder, quantize, applyPalette } = await import("gifenc");
  const enc = GIFEncoder();
  const delay = gifDelay(job.fps);
  // Read pixels from a plain 2D canvas (an OffscreenCanvas from the renderer can't always be read synchronously in every browser).
  const scratch = document.createElement("canvas");
  scratch.width = job.width;
  scratch.height = job.height;
  const sctx = scratch.getContext("2d", { willReadFrequently: true })!;
  await renderFrames(
    p,
    files,
    { width: job.width, height: job.height, fps: 1000 / delay, from: job.from, to: job.to },
    async (canvas, i, total) => {
      if (signal?.aborted) throw new Cancelled();
      sctx.drawImage(canvas, 0, 0);
      const data = sctx.getImageData(0, 0, job.width, job.height).data;
      const palette = quantize(data, job.colors);
      const index = applyPalette(data, palette);
      enc.writeFrame(index, job.width, job.height, { palette, delay, repeat: job.repeat, first: i === 0 });
      onProgress((i + 1) / total, `Frame ${i + 1} of ${total}`);
      if (i % 4 === 0) await new Promise((r) => setTimeout(r, 0));
    },
    signal
  );
  enc.finish();
  return new Blob([enc.bytes() as Uint8Array<ArrayBuffer>], { type: "image/gif" });
}
