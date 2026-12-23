/**
 * Browser helpers shared by the image tools: opening an image file, drawing
 * it, and encoding a canvas. Everything runs on the visitor's device.
 *
 * Owned by the Images category as a whole: tools import from here; changes
 * that affect every image tool go through review rather than a tool's folder.
 */

import { msg } from "@/i18n/msg";
import { UserError } from "./user-error";

export type LoadedImage = {
  /** Decoded pixels, already turned upright from EXIF orientation. Call `close()` when done. */
  bitmap: ImageBitmap;
  width: number;
  height: number;
  file: File;
  /** The file's MIME type, guessed from the extension when the browser gives none (HEIC often has none). */
  type: string;
};

const EXT_TYPE: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  jfif: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
  gif: "image/gif",
  bmp: "image/bmp",
  heic: "image/heic",
  heif: "image/heif",
  svg: "image/svg+xml",
};

export function imageType(file: File): string {
  if (file.type) return file.type.toLowerCase();
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  return EXT_TYPE[ext] ?? "";
}

/** Why a file couldn't be opened, in words a person can act on. */
export function openErrorMessage(file: File): string {
  return openError(file).message;
}

/** The same, as an error a component can show translated. */
export function openError(file: File): UserError {
  const type = imageType(file);
  if (type === "image/heic" || type === "image/heif") {
    return new UserError(msg('{name} is a HEIC photo. Only Safari can open HEIC in the browser: open this page in Safari, or set your iPhone camera to "Most Compatible" (Settings > Camera > Formats) to take JPG photos.'), { name: file.name });
  }
  return new UserError(msg("{name} couldn't be opened as an image. It may be damaged or in a format this browser can't read."), { name: file.name });
}

/** Decode an image file. Throws an Error with `openErrorMessage` when the browser can't read it. */
export async function loadImage(file: File): Promise<LoadedImage> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    return { bitmap, width: bitmap.width, height: bitmap.height, file, type: imageType(file) };
  } catch {
    // Some browsers can't createImageBitmap from every type they can still show in an <img>.
    try {
      const url = URL.createObjectURL(file);
      try {
        const img = new Image();
        img.decoding = "async";
        img.src = url;
        await img.decode();
        const bitmap = await createImageBitmap(img);
        return { bitmap, width: bitmap.width, height: bitmap.height, file, type: imageType(file) };
      } finally {
        URL.revokeObjectURL(url);
      }
    } catch {
      throw openError(file);
    }
  }
}

/** Largest canvas side we allow; browsers fail silently above roughly 16k px or 268M pixels. */
export const MAX_CANVAS_SIDE = 16384;
export const MAX_CANVAS_PIXELS = 160_000_000;

export function canvasFits(width: number, height: number): boolean {
  return width >= 1 && height >= 1 && width <= MAX_CANVAS_SIDE && height <= MAX_CANVAS_SIDE && width * height <= MAX_CANVAS_PIXELS;
}

export function makeCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  return canvas;
}

/**
 * Draw `source` scaled to width × height. `background` fills first, for
 * formats without transparency (JPG): without it, transparent pixels turn black.
 * Downscaling by more than half goes in halving steps, which keeps it sharp
 * instead of aliased.
 */
export function drawScaled(source: CanvasImageSource & { width: number; height: number }, width: number, height: number, background?: string): HTMLCanvasElement {
  let src: CanvasImageSource = source;
  let sw = source.width;
  let sh = source.height;
  while (sw / 2 >= width && sh / 2 >= height && sw > 2 && sh > 2) {
    const step = makeCanvas(Math.round(sw / 2), Math.round(sh / 2));
    const sctx = step.getContext("2d")!;
    sctx.imageSmoothingQuality = "high";
    sctx.drawImage(src, 0, 0, step.width, step.height);
    src = step;
    sw = step.width;
    sh = step.height;
  }
  const canvas = makeCanvas(width, height);
  const ctx = canvas.getContext("2d")!;
  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(src, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/** Encode a canvas. `quality` (0–1) applies to JPG and WebP only. */
export function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error(msg("The browser couldn't encode this image. Try a smaller size or another format.")))), type, quality)
  );
}

let webp: boolean | undefined;
/** Whether this browser can encode WebP (Safari before 17 can't). */
export function canEncodeWebp(): boolean {
  if (webp === undefined) {
    try {
      webp = makeCanvas(1, 1).toDataURL("image/webp").startsWith("data:image/webp");
    } catch {
      webp = false;
    }
  }
  return webp;
}

/** Whether any pixel is less than fully opaque (sampled on a small copy, so it stays fast). */
export function hasTransparency(source: CanvasImageSource & { width: number; height: number }): boolean {
  const k = Math.min(1, 256 / Math.max(source.width, source.height));
  const c = makeCanvas(Math.max(1, Math.round(source.width * k)), Math.max(1, Math.round(source.height * k)));
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(source, 0, 0, c.width, c.height);
  const data = ctx.getImageData(0, 0, c.width, c.height).data;
  for (let i = 3; i < data.length; i += 4) if (data[i] < 255) return true;
  return false;
}

/** Accept string for the common raster formats a browser can open. */
export const RASTER_ACCEPT = "image/jpeg,image/png,image/webp,image/avif,image/gif,image/bmp,.jpg,.jpeg,.png,.webp,.avif,.gif,.bmp";
