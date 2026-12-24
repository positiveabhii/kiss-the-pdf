/**
 * Pixel operations for the Photo Editor. Pure functions on RGBA buffers, so
 * the preview and the exported file go through exactly the same code and
 * every step is unit-tested.
 *
 * Order: blur → sharpen (unsharp mask) → colour matrix → vignette.
 * Blur and sharpen radii are relative to the image's long side, so a preview
 * at 1100 px and the full-size export look the same.
 */

import type { Pixels } from "./edit-core";
import { msg } from "@/i18n/msg";

export type Adjustments = {
  /** -100…100 */
  brightness: number;
  /** -100…100 */
  contrast: number;
  /** -100…100 (-100 = no colour) */
  saturation: number;
  /** -2…2 stops */
  exposure: number;
  /** -100…100 (negative = cooler, positive = warmer) */
  warmth: number;
  /** -180…180 degrees */
  hue: number;
  /** 0…30, in thousandths of the long side */
  blur: number;
  /** 0…100 */
  sharpen: number;
  /** 0…100 */
  vignette: number;
  /** 0…100 */
  grayscale: number;
  /** 0…100 */
  sepia: number;
  /** 0…100 */
  invert: number;
};

export type AdjustKey = keyof Adjustments;

export const NEUTRAL: Adjustments = {
  brightness: 0,
  contrast: 0,
  saturation: 0,
  exposure: 0,
  warmth: 0,
  hue: 0,
  blur: 0,
  sharpen: 0,
  vignette: 0,
  grayscale: 0,
  sepia: 0,
  invert: 0,
};

export type SliderSpec = { key: AdjustKey; label: string; min: number; max: number; step: number; format: (v: number) => string; group: "Light" | "Colour" | "Detail" | "Effects" };

const signed = (v: number) => (v > 0 ? `+${v}` : `${v}`);
const pct = (v: number) => `${v}%`;

export const SLIDERS: SliderSpec[] = [
  { key: "exposure", label: msg("Exposure"), min: -2, max: 2, step: 0.05, format: (v) => `${v > 0 ? "+" : ""}${v.toFixed(2)} EV`, group: "Light" },
  { key: "brightness", label: msg("Brightness"), min: -100, max: 100, step: 1, format: signed, group: "Light" },
  { key: "contrast", label: msg("Contrast"), min: -100, max: 100, step: 1, format: signed, group: "Light" },
  { key: "saturation", label: msg("Saturation"), min: -100, max: 100, step: 1, format: signed, group: "Colour" },
  { key: "warmth", label: msg("Warmth"), min: -100, max: 100, step: 1, format: signed, group: "Colour" },
  { key: "hue", label: msg("Hue"), min: -180, max: 180, step: 1, format: (v) => `${v}°`, group: "Colour" },
  { key: "blur", label: msg("Blur"), min: 0, max: 30, step: 0.5, format: (v) => (v ? v.toFixed(1) : msg("Off")), group: "Detail" },
  { key: "sharpen", label: msg("Sharpen"), min: 0, max: 100, step: 1, format: (v) => (v ? `${v}` : msg("Off")), group: "Detail" },
  { key: "vignette", label: msg("Vignette"), min: 0, max: 100, step: 1, format: pct, group: "Effects" },
  { key: "grayscale", label: msg("Grayscale"), min: 0, max: 100, step: 1, format: pct, group: "Effects" },
  { key: "sepia", label: msg("Sepia"), min: 0, max: 100, step: 1, format: pct, group: "Effects" },
  { key: "invert", label: msg("Invert"), min: 0, max: 100, step: 1, format: pct, group: "Effects" },
];

export const isNeutral = (a: Adjustments) => (Object.keys(NEUTRAL) as AdjustKey[]).every((k) => a[k] === NEUTRAL[k]);

/* ------------------------------------------------------------ colour matrix */

/** Affine colour transform: rows r, g, b as [kr, kg, kb, offset] in 0–255 space. */
export type Matrix = [number, number, number, number, number, number, number, number, number, number, number, number];

export const IDENTITY: Matrix = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];

/** The transform that applies `a` first, then `b`. */
export function compose(a: Matrix, b: Matrix): Matrix {
  const out = new Array(12).fill(0) as Matrix;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 4; j++) {
      let s = j === 3 ? b[i * 4 + 3] : 0;
      for (let k = 0; k < 3; k++) s += b[i * 4 + k] * a[k * 4 + j];
      out[i * 4 + j] = s;
    }
  }
  return out;
}

const LR = 0.2126;
const LG = 0.7152;
const LB = 0.0722;

const lerpMatrix = (m: Matrix, t: number): Matrix => IDENTITY.map((v, i) => v + (m[i] - v) * t) as Matrix;
const scaleAll = (k: number, offset = 0): Matrix => [k, 0, 0, offset, 0, k, 0, offset, 0, 0, k, offset];

const GRAY: Matrix = [LR, LG, LB, 0, LR, LG, LB, 0, LR, LG, LB, 0];
// The sepia tone matrix used by CSS filter: sepia().
const SEPIA: Matrix = [0.393, 0.769, 0.189, 0, 0.349, 0.686, 0.168, 0, 0.272, 0.534, 0.131, 0];

function saturationMatrix(s: number): Matrix {
  return [
    LR + (1 - LR) * s, LG - LG * s, LB - LB * s, 0,
    LR - LR * s, LG + (1 - LG) * s, LB - LB * s, 0,
    LR - LR * s, LG - LG * s, LB + (1 - LB) * s, 0,
  ];
}

/** Hue rotation that keeps luminance, as in CSS filter: hue-rotate(). */
export function hueMatrix(deg: number): Matrix {
  const r = (deg * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [
    0.213 + c * 0.787 - s * 0.213, 0.715 - c * 0.715 - s * 0.715, 0.072 - c * 0.072 + s * 0.928, 0,
    0.213 - c * 0.213 + s * 0.143, 0.715 + c * 0.285 + s * 0.14, 0.072 - c * 0.072 - s * 0.283, 0,
    0.213 - c * 0.213 - s * 0.787, 0.715 - c * 0.715 + s * 0.715, 0.072 + c * 0.928 + s * 0.072, 0,
  ];
}

/** Contrast factor: -100 → 0 (flat grey), 0 → 1, +100 → 3. */
export const contrastFactor = (v: number) => (v >= 0 ? 1 + (v / 100) * 2 : 1 + v / 100);

/** One matrix for every colour adjustment, applied in a fixed order. */
export function colourMatrix(a: Adjustments): Matrix {
  let m = IDENTITY;
  if (a.exposure) m = compose(m, scaleAll(Math.pow(2, a.exposure)));
  if (a.brightness) m = compose(m, scaleAll(1, (a.brightness / 100) * 127.5));
  if (a.contrast) {
    const c = contrastFactor(a.contrast);
    m = compose(m, scaleAll(c, 128 * (1 - c)));
  }
  if (a.warmth) {
    const t = (a.warmth / 100) * 30;
    m = compose(m, [1, 0, 0, t, 0, 1, 0, t * 0.15, 0, 0, 1, -t]);
  }
  if (a.saturation) m = compose(m, saturationMatrix(1 + a.saturation / 100));
  if (a.hue) m = compose(m, hueMatrix(a.hue));
  if (a.sepia) m = compose(m, lerpMatrix(SEPIA, a.sepia / 100));
  if (a.grayscale) m = compose(m, lerpMatrix(GRAY, a.grayscale / 100));
  if (a.invert) {
    const t = a.invert / 100;
    m = compose(m, scaleAll(1 - 2 * t, 255 * t));
  }
  return m;
}

export const isIdentity = (m: Matrix) => m.every((v, i) => Math.abs(v - IDENTITY[i]) < 1e-9);

/** Applies a colour matrix to RGB in place (alpha untouched). Uint8ClampedArray clamps and rounds. */
export function applyMatrix(data: Uint8ClampedArray, m: Matrix): void {
  const [a, b, c, d, e, f, g, h, i, j, k, l] = m;
  for (let p = 0; p < data.length; p += 4) {
    const r = data[p];
    const gr = data[p + 1];
    const bl = data[p + 2];
    data[p] = a * r + b * gr + c * bl + d;
    data[p + 1] = e * r + f * gr + g * bl + h;
    data[p + 2] = i * r + j * gr + k * bl + l;
  }
}

/* ------------------------------------------------------------------- blur */

function boxH(src: Uint8ClampedArray, dst: Uint8ClampedArray, w: number, h: number, r: number) {
  const div = 2 * r + 1;
  for (let y = 0; y < h; y++) {
    const row = y * w * 4;
    for (let ch = 0; ch < 4; ch++) {
      let sum = 0;
      for (let i = -r; i <= r; i++) sum += src[row + Math.min(w - 1, Math.max(0, i)) * 4 + ch];
      for (let x = 0; x < w; x++) {
        dst[row + x * 4 + ch] = sum / div;
        sum += src[row + Math.min(w - 1, x + r + 1) * 4 + ch] - src[row + Math.max(0, x - r) * 4 + ch];
      }
    }
  }
}

function boxV(src: Uint8ClampedArray, dst: Uint8ClampedArray, w: number, h: number, r: number) {
  const div = 2 * r + 1;
  const stride = w * 4;
  for (let x = 0; x < w; x++) {
    for (let ch = 0; ch < 4; ch++) {
      const col = x * 4 + ch;
      let sum = 0;
      for (let i = -r; i <= r; i++) sum += src[Math.min(h - 1, Math.max(0, i)) * stride + col];
      for (let y = 0; y < h; y++) {
        dst[y * stride + col] = sum / div;
        sum += src[Math.min(h - 1, y + r + 1) * stride + col] - src[Math.max(0, y - r) * stride + col];
      }
    }
  }
}

const hasAlpha = (data: Uint8ClampedArray) => {
  for (let i = 3; i < data.length; i += 4) if (data[i] < 255) return true;
  return false;
};

function premultiply(d: Uint8ClampedArray) {
  for (let i = 0; i < d.length; i += 4) {
    const a = d[i + 3] / 255;
    d[i] *= a;
    d[i + 1] *= a;
    d[i + 2] *= a;
  }
}

function unpremultiply(d: Uint8ClampedArray) {
  for (let i = 0; i < d.length; i += 4) {
    const a = d[i + 3];
    if (a === 0) continue;
    const k = 255 / a;
    d[i] *= k;
    d[i + 1] *= k;
    d[i + 2] *= k;
  }
}

/**
 * Approximate Gaussian blur with three box passes (radius ≈ sigma, in pixels).
 * Transparent images are blurred premultiplied so no dark fringe creeps in.
 */
export function blurPixels(p: Pixels, radius: number): void {
  const r = Math.round(radius);
  if (r < 1 || !p.width || !p.height) return;
  const alpha = hasAlpha(p.data);
  if (alpha) premultiply(p.data);
  const tmp = new Uint8ClampedArray(p.data.length);
  for (let pass = 0; pass < 3; pass++) {
    boxH(p.data, tmp, p.width, p.height, r);
    boxV(tmp, p.data, p.width, p.height, r);
  }
  if (alpha) unpremultiply(p.data);
}

/** Unsharp mask: original + amount × (original − blurred). Alpha untouched. */
export function sharpenPixels(p: Pixels, amount: number, radius: number): void {
  if (amount <= 0) return;
  const blurred: Pixels = { data: new Uint8ClampedArray(p.data), width: p.width, height: p.height };
  blurPixels(blurred, Math.max(1, radius));
  const d = p.data;
  const b = blurred.data;
  for (let i = 0; i < d.length; i += 4) {
    d[i] = d[i] + amount * (d[i] - b[i]);
    d[i + 1] = d[i + 1] + amount * (d[i + 1] - b[i + 1]);
    d[i + 2] = d[i + 2] + amount * (d[i + 2] - b[i + 2]);
  }
}

/** Darkens towards the corners. strength 0–1; the centre is untouched. */
export function vignettePixels(p: Pixels, strength: number): void {
  if (strength <= 0) return;
  const { width: w, height: h, data } = p;
  const lo = 0.45;
  const hi = 1.42;
  for (let y = 0; y < h; y++) {
    const dy = ((y + 0.5) / h) * 2 - 1;
    for (let x = 0; x < w; x++) {
      const dx = ((x + 0.5) / w) * 2 - 1;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d <= lo) continue;
      const t = Math.min(1, (d - lo) / (hi - lo));
      const f = 1 - strength * t * t * (3 - 2 * t);
      const i = (y * w + x) * 4;
      data[i] *= f;
      data[i + 1] *= f;
      data[i + 2] *= f;
    }
  }
}

/** Blur radius in pixels for an image whose long side is `longSide`. */
export const blurRadius = (blur: number, longSide: number) => (blur * longSide) / 1000;
/** Unsharp-mask radius: about 1 px per 1000 px of long side. */
export const sharpenRadius = (longSide: number) => Math.max(1, Math.round(longSide / 1000));

/** Every adjustment, in place. */
export function applyAdjustments(p: Pixels, a: Adjustments): void {
  const longSide = Math.max(p.width, p.height);
  if (a.blur > 0) blurPixels(p, blurRadius(a.blur, longSide));
  if (a.sharpen > 0) sharpenPixels(p, (a.sharpen / 100) * 2, sharpenRadius(longSide));
  const m = colourMatrix(a);
  if (!isIdentity(m)) applyMatrix(p.data, m);
  if (a.vignette > 0) vignettePixels(p, (a.vignette / 100) * 0.85);
}
