// Copied from kissthepdf-web/src/features/tools/secure/image-redact.ts by scripts/sync-from-web.mjs (source sha256 7b2af47217b8).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Geometry and pixel operations for the image redaction tool. Regions are
 * kept in image pixels, so the preview can be scaled freely. Pixelation is
 * done here on raw RGBA data (pure, testable); blur uses canvas scaling in
 * the component, built on the same block size.
 */

export type RedactStyle = "box" | "pixelate" | "blur";

export interface Region {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  style: RedactStyle;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Rectangle from two corner points (any drag direction), rounded and clamped to the image. */
export function rectFromPoints(ax: number, ay: number, bx: number, by: number, imgW: number, imgH: number): Rect {
  const x1 = Math.max(0, Math.min(ax, bx));
  const y1 = Math.max(0, Math.min(ay, by));
  const x2 = Math.min(imgW, Math.max(ax, bx));
  const y2 = Math.min(imgH, Math.max(ay, by));
  return { x: Math.round(x1), y: Math.round(y1), w: Math.max(0, Math.round(x2 - x1)), h: Math.max(0, Math.round(y2 - y1)) };
}

/** Keep a rectangle inside the image, with a minimum size of 1×1. */
export function clampRect(r: Rect, imgW: number, imgH: number): Rect {
  const w = Math.max(1, Math.min(Math.round(r.w), imgW));
  const h = Math.max(1, Math.min(Math.round(r.h), imgH));
  const x = Math.max(0, Math.min(Math.round(r.x), imgW - w));
  const y = Math.max(0, Math.min(Math.round(r.y), imgH - h));
  return { x, y, w, h };
}

/**
 * Block size for pixelate/blur. Large enough that each block covers several
 * characters' worth of strokes: at least 1/4 of the region's shorter side and
 * never under 16 px. Small blocks over text can be partly reversed by
 * matching against rendered fonts, so we err on the side of coarse.
 */
export function blockSize(r: Rect): number {
  return Math.max(16, Math.ceil(Math.min(r.w, r.h) / 4));
}

/**
 * Replace every block×block cell of `r` in an RGBA buffer with the cell's
 * average colour. Destructive: the original pixels are gone.
 */
export function pixelate(data: Uint8ClampedArray, width: number, height: number, r: Rect, block = blockSize(r)): void {
  const x0 = Math.max(0, r.x);
  const y0 = Math.max(0, r.y);
  const x1 = Math.min(width, r.x + r.w);
  const y1 = Math.min(height, r.y + r.h);
  for (let by = y0; by < y1; by += block) {
    for (let bx = x0; bx < x1; bx += block) {
      const ex = Math.min(bx + block, x1);
      const ey = Math.min(by + block, y1);
      let sr = 0;
      let sg = 0;
      let sb = 0;
      let sa = 0;
      let n = 0;
      for (let y = by; y < ey; y++) {
        for (let x = bx; x < ex; x++) {
          const i = (y * width + x) * 4;
          sr += data[i];
          sg += data[i + 1];
          sb += data[i + 2];
          sa += data[i + 3];
          n++;
        }
      }
      if (!n) continue;
      const cr = Math.round(sr / n);
      const cg = Math.round(sg / n);
      const cb = Math.round(sb / n);
      const ca = Math.round(sa / n);
      for (let y = by; y < ey; y++) {
        for (let x = bx; x < ex; x++) {
          const i = (y * width + x) * 4;
          data[i] = cr;
          data[i + 1] = cg;
          data[i + 2] = cb;
          data[i + 3] = ca;
        }
      }
    }
  }
}

/** Fill a region with solid black (opaque). */
export function blackBox(data: Uint8ClampedArray, width: number, height: number, r: Rect): void {
  const x0 = Math.max(0, r.x);
  const y0 = Math.max(0, r.y);
  const x1 = Math.min(width, r.x + r.w);
  const y1 = Math.min(height, r.y + r.h);
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const i = (y * width + x) * 4;
      data[i] = 0;
      data[i + 1] = 0;
      data[i + 2] = 0;
      data[i + 3] = 255;
    }
  }
}

/** Arrow-key move (or resize with `resize`) of a region by `step` px, kept inside the image. */
export function nudge(r: Rect, key: string, step: number, resize: boolean, imgW: number, imgH: number): Rect | null {
  const d: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
  const v = d[key];
  if (!v) return null;
  if (resize) return clampRect({ x: r.x, y: r.y, w: r.w + v[0], h: r.h + v[1] }, imgW, imgH);
  return clampRect({ x: r.x + v[0], y: r.y + v[1], w: r.w, h: r.h }, imgW, imgH);
}

/** "scan.png" → "scan-redacted.jpg" */
export function redactedName(name: string, ext: "png" | "jpg"): string {
  const dot = name.lastIndexOf(".");
  return `${dot > 0 ? name.slice(0, dot) : name}-redacted.${ext}`;
}
