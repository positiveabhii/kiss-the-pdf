/**
 * Pure geometry and naming for the convert image tools (resize, convert,
 * crop, rotate). No DOM here, so every rule is unit-tested in
 * convert-core.test.ts; the browser drawing lives in convert-browser.ts.
 */

import { FORMAT_EXT, type OutputFormat } from "../compress/compress-core";
import { msg } from "@/i18n/msg";

export type Size = { width: number; height: number };
export type Rect = { x: number; y: number; w: number; h: number };

/* ------------------------------------------------------------------ names */

/** "Holiday photo.png" → "Holiday photo". Unsafe file-name characters become "-". */
export function baseName(inputName: string): string {
  return (inputName.replace(/\.[^./\\]+$/, "") || "image").replace(/[\\/:*?"<>|]+/g, "-");
}

/**
 * Output file name: base + optional suffix + extension, unique within `taken`
 * (case-insensitive; the set is updated). `suffix` is joined with "-".
 */
export function outName(inputName: string, suffix: string, ext: string, taken: Set<string>): string {
  const base = suffix ? `${baseName(inputName)}-${suffix}` : baseName(inputName);
  let name = `${base}.${ext}`;
  for (let i = 2; taken.has(name.toLowerCase()); i++) name = `${base}-${i}.${ext}`;
  taken.add(name.toLowerCase());
  return name;
}

/** Extension for an output format ("image/jpeg" → "jpg"). */
export const extFor = (format: OutputFormat) => FORMAT_EXT[format];

/* ----------------------------------------------------------------- resize */

export type ResizeMode = "pixels" | "percent" | "longest";

export type ResizeSpec = {
  mode: ResizeMode;
  /** Pixels mode: target width; 0 = work it out from the height. */
  width: number;
  /** Pixels mode: target height; 0 = work it out from the width. */
  height: number;
  /** Pixels mode: keep the aspect ratio (fit inside width × height) instead of stretching to it. */
  lock: boolean;
  /** Percent mode: 1–1000. */
  percent: number;
  /** Longest-side mode: the longer side becomes this many pixels. */
  longest: number;
  /** Allow the result to be larger than the original. Off: such images keep their original size. */
  allowUpscale: boolean;
};

export type ResizePlan = Size & {
  /** The requested size is larger than the original on at least one side. */
  wantsUpscale: boolean;
  /** An enlargement was refused (allowUpscale off), so the result was held at the original size. */
  held: boolean;
};

const px = (n: number) => Math.max(1, Math.round(n));

/** The output size for one image of w × h under `spec`. */
export function planResize(w: number, h: number, spec: ResizeSpec): ResizePlan {
  let tw: number;
  let th: number;
  let uniform = true;
  if (spec.mode === "percent") {
    const k = Math.max(0, spec.percent) / 100;
    tw = w * k;
    th = h * k;
  } else if (spec.mode === "longest") {
    const k = Math.max(1, spec.longest) / Math.max(w, h);
    tw = w * k;
    th = h * k;
  } else {
    const W = spec.width > 0 ? spec.width : 0;
    const H = spec.height > 0 ? spec.height : 0;
    if (!W && !H) {
      tw = w;
      th = h;
    } else if (!H) {
      tw = W;
      th = (h * W) / w;
    } else if (!W) {
      th = H;
      tw = (w * H) / h;
    } else if (spec.lock) {
      const k = Math.min(W / w, H / h);
      tw = w * k;
      th = h * k;
    } else {
      tw = W;
      th = H;
      uniform = false;
    }
  }
  let width = px(tw);
  let height = px(th);
  const wantsUpscale = width > w || height > h;
  let held = false;
  if (wantsUpscale && !spec.allowUpscale) {
    held = true;
    if (uniform) {
      width = w;
      height = h;
    } else {
      width = Math.min(width, w);
      height = Math.min(height, h);
    }
  }
  return { width, height, wantsUpscale, held };
}

/** Common target sizes offered as presets (pixels mode). */
export const SIZE_PRESETS: { label: string; width: number; height: number }[] = [
  { label: msg("Full HD 1920×1080"), width: 1920, height: 1080 },
  { label: msg("HD 1280×720"), width: 1280, height: 720 },
  { label: msg("4K 3840×2160"), width: 3840, height: 2160 },
  { label: msg("Square 1080×1080"), width: 1080, height: 1080 },
  { label: msg("Portrait 1080×1350"), width: 1080, height: 1350 },
  { label: msg("Story 1080×1920"), width: 1080, height: 1920 },
  { label: msg("Web 1200×630"), width: 1200, height: 630 },
  { label: msg("Email 800×600"), width: 800, height: 600 },
  { label: msg("Thumbnail 300×300"), width: 300, height: 300 },
  { label: msg("Passport 600×600"), width: 600, height: 600 },
];

export const LONGEST_PRESETS = [640, 800, 1024, 1280, 1600, 2048, 3840];
export const PERCENT_PRESETS = [25, 50, 75, 150, 200];

/* ------------------------------------------------------------------- crop */

export type Handle = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

/** Smallest crop side, in image pixels. */
export const MIN_CROP = 8;

/** Common crop ratios (width / height); null = free. "original" is filled in from the image. */
export const CROP_RATIOS: { id: string; label: string; ratio: number | null }[] = [
  { id: "free", label: msg("Free"), ratio: null },
  { id: "original", label: msg("Original"), ratio: null },
  { id: "1:1", label: "1:1", ratio: 1 },
  { id: "4:5", label: "4:5", ratio: 4 / 5 },
  { id: "5:4", label: "5:4", ratio: 5 / 4 },
  { id: "16:9", label: "16:9", ratio: 16 / 9 },
  { id: "9:16", label: "9:16", ratio: 9 / 16 },
  { id: "3:2", label: "3:2", ratio: 3 / 2 },
  { id: "2:3", label: "2:3", ratio: 2 / 3 },
  { id: "4:3", label: "4:3", ratio: 4 / 3 },
  { id: "3:4", label: "3:4", ratio: 3 / 4 },
];

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function roundRect(r: Rect): Rect {
  return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.w), h: Math.round(r.h) };
}

/** Keep a rectangle inside W × H (moving it first, then shrinking if it is too big). */
export function clampRect(r: Rect, W: number, H: number): Rect {
  const w = clamp(Math.round(r.w), Math.min(MIN_CROP, W), W);
  const h = clamp(Math.round(r.h), Math.min(MIN_CROP, H), H);
  return { x: clamp(Math.round(r.x), 0, W - w), y: clamp(Math.round(r.y), 0, H - h), w, h };
}

/**
 * The starting crop for an image: the largest centred box of `ratio` (or, for
 * a free crop, an 80% centred box so the handles are easy to see and grab).
 */
export function initialCrop(W: number, H: number, ratio: number | null): Rect {
  if (!ratio) {
    const w = Math.round(W * 0.8);
    const h = Math.round(H * 0.8);
    return { x: Math.round((W - w) / 2), y: Math.round((H - h) / 2), w, h };
  }
  let w = W;
  let h = W / ratio;
  if (h > H) {
    h = H;
    w = H * ratio;
  }
  return clampRect({ x: (W - w) / 2, y: (H - h) / 2, w, h }, W, H);
}

/** Change `r` to `ratio` around its centre, as large as it can be while keeping its area roughly the same and inside W × H. */
export function applyRatio(r: Rect, ratio: number | null, W: number, H: number): Rect {
  if (!ratio) return clampRect(r, W, H);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const area = Math.max(r.w * r.h, MIN_CROP * MIN_CROP);
  let w = Math.sqrt(area * ratio);
  let h = w / ratio;
  const k = Math.min(1, W / w, H / h);
  w *= k;
  h *= k;
  return clampRect({ x: cx - w / 2, y: cy - h / 2, w, h }, W, H);
}

/** Move a crop by (dx, dy), stopping at the image edges. */
export function moveRect(r: Rect, dx: number, dy: number, W: number, H: number): Rect {
  return { ...r, x: clamp(Math.round(r.x + dx), 0, W - r.w), y: clamp(Math.round(r.y + dy), 0, H - r.h) };
}

/**
 * Drag one handle of `start` by (dx, dy) image pixels. The opposite edge or
 * corner stays put; with a ratio, edge handles grow the box around its centre
 * line. The result always stays inside W × H and at least MIN_CROP.
 */
export function dragHandle(start: Rect, handle: Handle, dx: number, dy: number, ratio: number | null, W: number, H: number): Rect {
  const east = handle.includes("e");
  const west = handle.includes("w");
  const north = handle.includes("n");
  const south = handle.includes("s");
  const x1 = start.x + start.w;
  const y1 = start.y + start.h;

  if (!ratio) {
    let left = start.x;
    let right = x1;
    let top = start.y;
    let bottom = y1;
    if (east) right = clamp(x1 + dx, left + MIN_CROP, W);
    if (west) left = clamp(start.x + dx, 0, right - MIN_CROP);
    if (south) bottom = clamp(y1 + dy, top + MIN_CROP, H);
    if (north) top = clamp(start.y + dy, 0, bottom - MIN_CROP);
    return roundRect({ x: left, y: top, w: right - left, h: bottom - top });
  }

  const minW = Math.max(MIN_CROP, MIN_CROP * ratio);
  const horizontal = east || west;
  const vertical = north || south;

  if (horizontal && vertical) {
    // Corner: the larger of the two pulls wins; the opposite corner is the anchor.
    const wFromX = start.w + (east ? dx : -dx);
    const wFromY = (start.h + (south ? dy : -dy)) * ratio;
    const roomW = east ? W - start.x : x1;
    const roomH = south ? H - start.y : y1;
    const w = clamp(Math.max(wFromX, wFromY), minW, Math.min(roomW, roomH * ratio));
    const h = w / ratio;
    return roundRect({ x: east ? start.x : x1 - w, y: south ? start.y : y1 - h, w, h });
  }

  if (horizontal) {
    const cy = start.y + start.h / 2;
    const roomW = east ? W - start.x : x1;
    const roomH = 2 * Math.min(cy, H - cy);
    const w = clamp(start.w + (east ? dx : -dx), minW, Math.min(roomW, roomH * ratio));
    const h = w / ratio;
    return roundRect({ x: east ? start.x : x1 - w, y: cy - h / 2, w, h });
  }

  const cx = start.x + start.w / 2;
  const roomH = south ? H - start.y : y1;
  const roomW = 2 * Math.min(cx, W - cx);
  const h = clamp(start.h + (south ? dy : -dy), minW / ratio, Math.min(roomH, roomW / ratio));
  const w = h * ratio;
  return roundRect({ x: cx - w / 2, y: south ? start.y : y1 - h, w, h });
}

/* ----------------------------------------------------------------- rotate */

export type RotateFit = "expand" | "keep" | "fill";

const rad = (deg: number) => (deg * Math.PI) / 180;

/** Angle normalised to (-180, 180]. */
export function normalizeAngle(deg: number): number {
  let a = ((deg % 360) + 360) % 360;
  if (a > 180) a -= 360;
  return Math.round(a * 100) / 100;
}

/** Sine and cosine magnitudes, snapped so 90° steps are exact. */
function trig(deg: number) {
  const a = normalizeAngle(deg);
  if (a % 90 === 0) {
    const q = Math.abs(a / 90) % 2;
    return q === 1 ? { s: 1, c: 0 } : { s: 0, c: 1 };
  }
  return { s: Math.abs(Math.sin(rad(a))), c: Math.abs(Math.cos(rad(a))) };
}

/** Whether the angle is a whole quarter turn (no empty corners, no resampling blur). */
export const isQuarterTurn = (deg: number) => normalizeAngle(deg) % 90 === 0;

/**
 * Output size after rotating w × h by `deg`:
 * - expand: the whole rotated image fits, empty corners are filled
 * - keep: same size as the original, corners cut off and filled
 * - fill: the largest box of the original's shape that has no empty corners
 */
export function rotatedSize(w: number, h: number, deg: number, fit: RotateFit): Size {
  const { s, c } = trig(deg);
  if (s === 0 || c === 0) return s === 0 ? { width: w, height: h } : { width: h, height: w };
  if (fit === "keep") return { width: w, height: h };
  if (fit === "expand") return { width: px(w * c + h * s), height: px(w * s + h * c) };
  const k = Math.min(w / (w * c + h * s), h / (w * s + h * c));
  return { width: px(w * k), height: px(h * k) };
}

/* -------------------------------------------------------------- converter */

export type TargetFormat = "jpg" | "png" | "webp";

export const TARGET_MIME: Record<TargetFormat, OutputFormat> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

/** Short format name for a MIME type, for labels such as "PNG → JPG". */
export function formatLabel(type: string): string {
  const t = type.toLowerCase();
  if (t === "image/jpeg" || t === "image/jpg") return "JPG";
  if (t === "image/svg+xml") return "SVG";
  if (t === "image/webp") return "WebP";
  const sub = t.split("/")[1];
  return sub ? sub.toUpperCase() : "Image";
}
