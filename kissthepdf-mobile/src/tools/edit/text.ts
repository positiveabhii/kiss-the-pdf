import type { Family, TextAlign } from "./model";

/**
 * Text layout shared by the on-screen preview and the exporter, so a text box
 * is the same size in both. It works on a fontkit font ("Face"); the PDF gets
 * the same font file embedded, and pdf-lib positions glyphs by their advance
 * widths exactly as done here (no kerning), so the preview matches the PDF.
 *
 * Scripts that need shaping (letters that join or reorder: Devanagari and the
 * other Indic scripts, Arabic, Hebrew, Thai…) are not drawn: pdf-lib places
 * glyphs one after another, which would print them wrongly. They are replaced
 * with "?" and the editor says so.
 */

/** The part of a fontkit font the editor uses. */
export interface Face {
  unitsPerEm: number;
  ascent: number;
  descent: number;
  hasGlyphForCodePoint(cp: number): boolean;
  layout(text: string): { glyphs: Glyph[] };
}
export interface Glyph {
  advanceWidth: number;
  path: { mapPoints(fn: (x: number, y: number) => number[]): { toSVG(): string } };
}

export const LINE_HEIGHT = 1.2;
/** Synthetic italic: lean of the letters (the bundled fonts have no italic files). */
export const ITALIC_SLANT = Math.tan((12 * Math.PI) / 180);

const COMPLEX: [number, number][] = [
  [0x0590, 0x08ff], // Hebrew, Arabic, Syriac, Thaana, N'Ko, Samaritan, Mandaic, Arabic ext.
  [0x0900, 0x0dff], // Devanagari … Sinhala
  [0x0e00, 0x0fff], // Thai, Lao, Tibetan
  [0x1000, 0x109f], // Myanmar
  [0x1780, 0x18af], // Khmer, Mongolian
  [0x1a00, 0x1aaf], // Buginese, Tai Tham
  [0x1b00, 0x1c4f], // Balinese, Sundanese, Batak, Lepcha
  [0xa8e0, 0xa8ff], // Devanagari extended
  [0xa980, 0xaadf], // Javanese, Myanmar ext., Tai Viet
  [0xfb1d, 0xfdff], // Hebrew / Arabic presentation forms
  [0xfe70, 0xfeff], // Arabic presentation forms B
  [0x200c, 0x200f], // joiners and direction marks
];

export function needsShaping(cp: number): boolean {
  return COMPLEX.some(([a, b]) => cp >= a && cp <= b);
}

export type ResolvedText = {
  /** Text to draw ("?" in place of what can't be drawn; tabs become spaces). */
  text: string;
  /** True when the chosen font lacked some letters and the fallback (Noto Sans) is used instead. */
  usedFallback: boolean;
  /** Distinct characters replaced with "?". */
  replaced: string[];
};

/**
 * Decide what can be drawn with `primary`, switching the whole text to
 * `fallback` when that covers more of it.
 */
export function resolveText(text: string, primary: Face, fallback?: Face): ResolvedText {
  const chars = [...text.replace(/\r\n?/g, "\n").replace(/\t/g, " ")];
  const drawable = (f: Face, ch: string) => {
    if (ch === "\n") return true;
    const cp = ch.codePointAt(0) ?? 0;
    return !needsShaping(cp) && f.hasGlyphForCodePoint(cp);
  };
  const missing = (f: Face) => chars.filter((ch) => !drawable(f, ch)).length;
  let face = primary;
  let usedFallback = false;
  if (fallback && fallback !== primary) {
    const a = missing(primary);
    if (a > 0 && missing(fallback) < a) {
      face = fallback;
      usedFallback = true;
    }
  }
  const replaced = new Set<string>();
  const out = chars.map((ch) => {
    if (drawable(face, ch)) return ch;
    replaced.add(ch);
    return "?";
  });
  return { text: out.join(""), usedFallback, replaced: [...replaced] };
}

/** Width of one line in points (sum of advance widths, as pdf-lib measures). */
export function lineWidth(face: Face, text: string, size: number): number {
  if (!text) return 0;
  let w = 0;
  for (const g of face.layout(text).glyphs) w += g.advanceWidth;
  return (w * size) / face.unitsPerEm;
}

/** Baseline below the top of a line box, in points: the font's ascent–descent band centred in the line. */
export function baselineOffset(face: Face, size: number): number {
  const k = size / face.unitsPerEm;
  const lh = size * LINE_HEIGHT;
  return (lh - (face.ascent - face.descent) * k) / 2 + face.ascent * k;
}

export type TextLayout = { w: number; h: number; lines: { text: string; dx: number; baseline: number; width: number }[] };

/** Lines (already resolved text), their offset for the alignment and baseline from the box top, in points. */
export function layoutText(face: Face, text: string, size: number, align: TextAlign): TextLayout {
  const raw = text.split("\n");
  const widths = raw.map((l) => lineWidth(face, l, size));
  const w = Math.max(size * 0.5, ...widths);
  const lh = size * LINE_HEIGHT;
  const base = baselineOffset(face, size);
  return {
    w,
    h: Math.max(1, raw.length) * lh,
    lines: raw.map((t, i) => {
      const width = widths[i];
      const dx = align === "center" ? (w - width) / 2 : align === "right" ? w - width : 0;
      return { text: t, dx, baseline: i * lh + base, width };
    }),
  };
}

/**
 * SVG path data (visual points, y down) for a laid-out text box whose top-left
 * is at (x, y): the font's own glyph outlines, so the preview is exactly what
 * the PDF will show.
 */
export function textPathData(face: Face, layout: TextLayout, size: number, x: number, y: number, italic: boolean): string {
  const k = size / face.unitsPerEm;
  const parts: string[] = [];
  for (const line of layout.lines) {
    if (!line.text) continue;
    let pen = 0;
    const baseY = y + line.baseline;
    for (const g of face.layout(line.text).glyphs) {
      const ox = x + line.dx + pen * k;
      const d = g.path
        .mapPoints((gx, gy) => {
          const px = gx * k;
          const py = gy * k;
          return [ox + px + (italic ? py * ITALIC_SLANT : 0), baseY - py];
        })
        .toSVG();
      if (d) parts.push(d);
      pen += g.advanceWidth;
    }
  }
  return parts.join(" ");
}

/** Rough size before fonts load (never exported: export always measures with the real font). */
export function roughLayoutSize(text: string, size: number): { w: number; h: number } {
  const lines = text.split("\n");
  return { w: Math.max(size * 0.5, ...lines.map((l) => l.length * size * 0.55)), h: Math.max(1, lines.length) * size * LINE_HEIGHT };
}

export const FAMILY_LABEL: Record<Family, string> = { sans: "Sans", serif: "Serif", mono: "Mono" };
