import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { File } from "expo-file-system";
import { UserError } from "./files";
import { searchTargetSize, type EncodeAttempt } from "./target-size";

/**
 * Image work on the device with expo-image-manipulator (Core Graphics on iOS,
 * Android's Bitmap APIs): decoding any format the phone can read (HEIC, WebP,
 * PNG, JPEG), applying the EXIF orientation, resizing and re-encoding.
 */

export type Encoded = { uri: string; width: number; height: number; bytes: number };

export async function imageSize(uri: string): Promise<{ width: number; height: number }> {
  const ref = await ImageManipulator.manipulate(uri).renderAsync();
  try {
    return { width: ref.width, height: ref.height };
  } finally {
    ref.release();
  }
}

/** Re-encode (optionally resized to fit within maxSide, or to an exact size). */
export async function encodeImage(
  uri: string,
  opts: { maxSide?: number; width?: number; height?: number; format?: "jpeg" | "png"; quality?: number; crop?: { originX: number; originY: number; width: number; height: number } }
): Promise<Encoded> {
  const ctx = ImageManipulator.manipulate(uri);
  if (opts.crop) ctx.crop(opts.crop);
  if (opts.width || opts.height) {
    ctx.resize({ width: opts.width ?? null, height: opts.height ?? null });
  } else if (opts.maxSide) {
    const probe = await ctx.renderAsync();
    const { width, height } = probe;
    probe.release();
    const longest = Math.max(width, height);
    if (longest > opts.maxSide) {
      if (width >= height) ctx.resize({ width: opts.maxSide });
      else ctx.resize({ height: opts.maxSide });
    }
  }
  const ref = await ctx.renderAsync();
  try {
    const res = await ref.saveAsync({ format: opts.format === "png" ? SaveFormat.PNG : SaveFormat.JPEG, compress: opts.quality ?? 0.92 });
    const f = new File(res.uri);
    return { uri: res.uri, width: res.width, height: res.height, bytes: f.size ?? 0 };
  } finally {
    ref.release();
    ctx.release();
  }
}

/** Bytes plus what pdf-lib needs to embed the image. */
export async function prepareForPdf(uri: string, mime: string, maxSide?: number): Promise<{ bytes: Uint8Array; kind: "jpg" | "png"; width: number; height: number; hasAlpha: boolean }> {
  const png = mime === "image/png";
  try {
    const enc = await encodeImage(uri, { maxSide, format: png ? "png" : "jpeg", quality: 0.9 });
    const bytes = await new File(enc.uri).bytes();
    return { bytes, kind: png ? "png" : "jpg", width: enc.width, height: enc.height, hasAlpha: png };
  } catch {
    throw new UserError("One of the images couldn't be opened. It may be damaged or in a format this phone can't read.");
  }
}

/**
 * Smallest-loss JPEG under `targetBytes`: tries quality first, then smaller
 * dimensions, and returns the largest acceptable result. Throws when even the
 * smallest attempt is over the limit (it never returns a file over target).
 */
export async function compressToTarget(
  uri: string,
  targetBytes: number,
  opts: { minSide?: number; exact?: { width: number; height: number } } = {}
): Promise<Encoded & { quality: number; scale: number }> {
  const base = opts.exact ?? (await imageSize(uri));
  const encode = async (a: EncodeAttempt) => {
    const w = Math.max(1, Math.round(base.width * a.scale));
    const h = Math.max(1, Math.round(base.height * a.scale));
    return encodeImage(uri, { width: w, height: h, format: "jpeg", quality: a.quality });
  };
  const best = await searchTargetSize(encode, targetBytes, { minSide: opts.minSide ?? 120, longestSide: Math.max(base.width, base.height), allowScale: !opts.exact });
  if (!best) {
    throw new UserError(
      opts.exact
        ? `Even at the lowest quality this photo is over the limit at ${opts.exact.width}×${opts.exact.height} px. Try a smaller pixel size or a larger KB limit.`
        : "This photo can't get that small without becoming unreadable. Try a larger KB limit."
    );
  }
  return best;
}
