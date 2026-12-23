/**
 * Palette logic: colour harmonies, tints/shades, a 50–950 scale, random
 * colours and export formats. Pure, no DOM.
 */
import { hslToRgb, oklchToRgb, parseColor, rgbToHex, rgbToHsl, rgbToOklch, shade, tint, type RGB } from "./color";
import { msg } from "@/i18n/msg";

export type Harmony = "complementary" | "analogous" | "triadic" | "split" | "tetradic" | "square" | "monochrome";

export const HARMONIES: { value: Harmony; label: string; hint: string }[] = [
  { value: "complementary", label: msg("Complementary"), hint: msg("Opposite on the colour wheel (180°): strong contrast.") },
  { value: "analogous", label: msg("Analogous"), hint: msg("Neighbours 30° apart: calm and cohesive.") },
  { value: "triadic", label: msg("Triadic"), hint: msg("Three hues 120° apart: balanced and lively.") },
  { value: "split", label: msg("Split complementary"), hint: msg("The base plus the two hues beside its complement (150° and 210°).") },
  { value: "tetradic", label: msg("Tetradic"), hint: msg("Two complementary pairs (0°, 60°, 180°, 240°): rich, needs one dominant colour.") },
  { value: "square", label: msg("Square"), hint: msg("Four hues 90° apart.") },
  { value: "monochrome", label: msg("Monochrome"), hint: msg("One hue at different lightness levels.") },
];

const rotate = (c: RGB, deg: number): RGB => {
  const hsl = rgbToHsl(c);
  return hslToRgb({ ...hsl, h: hsl.h + deg });
};

/** Harmony colours on the HSL colour wheel, base first. */
export function harmony(base: RGB, kind: Harmony): RGB[] {
  switch (kind) {
    case "complementary":
      return [base, rotate(base, 180)];
    case "analogous":
      return [rotate(base, -60), rotate(base, -30), base, rotate(base, 30), rotate(base, 60)];
    case "triadic":
      return [base, rotate(base, 120), rotate(base, 240)];
    case "split":
      return [base, rotate(base, 150), rotate(base, 210)];
    case "tetradic":
      return [base, rotate(base, 60), rotate(base, 180), rotate(base, 240)];
    case "square":
      return [base, rotate(base, 90), rotate(base, 180), rotate(base, 270)];
    case "monochrome": {
      const { h, s, l } = rgbToHsl(base);
      const levels = [l - 30, l - 15, l, l + 15, l + 30].map((x) => Math.min(95, Math.max(5, x)));
      return levels.map((ll, i) => (i === 2 ? base : hslToRgb({ h, s, l: ll })));
    }
  }
}

/** `steps` tints (towards white) and shades (towards black), excluding the base. */
export function tintsAndShades(base: RGB, steps = 5): { tints: RGB[]; shades: RGB[] } {
  const f = (i: number) => (i + 1) / (steps + 1);
  return {
    tints: Array.from({ length: steps }, (_, i) => tint(base, f(i))).reverse(),
    shades: Array.from({ length: steps }, (_, i) => shade(base, f(i))),
  };
}

export const SCALE_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
// OKLCH lightness and relative chroma per step, modelled on Tailwind CSS v4's palette.
const SCALE_L = [0.971, 0.936, 0.885, 0.808, 0.704, 0.637, 0.577, 0.505, 0.444, 0.396, 0.258];
const SCALE_C = [0.1, 0.22, 0.42, 0.68, 0.9, 1, 0.98, 0.88, 0.75, 0.62, 0.45];

export type ScaleSwatch = { step: number; color: RGB; hex: string; isBase: boolean };

/**
 * A 50–950 scale from one colour, built in OKLCH so steps look evenly spaced.
 * With `anchor`, the base colour lands exactly on a step: `anchorStep` (e.g.
 * 500), or the step with the nearest lightness when omitted. The other steps'
 * lightness is stretched so the ramp stays smooth through the base.
 */
export function colorScale(base: RGB, anchor = true, anchorStep?: number): ScaleSwatch[] {
  const o = rgbToOklch(base);
  let k = SCALE_STEPS.indexOf(anchorStep as (typeof SCALE_STEPS)[number]);
  if (k < 0) {
    k = 0;
    SCALE_L.forEach((l, i) => {
      if (Math.abs(l - o.l) < Math.abs(SCALE_L[k] - o.l)) k = i;
    });
  }
  const first = SCALE_L[0];
  const last = SCALE_L[SCALE_L.length - 1];
  const lightness = SCALE_L.map((l, i) => {
    if (!anchor || i === k) return anchor ? o.l : l;
    if (i < k) return first + ((l - first) * (o.l - first)) / (SCALE_L[k] - first || 1);
    return o.l + ((l - SCALE_L[k]) * (last - o.l)) / (last - SCALE_L[k] || 1);
  });
  const peak = o.c / SCALE_C[k] || 0;
  return SCALE_STEPS.map((step, i) => {
    const isBase = anchor && i === k;
    const color = isBase ? base : oklchToRgb({ l: Math.min(0.99, Math.max(0.05, lightness[i])), c: Math.min(0.37, peak * SCALE_C[i]), h: o.h });
    return { step, color, hex: rgbToHex(color, false), isBase };
  });
}

/* --------------------------------------------------------------- random */

export type RandomMode = "any" | "pastel" | "vibrant" | "dark" | "light" | "muted" | "grayscale" | "warm" | "cool";

export const RANDOM_MODES: { value: RandomMode; label: string }[] = [
  { value: "any", label: msg("Any") },
  { value: "vibrant", label: msg("Vibrant") },
  { value: "pastel", label: msg("Pastel") },
  { value: "muted", label: msg("Muted") },
  { value: "light", label: msg("Light") },
  { value: "dark", label: msg("Dark") },
  { value: "warm", label: msg("Warm") },
  { value: "cool", label: msg("Cool") },
  { value: "grayscale", label: msg("Greyscale") },
];

/** A random colour within a mood. `rand` returns [0, 1). */
export function randomColor(mode: RandomMode, rand: () => number = Math.random): RGB {
  const r = (lo: number, hi: number) => lo + rand() * (hi - lo);
  switch (mode) {
    case "any":
      return { r: Math.floor(rand() * 256), g: Math.floor(rand() * 256), b: Math.floor(rand() * 256) };
    case "vibrant":
      return hslToRgb({ h: r(0, 360), s: r(80, 100), l: r(45, 60) });
    case "pastel":
      return hslToRgb({ h: r(0, 360), s: r(60, 95), l: r(80, 90) });
    case "muted":
      return hslToRgb({ h: r(0, 360), s: r(15, 35), l: r(40, 70) });
    case "light":
      return hslToRgb({ h: r(0, 360), s: r(30, 90), l: r(75, 95) });
    case "dark":
      return hslToRgb({ h: r(0, 360), s: r(30, 90), l: r(8, 28) });
    case "warm":
      return hslToRgb({ h: (r(-30, 60) + 360) % 360, s: r(55, 95), l: r(40, 70) });
    case "cool":
      return hslToRgb({ h: r(170, 280), s: r(45, 90), l: r(35, 70) });
    case "grayscale": {
      const v = Math.floor(rand() * 256);
      return { r: v, g: v, b: v };
    }
  }
}

/* --------------------------------------------------------------- export */

export type NamedSwatch = { name: string; hex: string };

const cleanName = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "") || "color";

export function toCssVars(swatches: NamedSwatch[], selector = ":root"): string {
  return `${selector} {\n${swatches.map((s) => `  --${cleanName(s.name)}: ${s.hex};`).join("\n")}\n}`;
}

export function toScss(swatches: NamedSwatch[]): string {
  return swatches.map((s) => `$${cleanName(s.name)}: ${s.hex};`).join("\n");
}

export function toJson(swatches: NamedSwatch[]): string {
  return JSON.stringify(Object.fromEntries(swatches.map((s) => [cleanName(s.name), s.hex])), null, 2);
}

/** Tailwind CSS v4 `@theme` block. */
export function toTailwindV4(swatches: NamedSwatch[]): string {
  return `@theme {\n${swatches.map((s) => `  --color-${cleanName(s.name)}: ${s.hex};`).join("\n")}\n}`;
}

/** Tailwind v3 `tailwind.config.js` colours for one 50–950 scale. */
export function scaleToTailwindV3(name: string, scale: ScaleSwatch[]): string {
  const body = scale.map((s) => `          ${s.step}: "${s.hex}",`).join("\n");
  return `// tailwind.config.js\nmodule.exports = {\n  theme: {\n    extend: {\n      colors: {\n        "${cleanName(name)}": {\n${body}\n        },\n      },\n    },\n  },\n};`;
}

export function scaleSwatches(name: string, scale: ScaleSwatch[]): NamedSwatch[] {
  return scale.map((s) => ({ name: `${cleanName(name)}-${s.step}`, hex: s.hex }));
}

/** Reads a list of colours from free text (one per line, or separated by commas/spaces). */
export function parseColorList(text: string): RGB[] {
  // Functional notations contain commas and spaces, so match them as one token.
  const tokens = text.match(/[a-z-]+\([^)]*\)|[^\s,;]+/gi) ?? [];
  return tokens.map((t) => parseColor(t)).filter((c): c is RGB => c !== null);
}
