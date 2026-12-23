/**
 * Browser work for the convert image tools: drawing a decoded image resized,
 * cropped or rotated onto a canvas and encoding it. Geometry comes from
 * convert-core.ts; decoding and encoding from shared/image-io.ts.
 */

import { canvasFits, canvasToBlob, drawScaled, hasTransparency, loadImage, makeCanvas, type LoadedImage } from "../shared/image-io";
import { isLossy, type OutputFormat } from "../compress/compress-core";
import { normalizeAngle, rotatedSize, type Rect, type RotateFit } from "./convert-core";
import { msg } from "@/i18n/msg";
import { UserError } from "../shared/user-error";

export type ImageMeta = { width: number; height: number; type: string; alpha: boolean };

/** Decode a file once to learn its size, type and whether it has transparent pixels, then free it. */
export async function probeImage(file: File): Promise<ImageMeta> {
  const img = await loadImage(file);
  try {
    return { width: img.width, height: img.height, type: img.type, alpha: hasTransparency(img.bitmap) };
  } finally {
    img.bitmap.close();
  }
}

/** Decode, run `fn`, and always free the decoded pixels. */
export async function withImage<T>(file: File, fn: (img: LoadedImage) => Promise<T>): Promise<T> {
  const img = await loadImage(file);
  try {
    return await fn(img);
  } finally {
    img.bitmap.close();
  }
}

/** The error shown when an output would be bigger than a browser canvas allows. */
export function tooLargeError(name: string, width: number, height: number): UserError {
  return new UserError(msg("{name}: the result would be {width}×{height} px, more than this browser can draw (16,384 px on a side, 160 megapixels in all). Choose a smaller size."), { name, width: String(width), height: String(height) });
}

export function assertFits(name: string, width: number, height: number) {
  if (!canvasFits(width, height)) throw tooLargeError(name, width, height);
}

/** Encode with the quality applied only to lossy formats. `quality` is 1–100. */
export function encode(canvas: HTMLCanvasElement, format: OutputFormat, quality: number): Promise<Blob> {
  return canvasToBlob(canvas, format, isLossy(format) ? Math.min(1, Math.max(0.01, quality / 100)) : undefined);
}

/** The whole image at w × h. JPG output fills transparency with `background`. */
export function resized(img: LoadedImage, width: number, height: number, format: OutputFormat, background: string): HTMLCanvasElement {
  assertFits(img.file.name, width, height);
  return drawScaled(img.bitmap, width, height, format === "image/jpeg" ? background : undefined);
}

/** The `r` part of the image at its own pixel size. */
export function cropped(img: LoadedImage, r: Rect, format: OutputFormat, background: string): HTMLCanvasElement {
  assertFits(img.file.name, r.w, r.h);
  const c = makeCanvas(r.w, r.h);
  const ctx = c.getContext("2d")!;
  if (format === "image/jpeg") {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, c.width, c.height);
  }
  ctx.drawImage(img.bitmap, r.x, r.y, r.w, r.h, 0, 0, r.w, r.h);
  return c;
}

export type Transform = { angle: number; flipH: boolean; flipV: boolean; fit: RotateFit };

/**
 * Draw `source` rotated by `t.angle` (clockwise, degrees) after mirroring,
 * into a canvas of the size `rotatedSize` gives, scaled by `scale` (for
 * previews). `background` fills the corners; undefined leaves them transparent.
 */
export function drawTransformed(
  source: CanvasImageSource & { width: number; height: number },
  t: Transform,
  background: string | undefined,
  scale = 1,
  target?: HTMLCanvasElement
): HTMLCanvasElement {
  const w = source.width;
  const h = source.height;
  const out = rotatedSize(w, h, t.angle, t.fit);
  const cw = Math.max(1, Math.round(out.width * scale));
  const ch = Math.max(1, Math.round(out.height * scale));
  const c = target ?? makeCanvas(cw, ch);
  c.width = cw;
  c.height = ch;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, cw, ch);
  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, cw, ch);
  }
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.translate(cw / 2, ch / 2);
  ctx.rotate((normalizeAngle(t.angle) * Math.PI) / 180);
  ctx.scale((t.flipH ? -1 : 1) * scale, (t.flipV ? -1 : 1) * scale);
  ctx.drawImage(source, -w / 2, -h / 2, w, h);
  ctx.restore();
  return c;
}

/** Full-size rotate / flip of a decoded image. */
export function transformed(img: LoadedImage, t: Transform, background: string | undefined): HTMLCanvasElement {
  const out = rotatedSize(img.width, img.height, t.angle, t.fit);
  assertFits(img.file.name, out.width, out.height);
  return drawTransformed(img.bitmap, t, background);
}

/** Zip `files` and download the archive. */
export async function downloadZip(files: { name: string; blob: Blob }[], zipName: string, save: (b: Blob, n: string, m: string) => void) {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  // Images are already compressed; storing them is faster and the ZIP is no bigger.
  for (const f of files) zip.file(f.name, f.blob, { compression: "STORE" });
  const blob = await zip.generateAsync({ type: "blob" });
  save(blob, zipName, "application/zip");
}
