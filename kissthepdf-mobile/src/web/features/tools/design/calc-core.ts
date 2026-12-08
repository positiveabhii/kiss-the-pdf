// Copied from kissthepdf-web/src/features/tools/design/calc-core.ts by scripts/sync-from-web.mjs (source sha256 f0d95443e749).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Pure maths for the design calculators: viewport units, layout grids,
 * golden ratio, aspect ratios, DPI/print size and image resolution.
 */

export const PHI = (1 + Math.sqrt(5)) / 2;

/* ------------------------------------------------------------ viewport */

export type ViewportUnit = "vw" | "vh" | "vmin" | "vmax";

/** Size of 1 unit of `unit` in px for a viewport. */
export function unitPx(unit: ViewportUnit, width: number, height: number): number {
  const base = unit === "vw" ? width : unit === "vh" ? height : unit === "vmin" ? Math.min(width, height) : Math.max(width, height);
  return base / 100;
}

export const pxToViewport = (px: number, unit: ViewportUnit, w: number, h: number) => px / unitPx(unit, w, h);
export const viewportToPx = (value: number, unit: ViewportUnit, w: number, h: number) => value * unitPx(unit, w, h);

/* ---------------------------------------------------------------- grid */

export type GridInput = { container: number; columns: number; gutter: number; margin: number; baseline: number };
export type GridResult = {
  column: number;
  content: number;
  /** Width of a span of n columns including the gutters between them. */
  span: (n: number) => number;
  /** True when the column width lands exactly on the baseline grid. */
  onGrid: boolean;
};

export function layoutGrid({ container, columns, gutter, margin }: GridInput & { baseline?: number }, baseline = 8): GridResult {
  if (!(container > 0)) throw new Error("Container width must be above 0.");
  if (!(columns >= 1) || !Number.isInteger(columns)) throw new Error("Columns must be a whole number of 1 or more.");
  if (gutter < 0 || margin < 0) throw new Error("Gutter and margin can't be negative.");
  const content = container - 2 * margin;
  const column = (content - (columns - 1) * gutter) / columns;
  if (!(column > 0)) throw new Error("The margins and gutters leave no room for columns. Reduce them or the column count.");
  return {
    column,
    content,
    span: (n) => n * column + (n - 1) * gutter,
    onGrid: baseline > 0 && Math.abs(column / baseline - Math.round(column / baseline)) < 1e-9,
  };
}

/** Nearest multiple of `unit` (8-pt grid snapping). */
export function snap(value: number, unit = 8, mode: "round" | "floor" | "ceil" = "round"): number {
  if (!(unit > 0)) return value;
  return Math[mode](value / unit) * unit;
}

/**
 * Container width that makes columns land exactly on the grid: the closest
 * width ≥ 1 column of `unit` to the requested container.
 */
export function gridFriendlyContainer({ container, columns, gutter, margin }: Omit<GridInput, "baseline">, unit = 8): number {
  const column = Math.max(unit, snap((container - 2 * margin - (columns - 1) * gutter) / columns, unit));
  return column * columns + (columns - 1) * gutter + 2 * margin;
}

/* -------------------------------------------------------------- golden */

/** Splits a length into two parts in the golden ratio (a + b = total, a / b = φ). */
export function goldenSplit(total: number): { larger: number; smaller: number } {
  const larger = total / PHI;
  return { larger, smaller: total - larger };
}

/** n steps of a golden sequence around `value` (value × φ^k). */
export function goldenSequence(value: number, down = 3, up = 3): { step: number; value: number }[] {
  const out: { step: number; value: number }[] = [];
  for (let k = -down; k <= up; k++) out.push({ step: k, value: value * PHI ** k });
  return out;
}

/* --------------------------------------------------------------- ratio */

export function gcd(a: number, b: number): number {
  a = Math.abs(Math.round(a));
  b = Math.abs(Math.round(b));
  while (b) [a, b] = [b, a % b];
  return a;
}

/** 1920×1080 → [16, 9]. Non-integers are scaled to whole numbers first (up to 3 decimals). */
export function simplifyRatio(w: number, h: number): [number, number] {
  if (!(w > 0) || !(h > 0)) throw new Error("Both sides must be above 0.");
  let f = 1;
  while ((!Number.isInteger(Math.round(w * f * 1e6) / 1e6) || !Number.isInteger(Math.round(h * f * 1e6) / 1e6)) && f < 1000) f *= 10;
  const W = Math.round(w * f);
  const H = Math.round(h * f);
  const g = gcd(W, H);
  return [W / g, H / g];
}

export const COMMON_RATIOS: { w: number; h: number; label: string }[] = [
  { w: 1, h: 1, label: "1:1 Square (Instagram post)" },
  { w: 4, h: 5, label: "4:5 Portrait (Instagram)" },
  { w: 2, h: 3, label: "2:3 Photo (35 mm)" },
  { w: 3, h: 4, label: "3:4 Portrait" },
  { w: 4, h: 3, label: "4:3 Classic screen" },
  { w: 3, h: 2, label: "3:2 Photo / laptop" },
  { w: 16, h: 10, label: "16:10 Laptop" },
  { w: 16, h: 9, label: "16:9 HD video" },
  { w: 9, h: 16, label: "9:16 Stories / Reels" },
  { w: 1.91, h: 1, label: "1.91:1 Social link card" },
  { w: 21, h: 9, label: "21:9 Ultrawide" },
  { w: 2.39, h: 1, label: "2.39:1 Cinemascope" },
  { w: 5, h: 4, label: "5:4 Print" },
  { w: Math.SQRT2, h: 1, label: "√2:1 A-series paper" },
  { w: PHI, h: 1, label: "φ:1 Golden" },
];

/** The closest named ratio and how far off it is (relative difference). */
export function nearestRatio(w: number, h: number): { label: string; w: number; h: number; error: number } {
  const r = w / h;
  let best = { ...COMMON_RATIOS[0], error: Infinity };
  for (const c of COMMON_RATIOS) {
    const e = Math.abs(c.w / c.h - r) / r;
    if (e < best.error) best = { ...c, error: e };
  }
  return best;
}

/* ----------------------------------------------------------- print/dpi */

export const CM_PER_INCH = 2.54;

/** Print size of `px` pixels at `dpi`, in inches. */
export const printInches = (px: number, dpi: number) => px / dpi;
/** Pixels needed to print `inches` at `dpi`. */
export const pixelsFor = (inches: number, dpi: number) => inches * dpi;

/** Pixel density of a screen from its resolution and diagonal in inches. */
export function screenPpi(w: number, h: number, diagonalIn: number): number {
  if (!(diagonalIn > 0)) throw new Error("Diagonal must be above 0.");
  return Math.hypot(w, h) / diagonalIn;
}

/** Physical width × height of a screen from its resolution and diagonal (inches). */
export function screenSize(w: number, h: number, diagonalIn: number): { width: number; height: number } {
  const d = Math.hypot(w, h);
  return { width: (diagonalIn * w) / d, height: (diagonalIn * h) / d };
}

/* --------------------------------------------------------- resolution */

export const megapixels = (w: number, h: number) => (w * h) / 1e6;

/** Uncompressed size in bytes at `bitsPerPixel` (24 = RGB, 32 = RGBA). */
export const rawBytes = (w: number, h: number, bitsPerPixel = 24) => (w * h * bitsPerPixel) / 8;

/**
 * Typical compressed size range. JPEG photos at quality ~85 average roughly
 * 1.5–3 bits per pixel; PNG photos ~8–14 bpp. These are estimates: real sizes
 * depend on detail and noise.
 */
export function estimateSizes(w: number, h: number): { format: string; low: number; high: number }[] {
  const px = w * h;
  return [
    { format: "JPEG (quality 85)", low: (px * 1.5) / 8, high: (px * 3) / 8 },
    { format: "WebP (quality 80)", low: (px * 1) / 8, high: (px * 2) / 8 },
    { format: "PNG (photo)", low: (px * 8) / 8, high: (px * 14) / 8 },
  ];
}

/** Paper sizes in inches (portrait). */
export const PAPER: { label: string; w: number; h: number }[] = [
  { label: "4 × 6 in", w: 4, h: 6 },
  { label: "5 × 7 in", w: 5, h: 7 },
  { label: "8 × 10 in", w: 8, h: 10 },
  { label: "A4", w: 210 / 25.4, h: 297 / 25.4 },
  { label: "US Letter", w: 8.5, h: 11 },
  { label: "11 × 14 in", w: 11, h: 14 },
  { label: "A3", w: 297 / 25.4, h: 420 / 25.4 },
  { label: "16 × 20 in", w: 16, h: 20 },
  { label: "A2", w: 420 / 25.4, h: 594 / 25.4 },
  { label: "24 × 36 in", w: 24, h: 36 },
];

/** Whether an image covers a paper size at `dpi` (either orientation). */
export function fitsPaper(w: number, h: number, paper: { w: number; h: number }, dpi: number): boolean {
  const [a, b] = [Math.max(w, h), Math.min(w, h)];
  const [pa, pb] = [Math.max(paper.w, paper.h) * dpi, Math.min(paper.w, paper.h) * dpi];
  return a >= Math.round(pa) - 1 && b >= Math.round(pb) - 1;
}
