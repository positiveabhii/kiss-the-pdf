/** A rectangle on the visible page, as fractions from its top-left corner (like a rendered image). */
export type FracRect = { left: number; top: number; right: number; bottom: number };

export const FULL_RECT: FracRect = { left: 0, top: 0, right: 1, bottom: 1 };

export type Mode = "move" | "tl" | "tr" | "bl" | "br";

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** Pure: the rectangle after dragging `mode` by (dx, dy) fractions, kept inside the page and at least `min` wide/high. */
export function dragRect(start: FracRect, mode: Mode, dx: number, dy: number, min: number): FracRect {
  if (mode === "move") {
    const w = start.right - start.left;
    const h = start.bottom - start.top;
    const left = clamp(start.left + dx, 0, 1 - w);
    const top = clamp(start.top + dy, 0, 1 - h);
    return { left, top, right: left + w, bottom: top + h };
  }
  const r = { ...start };
  if (mode === "tl" || mode === "bl") r.left = clamp(start.left + dx, 0, start.right - min);
  if (mode === "tr" || mode === "br") r.right = clamp(start.right + dx, start.left + min, 1);
  if (mode === "tl" || mode === "tr") r.top = clamp(start.top + dy, 0, start.bottom - min);
  if (mode === "bl" || mode === "br") r.bottom = clamp(start.bottom + dy, start.top + min, 1);
  return r;
}
