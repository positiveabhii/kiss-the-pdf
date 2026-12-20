/**
 * Image Color Picker: read the exact colour at one pixel (or the average of a
 * small square around it) and format it as HEX, RGB and HSL. Pure.
 */

import { formatHsl, formatRgb, rgbToHex } from "../../design/color";
import type { Pixels } from "./edit-core";

export type Picked = { r: number; g: number; b: number; a: number };

/** Average of the size × size square centred on (x, y), clipped to the image. Alpha is 0–1. */
export function sampleAt(p: Pixels, x: number, y: number, size = 1): Picked {
  const half = Math.floor(size / 2);
  let r = 0;
  let g = 0;
  let b = 0;
  let a = 0;
  let n = 0;
  for (let yy = Math.max(0, y - half); yy <= Math.min(p.height - 1, y + half); yy++) {
    for (let xx = Math.max(0, x - half); xx <= Math.min(p.width - 1, x + half); xx++) {
      const i = (yy * p.width + xx) * 4;
      const al = p.data[i + 3];
      // Weight by alpha so transparent pixels don't pull the colour towards black.
      r += p.data[i] * al;
      g += p.data[i + 1] * al;
      b += p.data[i + 2] * al;
      a += al;
      n++;
    }
  }
  if (!n) return { r: 0, g: 0, b: 0, a: 0 };
  if (!a) return { r: 0, g: 0, b: 0, a: 0 };
  return { r: Math.round(r / a), g: Math.round(g / a), b: Math.round(b / a), a: Math.round((a / n / 255) * 100) / 100 };
}

export type Formats = { hex: string; rgb: string; hsl: string };

export function formats(c: Picked): Formats {
  const rgb = { r: c.r, g: c.g, b: c.b, ...(c.a < 1 ? { a: c.a } : {}) };
  return { hex: rgbToHex(rgb, true), rgb: formatRgb(rgb), hsl: formatHsl(rgb) };
}

/** Text colour that stays readable on top of `c`. */
export function inkOn(c: Picked): string {
  const lum = (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) / 255;
  return c.a < 0.5 || lum > 0.6 ? "#111111" : "#ffffff";
}

/** Clamp an image coordinate. */
export const clampPx = (v: number, max: number) => Math.min(max - 1, Math.max(0, Math.floor(v)));

/** Picked colours as CSS custom properties: --color-1: #aabbcc; … */
export function asCssVariables(list: Picked[]): string {
  return [":root {", ...list.map((c, i) => `  --color-${i + 1}: ${formats(c).hex};`), "}"].join("\n");
}
