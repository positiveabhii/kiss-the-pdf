/**
 * Pure geometry shared by the compose tools (collage, combine, splitter,
 * passport photo, screenshot beautifier, GIF maker). No DOM, so it is
 * unit-tested in Node.
 */

export type Rect = { x: number; y: number; w: number; h: number };
export type Size = { width: number; height: number };

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * The part of a `srcW×srcH` image to draw so it fills `dstW×dstH` (object-fit:
 * cover), zoomed in by `zoom` (≥ 1) and centred on the focal point
 * (`focusX`, `focusY`, 0–1 of the source). The crop never leaves the image.
 */
export function coverCrop(srcW: number, srcH: number, dstW: number, dstH: number, focusX = 0.5, focusY = 0.5, zoom = 1): Rect {
  const scale = Math.max(dstW / srcW, dstH / srcH) * Math.max(1, zoom);
  const w = Math.min(srcW, dstW / scale);
  const h = Math.min(srcH, dstH / scale);
  const x = clamp(focusX * srcW - w / 2, 0, srcW - w);
  const y = clamp(focusY * srcH - h / 2, 0, srcH - h);
  return { x, y, w, h };
}

/** Where a whole `srcW×srcH` image lands, centred, inside `dstW×dstH` (object-fit: contain). */
export function containRect(srcW: number, srcH: number, dstW: number, dstH: number): Rect {
  const scale = Math.min(dstW / srcW, dstH / srcH);
  const w = srcW * scale;
  const h = srcH * scale;
  return { x: (dstW - w) / 2, y: (dstH - h) / 2, w, h };
}

/**
 * Moves a focal point by a drag of `dx, dy` display pixels over a cell shown
 * `cellW×cellH` pixels big, so the photo follows the pointer. Returns the new
 * focus, clamped to 0–1.
 */
export function dragFocus(
  srcW: number,
  srcH: number,
  cellW: number,
  cellH: number,
  zoom: number,
  focus: { x: number; y: number },
  dx: number,
  dy: number
): { x: number; y: number } {
  const crop = coverCrop(srcW, srcH, cellW, cellH, focus.x, focus.y, zoom);
  // Display pixels → source pixels → fraction of the source.
  const kx = crop.w / cellW / srcW;
  const ky = crop.h / cellH / srcH;
  return { x: clamp(focus.x - dx * kx, 0, 1), y: clamp(focus.y - dy * ky, 0, 1) };
}

/** Scales `w×h` down (never up) so neither side exceeds `max`. */
export function fitWithin(w: number, h: number, max: number): Size {
  const k = Math.min(1, max / Math.max(w, h));
  return { width: Math.max(1, Math.round(w * k)), height: Math.max(1, Math.round(h * k)) };
}

/** Greatest common divisor, for aspect labels like 4:5. */
function gcd(a: number, b: number): number {
  return b ? gcd(b, a % b) : a;
}

/** "1080 × 1350" → "4:5". Falls back to a decimal ratio when the numbers don't reduce nicely. */
export function ratioLabel(w: number, h: number): string {
  const a = Math.round(w);
  const b = Math.round(h);
  if (a < 1 || b < 1) return "";
  const g = gcd(a, b);
  if (a / g <= 32 && b / g <= 32) return `${a / g}:${b / g}`;
  return `${(a / b).toFixed(2)}:1`;
}

/** Adds a rounded-rectangle path (radius clamped to half the shorter side) without needing ctx.roundRect. */
export function roundRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  if (rr === 0) {
    ctx.rect(x, y, w, h);
    return;
  }
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.arcTo(x + w, y, x + w, y + rr, rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
  ctx.lineTo(x + rr, y + h);
  ctx.arcTo(x, y + h, x, y + h - rr, rr);
  ctx.lineTo(x, y + rr);
  ctx.arcTo(x, y, x + rr, y, rr);
  ctx.closePath();
}

/** File-name-safe base of `name` without its extension. */
export function baseName(name: string, fallback = "image"): string {
  const base = name.replace(/\.[^./\\]+$/, "").replace(/[\\/:*?"<>|]+/g, "-").trim();
  return base || fallback;
}

/** "3" → "03" when there are 10–99 items, so files sort in order. */
export function padIndex(n: number, total: number): string {
  return String(n).padStart(String(Math.max(1, total)).length, "0");
}
