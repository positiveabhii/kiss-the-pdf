import { canvasFits, canvasToBlob, drawScaled, hasTransparency, loadImage } from "../shared/image-io";
import { isLossy, limitSide, outputFormat, searchTarget, type FormatChoice, type OutputFormat } from "./compress-core";
import { msg } from "@/i18n/msg";
import { UserError } from "../shared/user-error";

export type CompressSettings = {
  mode: "target" | "quality";
  /** Target size in KB (mode "target"). */
  targetKb: number;
  /** 1–100 (mode "quality"). */
  quality: number;
  format: FormatChoice;
  /** Longest side in px, 0 = keep. */
  maxSide: number;
  /** Shrink the pixel size when quality alone can't reach the target. */
  allowResize: boolean;
  /** Fill colour behind transparent pixels when saving as JPG. */
  background: string;
  webp: boolean;
};

export type CompressResult = {
  blob: Blob;
  format: OutputFormat;
  width: number;
  height: number;
  originalWidth: number;
  originalHeight: number;
  quality: number | null;
  /** The target was met (always true in quality mode). */
  fits: boolean;
  /** The original was already smaller than anything we could make, so it is returned unchanged. */
  keptOriginal: boolean;
  /** Transparent pixels were filled because the output is JPG. */
  flattened: boolean;
};

/** Compress one file according to `settings`. Throws an Error with a readable message. */
export async function compressFile(file: File, settings: CompressSettings): Promise<CompressResult> {
  const img = await loadImage(file);
  try {
    const format = outputFormat(img.type, settings.format, settings.webp);
    const start = limitSide(img.width, img.height, settings.maxSide);
    if (!canvasFits(start.width, start.height)) {
      throw new UserError(msg('{name} is {width}×{height} px, too large for the browser to redraw. Set "Max width or height" to 8000 px or less and try again.'), { name: file.name, width: String(img.width), height: String(img.height) });
    }
    const flattened = format === "image/jpeg" && hasTransparency(img.bitmap);
    const background = format === "image/jpeg" ? settings.background : undefined;

    // Re-drawing at the same scale repeats during the search, so cache canvases by size.
    const canvases = new Map<string, HTMLCanvasElement>();
    const canvasAt = (scale: number) => {
      const w = Math.max(1, Math.round(start.width * scale));
      const h = Math.max(1, Math.round(start.height * scale));
      const key = `${w}x${h}`;
      let c = canvases.get(key);
      if (!c) {
        c = drawScaled(img.bitmap, w, h, background);
        canvases.set(key, c);
      }
      return c;
    };
    const blobs = new Map<string, Blob>();
    const encode = async (scale: number, quality: number) => {
      const c = canvasAt(scale);
      const blob = await canvasToBlob(c, format, isLossy(format) ? quality : undefined);
      blobs.set(`${c.width}x${c.height}@${quality}`, blob);
      return blob.size;
    };

    let scale = 1;
    let quality: number | null = null;
    let fits = true;
    if (settings.mode === "target") {
      const r = await searchTarget(encode, settings.targetKb * 1024, { lossy: isLossy(format), allowResize: settings.allowResize });
      scale = r.scale;
      quality = isLossy(format) ? r.quality : null;
      fits = r.fits;
    } else {
      quality = isLossy(format) ? settings.quality / 100 : null;
      await encode(1, quality ?? 1);
    }
    const c = canvasAt(scale);
    const blob = blobs.get(`${c.width}x${c.height}@${quality ?? 1}`) ?? (await canvasToBlob(c, format, quality ?? undefined));

    // Never hand back something bigger than the file we were given, when nothing else asked for a change.
    const sameShape = c.width === img.width && c.height === img.height;
    const sameType = format === img.type || (format === "image/jpeg" && img.type === "image/jpg");
    if (sameShape && sameType && blob.size >= file.size) {
      const fitsOriginal = settings.mode === "quality" || file.size <= settings.targetKb * 1024;
      return { blob: file, format, width: img.width, height: img.height, originalWidth: img.width, originalHeight: img.height, quality: null, fits: fitsOriginal, keptOriginal: true, flattened: false };
    }
    return { blob, format, width: c.width, height: c.height, originalWidth: img.width, originalHeight: img.height, quality, fits, keptOriginal: false, flattened };
  } finally {
    img.bitmap.close();
  }
}
