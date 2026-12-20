/**
 * Pure logic for Compress Image: choosing the output format, sizing, the
 * target-size search and file names. The browser work (decoding, drawing,
 * encoding) lives in compress-browser.ts so this file stays testable.
 */

export type OutputFormat = "image/jpeg" | "image/webp" | "image/png";
export type FormatChoice = "keep" | OutputFormat;

export const FORMAT_EXT: Record<OutputFormat, string> = { "image/jpeg": "jpg", "image/webp": "webp", "image/png": "png" };
export const FORMAT_LABEL: Record<OutputFormat, string> = { "image/jpeg": "JPG", "image/webp": "WebP", "image/png": "PNG" };

/** Input types this tool opens. HEIC only decodes in Safari; elsewhere the file is reported, not dropped. */
export const ACCEPT = "image/jpeg,image/png,image/webp,image/avif,image/gif,image/bmp,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.avif,.gif,.bmp,.heic,.heif";

/**
 * The format a file is saved in. "Keep" keeps JPG, PNG and WebP as they are;
 * AVIF, GIF, BMP and HEIC can't be written by a browser, so they become WebP
 * (or JPG where WebP encoding is missing), except GIF, which keeps transparency as PNG.
 */
export function outputFormat(inputType: string, choice: FormatChoice, webpSupported: boolean): OutputFormat {
  const fallback: OutputFormat = webpSupported ? "image/webp" : "image/jpeg";
  if (choice === "image/webp") return fallback;
  if (choice !== "keep") return choice;
  switch (inputType.toLowerCase()) {
    case "image/jpeg":
    case "image/jpg":
      return "image/jpeg";
    case "image/png":
    case "image/gif":
      return "image/png";
    case "image/webp":
      return fallback;
    default:
      return fallback;
  }
}

/** JPG and WebP have a quality setting; PNG is lossless, so only its pixel size can change. */
export const isLossy = (f: OutputFormat) => f !== "image/png";

/** Width and height scaled down so neither side exceeds `maxSide` (0 = no limit). Never scales up. */
export function limitSide(w: number, h: number, maxSide: number): { width: number; height: number } {
  if (!maxSide || maxSide <= 0) return { width: w, height: h };
  const k = Math.min(1, maxSide / Math.max(w, h));
  return { width: Math.max(1, Math.round(w * k)), height: Math.max(1, Math.round(h * k)) };
}

export type Encode = (scale: number, quality: number) => Promise<number>;

export type SearchResult = { scale: number; quality: number; bytes: number; fits: boolean };

export type SearchOptions = {
  /** Whether the format has a quality setting (false for PNG). */
  lossy: boolean;
  /** Allow shrinking the pixel dimensions when quality alone can't reach the target. */
  allowResize: boolean;
  /** Lowest quality tried before the image is made smaller instead (default 0.45). */
  minQuality?: number;
  /** Highest quality tried (default 0.92). */
  maxQuality?: number;
  /** Smallest scale allowed, as a fraction of the starting size (default 0.08). */
  minScale?: number;
  /** Binary-search steps per scale (default 7). */
  steps?: number;
  /** Most resize rounds (default 8). */
  rounds?: number;
};

/** Highest quality in [min, max] whose encoding is at most `target` bytes, at a fixed scale. */
async function bestQuality(encode: (q: number) => Promise<number>, target: number, min: number, max: number, steps: number) {
  const top = await encode(max);
  if (top <= target) return { quality: max, bytes: top, fits: true };
  const bottom = await encode(min);
  if (bottom > target) return { quality: min, bytes: bottom, fits: false };
  let lo = min;
  let loBytes = bottom;
  let hi = max;
  for (let i = 0; i < steps; i++) {
    const mid = (lo + hi) / 2;
    const b = await encode(mid);
    if (b <= target) {
      lo = mid;
      loBytes = b;
    } else hi = mid;
  }
  // The exact value encoded, so callers can look the encoding up again.
  return { quality: lo, bytes: loBytes, fits: true };
}

/**
 * Find the best-looking encoding that is at most `target` bytes.
 *
 * First the quality is lowered (lossy formats only) down to `minQuality`. If
 * that is still too big and resizing is allowed, the image is scaled by the
 * square root of the size ratio (file size grows roughly with pixel count)
 * and the quality search runs again. When nothing fits, the smallest encoding
 * found is returned with `fits: false`.
 */
export async function searchTarget(encode: Encode, target: number, opts: SearchOptions): Promise<SearchResult> {
  const { lossy, allowResize, minQuality = 0.45, maxQuality = 0.92, minScale = 0.08, steps = 7, rounds = 8 } = opts;
  let scale = 1;
  let smallest: SearchResult | null = null;
  for (let round = 0; round <= rounds; round++) {
    const r = lossy
      ? await bestQuality((q) => encode(scale, q), target, minQuality, maxQuality, steps)
      : await encode(scale, 1).then((bytes) => ({ quality: 1, bytes, fits: bytes <= target }));
    const result = { scale, ...r };
    if (r.fits) return result;
    if (!smallest || result.bytes < smallest.bytes) smallest = result;
    if (!allowResize || scale <= minScale) break;
    // 0.92: aim a little under, so the next round usually lands inside the target.
    scale = Math.max(minScale, scale * Math.sqrt(target / r.bytes) * 0.92);
  }
  return smallest!;
}

/** "holiday.png" + "image/webp" → "holiday-compressed.webp", unique within `taken` (which it updates). */
export function outputName(inputName: string, format: OutputFormat, taken: Set<string>): string {
  const base = (inputName.replace(/\.[^./\\]+$/, "") || "image").replace(/[\\/:*?"<>|]+/g, "-");
  const ext = FORMAT_EXT[format];
  let name = `${base}-compressed.${ext}`;
  for (let i = 2; taken.has(name.toLowerCase()); i++) name = `${base}-compressed-${i}.${ext}`;
  taken.add(name.toLowerCase());
  return name;
}

/** Share of the original saved, 0–1 (negative if the result is larger). */
export function saving(before: number, after: number): number {
  return before > 0 ? (before - after) / before : 0;
}

/** Target sizes offered as one-click chips, in KB. */
export const TARGET_CHIPS = [20, 50, 100, 200, 500, 1024] as const;

export const kbLabel = (kb: number) => (kb >= 1024 && kb % 1024 === 0 ? `${kb / 1024} MB` : `${kb} KB`);
