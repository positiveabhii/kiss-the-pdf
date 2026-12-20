/**
 * Combine Images layout: where each picture goes when several are joined side
 * by side, top to bottom or in a grid. Pure, tested.
 */

import { containRect, type Rect, type Size } from "./geometry";

export type CombineMode = "row" | "column" | "grid";
/** Scale pictures to the same height (row), width (column) or cell (grid). */
export type MatchSize = "none" | "smallest" | "largest";
export type Align = "start" | "center" | "end";

export type CombineOptions = {
  mode: CombineMode;
  /** Columns in grid mode. */
  columns: number;
  match: MatchSize;
  align: Align;
  /** Space between pictures, px. */
  gap: number;
  /** Space around the outside, px. */
  padding: number;
};

export type CombineLayout = { width: number; height: number; rects: Rect[] };

const offset = (free: number, align: Align) => (align === "start" ? 0 : align === "end" ? free : free / 2);

function pick(values: number[], match: MatchSize): number {
  return match === "smallest" ? Math.min(...values) : Math.max(...values);
}

export function combineLayout(sizes: Size[], o: CombineOptions): CombineLayout {
  const n = sizes.length;
  if (!n) return { width: 0, height: 0, rects: [] };
  const gap = Math.max(0, o.gap);
  const pad = Math.max(0, o.padding);

  if (o.mode === "row") {
    const target = o.match === "none" ? 0 : pick(sizes.map((s) => s.height), o.match);
    const scaled = sizes.map((s) => (target ? { w: (s.width * target) / s.height, h: target } : { w: s.width, h: s.height }));
    const rowH = Math.max(...scaled.map((s) => s.h));
    let x = pad;
    const rects = scaled.map((s) => {
      const r = { x, y: pad + offset(rowH - s.h, o.align), w: s.w, h: s.h };
      x += s.w + gap;
      return r;
    });
    return finish(x - gap + pad, rowH + 2 * pad, rects);
  }

  if (o.mode === "column") {
    const target = o.match === "none" ? 0 : pick(sizes.map((s) => s.width), o.match);
    const scaled = sizes.map((s) => (target ? { w: target, h: (s.height * target) / s.width } : { w: s.width, h: s.height }));
    const colW = Math.max(...scaled.map((s) => s.w));
    let y = pad;
    const rects = scaled.map((s) => {
      const r = { x: pad + offset(colW - s.w, o.align), y, w: s.w, h: s.h };
      y += s.h + gap;
      return r;
    });
    return finish(colW + 2 * pad, y - gap + pad, rects);
  }

  // Grid: equal cells, each picture centred (or aligned) inside its cell.
  const cols = Math.max(1, Math.min(n, Math.round(o.columns)));
  const rows = Math.ceil(n / cols);
  const cellW = o.match === "smallest" ? Math.min(...sizes.map((s) => s.width)) : Math.max(...sizes.map((s) => s.width));
  const cellH = o.match === "smallest" ? Math.min(...sizes.map((s) => s.height)) : Math.max(...sizes.map((s) => s.height));
  const rects = sizes.map((s, i) => {
    const cx = pad + (i % cols) * (cellW + gap);
    const cy = pad + Math.floor(i / cols) * (cellH + gap);
    // "none" keeps the picture's own size unless it is bigger than the cell.
    const fit = o.match === "none" && s.width <= cellW && s.height <= cellH ? { x: 0, y: 0, w: s.width, h: s.height } : containRect(s.width, s.height, cellW, cellH);
    return { x: cx + offset(cellW - fit.w, o.align), y: cy + offset(cellH - fit.h, o.align), w: fit.w, h: fit.h };
  });
  return finish(cols * cellW + (cols - 1) * gap + 2 * pad, rows * cellH + (rows - 1) * gap + 2 * pad, rects);
}

function finish(width: number, height: number, rects: Rect[]): CombineLayout {
  return { width: Math.max(1, Math.round(width)), height: Math.max(1, Math.round(height)), rects };
}

/** The same layout scaled by `k` (to shrink an output that's too big for a canvas). */
export function scaleLayout(l: CombineLayout, k: number): CombineLayout {
  if (k === 1) return l;
  return {
    width: Math.max(1, Math.round(l.width * k)),
    height: Math.max(1, Math.round(l.height * k)),
    rects: l.rects.map((r) => ({ x: r.x * k, y: r.y * k, w: r.w * k, h: r.h * k })),
  };
}

/**
 * Scale factor (≤ 1) that keeps `width × height` within `maxSide` on each side
 * and `maxPixels` in total. 1 when it already fits.
 */
export function fitScale(width: number, height: number, maxSide: number, maxPixels: number): number {
  if (width < 1 || height < 1) return 1;
  const side = maxSide > 0 ? Math.min(1, maxSide / Math.max(width, height)) : 1;
  const area = Math.min(1, Math.sqrt(maxPixels / (width * height)));
  // A hair under, so rounding never lands one pixel over the limit.
  const k = Math.min(side, area);
  return k < 1 ? k * 0.999 : 1;
}
