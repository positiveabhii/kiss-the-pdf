/** Draws a framed screenshot on its background (preview and export share this). */

import { roundRectPath } from "./geometry";
import { hasBar, outlineWidth, type Background, type ShotLayout, type ShotStyle } from "./screenshot-templates";

/** Relative luminance-ish 0–1 of a #rrggbb colour, to pick light or dark pattern lines. */
function lightness(hex: string): number {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return 1;
  const n = parseInt(m[1], 16);
  return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
}

const firstColor = (bg: Background) => (bg.kind === "solid" ? bg.color : bg.kind === "transparent" ? "#ffffff" : bg.colors[0]);

/** CSS equivalent of a background, for thumbnails. */
export function cssBackground(bg: Background): string {
  if (bg.kind === "solid") return bg.color;
  if (bg.kind === "linear") return `linear-gradient(${bg.angle}deg, ${bg.colors.join(", ")})`;
  if (bg.kind === "radial") return `radial-gradient(circle at 50% 45%, ${bg.colors.join(", ")})`;
  return "transparent";
}

function paintBackground(ctx: CanvasRenderingContext2D, W: number, H: number, bg: Background) {
  if (bg.kind === "transparent") return;
  if (bg.kind === "solid") {
    ctx.fillStyle = bg.color;
  } else if (bg.kind === "linear") {
    // Same convention as CSS: 0deg points up, 90deg points right.
    const a = (bg.angle * Math.PI) / 180;
    const dx = Math.sin(a);
    const dy = -Math.cos(a);
    const half = (Math.abs(W * dx) + Math.abs(H * dy)) / 2;
    const g = ctx.createLinearGradient(W / 2 - dx * half, H / 2 - dy * half, W / 2 + dx * half, H / 2 + dy * half);
    bg.colors.forEach((c, i) => g.addColorStop(bg.colors.length === 1 ? 0 : i / (bg.colors.length - 1), c));
    ctx.fillStyle = g;
  } else {
    const r = Math.hypot(W, H) / 2;
    const g = ctx.createRadialGradient(W / 2, H * 0.45, 0, W / 2, H * 0.45, r);
    bg.colors.forEach((c, i) => g.addColorStop(bg.colors.length === 1 ? 0 : i / (bg.colors.length - 1), c));
    ctx.fillStyle = g;
  }
  ctx.fillRect(0, 0, W, H);
}

function paintPattern(ctx: CanvasRenderingContext2D, W: number, H: number, style: ShotStyle) {
  if (style.pattern === "none" || style.bg.kind === "transparent") return;
  const dark = lightness(firstColor(style.bg)) > 0.6;
  const ink = dark ? "rgba(26,22,37,0.10)" : "rgba(255,255,255,0.16)";
  const step = Math.max(8, Math.min(W, H) / 28);
  ctx.save();
  ctx.fillStyle = ink;
  ctx.strokeStyle = ink;
  ctx.lineWidth = Math.max(1, step / 18);
  if (style.pattern === "dots") {
    const r = Math.max(1, step / 10);
    for (let y = step / 2; y < H; y += step) for (let x = step / 2; x < W; x += step) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (style.pattern === "grid") {
    ctx.beginPath();
    for (let x = 0; x <= W; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
    }
    for (let y = 0; y <= H; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
    }
    ctx.stroke();
  } else {
    ctx.lineWidth = step / 4;
    ctx.beginPath();
    for (let x = -H; x < W; x += step * 1.4) {
      ctx.moveTo(x, H);
      ctx.lineTo(x + H, 0);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function paintBar(ctx: CanvasRenderingContext2D, l: ShotLayout, style: ShotStyle, title: string) {
  const dark = style.frame.endsWith("dark");
  const { card, bar } = l;
  ctx.fillStyle = dark ? "#1f2433" : "#eef0f4";
  ctx.fillRect(card.x, card.y, card.w, bar);
  ctx.fillStyle = dark ? "#2f3547" : "#dfe2e8";
  ctx.fillRect(card.x, card.y + bar - Math.max(1, bar / 40), card.w, Math.max(1, bar / 40));
  const r = bar * 0.14;
  const cy = card.y + bar / 2;
  ["#f0607a", "#ffd45c", "#4ade80"].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(card.x + bar * 0.55 + i * r * 3.2, cy, r, 0, Math.PI * 2);
    ctx.fill();
  });
  const fs = bar * 0.36;
  ctx.font = `500 ${fs}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.textBaseline = "middle";
  if (style.frame.startsWith("browser")) {
    const x = card.x + bar * 0.55 + r * 9.5;
    const w = Math.min(card.w - (x - card.x) - bar * 0.6, card.w * 0.6);
    if (w > bar) {
      ctx.fillStyle = dark ? "#2b3142" : "#ffffff";
      roundRectPath(ctx, x, card.y + bar * 0.2, w, bar * 0.6, bar * 0.3);
      ctx.fill();
      if (title) {
        ctx.fillStyle = dark ? "#c7ccd8" : "#4b5563";
        ctx.textAlign = "left";
        ctx.fillText(clip(ctx, title, w - bar * 0.6), x + bar * 0.3, cy);
      }
    }
  } else if (title) {
    ctx.fillStyle = dark ? "#c7ccd8" : "#4b5563";
    ctx.textAlign = "center";
    ctx.fillText(clip(ctx, title, card.w * 0.6), card.x + card.w / 2, cy);
  }
  ctx.textAlign = "left";
}

function clip(ctx: CanvasRenderingContext2D, text: string, max: number): string {
  if (ctx.measureText(text).width <= max) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > max) t = t.slice(0, -1);
  return `${t}…`;
}

/**
 * Draws everything in layout pixels. `k` is device pixels per layout pixel
 * (below 1 in the scaled preview): canvas shadows ignore the transform, so
 * they are scaled by hand to look the same in the preview and the export.
 */
export function drawShot(ctx: CanvasRenderingContext2D, img: CanvasImageSource, l: ShotLayout, style: ShotStyle, title: string, k = 1) {
  const { width: W, height: H, card, shot, radius } = l;
  ctx.clearRect(0, 0, W, H);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  paintBackground(ctx, W, H, style.bg);
  paintPattern(ctx, W, H, style);

  if (style.shadow > 0) {
    ctx.save();
    ctx.shadowColor = `rgba(15,12,30,${0.18 + 0.32 * style.shadow})`;
    ctx.shadowBlur = card.w * 0.05 * style.shadow * k;
    ctx.shadowOffsetY = card.w * 0.018 * style.shadow * k;
    roundRectPath(ctx, card.x, card.y, card.w, card.h, radius);
    ctx.fillStyle = style.frame.endsWith("dark") ? "#1f2433" : "#ffffff";
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  roundRectPath(ctx, card.x, card.y, card.w, card.h, radius);
  ctx.clip();
  if (hasBar(style.frame)) paintBar(ctx, l, style, title);
  ctx.drawImage(img, shot.x, shot.y, shot.w, shot.h);
  ctx.restore();

  if (style.frame === "outline") {
    const bw = outlineWidth(card.w);
    ctx.save();
    ctx.strokeStyle = "#1a1625";
    ctx.lineWidth = bw;
    roundRectPath(ctx, card.x - bw / 2, card.y - bw / 2, card.w + bw, card.h + bw, radius + bw / 2);
    ctx.stroke();
    ctx.restore();
  }
}
