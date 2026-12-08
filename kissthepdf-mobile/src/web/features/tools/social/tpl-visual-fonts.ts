// @mobile-adapted from kissthepdf-web/src/features/tools/social/tpl-visual-fonts.ts (source sha256 75b05da382c3).
// Changes: FONT_STACKS is inlined (the web's icon-render.ts draws with the DOM), and ensureFont is a no-op:
// the app draws templates through src/tools/social/svg-canvas.ts with fonts bundled in the app (src/tools/social/fonts.ts),
// which maps these CSS font strings to bundled files. Keep the data (LIB_FONTS, cssFont) identical to the web.
/**
 * Fonts for the Social image templates (post maker, meme generator, profile
 * pictures). Two kinds of key:
 *
 * - System stacks from the design kit ("sans", "serif", "mono"…): nothing to load.
 * - Library fonts from /fonts/library (our own domain, OFL licensed): loaded on
 *   demand with the FontFace API under a private "KPT <Family>" alias, so a copy
 *   installed on the visitor's computer can't stand in for the file we export.
 *
 * Only the Latin preview files are loaded; other scripts fall back to the
 * system stack listed after the library family.
 */

/** Same list as the web's design/icon-render.ts FONT_STACKS. */
export const FONT_STACKS: { value: string; label: string; stack: string }[] = [
  { value: "sans", label: "Sans", stack: "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" },
  { value: "serif", label: "Serif", stack: "Georgia, 'Times New Roman', Times, serif" },
  { value: "mono", label: "Mono", stack: "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace" },
  { value: "rounded", label: "Rounded", stack: "ui-rounded, 'SF Pro Rounded', 'Arial Rounded MT Bold', system-ui, sans-serif" },
  { value: "condensed", label: "Condensed", stack: "'Arial Narrow', 'Roboto Condensed', 'Helvetica Neue', sans-serif" },
  { value: "slab", label: "Slab", stack: "Rockwell, 'Roboto Slab', 'Courier New', serif" },
];

type LibFont = {
  family: string;
  label: string;
  /** Lightest and heaviest weight the file covers (single-weight fonts have min = max). */
  min: number;
  max: number;
  /** True when an italic file ships, so italic text is a real italic. */
  italic?: boolean;
  fallback: string;
  /** Files under /fonts/library/<slug>/preview/ as [style, weight range]. */
  files: [style: "normal" | "italic", range: string][];
};

const SANS = "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const DISPLAY = "Impact, 'Arial Narrow Bold', 'Arial Black', sans-serif";
const SERIF = "Georgia, 'Times New Roman', serif";

export const LIB_FONTS: Record<string, LibFont> = {
  anton: { family: "Anton", label: "Anton (tall display)", min: 400, max: 400, fallback: DISPLAY, files: [["normal", "400"]] },
  "bebas-neue": { family: "Bebas Neue", label: "Bebas Neue (caps display)", min: 400, max: 400, fallback: DISPLAY, files: [["normal", "400"]] },
  "archivo-black": { family: "Archivo Black", label: "Archivo Black (heavy)", min: 400, max: 400, fallback: SANS, files: [["normal", "400"]] },
  "abril-fatface": { family: "Abril Fatface", label: "Abril Fatface (fashion)", min: 400, max: 400, fallback: SERIF, files: [["normal", "400"]] },
  "dm-serif-display": { family: "DM Serif Display", label: "DM Serif Display", min: 400, max: 400, italic: true, fallback: SERIF, files: [["normal", "400"], ["italic", "400"]] },
  "instrument-serif": { family: "Instrument Serif", label: "Instrument Serif (editorial)", min: 400, max: 400, italic: true, fallback: SERIF, files: [["normal", "400"], ["italic", "400"]] },
  "playfair-display": { family: "Playfair Display", label: "Playfair Display", min: 400, max: 900, italic: true, fallback: SERIF, files: [["normal", "400-900"], ["italic", "400-900"]] },
  fraunces: { family: "Fraunces", label: "Fraunces (soft serif)", min: 100, max: 900, fallback: SERIF, files: [["normal", "100-900"]] },
  lora: { family: "Lora", label: "Lora (book serif)", min: 400, max: 700, italic: true, fallback: SERIF, files: [["normal", "400-700"], ["italic", "400-700"]] },
  montserrat: { family: "Montserrat", label: "Montserrat", min: 100, max: 900, fallback: SANS, files: [["normal", "100-900"]] },
  "league-spartan": { family: "League Spartan", label: "League Spartan (geometric)", min: 100, max: 900, fallback: SANS, files: [["normal", "100-900"]] },
  outfit: { family: "Outfit", label: "Outfit (friendly)", min: 100, max: 900, fallback: SANS, files: [["normal", "100-900"]] },
  inter: { family: "Inter", label: "Inter (clean)", min: 100, max: 900, fallback: SANS, files: [["normal", "100-900"]] },
  "dm-sans": { family: "DM Sans", label: "DM Sans", min: 100, max: 1000, fallback: SANS, files: [["normal", "100-1000"]] },
  "space-grotesk": { family: "Space Grotesk", label: "Space Grotesk (tech)", min: 300, max: 700, fallback: SANS, files: [["normal", "300-700"]] },
  "bricolage-grotesque": { family: "Bricolage Grotesque", label: "Bricolage Grotesque (quirky)", min: 200, max: 800, fallback: SANS, files: [["normal", "200-800"]] },
  syne: { family: "Syne", label: "Syne (art)", min: 400, max: 800, fallback: SANS, files: [["normal", "400-800"]] },
  unbounded: { family: "Unbounded", label: "Unbounded (wide)", min: 200, max: 900, fallback: SANS, files: [["normal", "200-900"]] },
  oswald: { family: "Oswald", label: "Oswald (condensed)", min: 200, max: 700, fallback: DISPLAY, files: [["normal", "200-700"]] },
  caveat: { family: "Caveat", label: "Caveat (handwritten)", min: 400, max: 700, fallback: "'Comic Sans MS', cursive", files: [["normal", "400-700"]] },
  "permanent-marker": { family: "Permanent Marker", label: "Permanent Marker", min: 400, max: 400, fallback: "'Comic Sans MS', cursive", files: [["normal", "400"]] },
  bungee: { family: "Bungee", label: "Bungee (signage)", min: 400, max: 400, fallback: DISPLAY, files: [["normal", "400"]] },
};

const SYSTEM = new Map(FONT_STACKS.map((f) => [f.value, f]));

/** Every font a template or the user can pick, system stacks first. */
export const FONT_OPTIONS: { value: string; label: string }[] = [
  ...FONT_STACKS.map((f) => ({ value: f.value, label: `${f.label} (your device)` })),
  ...Object.entries(LIB_FONTS).map(([value, f]) => ({ value, label: f.label })),
];

export const isFontKey = (key: string) => SYSTEM.has(key) || key in LIB_FONTS;

/** The CSS family list for a font key. */
export function fontStack(key: string): string {
  const lib = LIB_FONTS[key];
  if (lib) return `"KPT ${lib.family}", ${lib.fallback}`;
  return (SYSTEM.get(key) ?? FONT_STACKS[0]).stack;
}

/** A canvas `font` string. Weight and italic are clamped to what the file really has, so nothing is faux-bolded. */
export function cssFont(key: string, weight: number, size: number, italic = false): string {
  const lib = LIB_FONTS[key];
  const w = lib ? Math.min(lib.max, Math.max(lib.min, weight)) : weight;
  const it = italic && (!lib || lib.italic);
  return `${it ? "italic " : ""}${w} ${Math.max(1, Math.round(size))}px ${fontStack(key)}`;
}

/** Paths of the files a library font needs (for tests and preloading). */
export function fontFiles(key: string): string[] {
  const lib = LIB_FONTS[key];
  if (!lib) return [];
  return lib.files.map(([style, range]) => `/fonts/library/${key}/preview/${key}-latin-${style}-${range}.woff2`);
}

/** The app's bundled fonts are loaded by the screen (src/tools/social/fonts.ts); nothing to fetch here. */
export function ensureFont(key: string): Promise<boolean> {
  void key;
  return Promise.resolve(true);
}

/** Loads several fonts; resolves when all have settled. */
export const ensureFonts = (keys: string[]) => Promise.all([...new Set(keys)].map(ensureFont)).then((r) => r.every(Boolean));
