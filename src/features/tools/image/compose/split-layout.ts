/**
 * Image Splitter maths: tile rectangles for a rows × columns split or a fixed
 * tile size, posting order for a profile grid, and the crop for a 3-column
 * grid post. Pure, tested.
 */

import { baseName, coverCrop, padIndex, type Rect } from "./geometry";

export type Tile = Rect & { row: number; col: number };

/** Largest number of tiles one split may produce (keeps the ZIP and the page responsive). */
export const MAX_TILES = 400;

/** Integer edges that split `length` into `parts` nearly equal pieces with no gaps. */
function edges(length: number, parts: number): number[] {
  return Array.from({ length: parts + 1 }, (_, i) => Math.round((i * length) / parts));
}

/** `rows × cols` tiles covering a `width × height` image exactly, row by row. */
export function gridTiles(width: number, height: number, rows: number, cols: number): Tile[] {
  const xs = edges(width, cols);
  const ys = edges(height, rows);
  const out: Tile[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) out.push({ row: r, col: c, x: xs[c], y: ys[r], w: xs[c + 1] - xs[c], h: ys[r + 1] - ys[r] });
  return out;
}

/**
 * Tiles of `tileW × tileH` from the top left. Where the image doesn't divide
 * evenly, the last column and row are narrower; `keepPartial: false` drops them.
 */
export function sizeTiles(width: number, height: number, tileW: number, tileH: number, keepPartial: boolean): Tile[] {
  const tw = Math.max(1, Math.round(tileW));
  const th = Math.max(1, Math.round(tileH));
  const cols = keepPartial ? Math.ceil(width / tw) : Math.floor(width / tw);
  const rows = keepPartial ? Math.ceil(height / th) : Math.floor(height / th);
  const out: Tile[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const x = c * tw;
      const y = r * th;
      out.push({ row: r, col: c, x, y, w: Math.min(tw, width - x), h: Math.min(th, height - y) });
    }
  return out;
}

/** How many tiles `sizeTiles` would make, without building them. */
export function sizeTileCount(width: number, height: number, tileW: number, tileH: number, keepPartial: boolean): number {
  const f = keepPartial ? Math.ceil : Math.floor;
  return f(width / Math.max(1, Math.round(tileW))) * f(height / Math.max(1, Math.round(tileH)));
}

/**
 * Order to post tiles so they read correctly on a profile grid, where the
 * newest post appears top left: the bottom-right tile goes first and the
 * top-left tile last.
 */
export function postingOrder<T extends { row: number; col: number }>(tiles: T[]): T[] {
  return [...tiles].sort((a, b) => b.row - a.row || b.col - a.col);
}

export type GridShape = "1:1" | "4:5" | "3:4";
export const SHAPE_RATIO: Record<GridShape, number> = { "1:1": 1, "4:5": 4 / 5, "3:4": 3 / 4 };

/**
 * A 3-column grid post: the part of the photo used (cover crop at the focus
 * and zoom), each tile's source rectangle, and the tile output size (1080 px
 * wide, or smaller when the photo hasn't enough pixels, so nothing is upscaled).
 */
export function gridPostTiles(
  srcW: number,
  srcH: number,
  rows: number,
  shape: GridShape,
  focusX = 0.5,
  focusY = 0.5,
  zoom = 1
): { crop: Rect; tiles: Tile[]; tileW: number; tileH: number } {
  const ratio = SHAPE_RATIO[shape];
  const cols = 3;
  const crop = coverCrop(srcW, srcH, cols * ratio, rows, focusX, focusY, zoom);
  const xs = Array.from({ length: cols + 1 }, (_, i) => crop.x + (i * crop.w) / cols);
  const ys = Array.from({ length: rows + 1 }, (_, i) => crop.y + (i * crop.h) / rows);
  const mapped: Tile[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) mapped.push({ row: r, col: c, x: xs[c], y: ys[r], w: xs[c + 1] - xs[c], h: ys[r + 1] - ys[r] });
  const tileW = Math.max(1, Math.min(1080, Math.floor(crop.w / cols)));
  return { crop, tiles: mapped, tileW, tileH: Math.max(1, Math.round(tileW / ratio)) };
}

/** "beach.jpg", tile r2c3 → "beach-r2-c3.png"; with a posting number → "beach-post-04-r2-c3.png". */
export function tileName(source: string, t: { row: number; col: number }, ext: string, post?: { n: number; total: number }): string {
  const base = baseName(source);
  const rc = `r${t.row + 1}-c${t.col + 1}`;
  return post ? `${base}-post-${padIndex(post.n, post.total)}-${rc}.${ext}` : `${base}-${rc}.${ext}`;
}
