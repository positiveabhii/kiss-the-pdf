// Copied from kissthepdf-web/src/features/tools/social/image-core.ts by scripts/sync-from-web.mjs (source sha256 6ba37b2cc3d2).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Pure geometry and helpers for the Social image tools (resizer, post maker,
 * profile picture, meme generator). No DOM here, so it is unit-tested in Node.
 */

import type { SafeInsets } from "./platforms";

export type Rect = { x: number; y: number; w: number; h: number };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * The part of the source image to draw so it fills `dstW×dstH` (CSS
 * object-fit: cover), centred on the focal point (0–1 of the source) and
 * zoomed in by `zoom` (≥ 1). The crop never leaves the image, so the focal
 * point is honoured as far as the edges allow.
 */
export function coverCrop(srcW: number, srcH: number, dstW: number, dstH: number, focusX = 0.5, focusY = 0.5, zoom = 1): Rect {
  const scale = Math.max(dstW / srcW, dstH / srcH) * Math.max(1, zoom);
  const w = Math.min(srcW, dstW / scale);
  const h = Math.min(srcH, dstH / scale);
  const x = clamp(focusX * srcW - w / 2, 0, srcW - w);
  const y = clamp(focusY * srcH - h / 2, 0, srcH - h);
  return { x, y, w, h };
}

/**
 * Where the whole image lands inside `dstW×dstH` (object-fit: contain), with
 * `padding` (0–0.45 of the shorter side) kept clear around it.
 */
export function containRect(srcW: number, srcH: number, dstW: number, dstH: number, padding = 0): Rect {
  const pad = Math.min(dstW, dstH) * clamp(padding, 0, 0.45);
  const scale = Math.min((dstW - 2 * pad) / srcW, (dstH - 2 * pad) / srcH);
  const w = srcW * scale;
  const h = srcH * scale;
  return { x: (dstW - w) / 2, y: (dstH - h) / 2, w, h };
}

/** The safe area as a rectangle of the output, scaled when the output size differs from the preset. */
export function safeRect(width: number, height: number, insets: SafeInsets, presetW = width, presetH = height): Rect {
  const kx = width / presetW;
  const ky = height / presetH;
  const x = insets.left * kx;
  const y = insets.top * ky;
  return { x, y, w: Math.max(0, width - (insets.left + insets.right) * kx), h: Math.max(0, height - (insets.top + insets.bottom) * ky) };
}

/**
 * Highest JPEG/WebP quality whose encoded size is at most `maxBytes`, by
 * binary search over `encode(quality) → bytes`. `fits` is false when even the
 * lowest quality is too big (the result is then the smallest one found).
 */
export async function fitQuality(
  encode: (quality: number) => Promise<number>,
  maxBytes: number,
  opts: { min?: number; max?: number; steps?: number } = {}
): Promise<{ quality: number; bytes: number; fits: boolean }> {
  const { min = 0.3, max = 0.95, steps = 7 } = opts;
  const top = await encode(max);
  if (top <= maxBytes) return { quality: max, bytes: top, fits: true };
  const bottom = await encode(min);
  if (bottom > maxBytes) return { quality: min, bytes: bottom, fits: false };
  let lo = min;
  let loBytes = bottom;
  let hi = max;
  for (let i = 0; i < steps; i++) {
    const mid = (lo + hi) / 2;
    const b = await encode(mid);
    if (b <= maxBytes) {
      lo = mid;
      loBytes = b;
    } else hi = mid;
  }
  return { quality: Math.round(lo * 1000) / 1000, bytes: loBytes, fits: true };
}

/** Width and height scaled down so the longer side is at most `max` (never scaled up). */
export function fitWithin(w: number, h: number, max: number): { width: number; height: number } {
  const k = Math.min(1, max / Math.max(w, h));
  return { width: Math.max(1, Math.round(w * k)), height: Math.max(1, Math.round(h * k)) };
}

/** Parse a "1080x1350", "1080×1350" or "1080 by 1350" string. */
export function parseSize(s: string): { width: number; height: number } | null {
  const m = /^\s*(\d{1,5})\s*(?:x|×|\*|by)\s*(\d{1,5})\s*$/i.exec(s);
  if (!m) return null;
  const width = Number(m[1]);
  const height = Number(m[2]);
  return width >= 1 && height >= 1 ? { width, height } : null;
}

/** Validates a custom output size; returns an error message or "". */
export function sizeError(w: number, h: number): string {
  if (!Number.isFinite(w) || !Number.isFinite(h) || w < 16 || h < 16) return "Width and height must be at least 16 px.";
  if (w > 8192 || h > 8192) return "Keep each side at 8,192 px or less; no platform needs more.";
  return "";
}

/** Meme text is classic all caps; captions keep the case people typed. */
export function memeText(s: string, uppercase: boolean): string {
  return uppercase ? s.toLocaleUpperCase() : s;
}

/**
 * Height of a caption bar holding `lines` lines at `fontSize` with
 * `lineHeight` (multiple) and `padding` (px) above and below.
 */
export function captionBarHeight(lines: number, fontSize: number, lineHeight: number, padding: number): number {
  if (lines <= 0) return 0;
  return Math.round(lines * fontSize * lineHeight + padding * 2);
}

/** "photo" + "instagram-portrait" + "jpg" → "photo-instagram-portrait-1080x1350.jpg". */
export function exportName(base: string, presetId: string, w: number, h: number, ext: string): string {
  const stem = base
    .replace(/\.[a-z0-9]+$/i, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return `${stem || "image"}-${presetId}-${w}x${h}.${ext}`;
}
