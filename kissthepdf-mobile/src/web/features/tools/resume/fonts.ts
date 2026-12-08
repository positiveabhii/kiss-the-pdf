// Copied from kissthepdf-web/src/features/tools/resume/fonts.ts by scripts/sync-from-web.mjs (source sha256 be9d011b57e2).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Fonts for resumes. Every face is a TTF bundled under /fonts/library (SIL OFL),
 * so the preview, the measurements and the PDF all use the same file.
 *
 * Font keys used by the layout:
 *   r  body regular   b  body bold   h  heading bold
 *   fr / fb  Noto Sans fallback for characters the chosen font lacks (₹, ł, Cyrillic…)
 */

export type FontKey = "r" | "b" | "h" | "fr" | "fb";
export const FONT_KEYS: FontKey[] = ["r", "b", "h", "fr", "fb"];

export type FontChoice = { slug: string; label: string; category: "sans" | "serif"; regular: string; bold: string; headingOnly?: boolean };

export const FONTS: FontChoice[] = [
  { slug: "source-sans-3", label: "Source Sans 3", category: "sans", regular: "SourceSans3-Regular.ttf", bold: "SourceSans3-Bold.ttf" },
  { slug: "inter", label: "Inter", category: "sans", regular: "Inter-Regular.ttf", bold: "Inter-SemiBold.ttf" },
  { slug: "ibm-plex-sans", label: "IBM Plex Sans", category: "sans", regular: "IBMPlexSans-Regular.ttf", bold: "IBMPlexSans-Bold.ttf" },
  { slug: "lato", label: "Lato", category: "sans", regular: "Lato-Regular.ttf", bold: "Lato-Bold.ttf" },
  { slug: "roboto", label: "Roboto", category: "sans", regular: "Roboto-Regular.ttf", bold: "Roboto-Bold.ttf" },
  { slug: "open-sans", label: "Open Sans", category: "sans", regular: "OpenSans-Regular.ttf", bold: "OpenSans-Bold.ttf" },
  { slug: "work-sans", label: "Work Sans", category: "sans", regular: "WorkSans-Regular.ttf", bold: "WorkSans-Bold.ttf" },
  { slug: "dm-sans", label: "DM Sans", category: "sans", regular: "DMSans-Regular.ttf", bold: "DMSans-Bold.ttf" },
  { slug: "figtree", label: "Figtree", category: "sans", regular: "Figtree-Regular.ttf", bold: "Figtree-Bold.ttf" },
  { slug: "manrope", label: "Manrope", category: "sans", regular: "Manrope-Regular.ttf", bold: "Manrope-Bold.ttf" },
  { slug: "nunito-sans", label: "Nunito Sans", category: "sans", regular: "NunitoSans-Regular.ttf", bold: "NunitoSans-Bold.ttf" },
  { slug: "poppins", label: "Poppins", category: "sans", regular: "Poppins-Regular.ttf", bold: "Poppins-SemiBold.ttf" },
  { slug: "public-sans", label: "Public Sans", category: "sans", regular: "PublicSans-Regular.ttf", bold: "PublicSans-Bold.ttf" },
  { slug: "pt-serif", label: "PT Serif", category: "serif", regular: "PTSerif-Regular.ttf", bold: "PTSerif-Bold.ttf" },
  { slug: "source-serif-4", label: "Source Serif 4", category: "serif", regular: "SourceSerif4-Regular.ttf", bold: "SourceSerif4-Bold.ttf" },
  { slug: "lora", label: "Lora", category: "serif", regular: "Lora-Regular.ttf", bold: "Lora-Bold.ttf" },
  { slug: "merriweather", label: "Merriweather", category: "serif", regular: "Merriweather-Regular.ttf", bold: "Merriweather-Bold.ttf" },
  { slug: "eb-garamond", label: "EB Garamond", category: "serif", regular: "EBGaramond-Regular.ttf", bold: "EBGaramond-Bold.ttf" },
  { slug: "spectral", label: "Spectral", category: "serif", regular: "Spectral-Regular.ttf", bold: "Spectral-Bold.ttf" },
  { slug: "libre-baskerville", label: "Libre Baskerville", category: "serif", regular: "LibreBaskerville-Regular.ttf", bold: "LibreBaskerville-Bold.ttf" },
  { slug: "montserrat", label: "Montserrat", category: "sans", regular: "Montserrat-Regular.ttf", bold: "Montserrat-Bold.ttf", headingOnly: true },
  { slug: "raleway", label: "Raleway", category: "sans", regular: "Raleway-Regular.ttf", bold: "Raleway-Bold.ttf", headingOnly: true },
  { slug: "playfair-display", label: "Playfair Display", category: "serif", regular: "PlayfairDisplay-Regular.ttf", bold: "PlayfairDisplay-Bold.ttf", headingOnly: true },
];

export const FONT_BY_SLUG = new Map(FONTS.map((f) => [f.slug, f]));
export const BODY_FONTS = FONTS.filter((f) => !f.headingOnly);

export function fontChoice(slug: string): FontChoice {
  return FONT_BY_SLUG.get(slug) ?? FONTS[0];
}

/** Public URL of a font file. */
export function fontUrl(slug: string, weight: "regular" | "bold"): string {
  if (slug === "noto-sans") return `/fonts/NotoSans-${weight === "bold" ? "Bold" : "Regular"}.ttf`;
  const f = fontChoice(slug);
  return `/fonts/library/${f.slug}/${weight === "bold" ? f.bold : f.regular}`;
}

/** Which file each font key uses. */
export type FontPlan = Record<FontKey, { slug: string; weight: "regular" | "bold" }>;

export function fontPlan(body: string, heading: string): FontPlan {
  const b = fontChoice(body).slug;
  const h = fontChoice(heading || body).slug;
  return {
    r: { slug: b, weight: "regular" },
    b: { slug: b, weight: "bold" },
    h: { slug: h, weight: "bold" },
    fr: { slug: "noto-sans", weight: "regular" },
    fb: { slug: "noto-sans", weight: "bold" },
  };
}

/** Stable CSS family name for a face, registered with the FontFace API (never a system font). */
export function faceFamily(slug: string, weight: "regular" | "bold"): string {
  return `RM ${slug} ${weight}`;
}

/** Per-face metrics the layout needs, in em units. */
export interface FaceMetrics {
  /** Advance width of a code point, or undefined when the font has no glyph for it. */
  advance(cp: number): number | undefined;
  ascent: number;
  descent: number;
}

type FontkitFont = {
  unitsPerEm: number;
  ascent: number;
  descent: number;
  hasGlyphForCodePoint(cp: number): boolean;
  glyphForCodePoint(cp: number): { advanceWidth: number };
};

/** Metrics from a parsed font (fontkit), cached per code point. Matches what pdf-lib writes as glyph widths. */
export function metricsFromFontkit(font: FontkitFont): FaceMetrics {
  const upm = font.unitsPerEm || 1000;
  const cache = new Map<number, number | undefined>();
  return {
    advance(cp) {
      if (cache.has(cp)) return cache.get(cp);
      const w = font.hasGlyphForCodePoint(cp) ? font.glyphForCodePoint(cp).advanceWidth / upm : undefined;
      cache.set(cp, w);
      return w;
    },
    ascent: font.ascent / upm,
    descent: Math.abs(font.descent) / upm,
  };
}

/** Rough metrics for template thumbnails, where the text is a few pixels tall. */
export function approxMetrics(bold: boolean, serif = false): FaceMetrics {
  const k = bold ? 1.07 : 1;
  return {
    advance(cp) {
      const ch = String.fromCodePoint(cp);
      let w = 0.5;
      if (ch === " ") w = 0.26;
      else if (/[il.,;:'|!]/.test(ch)) w = 0.25;
      else if (/[mwMW@]/.test(ch)) w = 0.82;
      else if (/[A-Z]/.test(ch)) w = 0.64;
      else if (/[0-9]/.test(ch)) w = 0.55;
      else if (/[frtj()]/.test(ch)) w = 0.33;
      return w * k * (serif ? 0.97 : 1);
    },
    ascent: 0.92,
    descent: 0.24,
  };
}
