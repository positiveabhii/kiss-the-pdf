// @mobile-adapted from kissthepdf-web/src/features/tools/social/tpl-visual-avatar.ts (source sha256 dcb41a24b8c3).
// Changes: photo looks are passed to the canvas as an SVG colour matrix (lookMatrix) instead of reading pixels back with
// OffscreenCanvas/getImageData, which React Native doesn't have. src/tools/social/svg-canvas.ts draws the matrix as an
// feColorMatrix filter. lookMatrix is the same arithmetic as applyLook (tested against it). Everything else is unchanged.
/**
 * Drawing for the Profile Picture Maker and its templates: backgrounds (colour,
 * gradient, original patterns), rings (solid, gradient, segmented, dashed,
 * double), a curved status banner with your own words, a status dot, and photo
 * looks (mono, duotone, warm, cool). Pure canvas code shared by the preview,
 * the gallery thumbnails and the export.
 */

import { coverCrop } from "./image-core";
import { cssFont } from "./tpl-visual-fonts";
import { drawPattern, type Pattern } from "./tpl-visual-patterns";

export type Shape = "circle" | "rounded" | "square";
export type RingStyle = "solid" | "segments" | "dashed" | "double";
export type PhotoLook = "none" | "mono" | "duotone" | "warm" | "cool";

export type Avatar = {
  shape: Shape;
  zoom: number;
  focusX: number;
  focusY: number;
  bg: string;
  bg2: string;
  bgGradient: boolean;
  pattern: Pattern;
  patA: string;
  ring: number;
  ringColor: string;
  ringColor2: string;
  ringGradient: boolean;
  ringStyle: RingStyle;
  gap: boolean;
  gapColor: string;
  /** Curved banner text (circle) or bottom strip (other shapes). Empty hides it. */
  bannerText: string;
  bannerBg: string;
  bannerInk: string;
  look: PhotoLook;
  duoDark: string;
  duoLight: string;
  dot: boolean;
  dotColor: string;
  transparent: boolean;
};

type Img = CanvasImageSource & { naturalWidth: number; naturalHeight: number };
type Ctx = CanvasRenderingContext2D;

export const RING_STYLES: { value: RingStyle; label: string }[] = [
  { value: "solid", label: "Solid" },
  { value: "segments", label: "Segments" },
  { value: "dashed", label: "Dashed" },
  { value: "double", label: "Double" },
];

export const PHOTO_LOOKS: { value: PhotoLook; label: string }[] = [
  { value: "none", label: "Original" },
  { value: "mono", label: "Black and white" },
  { value: "duotone", label: "Duotone" },
  { value: "warm", label: "Warm" },
  { value: "cool", label: "Cool" },
];

function shapePath(ctx: Ctx, x: number, size: number, shape: Shape) {
  ctx.beginPath();
  if (shape === "circle") ctx.arc(x + size / 2, x + size / 2, size / 2, 0, Math.PI * 2);
  else if (shape === "rounded") ctx.roundRect(x, x, size, size, size * 0.22);
  else ctx.rect(x, x, size, size);
}

const hex = (h: string) => {
  const n = parseInt(h.replace("#", "").padEnd(6, "0").slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/** Relative luminance (0–1) of a #rrggbb colour. */
export function luma(h: string) {
  const [r, g, b] = hex(h).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Applies a photo look to RGBA pixels in place. */
export function applyLook(data: Uint8ClampedArray, look: PhotoLook, dark = "#1a1625", light = "#ffd45c") {
  if (look === "none") return;
  const d = hex(dark);
  const l = hex(light);
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    if (look === "warm") {
      data[i] = Math.min(255, r * 1.08 + 12);
      data[i + 1] = Math.min(255, g * 1.02 + 4);
      data[i + 2] = b * 0.86;
      continue;
    }
    if (look === "cool") {
      data[i] = r * 0.9;
      data[i + 1] = Math.min(255, g * 1.01 + 2);
      data[i + 2] = Math.min(255, b * 1.1 + 12);
      continue;
    }
    // Contrast-boosted luminance, then grey or a two-colour map.
    const y = Math.min(1, Math.max(0, ((0.299 * r + 0.587 * g + 0.114 * b) / 255 - 0.5) * 1.18 + 0.5));
    if (look === "mono") {
      data[i] = data[i + 1] = data[i + 2] = y * 255;
    } else {
      data[i] = d[0] + (l[0] - d[0]) * y;
      data[i + 1] = d[1] + (l[1] - d[1]) * y;
      data[i + 2] = d[2] + (l[2] - d[2]) * y;
    }
  }
}

function paintBackground(ctx: Ctx, a: Avatar, x: number, y: number, w: number, h: number) {
  if (a.bgGradient) {
    const g = ctx.createLinearGradient(x, y + h, x + w, y);
    g.addColorStop(0, a.bg);
    g.addColorStop(1, a.bg2);
    ctx.fillStyle = g;
  } else ctx.fillStyle = a.bg;
  ctx.fillRect(x, y, w, h);
  drawPattern(ctx, a.pattern, { x, y, w, h }, a.patA, a.bg2, 1, 11);
}

/** A simple head-and-shoulders placeholder, so templates preview without a photo. */
function silhouette(ctx: Ctx, x: number, d: number, bg: string) {
  ctx.fillStyle = luma(bg) > 0.35 ? "rgba(26,22,37,0.28)" : "rgba(255,255,255,0.4)";
  ctx.beginPath();
  ctx.arc(x + d / 2, x + d * 0.4, d * 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + d / 2, x + d * 0.98, d * 0.34, d * 0.32, 0, Math.PI, 0);
  ctx.fill();
}

function drawPhoto(ctx: Ctx, img: Img, a: Avatar, x: number, d: number) {
  const c = coverCrop(img.naturalWidth, img.naturalHeight, d, d, a.focusX, a.focusY, a.zoom);
  ctx.imageSmoothingQuality = "high";
  if (a.look === "none") {
    ctx.drawImage(img, c.x, c.y, c.w, c.h, x, x, d, d);
    return;
  }
  // Mobile: the SVG canvas applies the look as a colour matrix on the drawn image.
  const looked = { ...(img as object), colorMatrix: lookMatrix(a.look, a.duoDark, a.duoLight) } as unknown as Img;
  ctx.drawImage(looked, c.x, c.y, c.w, c.h, x, x, d, d);
}

/**
 * applyLook as a 4×5 SVG feColorMatrix (rows R, G, B, A; values on a 0–1 scale).
 * Identical to applyLook wherever applyLook doesn't clamp its contrast-boosted luminance.
 */
export function lookMatrix(look: PhotoLook, dark = "#1a1625", light = "#ffd45c"): number[] | null {
  if (look === "none") return null;
  if (look === "warm") return [1.08, 0, 0, 0, 12 / 255, 0, 1.02, 0, 0, 4 / 255, 0, 0, 0.86, 0, 0, 0, 0, 0, 1, 0];
  if (look === "cool") return [0.9, 0, 0, 0, 0, 0, 1.01, 0, 0, 2 / 255, 0, 0, 1.1, 0, 12 / 255, 0, 0, 0, 1, 0];
  // y = (0.299r + 0.587g + 0.114b − 0.5) × 1.18 + 0.5
  const k = 1.18;
  const yr = 0.299 * k, yg = 0.587 * k, yb = 0.114 * k, y0 = 0.5 - 0.5 * k;
  const row = (lo: number, hi: number) => {
    const span = (hi - lo) / 255;
    return [yr * span, yg * span, yb * span, 0, lo / 255 + y0 * span];
  };
  if (look === "mono") return [...row(0, 255), ...row(0, 255), ...row(0, 255), 0, 0, 0, 1, 0];
  const dd = hex(dark);
  const ll = hex(light);
  return [...row(dd[0], ll[0]), ...row(dd[1], ll[1]), ...row(dd[2], ll[2]), 0, 0, 0, 1, 0];
}

function ringPaint(ctx: Ctx, a: Avatar, size: number) {
  if (a.ringGradient) {
    const g = ctx.createLinearGradient(0, size, size, 0);
    g.addColorStop(0, a.ringColor);
    g.addColorStop(1, a.ringColor2);
    return g;
  }
  return a.ringColor;
}

function drawRing(ctx: Ctx, a: Avatar, size: number, ringW: number) {
  const paint = ringPaint(ctx, a, size);
  if (a.ringStyle === "solid" || (a.ringStyle === "segments" && a.shape !== "circle")) {
    shapePath(ctx, 0, size, a.shape);
    ctx.fillStyle = paint;
    ctx.fill();
    return;
  }
  ctx.strokeStyle = paint;
  ctx.lineCap = "round";
  const c = size / 2;
  if (a.ringStyle === "segments") {
    const r = c - ringW / 2;
    const n = 7;
    const gapA = 0.09;
    ctx.lineWidth = ringW;
    for (let i = 0; i < n; i += 1) {
      const s0 = -Math.PI / 2 + (i * Math.PI * 2) / n + gapA / 2;
      ctx.beginPath();
      ctx.arc(c, c, r, s0, s0 + (Math.PI * 2) / n - gapA);
      ctx.stroke();
    }
    return;
  }
  const strokeShape = (inset: number, lw: number) => {
    ctx.lineWidth = lw;
    shapePath(ctx, inset, size - inset * 2, a.shape);
    ctx.stroke();
  };
  if (a.ringStyle === "dashed") {
    ctx.setLineDash([ringW * 1.4, ringW * 0.9]);
    strokeShape(ringW / 2, ringW);
    ctx.setLineDash([]);
  } else {
    strokeShape(ringW * 0.2, ringW * 0.4);
    strokeShape(ringW * 0.8, ringW * 0.4);
  }
}

function drawBanner(ctx: Ctx, a: Avatar, size: number) {
  const text = a.bannerText.trim().toUpperCase();
  if (!text) return;
  const band = size * 0.135;
  const fs = band * 0.5;
  ctx.font = cssFont("inter", 800, fs);
  if (a.shape !== "circle") {
    const y = size - band - (a.shape === "rounded" ? size * 0.04 : 0);
    ctx.save();
    shapePath(ctx, 0, size, a.shape);
    ctx.clip();
    ctx.fillStyle = a.bannerBg;
    ctx.fillRect(0, y, size, band + size);
    ctx.fillStyle = a.bannerInk;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, size / 2, y + band / 2, size * 0.86);
    ctx.restore();
    return;
  }
  const c = size / 2;
  const r = c - band / 2;
  const spacing = fs * 0.12;
  const widths = [...text].map((ch) => ctx.measureText(ch).width + spacing);
  let total = widths.reduce((s, w) => s + w, 0) / r;
  const maxArc = Math.PI * 0.95;
  let scale = 1;
  if (total > maxArc) {
    scale = maxArc / total;
    total = maxArc;
  }
  const pad = (fs * 1.3) / r;
  ctx.strokeStyle = a.bannerBg;
  ctx.lineWidth = band;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(c, c, r, Math.PI / 2 - total / 2 - pad, Math.PI / 2 + total / 2 + pad);
  ctx.stroke();
  ctx.fillStyle = a.bannerInk;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = cssFont("inter", 800, fs * scale);
  let ang = Math.PI / 2 + total / 2;
  [...text].forEach((ch, i) => {
    const w = (widths[i] * scale) / r;
    ang -= w / 2;
    ctx.save();
    ctx.translate(c + Math.cos(ang) * r, c + Math.sin(ang) * r);
    ctx.rotate(ang - Math.PI / 2);
    ctx.fillText(ch, 0, fs * 0.04);
    ctx.restore();
    ang -= w / 2;
  });
}

/** Draws the avatar into a size×size canvas. `opaque` forces a filled background (JPG). */
export function drawAvatar(ctx: Ctx, size: number, img: Img | null, a: Avatar, opaque: boolean) {
  ctx.clearRect(0, 0, size, size);
  if (opaque || !a.transparent || a.shape === "square") paintBackground(ctx, a, 0, 0, size, size);
  const ringW = size * a.ring;
  const gapW = a.ring > 0 && a.gap ? ringW * 0.6 : 0;
  ctx.save();
  if (ringW > 0) {
    if (a.gap) {
      shapePath(ctx, 0, size, a.shape);
      ctx.fillStyle = a.gapColor;
      ctx.fill();
    }
    drawRing(ctx, a, size, ringW);
  }
  const inner = ringW + gapW;
  const d = size - 2 * inner;
  shapePath(ctx, inner, d, a.shape);
  ctx.clip();
  paintBackground(ctx, a, inner, inner, d, d);
  if (img) drawPhoto(ctx, img, a, inner, d);
  else silhouette(ctx, inner, d, a.bg);
  ctx.restore();
  drawBanner(ctx, a, size);
  if (a.dot) {
    const r = size * 0.085;
    const off = a.shape === "circle" ? size / 2 + (size / 2) * Math.cos(Math.PI / 4) - r * 1.05 : size - r * 1.6;
    ctx.fillStyle = a.gapColor;
    ctx.beginPath();
    ctx.arc(off, off, r * 1.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = a.dotColor;
    ctx.beginPath();
    ctx.arc(off, off, r, 0, Math.PI * 2);
    ctx.fill();
  }
}
