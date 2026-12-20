/** Draws a watermark onto a canvas context sized for a W × H image (browser only). */

import { cssFont } from "../../social/tpl-visual-fonts";
import { anchorCentre, markMetrics, rotatedBox, tileCentres, type WatermarkSettings } from "./watermark-core";

type Logo = { source: CanvasImageSource; width: number; height: number } | null;

export function drawWatermark(ctx: CanvasRenderingContext2D, W: number, H: number, s: WatermarkSettings, logo: Logo): void {
  const m = markMetrics(W, H, s);
  const lines = s.text.split("\n").filter((l, i, a) => l.trim() || a.length === 1);
  let ew: number;
  let eh: number;
  if (s.kind === "logo") {
    if (!logo) return;
    ew = m.logoWidth;
    eh = (logo.height / logo.width) * ew;
  } else {
    if (!s.text.trim()) return;
    ctx.font = cssFont(s.font, s.bold ? 700 : 400, m.fontPx);
    ew = Math.max(...lines.map((l) => ctx.measureText(l).width));
    eh = lines.length * m.fontPx * 1.2;
  }
  const lineH = m.fontPx * 1.2;

  const drawOne = (cx: number, cy: number) => {
    if (s.kind === "logo" && logo) {
      ctx.drawImage(logo.source, cx - ew / 2, cy - eh / 2, ew, eh);
      return;
    }
    lines.forEach((l, i) => ctx.fillText(l, cx, cy - eh / 2 + lineH * (i + 0.5)));
  };

  ctx.save();
  ctx.globalAlpha = s.opacity / 100;
  ctx.fillStyle = s.color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (s.kind === "text") ctx.font = cssFont(s.font, s.bold ? 700 : 400, m.fontPx);
  if (s.shadow) {
    const size = s.kind === "logo" ? ew / 12 : m.fontPx;
    ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
    ctx.shadowBlur = size * 0.18;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = size * 0.05;
  }
  const rad = (s.rotation * Math.PI) / 180;
  if (s.layout === "tiled") {
    ctx.translate(W / 2, H / 2);
    ctx.rotate(rad);
    for (const p of tileCentres(W, H, ew, eh, s.gap)) drawOne(p.x, p.y);
  } else {
    const box = rotatedBox(ew, eh, s.rotation);
    const c = anchorCentre(W, H, box.width, box.height, s.anchor, m.margin);
    ctx.translate(c.x, c.y);
    ctx.rotate(rad);
    drawOne(0, 0);
  }
  ctx.restore();
}
