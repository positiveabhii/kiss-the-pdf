"use client";

/**
 * Fonts for titles and captions, from the site's own open-licence library
 * (/fonts/library, SIL OFL). Loaded on demand with the FontFace API under a
 * private alias so an installed copy can't stand in for the file and the
 * exported video looks the same on every machine.
 */

export interface VideoFont {
  key: string;
  label: string;
  file: string;
  /** CSS weight range the file covers. */
  weight: string;
  fallback: string;
  /** Group in the picker. */
  group: "Sans" | "Display" | "Serif" | "Script" | "Mono";
}

const f = (slug: string, label: string, file: string, weight: string, group: VideoFont["group"], fallback = "system-ui, sans-serif"): VideoFont => ({
  key: `lib:${slug}`,
  label,
  file: `/fonts/library/${slug}/preview/${file}`,
  weight,
  fallback,
  group,
});

export const VIDEO_FONTS: VideoFont[] = [
  f("inter", "Inter", "inter-latin-normal-100-900.woff2", "100 900", "Sans"),
  f("montserrat", "Montserrat", "montserrat-latin-normal-100-900.woff2", "100 900", "Sans"),
  f("outfit", "Outfit", "outfit-latin-normal-100-900.woff2", "100 900", "Sans"),
  f("lexend", "Lexend", "lexend-latin-normal-100-900.woff2", "100 900", "Sans"),
  f("league-spartan", "League Spartan", "league-spartan-latin-normal-100-900.woff2", "100 900", "Sans"),
  f("rubik", "Rubik", "rubik-latin-normal-300-900.woff2", "300 900", "Sans"),
  f("space-grotesk", "Space Grotesk", "space-grotesk-latin-normal-300-700.woff2", "300 700", "Sans"),
  f("bricolage-grotesque", "Bricolage Grotesque", "bricolage-grotesque-latin-normal-200-800.woff2", "200 800", "Sans"),
  f("anton", "Anton", "anton-latin-normal-400.woff2", "400", "Display", "Impact, sans-serif"),
  f("bebas-neue", "Bebas Neue", "bebas-neue-latin-normal-400.woff2", "400", "Display", "Impact, sans-serif"),
  f("oswald", "Oswald", "oswald-latin-normal-200-700.woff2", "200 700", "Display", "Impact, sans-serif"),
  f("archivo-black", "Archivo Black", "archivo-black-latin-normal-400.woff2", "400", "Display", "Impact, sans-serif"),
  f("bungee", "Bungee", "bungee-latin-normal-400.woff2", "400", "Display", "Impact, sans-serif"),
  f("unbounded", "Unbounded", "unbounded-latin-normal-200-900.woff2", "200 900", "Display"),
  f("righteous", "Righteous", "righteous-latin-normal-400.woff2", "400", "Display"),
  f("shrikhand", "Shrikhand", "shrikhand-latin-normal-400.woff2", "400", "Display", "Georgia, serif"),
  f("playfair-display", "Playfair Display", "playfair-display-latin-normal-400-900.woff2", "400 900", "Serif", "Georgia, serif"),
  f("dm-serif-display", "DM Serif Display", "dm-serif-display-latin-normal-400.woff2", "400", "Serif", "Georgia, serif"),
  f("fraunces", "Fraunces", "fraunces-latin-normal-100-900.woff2", "100 900", "Serif", "Georgia, serif"),
  f("cinzel", "Cinzel", "cinzel-latin-normal-400-900.woff2", "400 900", "Serif", "Georgia, serif"),
  f("roboto-slab", "Roboto Slab", "roboto-slab-latin-normal-100-900.woff2", "100 900", "Serif", "Georgia, serif"),
  f("caveat", "Caveat", "caveat-latin-normal-400-700.woff2", "400 700", "Script", "cursive"),
  f("dancing-script", "Dancing Script", "dancing-script-latin-normal-400-700.woff2", "400 700", "Script", "cursive"),
  f("kaushan-script", "Kaushan Script", "kaushan-script-latin-normal-400.woff2", "400", "Script", "cursive"),
  f("pacifico", "Pacifico", "pacifico-latin-normal-400.woff2", "400", "Script", "cursive"),
  f("permanent-marker", "Permanent Marker", "permanent-marker-latin-normal-400.woff2", "400", "Script", "cursive"),
  f("lobster", "Lobster", "lobster-latin-normal-400.woff2", "400", "Script", "cursive"),
  f("geist-mono", "Geist Mono", "geist-mono-latin-normal-100-900.woff2", "100 900", "Mono", "ui-monospace, monospace"),
];

const BY_KEY = new Map(VIDEO_FONTS.map((x) => [x.key, x]));
const alias = (x: VideoFont) => `KPV ${x.label}`;

export const fontByKey = (key: string) => BY_KEY.get(key) ?? VIDEO_FONTS[0];

/** CSS/canvas font-family stack for a font key. */
export function fontStack(key: string): string {
  const x = fontByKey(key);
  return `"${alias(x)}", ${x.fallback}`;
}

const loads = new Map<string, Promise<void>>();

/** Loads a font file (once). Never rejects: on failure the fallback stack draws. */
export function ensureFont(key: string): Promise<void> {
  const x = fontByKey(key);
  if (typeof FontFace === "undefined" || typeof document === "undefined") return Promise.resolve();
  let p = loads.get(x.key);
  if (!p) {
    const face = new FontFace(alias(x), `url("${x.file}") format("woff2")`, { weight: x.weight, style: "normal", display: "block" });
    p = face.load().then(
      (loaded) => {
        document.fonts.add(loaded);
      },
      () => {
        loads.delete(x.key);
      }
    );
    loads.set(x.key, p);
  }
  return p;
}

/** Loads every font a set of style keys uses. */
export function ensureFonts(keys: Iterable<string>): Promise<void> {
  return Promise.all([...new Set(keys)].map(ensureFont)).then(() => undefined);
}
