/**
 * Colour adjustments and filters as one 4×5 colour matrix (rows R, G, B, A;
 * columns r, g, b, a, offset; values 0–1). The preview and the exporter apply
 * it with the same WebGL shader, so a look matches between them. Pure.
 */

import type { ColorAdjust, FilterId } from "./model";
import { clamp } from "./time";

/** Row-major 4×5: out = M · [r g b a 1]. */
export type ColorMatrix = number[];

export const IDENTITY_MATRIX: ColorMatrix = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0];

const LR = 0.2126;
const LG = 0.7152;
const LB = 0.0722;

/** a · b (apply b first, then a). */
export function multiply(a: ColorMatrix, b: ColorMatrix): ColorMatrix {
  const out = new Array<number>(20).fill(0);
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 5; c++) {
      let v = c === 4 ? a[r * 5 + 4] : 0;
      for (let k = 0; k < 4; k++) v += a[r * 5 + k] * b[k * 5 + c];
      out[r * 5 + c] = v;
    }
  }
  return out;
}

export function saturationMatrix(s: number): ColorMatrix {
  const i = 1 - s;
  return [LR * i + s, LG * i, LB * i, 0, 0, LR * i, LG * i + s, LB * i, 0, 0, LR * i, LG * i, LB * i + s, 0, 0, 0, 0, 0, 1, 0];
}

export function contrastMatrix(k: number): ColorMatrix {
  const o = 0.5 * (1 - k);
  return [k, 0, 0, 0, o, 0, k, 0, 0, o, 0, 0, k, 0, o, 0, 0, 0, 1, 0];
}

export function offsetMatrix(r: number, g: number, b: number): ColorMatrix {
  return [1, 0, 0, 0, r, 0, 1, 0, 0, g, 0, 0, 1, 0, b, 0, 0, 0, 1, 0];
}

export function scaleMatrix(r: number, g: number, b: number): ColorMatrix {
  return [r, 0, 0, 0, 0, 0, g, 0, 0, 0, 0, 0, b, 0, 0, 0, 0, 0, 1, 0];
}

const SEPIA: ColorMatrix = [0.393, 0.769, 0.189, 0, 0, 0.349, 0.686, 0.168, 0, 0, 0.272, 0.534, 0.131, 0, 0, 0, 0, 0, 1, 0];

const chain = (...ms: ColorMatrix[]) => ms.reduce((acc, m) => multiply(m, acc), IDENTITY_MATRIX);

/** Full-strength matrix of each filter. */
export function filterMatrix(id: FilterId): ColorMatrix {
  switch (id) {
    case "mono":
      return saturationMatrix(0);
    case "sepia":
      return SEPIA;
    case "vintage":
      return chain(mix(SEPIA, 0.45), contrastMatrix(0.9), offsetMatrix(0.04, 0.02, -0.02));
    case "warm":
      return chain(scaleMatrix(1.08, 1.0, 0.9), offsetMatrix(0.02, 0.0, -0.02));
    case "cool":
      return chain(scaleMatrix(0.92, 1.0, 1.08), offsetMatrix(-0.02, 0.0, 0.03));
    case "vivid":
      return chain(saturationMatrix(1.4), contrastMatrix(1.1));
    case "fade":
      return chain(contrastMatrix(0.78), saturationMatrix(0.8), offsetMatrix(0.05, 0.05, 0.06));
    case "noir":
      return chain(saturationMatrix(0), contrastMatrix(1.35));
    case "none":
    default:
      return IDENTITY_MATRIX;
  }
}

/** Blend of a matrix with the identity, `t` = 0 (identity) … 1 (m). */
export function mix(m: ColorMatrix, t: number): ColorMatrix {
  return m.map((v, i) => IDENTITY_MATRIX[i] + (v - IDENTITY_MATRIX[i]) * t);
}

/** The whole look: filter first, then temperature, saturation, contrast and brightness. */
export function colorMatrix(c: ColorAdjust): ColorMatrix {
  const f = mix(filterMatrix(c.filter), clamp(c.filterAmount, 0, 1));
  const temp = clamp(c.temperature, -1, 1) * 0.08;
  const sat = 1 + clamp(c.saturation, -1, 1);
  const con = c.contrast >= 0 ? 1 + c.contrast * 1.5 : 1 + c.contrast;
  const bri = clamp(c.brightness, -1, 1) * 0.35;
  return chain(f, offsetMatrix(temp, 0, -temp), saturationMatrix(sat), contrastMatrix(con), offsetMatrix(bri, bri, bri));
}

export function isNeutral(c: ColorAdjust): boolean {
  return (c.filter === "none" || c.filterAmount <= 0) && !c.brightness && !c.contrast && !c.saturation && !c.temperature;
}

/** Applies a matrix to one RGBA colour (0–255), clamped. For tests and CPU fallbacks. */
export function applyMatrix(m: ColorMatrix, rgba: [number, number, number, number]): [number, number, number, number] {
  const v = rgba.map((x) => x / 255);
  const out = [0, 1, 2, 3].map((r) => m[r * 5] * v[0] + m[r * 5 + 1] * v[1] + m[r * 5 + 2] * v[2] + m[r * 5 + 3] * v[3] + m[r * 5 + 4]);
  return out.map((x) => Math.round(clamp(x, 0, 1) * 255)) as [number, number, number, number];
}

/** Approximate CSS filter for the 2D-canvas fallback when WebGL isn't available. */
export function cssFilter(c: ColorAdjust): string {
  const parts: string[] = [];
  const amt = clamp(c.filterAmount, 0, 1);
  if (c.filter === "mono" || c.filter === "noir") parts.push(`grayscale(${amt})`);
  if (c.filter === "sepia") parts.push(`sepia(${amt})`);
  if (c.filter === "vintage") parts.push(`sepia(${0.45 * amt})`, `contrast(${1 - 0.1 * amt})`);
  if (c.filter === "vivid") parts.push(`saturate(${1 + 0.4 * amt})`);
  if (c.filter === "fade") parts.push(`contrast(${1 - 0.22 * amt})`, `saturate(${1 - 0.2 * amt})`);
  if (c.filter === "noir") parts.push(`contrast(${1 + 0.35 * amt})`);
  if (c.filter === "warm" || c.temperature > 0) parts.push(`sepia(${0.15 * Math.max(amt * (c.filter === "warm" ? 1 : 0), c.temperature)})`);
  if (c.brightness) parts.push(`brightness(${1 + c.brightness * 0.6})`);
  if (c.contrast) parts.push(`contrast(${c.contrast >= 0 ? 1 + c.contrast * 1.5 : 1 + c.contrast})`);
  if (c.saturation) parts.push(`saturate(${1 + c.saturation})`);
  return parts.length ? parts.join(" ") : "none";
}
