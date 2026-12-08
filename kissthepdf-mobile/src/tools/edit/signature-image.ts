import type { Rgba } from "./png";

/**
 * Pixel helpers for uploaded signatures, ported from the website's
 * forms/components/signature-image.ts (alphaBounds, removeLightBackground,
 * trim) to work on plain RGBA buffers instead of a canvas.
 */

/** Bounding box of pixels with alpha above `threshold`, or null if the image is empty. */
export function alphaBounds(img: Rgba, threshold = 8): { x: number; y: number; width: number; height: number } | null {
  const { data, width, height } = img;
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    const row = y * width * 4;
    for (let x = 0; x < width; x++) {
      if (data[row + x * 4 + 3] > threshold) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return null;
  return { x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
}

/**
 * Make near-white pixels transparent. `threshold` (0–255) is the lightness
 * above which a pixel becomes fully transparent; a soft band below it fades,
 * which keeps anti-aliased pen edges smooth.
 */
export function removeLightBackground(img: Rgba, threshold: number, softness = 40): void {
  const data = img.data;
  const lo = Math.max(0, threshold - softness);
  for (let i = 0; i < data.length; i += 4) {
    const l = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    if (l >= threshold) data[i + 3] = 0;
    else if (l > lo) data[i + 3] = Math.round(data[i + 3] * ((threshold - l) / (threshold - lo)));
  }
}

/** Crop to the visible pixels plus `pad`. Null when nothing is visible. */
export function trimImage(img: Rgba, pad = 2): Rgba | null {
  const b = alphaBounds(img);
  if (!b) return null;
  const x = Math.max(0, b.x - pad);
  const y = Math.max(0, b.y - pad);
  const w = Math.min(img.width, b.x + b.width + pad) - x;
  const h = Math.min(img.height, b.y + b.height + pad) - y;
  const out = new Uint8Array(w * h * 4);
  for (let r = 0; r < h; r++) out.set(img.data.subarray(((y + r) * img.width + x) * 4, ((y + r) * img.width + x + w) * 4), r * w * 4);
  return { width: w, height: h, data: out };
}

/** Share of pixels still visible after background removal (0..1): near 1 means the paper wasn't removed. */
export function visibleShare(img: Rgba, threshold = 8): number {
  let n = 0;
  for (let i = 3; i < img.data.length; i += 4) if (img.data[i] > threshold) n++;
  return n / (img.width * img.height || 1);
}
