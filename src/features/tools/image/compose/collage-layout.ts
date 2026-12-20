/**
 * Collage maths: where each cell of a layout lands on the canvas once the
 * outer border and the spacing between cells are applied. Pure, tested.
 */

import type { Rect } from "./geometry";
import type { Cell } from "./collage-templates";

const EPS = 1e-9;

/**
 * Pixel rectangles for `cells` (in `cols × rows` units) on a `width × height`
 * canvas. `border` is the margin around the outside; `spacing` is the gap
 * between neighbouring cells, so every gap is exactly `spacing` wide however
 * the layout is split.
 */
export function cellRects(cells: Cell[], cols: number, rows: number, width: number, height: number, spacing: number, border: number): Rect[] {
  const innerW = Math.max(0, width - 2 * border);
  const innerH = Math.max(0, height - 2 * border);
  const half = spacing / 2;
  return cells.map(([cx, cy, cw, ch]) => {
    const fx0 = cx / cols;
    const fx1 = (cx + cw) / cols;
    const fy0 = cy / rows;
    const fy1 = (cy + ch) / rows;
    const x0 = border + fx0 * innerW + (fx0 > EPS ? half : 0);
    const x1 = border + fx1 * innerW - (fx1 < 1 - EPS ? half : 0);
    const y0 = border + fy0 * innerH + (fy0 > EPS ? half : 0);
    const y1 = border + fy1 * innerH - (fy1 < 1 - EPS ? half : 0);
    return { x: x0, y: y0, w: Math.max(0, x1 - x0), h: Math.max(0, y1 - y0) };
  });
}

/** Index of the cell under the point (canvas pixels), or -1. */
export function hitCell(rects: Rect[], x: number, y: number): number {
  return rects.findIndex((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
}

/**
 * Checks that the cells tile the `cols × rows` area exactly once each: no
 * gaps, no overlaps, nothing outside. Returns a problem description or "".
 */
export function layoutProblem(cells: Cell[], cols: number, rows: number): string {
  const seen = new Array(cols * rows).fill(0);
  for (const [x, y, w, h] of cells) {
    if (w < 1 || h < 1 || x < 0 || y < 0 || x + w > cols || y + h > rows) return `cell ${x},${y} ${w}×${h} is outside the grid`;
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) seen[j * cols + i]++;
  }
  const bad = seen.findIndex((n) => n !== 1);
  return bad < 0 ? "" : `unit ${bad % cols},${Math.floor(bad / cols)} is covered ${seen[bad]} times`;
}

/**
 * Spacing and border are set as a share of the canvas's shorter side (0–10%),
 * so a layout looks the same on a 1080 px post and a 3508 px A4 print.
 */
export const relPx = (pct: number, width: number, height: number) => Math.round((Math.min(width, height) * pct) / 100);
