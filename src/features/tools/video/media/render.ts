"use client";

/**
 * Draws one frame's layers (engine/compose.ts) onto a 2D canvas. Shared by
 * the live preview and the exporter, so both produce the same picture.
 */

import { colorMatrix, cssFilter, isNeutral } from "../engine/color";
import type { FillLayer, Layer, MediaLayer, TextLayer } from "../engine/compose";
import { cropRect, fitSize, textAnimation, wrapText } from "../engine/layout";
import type { ColorPass } from "./gl-color";
import { fontStack } from "./fonts";

export type Ctx2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

export interface Picture {
  image: CanvasImageSource & TexImageSource;
  width: number;
  height: number;
}

export interface RenderOptions {
  width: number;
  height: number;
  background: string;
  /** Picture for a media layer, or null if it isn't ready (the layer is skipped). */
  picture: (layer: MediaLayer) => Picture | null;
  color: ColorPass | null;
}

const supportsCtxFilter = (ctx: Ctx2D) => "filter" in ctx;

function drawMedia(ctx: Ctx2D, l: MediaLayer, o: RenderOptions) {
  const pic = o.picture(l);
  if (!pic || l.opacity <= 0.001) return;
  const { width: W, height: H } = o;
  const t = l.transform;
  const src = cropRect(pic.width, pic.height, t.crop);
  const fitted = fitSize(src.w, src.h, W, H, t.fit);
  const w = fitted.w * t.scale * l.zoom;
  const h = fitted.h * t.scale * l.zoom;
  ctx.save();
  ctx.globalAlpha = l.opacity;
  if (l.clipX) {
    ctx.beginPath();
    ctx.rect(l.clipX[0] * W, 0, (l.clipX[1] - l.clipX[0]) * W, H);
    ctx.clip();
  }
  ctx.translate((t.x + l.offsetX) * W, (t.y + l.offsetY) * H);
  if (t.rotation) ctx.rotate((t.rotation * Math.PI) / 180);
  if (t.flipH || t.flipV) ctx.scale(t.flipH ? -1 : 1, t.flipV ? -1 : 1);
  if (!isNeutral(l.color) && o.color) {
    // Process at the size it will be drawn (capped), not the source size.
    const out = o.color.apply(pic.image, pic.width, pic.height, src.x, src.y, src.w, src.h, Math.min(w, src.w * 1.5), Math.min(h, src.h * 1.5), colorMatrix(l.color));
    ctx.drawImage(out, -w / 2, -h / 2, w, h);
  } else {
    if (!isNeutral(l.color) && supportsCtxFilter(ctx)) ctx.filter = cssFilter(l.color);
    ctx.drawImage(pic.image, src.x, src.y, src.w, src.h, -w / 2, -h / 2, w, h);
  }
  ctx.restore();
}

function drawFill(ctx: Ctx2D, l: FillLayer, o: RenderOptions) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, l.opacity));
  ctx.fillStyle = l.color;
  ctx.fillRect(0, 0, o.width, o.height);
  ctx.restore();
}

function roundRect(ctx: Ctx2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function hexAlpha(hex: string, a: number): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

/** Pixel box of a text layer (for hit-testing and selection outlines in the preview). */
export function textBounds(ctx: Ctx2D, l: TextLayer, W: number, H: number): { x: number; y: number; w: number; h: number } {
  const s = l.style;
  const px = s.size * H;
  ctx.font = `${s.italic ? "italic " : ""}${s.weight} ${px}px ${fontStack(s.font)}`;
  const text = s.uppercase ? l.text.toUpperCase() : l.text;
  const lines = wrapText(text, s.maxWidth * W, (x) => ctx.measureText(x).width);
  const bw = Math.max(1, ...lines.map((x) => ctx.measureText(x).width)) + px * 0.5;
  const bh = lines.length * px * s.lineHeight + px * 0.2;
  return { x: l.x * W - bw / 2, y: l.y * H - bh / 2, w: bw, h: bh };
}

function drawText(ctx: Ctx2D, l: TextLayer, o: RenderOptions) {
  const { width: W, height: H } = o;
  const s = l.style;
  const raw = s.uppercase ? l.text.toUpperCase() : l.text;
  const anim = textAnimation(s.animation, l.age, l.remaining, raw.length);
  const alpha = l.opacity * anim.alpha;
  if (alpha <= 0.001 || !raw.trim()) return;
  const px = s.size * H;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `${s.italic ? "italic " : ""}${s.weight} ${px}px ${fontStack(s.font)}`;
  ctx.textBaseline = "middle";
  const measure = (x: string) => ctx.measureText(x).width;
  const all = wrapText(raw, s.maxWidth * W, measure);
  // Typewriter: reveal characters across lines.
  let budget = anim.chars;
  const lines = all.map((line) => {
    const shown = line.slice(0, Math.max(0, budget));
    budget -= line.length + 1;
    return shown;
  });
  const lineH = px * s.lineHeight;
  const blockW = Math.max(...all.map(measure));
  const cx = l.x * W;
  const top = l.y * H - (all.length * lineH) / 2 + anim.shift * px;
  ctx.translate(cx, l.y * H);
  ctx.scale(anim.scale, anim.scale);
  ctx.translate(-cx, -l.y * H);
  const xFor = (w: number) => (s.align === "left" ? cx - blockW / 2 : s.align === "right" ? cx + blockW / 2 - w : cx - w / 2);
  if (s.boxOpacity > 0) {
    ctx.fillStyle = hexAlpha(s.boxColor, s.boxOpacity);
    const padX = px * 0.28;
    const padY = px * 0.08;
    all.forEach((line, i) => {
      if (!line.trim()) return;
      const w = measure(line);
      roundRect(ctx, xFor(w) - padX, top + i * lineH - padY + (lineH - px) / 2 - px * 0.06, w + padX * 2, px + padY * 2 + px * 0.12, px * 0.18);
      ctx.fill();
    });
  }
  ctx.textAlign = "left";
  if (s.shadow) {
    ctx.shadowColor = "rgba(0,0,0,0.55)";
    ctx.shadowBlur = px * 0.14;
    ctx.shadowOffsetY = px * 0.05;
  }
  lines.forEach((line, i) => {
    if (!line) return;
    const x = xFor(measure(all[i]));
    const y = top + i * lineH + lineH / 2;
    if (s.stroke > 0) {
      ctx.lineJoin = "round";
      ctx.lineWidth = s.stroke * px * 2;
      ctx.strokeStyle = s.strokeColor;
      ctx.strokeText(line, x, y);
      ctx.shadowColor = "transparent";
    }
    ctx.fillStyle = s.color;
    ctx.fillText(line, x, y);
  });
  ctx.restore();
}

/** Clears to the background and draws the layers in order. */
export function renderLayers(ctx: Ctx2D, layers: Layer[], o: RenderOptions) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.fillStyle = o.background;
  ctx.fillRect(0, 0, o.width, o.height);
  ctx.restore();
  for (const l of layers) {
    if (l.kind === "media") drawMedia(ctx, l, o);
    else if (l.kind === "fill") drawFill(ctx, l, o);
    else drawText(ctx, l, o);
  }
}
