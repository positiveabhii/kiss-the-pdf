import { approxMetrics, type FaceMetrics } from "@web/features/tools/resume/fonts";
import { LIB_FONTS } from "@web/features/tools/social/tpl-visual-fonts";
import type { FontResolver, ResolvedFont } from "./svg-canvas";

/**
 * Which bundled font draws each template font.
 *
 * The website loads 22 display fonts (Anton, Bebas Neue, Caveat…) for its
 * Social templates. The app can't fetch them, so each template font key is
 * drawn with the closest font already bundled for the PDF tools (all SIL OFL,
 * in assets/fonts). Text is measured with the same file it's drawn with, so
 * wrapping and fitting stay right even where the look differs from the site.
 * Pure: the React Native loading lives in fonts.ts.
 */

/** A bundled face: one file, registered with expo-font under its id. */
export type Face = { id: string; file: string; serif?: boolean; bold: boolean };

const f = (id: string, file: string, bold: boolean, serif = false): Face => ({ id, file, bold, serif });

export const FACES: Record<string, Face> = {
  "roboto-400": f("roboto-400", "assets/fonts/pdf/roboto/Roboto-Regular.ttf", false),
  "roboto-700": f("roboto-700", "assets/fonts/pdf/roboto/Roboto-Bold.ttf", true),
  "inter-400": f("inter-400", "assets/fonts/pdf/inter/Inter-Regular.ttf", false),
  "inter-600": f("inter-600", "assets/fonts/pdf/inter/Inter-SemiBold.ttf", true),
  "montserrat-400": f("montserrat-400", "assets/fonts/pdf/montserrat/Montserrat-Regular.ttf", false),
  "montserrat-700": f("montserrat-700", "assets/fonts/pdf/montserrat/Montserrat-Bold.ttf", true),
  "dm-sans-400": f("dm-sans-400", "assets/fonts/pdf/dm-sans/DMSans-Regular.ttf", false),
  "dm-sans-700": f("dm-sans-700", "assets/fonts/pdf/dm-sans/DMSans-Bold.ttf", true),
  "figtree-400": f("figtree-400", "assets/fonts/pdf/figtree/Figtree-Regular.ttf", false),
  "figtree-700": f("figtree-700", "assets/fonts/pdf/figtree/Figtree-Bold.ttf", true),
  "work-sans-400": f("work-sans-400", "assets/fonts/pdf/work-sans/WorkSans-Regular.ttf", false),
  "work-sans-700": f("work-sans-700", "assets/fonts/pdf/work-sans/WorkSans-Bold.ttf", true),
  "manrope-400": f("manrope-400", "assets/fonts/pdf/manrope/Manrope-Regular.ttf", false),
  "manrope-700": f("manrope-700", "assets/fonts/pdf/manrope/Manrope-Bold.ttf", true),
  "nunito-400": f("nunito-400", "assets/fonts/pdf/nunito/Nunito-Regular.ttf", false),
  "nunito-700": f("nunito-700", "assets/fonts/pdf/nunito/Nunito-Bold.ttf", true),
  "raleway-400": f("raleway-400", "assets/fonts/pdf/raleway/Raleway-Regular.ttf", false),
  "raleway-700": f("raleway-700", "assets/fonts/pdf/raleway/Raleway-Bold.ttf", true),
  "poppins-400": f("poppins-400", "assets/fonts/pdf/poppins/Poppins-Regular.ttf", false),
  "poppins-600": f("poppins-600", "assets/fonts/pdf/poppins/Poppins-SemiBold.ttf", true),
  "playfair-400": f("playfair-400", "assets/fonts/pdf/playfair-display/PlayfairDisplay-Regular.ttf", false, true),
  "playfair-700": f("playfair-700", "assets/fonts/pdf/playfair-display/PlayfairDisplay-Bold.ttf", true, true),
  "pt-serif-400": f("pt-serif-400", "assets/fonts/pdf/pt-serif/PTSerif-Regular.ttf", false, true),
  "pt-serif-700": f("pt-serif-700", "assets/fonts/pdf/pt-serif/PTSerif-Bold.ttf", true, true),
  "source-serif-400": f("source-serif-400", "assets/fonts/pdf/source-serif-4/SourceSerif4-Regular.ttf", false, true),
  "source-serif-700": f("source-serif-700", "assets/fonts/pdf/source-serif-4/SourceSerif4-Bold.ttf", true, true),
  "mono-400": f("mono-400", "assets/fonts/pdf/source-code-pro/SourceCodePro-Regular.ttf", false),
  "mono-700": f("mono-700", "assets/fonts/pdf/source-code-pro/SourceCodePro-Bold.ttf", true),
  "bricolage-700": f("bricolage-700", "assets/fonts/BricolageGrotesque-Bold.ttf", true),
  "bricolage-800": f("bricolage-800", "assets/fonts/BricolageGrotesque-ExtraBold.ttf", true),
};

/**
 * Template font key → [regular face, bold face]. "Heavy" display fonts (single
 * heavy weight on the website) always use the bold face.
 */
const FAMILY: Record<string, { faces: [string, string]; heavy?: boolean; stand?: string }> = {
  sans: { faces: ["roboto-400", "roboto-700"] },
  serif: { faces: ["pt-serif-400", "pt-serif-700"] },
  mono: { faces: ["mono-400", "mono-700"] },
  rounded: { faces: ["nunito-400", "nunito-700"] },
  condensed: { faces: ["roboto-400", "roboto-700"], stand: "Roboto" },
  slab: { faces: ["pt-serif-400", "pt-serif-700"], stand: "PT Serif" },
  anton: { faces: ["montserrat-700", "montserrat-700"], heavy: true, stand: "Montserrat Bold" },
  "bebas-neue": { faces: ["montserrat-700", "montserrat-700"], heavy: true, stand: "Montserrat Bold" },
  "archivo-black": { faces: ["montserrat-700", "montserrat-700"], heavy: true, stand: "Montserrat Bold" },
  bungee: { faces: ["montserrat-700", "montserrat-700"], heavy: true, stand: "Montserrat Bold" },
  oswald: { faces: ["montserrat-400", "montserrat-700"], stand: "Montserrat" },
  "abril-fatface": { faces: ["playfair-700", "playfair-700"], heavy: true, stand: "Playfair Display Bold" },
  "dm-serif-display": { faces: ["playfair-400", "playfair-700"], stand: "Playfair Display" },
  "instrument-serif": { faces: ["playfair-400", "playfair-400"], stand: "Playfair Display" },
  "playfair-display": { faces: ["playfair-400", "playfair-700"] },
  fraunces: { faces: ["source-serif-400", "source-serif-700"], stand: "Source Serif 4" },
  lora: { faces: ["source-serif-400", "source-serif-700"], stand: "Source Serif 4" },
  montserrat: { faces: ["montserrat-400", "montserrat-700"] },
  "league-spartan": { faces: ["montserrat-400", "montserrat-700"], stand: "Montserrat" },
  outfit: { faces: ["figtree-400", "figtree-700"], stand: "Figtree" },
  inter: { faces: ["inter-400", "inter-600"] },
  "dm-sans": { faces: ["dm-sans-400", "dm-sans-700"] },
  "space-grotesk": { faces: ["work-sans-400", "work-sans-700"], stand: "Work Sans" },
  "bricolage-grotesque": { faces: ["bricolage-700", "bricolage-800"] },
  syne: { faces: ["manrope-400", "manrope-700"], stand: "Manrope" },
  unbounded: { faces: ["poppins-400", "poppins-600"], stand: "Poppins" },
  caveat: { faces: ["nunito-400", "nunito-700"], stand: "Nunito" },
  "permanent-marker": { faces: ["nunito-700", "nunito-700"], heavy: true, stand: "Nunito Bold" },
};

/** Fonts the drawers name directly in CSS (e.g. the meme Impact stack, Georgia quote marks). */
const CSS_NAMES: [RegExp, string][] = [
  [/^impact$|^anton$|haettenschweiler|arial black|arial narrow bold/i, "anton"],
  [/^georgia$|times new roman|^times$|^serif$/i, "serif"],
  [/^ui-monospace$|sfmono|menlo|consolas|monospace/i, "mono"],
  [/^ui-rounded$|sf pro rounded|arial rounded/i, "rounded"],
  [/^arial narrow$|roboto condensed/i, "condensed"],
  [/^rockwell$|roboto slab|courier new/i, "slab"],
  [/system-ui|-apple-system|segoe ui|roboto|helvetica|arial|sans-serif/i, "sans"],
];

const KPT_BY_FAMILY = new Map(Object.entries(LIB_FONTS).map(([key, lib]) => [lib.family.toLowerCase(), key]));

/** The template font key a CSS family list asks for. */
export function fontKeyFromFamilies(families: string): string {
  for (const raw of families.split(",")) {
    const name = raw.trim().replace(/^['"]|['"]$/g, "").trim();
    if (!name) continue;
    const kpt = /^KPT (.+)$/i.exec(name);
    if (kpt) {
      const key = KPT_BY_FAMILY.get(kpt[1].toLowerCase());
      if (key) return key;
    }
    for (const [re, key] of CSS_NAMES) if (re.test(name)) return key;
  }
  return "sans";
}

export type ParsedFont = { italic: boolean; weight: number; size: number; families: string };

/** Parses a canvas font string like `italic 800 64px "KPT Anton", Impact, sans-serif`. */
export function parseCssFont(css: string): ParsedFont {
  const m = /^\s*((?:(?:italic|oblique|normal|bold|bolder|lighter|small-caps|\d{3,4})\s+)*)([\d.]+)px(?:\/[\d.]+(?:px)?)?\s+(.+)$/i.exec(css);
  if (!m) return { italic: false, weight: 400, size: 10, families: "sans-serif" };
  const words = m[1].trim().split(/\s+/).filter(Boolean);
  let weight = 400;
  let italic = false;
  for (const w of words) {
    if (/^\d+$/.test(w)) weight = Number(w);
    else if (/^bold(er)?$/i.test(w)) weight = 700;
    else if (/^(italic|oblique)$/i.test(w)) italic = true;
  }
  return { italic, weight, size: Number(m[2]), families: m[3] };
}

/** The bundled face for a template font key at a weight. */
export function faceFor(key: string, weight: number): Face {
  const fam = FAMILY[key] ?? FAMILY.sans;
  const id = fam.heavy || weight >= 600 ? fam.faces[1] : fam.faces[0];
  return FACES[id];
}

/** "Anton → Montserrat Bold" for the font picker, or null when the real font is bundled. */
export function standInFor(key: string): string | null {
  return FAMILY[key]?.stand ?? null;
}

/** Faces needed to draw a set of template font keys (both weights). */
export function facesForKeys(keys: string[]): Face[] {
  const ids = new Set<string>();
  for (const k of keys) {
    const fam = FAMILY[k] ?? FAMILY.sans;
    fam.faces.forEach((id) => ids.add(id));
  }
  // The drawers use Inter for labels and the system serif for quote marks.
  ["inter-400", "inter-600", "pt-serif-700", "montserrat-700"].forEach((id) => ids.add(id));
  return [...ids].map((id) => FACES[id]);
}

export const ALL_FACES = () => Object.values(FACES);

/** Width of a string from per-character advances (fallback width for characters the font lacks, e.g. emoji). */
export function measureWith(metrics: FaceMetrics, text: string, size: number): number {
  let w = 0;
  for (const ch of text) {
    const cp = ch.codePointAt(0) ?? 32;
    // Variation selectors and joiners take no room.
    if (cp === 0xfe0f || cp === 0x200d || (cp >= 0x1f3fb && cp <= 0x1f3ff)) continue;
    w += metrics.advance(cp) ?? (cp > 0x2000 ? 1.1 : 0.6);
  }
  return w * size;
}

/**
 * A FontResolver for SvgCanvas. `metricsFor(face)` returns the measured
 * metrics of a loaded face, or null when it isn't loaded (then the width is
 * estimated, which is fine for tiny thumbnails).
 */
export function makeResolver(metricsFor: (face: Face) => FaceMetrics | null): FontResolver {
  const cache = new Map<string, ResolvedFont>();
  return (css: string) => {
    const hit = cache.get(css);
    if (hit) return hit;
    const p = parseCssFont(css);
    const key = fontKeyFromFamilies(p.families);
    const face = faceFor(key, p.weight);
    const metrics = metricsFor(face) ?? approxMetrics(face.bold, face.serif);
    const r: ResolvedFont = {
      family: face.id,
      size: p.size,
      measure: (t: string) => measureWith(metrics, t, p.size),
      ascent: metrics.ascent * p.size,
      descent: metrics.descent * p.size,
      oblique: p.italic,
    };
    cache.set(css, r);
    return r;
  };
}
