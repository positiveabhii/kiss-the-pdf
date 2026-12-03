/**
 * A few open-licence families from the site's own font library (/fonts/library,
 * SIL OFL) that the design templates use in canvas drawings. Files are the
 * library's latin preview subsets, loaded on demand with the FontFace API
 * under a private alias, so nothing comes from a third party and an installed
 * copy can't stand in for the file.
 */
import { FONT_STACKS, stackFor } from "../icon-render";

export type LibraryFont = { key: string; label: string; family: string; file: string; fallback: string };

const lib = (slug: string, label: string, file: string, fallback: string): LibraryFont => ({ key: `lib:${slug}`, label, family: label, file: `/fonts/library/${slug}/preview/${file}`, fallback });

export const LIBRARY_FONTS: LibraryFont[] = [
  lib("inter", "Inter", "inter-latin-normal-100-900.woff2", "system-ui, sans-serif"),
  lib("plus-jakarta-sans", "Plus Jakarta Sans", "plus-jakarta-sans-latin-normal-200-800.woff2", "system-ui, sans-serif"),
  lib("space-grotesk", "Space Grotesk", "space-grotesk-latin-normal-300-700.woff2", "system-ui, sans-serif"),
  lib("bricolage-grotesque", "Bricolage Grotesque", "bricolage-grotesque-latin-normal-200-800.woff2", "system-ui, sans-serif"),
  lib("sora", "Sora", "sora-latin-normal-100-800.woff2", "system-ui, sans-serif"),
  lib("outfit", "Outfit", "outfit-latin-normal-100-900.woff2", "system-ui, sans-serif"),
  lib("unbounded", "Unbounded", "unbounded-latin-normal-200-900.woff2", "system-ui, sans-serif"),
  lib("syne", "Syne", "syne-latin-normal-400-800.woff2", "system-ui, sans-serif"),
  lib("archivo-black", "Archivo Black", "archivo-black-latin-normal-400.woff2", "Impact, system-ui, sans-serif"),
  lib("fraunces", "Fraunces", "fraunces-latin-normal-100-900.woff2", "Georgia, serif"),
  lib("playfair-display", "Playfair Display", "playfair-display-latin-normal-400-900.woff2", "Georgia, serif"),
  lib("newsreader", "Newsreader", "newsreader-latin-normal-200-800.woff2", "Georgia, serif"),
  lib("instrument-serif", "Instrument Serif", "instrument-serif-latin-normal-400.woff2", "Georgia, serif"),
  lib("young-serif", "Young Serif", "young-serif-latin-normal-400.woff2", "Georgia, serif"),
  lib("geist-mono", "Geist Mono", "geist-mono-latin-normal-100-900.woff2", "ui-monospace, monospace"),
  lib("caveat", "Caveat", "caveat-latin-normal-400-700.woff2", "'Segoe Print', cursive"),
];

const BY_KEY = new Map(LIBRARY_FONTS.map((f) => [f.key, f]));
const alias = (f: LibraryFont) => `KPD ${f.family}`;

/** Select options: system stacks first, then library fonts. */
export const DESIGN_FONT_OPTIONS = [
  ...FONT_STACKS.map((f) => ({ value: f.value, label: `${f.label} (system)` })),
  ...LIBRARY_FONTS.map((f) => ({ value: f.key, label: f.label })),
];

/** CSS/canvas font-family for a system stack key or a library key. */
export function designFontStack(key: string): string {
  const f = BY_KEY.get(key);
  return f ? `"${alias(f)}", ${f.fallback}` : stackFor(key);
}

const loads = new Map<string, Promise<void>>();

/** Loads a library font (no-op for system stacks). Never rejects: on failure the fallback stack draws. */
export function ensureDesignFont(key: string): Promise<void> {
  const f = BY_KEY.get(key);
  if (!f || typeof FontFace === "undefined" || typeof document === "undefined") return Promise.resolve();
  let p = loads.get(key);
  if (!p) {
    const face = new FontFace(alias(f), `url("${f.file}") format("woff2")`, { weight: "100 900", style: "normal", display: "swap" });
    document.fonts.add(face);
    p = face.load().then(
      () => undefined,
      () => {
        loads.delete(key);
      }
    );
    loads.set(key, p);
  }
  return p;
}
