/**
 * Pixel comparison for Compare Images. Pure: works on RGBA buffers so it can
 * be unit-tested without a canvas. Tested in diff-core.test.ts.
 */

export type Raster = { data: Uint8ClampedArray; width: number; height: number };

export type DiffResult = {
  width: number;
  height: number;
  /** RGBA difference map, width × height. */
  map: Uint8ClampedArray<ArrayBuffer>;
  /** Pixels whose colours differ by more than the tolerance (inside both images). */
  changed: number;
  /** Pixels covered by only one image (different sizes, top-left aligned). */
  outside: number;
  total: number;
  /** (changed + outside) / total, 0–1. */
  ratio: number;
  /** Smallest rectangle around every changed or outside pixel, or null when identical. */
  box: { x: number; y: number; w: number; h: number } | null;
  /** Largest channel difference found (0–255). */
  maxDelta: number;
};

/** Colours used in the difference map. */
export const DIFF_COLORS = {
  changed: [235, 30, 75] as const,
  outside: [40, 110, 235] as const,
};

/** A channel composited over white, so fully transparent pixels compare equal whatever their RGB. */
function overWhite(c: number, a: number): number {
  return (c * a + 255 * (255 - a)) / 255;
}

/**
 * Compare `a` and `b` aligned at the top-left corner over the area both
 * cover together. Two pixels differ when any channel (after compositing over
 * white) differs by more than `tolerance` (0–255). Pixels covered by only one
 * image always count as different.
 */
export function diffRasters(a: Raster, b: Raster, tolerance: number): DiffResult {
  const width = Math.max(a.width, b.width);
  const height = Math.max(a.height, b.height);
  const map = new Uint8ClampedArray(width * height * 4);
  let changed = 0;
  let outside = 0;
  let maxDelta = 0;
  let x0 = width;
  let y0 = height;
  let x1 = -1;
  let y1 = -1;
  const mark = (x: number, y: number) => {
    if (x < x0) x0 = x;
    if (y < y0) y0 = y;
    if (x > x1) x1 = x;
    if (y > y1) y1 = y;
  };

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const o = (y * width + x) * 4;
      const inA = x < a.width && y < a.height;
      const inB = x < b.width && y < b.height;
      if (!inA || !inB) {
        outside++;
        mark(x, y);
        map[o] = DIFF_COLORS.outside[0];
        map[o + 1] = DIFF_COLORS.outside[1];
        map[o + 2] = DIFF_COLORS.outside[2];
        map[o + 3] = 255;
        continue;
      }
      const ia = (y * a.width + x) * 4;
      const ib = (y * b.width + x) * 4;
      const aa = a.data[ia + 3];
      const ab = b.data[ib + 3];
      let delta = Math.abs(aa - ab);
      let lum = 0;
      for (let c = 0; c < 3; c++) {
        const ca = overWhite(a.data[ia + c], aa);
        const cb = overWhite(b.data[ib + c], ab);
        const d = Math.abs(ca - cb);
        if (d > delta) delta = d;
        lum += ca * (c === 0 ? 0.299 : c === 1 ? 0.587 : 0.114);
      }
      delta = Math.round(delta);
      if (delta > maxDelta) maxDelta = delta;
      if (delta > tolerance) {
        changed++;
        mark(x, y);
        map[o] = DIFF_COLORS.changed[0];
        map[o + 1] = DIFF_COLORS.changed[1];
        map[o + 2] = DIFF_COLORS.changed[2];
      } else {
        // Unchanged: a faded grey copy of the first image, for context.
        const g = 200 + lum * (55 / 255);
        map[o] = g;
        map[o + 1] = g;
        map[o + 2] = g;
      }
      map[o + 3] = 255;
    }
  }

  const total = width * height;
  return {
    width,
    height,
    map,
    changed,
    outside,
    total,
    ratio: total ? (changed + outside) / total : 0,
    box: x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 },
    maxDelta,
  };
}

/** Tolerance slider value (percent, 0–100) → channel difference (0–255). */
export const toleranceToDelta = (percent: number) => Math.round((Math.min(100, Math.max(0, percent)) / 100) * 255);

/** Fit `w × h` inside `max × max` without enlarging. */
export function fitInside(w: number, h: number, max: number) {
  const k = Math.min(1, max / Math.max(w, h));
  return { width: Math.max(1, Math.round(w * k)), height: Math.max(1, Math.round(h * k)) };
}

/** Largest union area (pixels) the pixel diff handles on the main thread. */
export const MAX_DIFF_PIXELS = 36_000_000;
