/**
 * Pure helpers for the Image Size Checker: aspect ratio, megapixels, print
 * size, file-format sniffing, stored DPI and the pass/fail check against a
 * form's limits. Tested in size-core.test.ts.
 */

import { msg } from "@/i18n/msg";
import { UserError } from "../shared/user-error";

export function gcd(a: number, b: number): number {
  a = Math.abs(Math.round(a));
  b = Math.abs(Math.round(b));
  while (b) [a, b] = [b, a % b];
  return a || 1;
}

/** Common ratios, landscape form; portrait versions are matched by flipping. */
const COMMON: [number, number][] = [
  [1, 1],
  [5, 4],
  [4, 3],
  [3, 2],
  [16, 10],
  [16, 9],
  [2, 1],
  [21, 9],
  [7, 5],
  [3, 1],
];

export type Aspect = {
  /** Exact reduced ratio, e.g. "4:3" or "683:384". */
  exact: string;
  /** Width ÷ height. */
  decimal: number;
  /** The common ratio within 1.5%, e.g. "16:9", when the exact one isn't already common. */
  nearest: string | null;
};

export function aspectRatio(width: number, height: number): Aspect {
  const g = gcd(width, height);
  const w = Math.round(width / g);
  const h = Math.round(height / g);
  const decimal = width / height;
  const exact = `${w}:${h}`;
  let nearest: string | null = null;
  let best = Infinity;
  for (const [a, b] of COMMON) {
    for (const [x, y] of a === b ? [[a, b]] : [[a, b], [b, a]]) {
      const diff = Math.abs(decimal - x / y) / (x / y);
      if (diff < best) {
        best = diff;
        nearest = `${x}:${y}`;
      }
    }
  }
  if (best > 0.015 || nearest === exact) nearest = null;
  return { exact, decimal, nearest };
}

export const megapixels = (width: number, height: number) => (width * height) / 1_000_000;

/** Physical size when printed at `dpi` dots per inch. */
export function printSize(width: number, height: number, dpi: number) {
  const inW = width / dpi;
  const inH = height / dpi;
  return { inW, inH, cmW: inW * 2.54, cmH: inH * 2.54 };
}

export type KbBase = 1024 | 1000;
export const toKb = (bytes: number, base: KbBase = 1024) => bytes / base;

/** File format from the first bytes, independent of the file name. */
export function sniffFormat(b: Uint8Array): string | null {
  const at = (i: number, ...v: number[]) => v.every((x, k) => b[i + k] === x);
  const ascii = (i: number, s: string) => [...s].every((c, k) => b[i + k] === c.charCodeAt(0));
  if (at(0, 0xff, 0xd8, 0xff)) return "JPEG";
  if (at(0, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return "PNG";
  if (ascii(0, "GIF87a") || ascii(0, "GIF89a")) return "GIF";
  if (ascii(0, "RIFF") && ascii(8, "WEBP")) return "WebP";
  if (ascii(0, "BM")) return "BMP";
  if (at(0, 0x49, 0x49, 0x2a, 0x00) || at(0, 0x4d, 0x4d, 0x00, 0x2a)) return "TIFF";
  if (ascii(4, "ftyp")) {
    const brand = String.fromCharCode(...b.slice(8, 12));
    if (brand === "avif" || brand === "avis") return "AVIF";
    if (/^(heic|heix|hevc|heim|heis|mif1|msf1)$/.test(brand)) return "HEIC";
  }
  const head = new TextDecoder().decode(b.slice(0, 256)).trimStart().toLowerCase();
  if (head.startsWith("<svg") || (head.startsWith("<?xml") && head.includes("<svg"))) return "SVG";
  return null;
}

/** What the file name's extension claims, in the same words as `sniffFormat`. */
export function extensionFormat(name: string): string | null {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  const map: Record<string, string> = {
    jpg: "JPEG",
    jpeg: "JPEG",
    jfif: "JPEG",
    png: "PNG",
    gif: "GIF",
    webp: "WebP",
    bmp: "BMP",
    tif: "TIFF",
    tiff: "TIFF",
    avif: "AVIF",
    heic: "HEIC",
    heif: "HEIC",
    svg: "SVG",
  };
  return map[ext] ?? null;
}

/**
 * The resolution written in the file (JPEG JFIF density or PNG pHYs), in dots
 * per inch. It only affects printing; null when the file doesn't say.
 */
export function storedDpi(b: Uint8Array): number | null {
  const fmt = sniffFormat(b);
  if (fmt === "JPEG") {
    // APP0 "JFIF\0": units at +7 (1 = dpi, 2 = dots per cm), X density at +8.
    let i = 2;
    while (i + 4 < b.length && b[i] === 0xff) {
      const marker = b[i + 1];
      const len = (b[i + 2] << 8) | b[i + 3];
      if (marker === 0xe0 && b[i + 4] === 0x4a && b[i + 5] === 0x46 && b[i + 6] === 0x49 && b[i + 7] === 0x46 && b[i + 8] === 0) {
        const units = b[i + 11];
        const x = (b[i + 12] << 8) | b[i + 13];
        if (!x) return null;
        if (units === 1) return x;
        if (units === 2) return Math.round(x * 2.54);
        return null;
      }
      if (marker === 0xda || len < 2) break;
      i += 2 + len;
    }
    return null;
  }
  if (fmt === "PNG") {
    let i = 8;
    while (i + 12 <= b.length) {
      const len = ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]) >>> 0;
      const type = String.fromCharCode(b[i + 4], b[i + 5], b[i + 6], b[i + 7]);
      if (type === "pHYs" && len >= 9) {
        const ppu = ((b[i + 8] << 24) | (b[i + 9] << 16) | (b[i + 10] << 8) | b[i + 11]) >>> 0;
        const unit = b[i + 16];
        return unit === 1 && ppu ? Math.round(ppu * 0.0254) : null;
      }
      if (type === "IDAT" || type === "IEND") return null;
      i += 12 + len;
    }
  }
  return null;
}

export type DimMode = "exact" | "max" | "min";

export type Target = {
  /** Largest allowed file size in KB (0 or empty = no limit). */
  maxKb: number;
  minKb: number;
  width: number;
  height: number;
  dimMode: DimMode;
  /** Allowed formats (sniffed names); empty = any. */
  formats: string[];
  base: KbBase;
};

export type Checked = { bytes: number; width?: number; height?: number; format: string | null };

export type Verdict = { pass: boolean; issues: string[]; active: boolean };

export type Issue = { field: "size" | "width" | "height" | "format"; message: UserError };

const fmtKb = (n: number) => (n >= 100 ? Math.round(n).toString() : (Math.round(n * 10) / 10).toString());

/** Compare one file to the target. `active` is false when no limit is set. */
export function checkTarget(file: Checked, t: Target): Verdict {
  const { issues, ...verdict } = checkIssues(file, t);
  return { pass: verdict.pass, issues: issues.map((i) => i.message.message), active: verdict.active };
}

/** `checkTarget` with each problem still translatable and tagged with what it is about. */
export function checkIssues(file: Checked, t: Target): { pass: boolean; issues: Issue[]; active: boolean } {
  const issues: Issue[] = [];
  const add = (field: Issue["field"], source: string, vars?: ConstructorParameters<typeof UserError>[1]) => issues.push({ field, message: new UserError(source, vars) });
  let active = false;
  const kb = toKb(file.bytes, t.base);
  if (t.maxKb > 0) {
    active = true;
    if (kb > t.maxKb) add("size", msg("{size} KB is over the {limit} KB limit"), { size: fmtKb(kb), limit: fmtKb(t.maxKb) });
  }
  if (t.minKb > 0) {
    active = true;
    if (kb < t.minKb) add("size", msg("{size} KB is under the {limit} KB minimum"), { size: fmtKb(kb), limit: fmtKb(t.minKb) });
  }
  const dims = [
    {
      field: "width" as const,
      want: t.width,
      got: file.width,
      unread: msg("Width couldn't be read"),
      exact: msg("Width is {got} px, needs exactly {want} px"),
      max: msg("Width is {got} px, at most {want} px allowed"),
      min: msg("Width is {got} px, at least {want} px needed"),
    },
    {
      field: "height" as const,
      want: t.height,
      got: file.height,
      unread: msg("Height couldn't be read"),
      exact: msg("Height is {got} px, needs exactly {want} px"),
      max: msg("Height is {got} px, at most {want} px allowed"),
      min: msg("Height is {got} px, at least {want} px needed"),
    },
  ];
  for (const d of dims) {
    const { field, want, got } = d;
    if (!(want > 0)) continue;
    active = true;
    if (got === undefined) {
      add(field, d.unread);
      continue;
    }
    const vars = { got: String(got), want: String(want) };
    if (t.dimMode === "exact" && got !== want) add(field, d.exact, vars);
    if (t.dimMode === "max" && got > want) add(field, d.max, vars);
    if (t.dimMode === "min" && got < want) add(field, d.min, vars);
  }
  if (t.formats.length) {
    active = true;
    if (!file.format || !t.formats.includes(file.format)) {
      const source = [msg("{format} is not {a}"), msg("{format} is not {a} or {b}"), msg("{format} is not {a} or {b} or {c}")][Math.min(t.formats.length, 3) - 1];
      const [a = "", b = "", c = ""] = t.formats;
      add("format", source, { format: file.format ?? new UserError(msg("Unknown format")), a, b, c });
    }
  }
  return { pass: issues.length === 0, issues, active };
}
