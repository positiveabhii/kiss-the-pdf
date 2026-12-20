/** Draws a collage onto a canvas context (preview and export share this). */

import { coverCrop, roundRectPath, type Rect } from "./geometry";

export type CellState = { photoId: string | null; zoom: number; fx: number; fy: number };

export const emptyCell = (): CellState => ({ photoId: null, zoom: 1, fx: 0.5, fy: 0.5 });

export function drawCollage(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  rects: Rect[],
  cells: CellState[],
  bitmaps: Map<string, ImageBitmap>,
  opts: { background: string; radius: number; placeholders: boolean; selected?: number }
) {
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.fillStyle = opts.background;
  ctx.fillRect(0, 0, W, H);
  rects.forEach((r, i) => {
    if (r.w < 1 || r.h < 1) return;
    const cell = cells[i];
    const bmp = cell?.photoId ? bitmaps.get(cell.photoId) : undefined;
    ctx.save();
    roundRectPath(ctx, r.x, r.y, r.w, r.h, opts.radius);
    if (bmp) {
      ctx.clip();
      const c = coverCrop(bmp.width, bmp.height, r.w, r.h, cell.fx, cell.fy, cell.zoom);
      ctx.drawImage(bmp, c.x, c.y, c.w, c.h, r.x, r.y, r.w, r.h);
    } else if (opts.placeholders) {
      ctx.fillStyle = "rgba(26,22,37,0.08)";
      ctx.fill();
      ctx.strokeStyle = "rgba(26,22,37,0.35)";
      ctx.lineWidth = Math.max(1, Math.min(W, H) / 400);
      ctx.setLineDash([ctx.lineWidth * 4, ctx.lineWidth * 3]);
      ctx.stroke();
      ctx.setLineDash([]);
      const s = Math.min(r.w, r.h) * 0.12;
      ctx.strokeStyle = "rgba(26,22,37,0.45)";
      ctx.lineWidth = Math.max(1.5, s / 6);
      ctx.beginPath();
      ctx.moveTo(r.x + r.w / 2 - s / 2, r.y + r.h / 2);
      ctx.lineTo(r.x + r.w / 2 + s / 2, r.y + r.h / 2);
      ctx.moveTo(r.x + r.w / 2, r.y + r.h / 2 - s / 2);
      ctx.lineTo(r.x + r.w / 2, r.y + r.h / 2 + s / 2);
      ctx.stroke();
    }
    ctx.restore();
  });
}
