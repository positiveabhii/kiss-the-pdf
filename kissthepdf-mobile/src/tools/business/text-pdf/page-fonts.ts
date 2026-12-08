// @mobile-adapted copy of kissthepdf-web/src/features/tools/text/page-fonts.ts (source sha256 527baad9cdb5). Only change: "pdf-lib" is imported as "@cantoo/pdf-lib".
// Not covered by scripts/sync-from-web.mjs yet; re-copy by hand if the web original changes.
/**
 * Fonts the text page styles can use: the four built-in PDF choices plus a few
 * families from the site's own font library (public/fonts/library, all OFL).
 * Library fonts are fetched from this site on demand; nothing external.
 */

export type PageFontKey =
  | "noto"
  | "helvetica"
  | "times"
  | "courier"
  | "inter"
  | "plex-sans"
  | "dm-sans"
  | "work-sans"
  | "space-grotesk"
  | "garamond"
  | "crimson"
  | "lora"
  | "merriweather"
  | "source-serif"
  | "baskerville"
  | "newsreader"
  | "playfair"
  | "fraunces"
  | "roboto-slab"
  | "plex-mono"
  | "jetbrains-mono";

export type PageFont = {
  label: string;
  /** CSS family stack used for previews (the first family is the @font-face name for library fonts). */
  css: string;
  /** Regular and bold font files (site paths) for library fonts. */
  files?: { regular: string; bold: string };
  /** pdf-lib standard font names for the built-in families. */
  standard?: { regular: string; bold: string };
  kind: "sans" | "serif" | "mono";
};

const lib = (dir: string, regular: string, bold: string) => ({ regular: `/fonts/library/${dir}/${regular}`, bold: `/fonts/library/${dir}/${bold}` });

export const PAGE_FONTS: Record<PageFontKey, PageFont> = {
  noto: { label: "Noto Sans (most languages)", css: `"KP Noto Sans","Noto Sans",system-ui,sans-serif`, files: { regular: "/fonts/NotoSans-Regular.ttf", bold: "/fonts/NotoSans-Bold.ttf" }, kind: "sans" },
  helvetica: { label: "Helvetica", css: `Helvetica,Arial,sans-serif`, standard: { regular: "Helvetica", bold: "Helvetica-Bold" }, kind: "sans" },
  times: { label: "Times (serif)", css: `"Times New Roman",Times,serif`, standard: { regular: "Times-Roman", bold: "Times-Bold" }, kind: "serif" },
  courier: { label: "Courier (monospace)", css: `"Courier New",Courier,monospace`, standard: { regular: "Courier", bold: "Courier-Bold" }, kind: "mono" },
  inter: { label: "Inter", css: `"KP Inter",system-ui,sans-serif`, files: lib("inter", "Inter-Regular.ttf", "Inter-SemiBold.ttf"), kind: "sans" },
  "plex-sans": { label: "IBM Plex Sans", css: `"KP IBM Plex Sans",system-ui,sans-serif`, files: lib("ibm-plex-sans", "IBMPlexSans-Regular.ttf", "IBMPlexSans-Bold.ttf"), kind: "sans" },
  "dm-sans": { label: "DM Sans", css: `"KP DM Sans",system-ui,sans-serif`, files: lib("dm-sans", "DMSans-Regular.ttf", "DMSans-Bold.ttf"), kind: "sans" },
  "work-sans": { label: "Work Sans", css: `"KP Work Sans",system-ui,sans-serif`, files: lib("work-sans", "WorkSans-Regular.ttf", "WorkSans-Bold.ttf"), kind: "sans" },
  "space-grotesk": { label: "Space Grotesk", css: `"KP Space Grotesk",system-ui,sans-serif`, files: lib("space-grotesk", "SpaceGrotesk-Regular.ttf", "SpaceGrotesk-Bold.ttf"), kind: "sans" },
  garamond: { label: "EB Garamond", css: `"KP EB Garamond",Garamond,Georgia,serif`, files: lib("eb-garamond", "EBGaramond-Regular.ttf", "EBGaramond-Bold.ttf"), kind: "serif" },
  crimson: { label: "Crimson Pro", css: `"KP Crimson Pro",Georgia,serif`, files: lib("crimson-pro", "CrimsonPro-Regular.ttf", "CrimsonPro-Bold.ttf"), kind: "serif" },
  lora: { label: "Lora", css: `"KP Lora",Georgia,serif`, files: lib("lora", "Lora-Regular.ttf", "Lora-Bold.ttf"), kind: "serif" },
  merriweather: { label: "Merriweather", css: `"KP Merriweather",Georgia,serif`, files: lib("merriweather", "Merriweather-Regular.ttf", "Merriweather-Bold.ttf"), kind: "serif" },
  "source-serif": { label: "Source Serif 4", css: `"KP Source Serif 4",Georgia,serif`, files: lib("source-serif-4", "SourceSerif4-Regular.ttf", "SourceSerif4-Bold.ttf"), kind: "serif" },
  baskerville: { label: "Libre Baskerville", css: `"KP Libre Baskerville",Baskerville,Georgia,serif`, files: lib("libre-baskerville", "LibreBaskerville-Regular.ttf", "LibreBaskerville-Bold.ttf"), kind: "serif" },
  newsreader: { label: "Newsreader", css: `"KP Newsreader",Georgia,serif`, files: lib("newsreader", "Newsreader-Regular.ttf", "Newsreader-Bold.ttf"), kind: "serif" },
  playfair: { label: "Playfair Display", css: `"KP Playfair Display",Georgia,serif`, files: lib("playfair-display", "PlayfairDisplay-Regular.ttf", "PlayfairDisplay-Bold.ttf"), kind: "serif" },
  fraunces: { label: "Fraunces", css: `"KP Fraunces",Georgia,serif`, files: lib("fraunces", "Fraunces-Regular.ttf", "Fraunces-Bold.ttf"), kind: "serif" },
  "roboto-slab": { label: "Roboto Slab", css: `"KP Roboto Slab",Rockwell,Georgia,serif`, files: lib("roboto-slab", "RobotoSlab-Regular.ttf", "RobotoSlab-Bold.ttf"), kind: "serif" },
  "plex-mono": { label: "IBM Plex Mono", css: `"KP IBM Plex Mono",ui-monospace,Menlo,monospace`, files: lib("ibm-plex-mono", "IBMPlexMono-Regular.ttf", "IBMPlexMono-Bold.ttf"), kind: "mono" },
  "jetbrains-mono": { label: "JetBrains Mono", css: `"KP JetBrains Mono",ui-monospace,Menlo,monospace`, files: lib("jetbrains-mono", "JetBrainsMono-Regular.ttf", "JetBrainsMono-Bold.ttf"), kind: "mono" },
};

export const PAGE_FONT_KEYS = Object.keys(PAGE_FONTS) as PageFontKey[];

/** The @font-face family name of a library font ("KP Inter"), or null for system/standard fonts. */
export const faceName = (key: PageFontKey) => (PAGE_FONTS[key].files ? /^"([^"]+)"/.exec(PAGE_FONTS[key].css)?.[1] ?? null : null);

/** @font-face rules (regular + bold) for the given library fonts. `origin` prefixes the URLs (empty = same site). */
export function fontFaceCss(keys: Iterable<PageFontKey>, origin = ""): string {
  const seen = new Set<PageFontKey>();
  let css = "";
  for (const k of keys) {
    if (seen.has(k)) continue;
    seen.add(k);
    const f = PAGE_FONTS[k];
    const name = faceName(k);
    if (!f.files || !name) continue;
    css += `@font-face{font-family:"${name}";src:url("${origin}${f.files.regular}") format("truetype");font-weight:400;font-style:normal;font-display:swap}`;
    css += `@font-face{font-family:"${name}";src:url("${origin}${f.files.bold}") format("truetype");font-weight:700;font-style:normal;font-display:swap}`;
  }
  return css;
}

/** WCAG relative luminance contrast ratio between two #rrggbb colours. */
export function contrastRatio(a: string, b: string): number {
  const lum = (hex: string) => {
    const n = parseInt(hex.replace("#", ""), 16);
    const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

/** Text colour that reads on a filled band: white when it passes WCAG AA, otherwise near-black. */
export const onColor = (bg: string) => (contrastRatio(bg, "#ffffff") >= 4.5 ? "#ffffff" : "#141414");

/** "#rrggbb" → [r,g,b] in 0..1 for pdf-lib. */
export function hexToRgb01(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", "").padEnd(6, "0").slice(0, 6), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
