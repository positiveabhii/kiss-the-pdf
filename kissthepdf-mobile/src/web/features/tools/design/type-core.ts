// Copied from kissthepdf-web/src/features/tools/design/type-core.ts by scripts/sync-from-web.mjs (source sha256 e8baf92a60fd).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Pure logic for the typography tools: modular type scales, spacing scales,
 * px ⇄ rem/em conversion and CSS rewriting. No DOM.
 */

/** Rounds and drops trailing zeros: fmt(1.2500, 4) → "1.25". */
export function fmt(n: number, precision = 4): string {
  if (!Number.isFinite(n)) return "0";
  const f = 10 ** precision;
  const v = Math.round(n * f) / f;
  return String(Object.is(v, -0) ? 0 : v);
}

export const RATIOS: { value: number; label: string }[] = [
  { value: 1.067, label: "Minor second (1.067)" },
  { value: 1.125, label: "Major second (1.125)" },
  { value: 1.2, label: "Minor third (1.2)" },
  { value: 1.25, label: "Major third (1.25)" },
  { value: 1.333, label: "Perfect fourth (1.333)" },
  { value: 1.414, label: "Augmented fourth (1.414)" },
  { value: 1.5, label: "Perfect fifth (1.5)" },
  { value: 1.6, label: "Minor sixth (1.6)" },
  { value: 1.618, label: "Golden ratio (1.618)" },
  { value: 1.667, label: "Major sixth (1.667)" },
  { value: 1.778, label: "Minor seventh (1.778)" },
  { value: 1.875, label: "Major seventh (1.875)" },
  { value: 2, label: "Octave (2)" },
];

export type ScaleStep = { step: number; name: string; px: number; rem: number };

/** T-shirt name for a step relative to the base: -2 → "xs", 0 → "base", 3 → "2xl". */
export function stepName(step: number): string {
  if (step === 0) return "base";
  if (step === -1) return "sm";
  if (step === 1) return "lg";
  if (step < 0) {
    const n = -step - 1; // -2 → 1 → "xs"
    return n === 1 ? "xs" : `${n}xs`;
  }
  const n = step - 1; // 2 → 1 → "xl"
  return n === 1 ? "xl" : `${n}xl`;
}

/** Modular scale: base × ratio^step for step = -down … +up. */
export function typeScale(basePx: number, ratio: number, up: number, down: number, rootPx = 16): ScaleStep[] {
  if (!(basePx > 0)) throw new Error("Base size must be above 0.");
  if (!(ratio > 1)) throw new Error("Ratio must be greater than 1.");
  if (!(rootPx > 0)) throw new Error("Root font size must be above 0.");
  const out: ScaleStep[] = [];
  for (let s = up; s >= -down; s--) {
    const px = basePx * ratio ** s;
    out.push({ step: s, name: stepName(s), px, rem: px / rootPx });
  }
  return out;
}

/** Suggested line height: tighter for large sizes, looser for body text. */
export function lineHeightFor(px: number): number {
  if (px >= 48) return 1.1;
  if (px >= 32) return 1.2;
  if (px >= 20) return 1.3;
  return 1.5;
}

export type Unit = "rem" | "px";

const val = (s: { px: number; rem: number }, unit: Unit, precision: number) => (unit === "rem" ? `${fmt(s.rem, precision)}rem` : `${fmt(s.px, precision === 4 ? 2 : precision)}px`);

export function scaleToCss(steps: ScaleStep[], unit: Unit, prefix = "text", precision = 4): string {
  const lines = steps.map((s) => `  --${prefix}-${s.name}: ${val(s, unit, precision)};`);
  return `:root {\n${lines.join("\n")}\n}`;
}

export function scaleToTailwind(steps: ScaleStep[], unit: Unit, precision = 4): string {
  const lines = steps.map((s) => `        "${s.name}": ["${val(s, unit, precision)}", { lineHeight: "${lineHeightFor(s.px)}" }],`);
  return `// tailwind.config.js\nmodule.exports = {\n  theme: {\n    extend: {\n      fontSize: {\n${lines.join("\n")}\n      },\n    },\n  },\n};`;
}

/** Tailwind v4 @theme block. */
export function scaleToTailwindV4(steps: ScaleStep[], unit: Unit, precision = 4): string {
  const lines = steps.flatMap((s) => [`  --text-${s.name}: ${val(s, unit, precision)};`, `  --text-${s.name}--line-height: ${lineHeightFor(s.px)};`]);
  return `@theme {\n${lines.join("\n")}\n}`;
}

export function scaleToJson(steps: ScaleStep[], precision = 4): string {
  return JSON.stringify(Object.fromEntries(steps.map((s) => [s.name, { px: Number(fmt(s.px, 2)), rem: Number(fmt(s.rem, precision)) }])), null, 2);
}

/* ------------------------------------------------------------- spacing */

export type SpacingMode = "linear" | "tshirt" | "ratio";
export type SpaceToken = { name: string; px: number; rem: number };

/** Multipliers for the t-shirt scale (× base unit). */
const TSHIRT: [string, number][] = [
  ["3xs", 0.25],
  ["2xs", 0.5],
  ["xs", 1],
  ["sm", 1.5],
  ["md", 2],
  ["lg", 3],
  ["xl", 4],
  ["2xl", 6],
  ["3xl", 8],
  ["4xl", 12],
  ["5xl", 16],
  ["6xl", 20],
  ["7xl", 24],
];

/**
 * Spacing tokens.
 * - linear: base × 1, 2, 3 … count (name = multiplier, the 8-pt grid).
 * - tshirt: curated multipliers 0.25× … 24× named 3xs … 7xl (first `count`).
 * - ratio: base × ratio^n around "md" = base (geometric).
 */
export function spacingScale(mode: SpacingMode, basePx: number, count: number, ratio = 1.5, rootPx = 16, includeZero = true): SpaceToken[] {
  if (!(basePx > 0)) throw new Error("Base unit must be above 0.");
  if (!(count >= 1)) throw new Error("Pick at least one step.");
  const tok = (name: string, px: number): SpaceToken => ({ name, px, rem: px / rootPx });
  let list: SpaceToken[];
  if (mode === "linear") {
    list = Array.from({ length: count }, (_, i) => tok(String(i + 1), basePx * (i + 1)));
  } else if (mode === "tshirt") {
    list = TSHIRT.slice(0, Math.min(count, TSHIRT.length)).map(([n, m]) => tok(n, basePx * m));
  } else {
    if (!(ratio > 1)) throw new Error("Ratio must be greater than 1.");
    const below = Math.min(3, Math.floor((count - 1) / 2));
    list = Array.from({ length: count }, (_, i) => {
      const step = i - below;
      const name = stepName(step);
      return tok(name === "base" ? "md" : name, basePx * ratio ** step);
    });
  }
  return includeZero ? [tok("0", 0), ...list] : list;
}

const spaceVal = (t: SpaceToken, unit: Unit) => (t.px === 0 ? "0" : unit === "rem" ? `${fmt(t.rem)}rem` : `${fmt(t.px, 2)}px`);

export function spacingToCss(tokens: SpaceToken[], unit: Unit, prefix = "space"): string {
  return `:root {\n${tokens.map((t) => `  --${prefix}-${t.name}: ${spaceVal(t, unit)};`).join("\n")}\n}`;
}

export function spacingToTailwind(tokens: SpaceToken[], unit: Unit): string {
  return `// tailwind.config.js\nmodule.exports = {\n  theme: {\n    extend: {\n      spacing: {\n${tokens.map((t) => `        "${t.name}": "${spaceVal(t, unit)}",`).join("\n")}\n      },\n    },\n  },\n};`;
}

export function spacingToJson(tokens: SpaceToken[]): string {
  return JSON.stringify(Object.fromEntries(tokens.map((t) => [t.name, { px: Number(fmt(t.px, 2)), rem: Number(fmt(t.rem)) }])), null, 2);
}

/* ------------------------------------------------------------ px ⇄ rem */

export const pxToRem = (px: number, base = 16) => px / base;
export const remToPx = (rem: number, base = 16) => rem * base;

export type CssConvertOptions = {
  from: "px" | "rem" | "em";
  to: "px" | "rem" | "em";
  base: number;
  precision: number;
  /** Leave values at or below this many px alone (hairline borders). 0 = convert all. */
  keepBelowPx: number;
  /** Leave @media query conditions untouched (they don't follow the root size the same way). */
  skipMedia: boolean;
};

/**
 * Rewrites every `<number><from>` in CSS to the target unit. Comments, url()
 * and strings are left untouched. Returns the new CSS and how many values changed.
 */
export function convertCssUnits(css: string, o: CssConvertOptions): { css: string; count: number } {
  if (!(o.base > 0)) throw new Error("Base font size must be above 0.");
  if (o.from === o.to) return { css, count: 0 };
  let count = 0;
  const unitRe = new RegExp(`(^|[^\\w.#-])(-?(?:\\d+\\.?\\d*|\\.\\d+))${o.from}\\b`, "g");
  const convert = (chunk: string) =>
    chunk.replace(unitRe, (m, pre: string, n: string) => {
      const v = parseFloat(n);
      const px = o.from === "px" ? v : v * o.base;
      if (o.keepBelowPx > 0 && Math.abs(px) <= o.keepBelowPx) return m;
      if (v === 0) {
        count++;
        return `${pre}0`;
      }
      count++;
      const out = o.to === "px" ? px : px / o.base;
      return `${pre}${fmt(out, o.precision)}${o.to}`;
    });
  // Protect comments, strings and url(...) from conversion.
  const protectedRe = /\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|url\([^)]*\)/g;
  let out = "";
  let last = 0;
  const pieces: { text: string; safe: boolean }[] = [];
  for (const m of css.matchAll(protectedRe)) {
    pieces.push({ text: css.slice(last, m.index), safe: false });
    pieces.push({ text: m[0], safe: true });
    last = m.index! + m[0].length;
  }
  pieces.push({ text: css.slice(last), safe: false });
  for (const p of pieces) {
    if (p.safe) out += p.text;
    else if (o.skipMedia) {
      // Convert everything except the condition part of @media rules (up to the opening brace).
      out += p.text.replace(/(@media[^{]*)|([^@]+|@(?!media))/g, (m, media: string | undefined) => (media ? m : convert(m)));
    } else out += convert(p.text);
  }
  return { css: out, count };
}

/** Common px sizes for the reference table. */
export const COMMON_PX = [1, 2, 4, 6, 8, 10, 12, 13, 14, 15, 16, 18, 20, 24, 28, 32, 36, 40, 44, 48, 56, 64, 72, 80, 96, 112, 128];

/* --------------------------------------------------------- font stacks */

/**
 * Font stacks that use only fonts already installed on the visitor's device
 * (no web fonts, no network). Each stack falls back gracefully per platform.
 */
export const SYSTEM_STACKS: { id: string; label: string; kind: "sans" | "serif" | "mono" | "display" | "rounded"; stack: string }[] = [
  { id: "system-ui", label: "System UI", kind: "sans", stack: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif' },
  { id: "humanist", label: "Humanist sans", kind: "sans", stack: 'Seravek, "Gill Sans Nova", Ubuntu, Calibri, "DejaVu Sans", source-sans-pro, sans-serif' },
  { id: "neo-grotesque", label: "Neo-grotesque", kind: "sans", stack: 'Inter, Roboto, "Helvetica Neue", "Arial Nova", "Nimbus Sans", Arial, sans-serif' },
  { id: "geometric", label: "Geometric sans", kind: "sans", stack: 'Avenir, Montserrat, Corbel, "URW Gothic", source-sans-pro, sans-serif' },
  { id: "classical-humanist", label: "Classical humanist", kind: "sans", stack: 'Optima, Candara, "Noto Sans", source-sans-pro, sans-serif' },
  { id: "rounded", label: "Rounded sans", kind: "rounded", stack: 'ui-rounded, "Hiragino Maru Gothic ProN", Quicksand, Comfortaa, Manjari, "Arial Rounded MT", "Arial Rounded MT Bold", Calibri, source-sans-pro, sans-serif' },
  { id: "transitional", label: "Transitional serif", kind: "serif", stack: 'Charter, "Bitstream Charter", "Sitka Text", Cambria, serif' },
  { id: "old-style", label: "Old-style serif", kind: "serif", stack: '"Iowan Old Style", "Palatino Linotype", "URW Palladio L", P052, serif' },
  { id: "didone", label: "Didone serif", kind: "serif", stack: 'Didot, "Bodoni MT", "Noto Serif Display", "URW Palladio L", P052, Sylfaen, serif' },
  { id: "slab", label: "Slab serif", kind: "serif", stack: 'Rockwell, "Rockwell Nova", "Roboto Slab", "DejaVu Serif", "Sitka Small", serif' },
  { id: "antique", label: "Antique serif", kind: "serif", stack: 'Superclarendon, "Bookman Old Style", "URW Bookman", "URW Bookman L", "Georgia Pro", Georgia, serif' },
  { id: "industrial", label: "Industrial", kind: "display", stack: 'Bahnschrift, "DIN Alternate", "Franklin Gothic Medium", "Nimbus Sans Narrow", sans-serif-condensed, sans-serif' },
  { id: "handwritten", label: "Handwritten", kind: "display", stack: '"Segoe Print", "Bradley Hand", Chilanka, TSCu_Comic, casual, cursive' },
  { id: "monospace-code", label: "Monospace code", kind: "mono", stack: 'ui-monospace, "Cascadia Code", "Source Code Pro", Menlo, Consolas, "DejaVu Sans Mono", monospace' },
  { id: "monospace-slab", label: "Monospace slab", kind: "mono", stack: '"Nimbus Mono PS", "Courier New", monospace' },
];
