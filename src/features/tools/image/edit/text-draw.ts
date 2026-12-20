/** Canvas drawing for Add Text to Image (browser only). */

import { cssFont } from "../../social/tpl-visual-fonts";
import { rgba } from "./edit-core";
import { layoutLayer, type LayerLayout, type TextLayer } from "./text-core";

export const layerFont = (l: TextLayer, px: number) => cssFont(l.font, l.bold ? 700 : 400, px, l.italic);

export function measureLayer(ctx: CanvasRenderingContext2D, l: TextLayer, W: number, H: number): LayerLayout {
  const px = Math.max(4, (l.size / 100) * Math.min(W, H));
  ctx.font = layerFont(l, px);
  return layoutLayer(l, W, H, (t) => ctx.measureText(t).width);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function drawLayer(ctx: CanvasRenderingContext2D, l: TextLayer, W: number, H: number): LayerLayout {
  ctx.save();
  const lay = measureLayer(ctx, l, W, H);
  ctx.translate(lay.cx, lay.cy);
  ctx.rotate(lay.rad);
  ctx.globalAlpha = l.opacity / 100;
  if (l.box) {
    ctx.fillStyle = rgba(l.boxColor, l.boxOpacity / 100);
    roundRect(ctx, lay.box.x, lay.box.y, lay.box.w, lay.box.h, lay.box.r);
    ctx.fill();
  }
  ctx.font = layerFont(l, lay.px);
  ctx.textAlign = lay.textAlign;
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.miterLimit = 2;
  const shadowOn = () => {
    if (!l.shadow) return;
    ctx.shadowColor = rgba(l.shadowColor, 0.55);
    ctx.shadowBlur = lay.px * 0.18;
    ctx.shadowOffsetY = lay.px * 0.06;
  };
  const shadowOff = () => {
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
  };
  if (l.outline > 0) {
    ctx.strokeStyle = l.outlineColor;
    ctx.lineWidth = (l.outline / 100) * lay.px * 2;
    shadowOn();
    for (const line of lay.lines) ctx.strokeText(line.text, line.x, line.y);
    shadowOff();
    ctx.fillStyle = l.color;
    for (const line of lay.lines) ctx.fillText(line.text, line.x, line.y);
  } else {
    shadowOn();
    ctx.fillStyle = l.color;
    for (const line of lay.lines) ctx.fillText(line.text, line.x, line.y);
  }
  ctx.restore();
  return lay;
}

/** Dashed outline around the selected layer (preview only). */
export function drawSelection(ctx: CanvasRenderingContext2D, lay: LayerLayout, scale: number) {
  ctx.save();
  ctx.translate(lay.cx, lay.cy);
  ctx.rotate(lay.rad);
  const pad = 6 / scale;
  ctx.lineWidth = 2 / scale;
  ctx.setLineDash([6 / scale, 4 / scale]);
  ctx.strokeStyle = "#ffffff";
  ctx.strokeRect(lay.box.x - pad, lay.box.y - pad, lay.box.w + 2 * pad, lay.box.h + 2 * pad);
  ctx.lineDashOffset = 5 / scale;
  ctx.strokeStyle = "#7c5cff";
  ctx.strokeRect(lay.box.x - pad, lay.box.y - pad, lay.box.w + 2 * pad, lay.box.h + 2 * pad);
  ctx.restore();
}
