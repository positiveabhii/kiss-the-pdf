/**
 * Print styles for Markdown to PDF. Each style is a small set of design
 * tokens; `mdStyleCss` turns them into the CSS the print preview (and the
 * saved PDF) uses, and the gallery draws its thumbnails from the same tokens.
 * Body text always falls back to system fonts, so every language still prints.
 */

import { PAGE_FONTS, fontFaceCss, onColor, type PageFontKey } from "./page-fonts";
import { msg } from "@/i18n/msg";

export type MdFont = PageFontKey | "system-sans" | "system-serif" | "system-mono";
export type MdH1 = "rule" | "plain" | "band" | "center" | "caps" | "bar";
export type MdH2 = "rule" | "plain" | "accent" | "caps";

export type MdStyle = {
  id: string;
  name: string;
  group: string;
  description: string;
  tags?: string[];
  body: MdFont;
  heading: MdFont;
  mono: MdFont;
  /** Body text size in px (the Text size field starts here). */
  size: number;
  lineHeight: number;
  ink: string;
  muted: string;
  /** Headings accent, links, rules. */
  accent: string;
  paper: string;
  h1: MdH1;
  h2: MdH2;
  /** Inline code and soft fills. */
  soft: string;
  /** Code block background and text. */
  preBg: string;
  preInk: string;
  quote: "bar" | "italic" | "box";
  table: "grid" | "lines" | "zebra";
  /** Default page margin in mm. */
  margin: number;
  /** Max line length in the on-screen preview. */
  width: number;
};

const SYSTEM: Record<string, string> = {
  "system-sans": `system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans","Helvetica Neue",Arial,sans-serif`,
  "system-serif": `Georgia,"Times New Roman","Noto Serif",serif`,
  "system-mono": `ui-monospace,SFMono-Regular,Menlo,Consolas,monospace`,
};
const FALLBACK = `system-ui,"Noto Sans","Noto Sans Devanagari","Noto Sans CJK SC","Apple Color Emoji","Segoe UI Emoji",sans-serif`;

/** CSS font stack for a style font, with system fallbacks for every script. */
export const mdFontStack = (f: MdFont) => (f in SYSTEM ? SYSTEM[f] : `${PAGE_FONTS[f as PageFontKey].css},${FALLBACK}`);

const base: Omit<MdStyle, "id" | "name" | "group" | "description"> = {
  body: "system-sans",
  heading: "system-sans",
  mono: "system-mono",
  size: 14,
  lineHeight: 1.6,
  ink: "#1f2328",
  muted: "#59636e",
  accent: "#0969da",
  paper: "#ffffff",
  h1: "rule",
  h2: "rule",
  soft: "#eff1f3",
  preBg: "#f6f8fa",
  preInk: "#1f2328",
  quote: "bar",
  table: "grid",
  margin: 18,
  width: 820,
};
const s = (meta: Pick<MdStyle, "id" | "name" | "group" | "description"> & { tags?: string[] }, o: Partial<MdStyle> = {}): MdStyle => ({ ...base, ...meta, ...o });

export const MD_STYLES: MdStyle[] = [
  s({ id: "clean", name: "Clean", group: msg("Everyday"), description: "Neutral sans-serif with light rules: fits almost anything." }, { size: 16 }),
  s({ id: "serif", name: "Book", group: msg("Writing"), description: "Georgia-style serif with roomy lines for long reading." }, { body: "system-serif", heading: "system-serif", size: 17, lineHeight: 1.7, h1: "plain", h2: "plain", width: 720 }),
  s({ id: "github", name: "Docs classic", group: msg("Docs"), description: "The familiar documentation look with ruled headings." }, { size: 16, width: 900 }),
  s({ id: "compact", name: "Compact", group: msg("Everyday"), description: "Smaller type and tighter spacing to fit more per page." }, { size: 13, lineHeight: 1.45, margin: 12 }),
  s({ id: "business-report", name: "Business report", group: msg("Business"), description: "Inter with a navy title band and striped tables.", tags: ["report", "quarterly"] }, { body: "inter", heading: "inter", accent: "#1e3a8a", h1: "band", h2: "accent", table: "zebra", soft: "#eef2ff", preBg: "#f1f5f9" }),
  s({ id: "client-proposal", name: "Client proposal", group: msg("Business"), description: "DM Sans, violet side bar on the title, small-caps sections.", tags: ["proposal", "pitch"] }, { body: "dm-sans", heading: "dm-sans", accent: "#6d28d9", h1: "bar", h2: "caps", soft: "#f5f3ff", preBg: "#faf5ff", table: "lines" }),
  s({ id: "memo", name: "Memo", group: msg("Business"), description: "IBM Plex Sans, spaced capitals title, teal rules.", tags: ["memo", "internal"] }, { body: "plex-sans", heading: "plex-sans", accent: "#0f766e", h1: "caps", h2: "rule", soft: "#ecfdf5", table: "lines" }),
  s({ id: "resume", name: "Resume", group: msg("Business"), description: "Tight Inter layout with ruled capital section heads.", tags: ["cv", "resume", "job"] }, { body: "inter", heading: "inter", size: 12.5, lineHeight: 1.45, accent: "#1f2937", h1: "plain", h2: "caps", margin: 14, table: "lines" }),
  s({ id: "contract", name: "Contract", group: msg("Business"), description: "Libre Baskerville with centred capital headings.", tags: ["agreement", "legal", "terms"] }, { body: "baskerville", heading: "baskerville", size: 13, lineHeight: 1.7, accent: "#111827", h1: "center", h2: "caps", quote: "italic", table: "lines", margin: 22 }),
  s({ id: "executive-summary", name: "Executive summary", group: msg("Business"), description: "Work Sans with an amber accent and boxed call-outs.", tags: ["summary", "board"] }, { body: "work-sans", heading: "work-sans", accent: "#b45309", h1: "rule", h2: "accent", quote: "box", soft: "#fffbeb", table: "zebra" }),
  s({ id: "readme", name: "Project README", group: msg("Docs"), description: "System sans with JetBrains Mono code, built for READMEs.", tags: ["github", "open source"] }, { mono: "jetbrains-mono", size: 14, soft: "#f3f4f6", preBg: "#f3f4f6" }),
  s({ id: "api-reference", name: "API reference", group: msg("Docs"), description: "Plex Sans with dark code blocks for endpoints and examples.", tags: ["api", "developer"] }, { body: "plex-sans", heading: "plex-sans", mono: "plex-mono", accent: "#0369a1", h1: "bar", h2: "rule", soft: "#e0f2fe", preBg: "#0f172a", preInk: "#e2e8f0", table: "zebra" }),
  s({ id: "handbook", name: "Team handbook", group: msg("Docs"), description: "Source Serif text with Inter headings in blue.", tags: ["wiki", "policy", "onboarding"] }, { body: "source-serif", heading: "inter", size: 14.5, accent: "#1d4ed8", h1: "rule", h2: "accent", quote: "box", soft: "#eff6ff", width: 760 }),
  s({ id: "release-notes", name: "Release notes", group: msg("Docs"), description: "Green accents for changelogs and version notes.", tags: ["changelog", "version"] }, { accent: "#15803d", h1: "plain", h2: "accent", soft: "#f0fdf4", preBg: "#f0fdf4" }),
  s({ id: "mono", name: "Minimal mono", group: msg("Docs"), description: "Everything in IBM Plex Mono, like a terminal printout.", tags: ["monospace", "plain"] }, { body: "plex-mono", heading: "plex-mono", mono: "plex-mono", size: 12.5, accent: "#111827", h1: "plain", h2: "plain", table: "lines" }),
  s({ id: "manuscript", name: "Manuscript", group: msg("Writing"), description: "EB Garamond with centred chapter titles.", tags: ["book", "novel", "chapter"] }, { body: "garamond", heading: "garamond", size: 15.5, lineHeight: 1.75, accent: "#7c2d12", h1: "center", h2: "plain", quote: "italic", width: 700, margin: 24 }),
  s({ id: "essay", name: "Longform essay", group: msg("Writing"), description: "Newsreader text with Playfair Display headings.", tags: ["article", "blog"] }, { body: "newsreader", heading: "playfair", size: 15.5, lineHeight: 1.7, accent: "#9f1239", h1: "center", h2: "plain", quote: "italic", width: 700 }),
  s({ id: "newsletter", name: "Newsletter", group: msg("Writing"), description: "Fraunces headings over Lora text with an orange band.", tags: ["email", "digest"] }, { body: "lora", heading: "fraunces", accent: "#c2410c", h1: "band", h2: "accent", quote: "box", soft: "#fff7ed", table: "zebra" }),
  s({ id: "academic", name: "Academic paper", group: msg("Academic"), description: "Times-style serif, centred title, ruled tables.", tags: ["essay", "assignment", "paper"] }, { body: "system-serif", heading: "system-serif", size: 14, lineHeight: 1.8, accent: "#111827", h1: "center", h2: "plain", quote: "italic", table: "lines", margin: 25 }),
  s({ id: "thesis", name: "Thesis", group: msg("Academic"), description: "Crimson Pro with capital chapter titles and wide margins.", tags: ["dissertation", "chapter"] }, { body: "crimson", heading: "crimson", size: 15, lineHeight: 1.75, accent: "#1e3a8a", h1: "caps", h2: "plain", quote: "italic", table: "lines", margin: 28 }),
  s({ id: "lab-report", name: "Lab report", group: msg("Academic"), description: "Plex Sans with green headings and gridded data tables.", tags: ["science", "experiment"] }, { body: "plex-sans", heading: "plex-sans", accent: "#047857", h1: "rule", h2: "accent", table: "zebra", soft: "#ecfdf5" }),
  s({ id: "lecture-notes", name: "Lecture notes", group: msg("Academic"), description: "Noto Sans with a blue side bar, easy to annotate.", tags: ["class", "study"] }, { body: "noto", heading: "noto", accent: "#2563eb", h1: "bar", h2: "accent", quote: "box", soft: "#eff6ff", margin: 20 }),
  s({ id: "recipe", name: "Recipe", group: msg("Personal"), description: "Merriweather headings, Lora text, warm orange accents.", tags: ["cooking", "food"] }, { body: "lora", heading: "merriweather", accent: "#c2410c", h1: "center", h2: "accent", quote: "box", soft: "#fff7ed", table: "lines" }),
  s({ id: "travel", name: "Travel plan", group: msg("Personal"), description: "Space Grotesk headings in a teal band for itineraries.", tags: ["itinerary", "trip"] }, { body: "dm-sans", heading: "space-grotesk", accent: "#0e7490", h1: "band", h2: "accent", table: "zebra", soft: "#ecfeff" }),
  s({ id: "large-print", name: "Large print", group: msg("Personal"), description: "Big, high-contrast text with clear spacing.", tags: ["accessible", "low vision"] }, { size: 19, lineHeight: 1.6, accent: "#111827", ink: "#111111", h2: "plain" }),
  s({ id: "night", name: "Night", group: msg("Personal"), description: "Light text on a dark page, printed edge to edge.", tags: ["dark"] }, { ink: "#e5e7eb", muted: "#aab4c3", paper: "#111827", accent: "#93c5fd", soft: "#1f2937", preBg: "#0b1220", preInk: "#e5e7eb", h1: "rule", h2: "accent" }),
];

export const MD_STYLE_BY_ID = Object.fromEntries(MD_STYLES.map((st) => [st.id, st])) as Record<string, MdStyle>;

/** Library fonts a style uses (for @font-face). */
export const mdStyleFonts = (st: MdStyle) => [st.body, st.heading, st.mono].filter((f): f is PageFontKey => !(f in SYSTEM));

/** CSS for a style, appended after the base Markdown CSS. */
export function mdStyleCss(id: string): string {
  const st = MD_STYLE_BY_ID[id] ?? MD_STYLES[0];
  const a = st.accent;
  const line = `color-mix(in srgb,${a} 30%,${st.paper})`;
  const h1: Record<MdH1, string> = {
    rule: `h1{padding-bottom:.3em;border-bottom:2px solid ${line}}`,
    plain: ``,
    band: `h1{background:${a};color:${onColor(a)};padding:.45em .65em;border-radius:4px}`,
    center: `h1{text-align:center}h1::after{content:"";display:block;width:3em;height:2px;background:${a};margin:.5em auto 0}`,
    caps: `h1{text-transform:uppercase;letter-spacing:.08em;font-size:1.6em}`,
    bar: `h1{border-left:.28em solid ${a};padding-left:.55em}`,
  };
  const h2: Record<MdH2, string> = {
    rule: `h2{padding-bottom:.3em;border-bottom:1px solid ${line}}`,
    plain: ``,
    accent: `h2{color:${a}}`,
    caps: `h2{text-transform:uppercase;letter-spacing:.1em;font-size:1.05em;color:${a};padding-bottom:.25em;border-bottom:1px solid ${line}}`,
  };
  const quote = {
    bar: `blockquote{border-left:.25em solid ${line};color:${st.muted}}`,
    italic: `blockquote{border:0;padding-left:1.5em;font-style:italic;color:${st.muted}}`,
    box: `blockquote{border:0;border-left:.25em solid ${a};background:${st.soft};padding:.6em 1em;border-radius:0 6px 6px 0;color:${st.ink}}`,
  }[st.quote];
  const table = {
    grid: `th,td{border:1px solid ${line}}th{background:${st.soft}}tr:nth-child(2n) td{background:transparent}`,
    lines: `th,td{border:0;border-bottom:1px solid ${line}}th{background:transparent;border-bottom:2px solid ${a}}tr:nth-child(2n) td{background:transparent}`,
    zebra: `th,td{border:1px solid ${line}}th{background:${a};color:${onColor(a)}}tr:nth-child(2n) td{background:${st.soft}}`,
  }[st.table];
  return [
    fontFaceCss(mdStyleFonts(st)),
    `html{background:${st.paper}}`,
    `body{font-family:${mdFontStack(st.body)};font-size:${st.size}px;line-height:${st.lineHeight};color:${st.ink};background:${st.paper};max-width:${st.width}px;margin:0 auto}`,
    `h1,h2,h3,h4,h5,h6{font-family:${mdFontStack(st.heading)};color:${st.ink}}h1,h2{border:0;padding-bottom:0}h6{color:${st.muted}}`,
    h1[st.h1],
    h2[st.h2],
    `a{color:${a}}code{font-family:${mdFontStack(st.mono)};background:${st.soft};color:${st.ink}}pre{background:${st.preBg};color:${st.preInk}}pre code{color:inherit}`,
    `hr{background:${line}}del{color:${st.muted}}`,
    quote,
    table,
    `@media print{html,body{-webkit-print-color-adjust:exact;print-color-adjust:exact}a{color:${a}}}`,
  ].join("");
}
