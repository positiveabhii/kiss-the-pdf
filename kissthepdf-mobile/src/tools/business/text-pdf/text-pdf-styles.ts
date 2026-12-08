// @mobile-adapted copy of kissthepdf-web/src/features/tools/text/text-pdf-styles.ts (source sha256 d997f0a0250e). Only change: "pdf-lib" is imported as "@cantoo/pdf-lib".
// Not covered by scripts/sync-from-web.mjs yet; re-copy by hand if the web original changes.
/**
 * Page-style templates for Text to PDF. Each one is a full set of page
 * settings (font, size, spacing, margins, colours, header, footer, rules) that
 * changes the PDF pdf-lib draws. Applying a style keeps the user's text,
 * title and orientation.
 */

import { DEFAULT_TEXT_PDF, type TextPdfOptions } from "./text-pdf";

export type TextPdfStyleOptions = Omit<TextPdfOptions, "title" | "landscape">;

export type TextPdfStyle = {
  id: string;
  name: string;
  group: string;
  description: string;
  tags?: string[];
  options: TextPdfStyleOptions;
};

const BASE: TextPdfStyleOptions = Object.fromEntries(Object.entries(DEFAULT_TEXT_PDF).filter(([k]) => k !== "title" && k !== "landscape")) as TextPdfStyleOptions;
const style = (meta: Omit<TextPdfStyle, "options">, o: Partial<TextPdfStyleOptions> = {}): TextPdfStyle => ({ ...meta, options: { ...BASE, ...o } });

export const TEXT_PDF_STYLES: TextPdfStyle[] = [
  style({ id: "everyday", name: "Everyday", group: "Everyday", description: "Neutral Noto Sans pages for notes and anything multilingual." }, {}),
  style({ id: "minimal", name: "Minimal", group: "Everyday", description: "Quiet Helvetica, wide margins, small page numbers." }, { font: "helvetica", fontSize: 10, lineHeight: 1.5, margin: 25, accent: "#6b7280" }),
  style({ id: "office-memo", name: "Office memo", group: "Business", description: "Bold title over a blue rule, page X of Y in the corner.", tags: ["memo", "internal"] }, { font: "helvetica", fontSize: 11, lineHeight: 1.45, margin: 22, header: "rule", footer: "page-of", accent: "#1d4ed8" }),
  style({ id: "business-report", name: "Business report", group: "Business", description: "Navy title band and Inter body for reports and updates.", tags: ["report", "quarterly"] }, { font: "inter", fontSize: 10.5, lineHeight: 1.5, margin: 20, header: "band", footer: "page-of", accent: "#1e3a8a" }),
  style({ id: "executive-brief", name: "Executive brief", group: "Business", description: "Roomy IBM Plex Sans with a teal rule for one-page summaries.", tags: ["summary", "board"] }, { font: "plex-sans", fontSize: 11, lineHeight: 1.55, margin: 25, header: "rule", footer: "right", accent: "#0f766e" }),
  style({ id: "meeting-minutes", name: "Meeting minutes", group: "Business", description: "Compact Work Sans under a charcoal band, easy to scan.", tags: ["minutes", "agenda"] }, { font: "work-sans", fontSize: 10.5, lineHeight: 1.45, margin: 18, header: "band", footer: "page-of", accent: "#374151" }),
  style({ id: "client-proposal", name: "Client proposal", group: "Business", description: "DM Sans with a violet title band for proposals and quotes.", tags: ["proposal", "quote", "pitch"] }, { font: "dm-sans", fontSize: 11, lineHeight: 1.55, margin: 22, header: "band", footer: "page-of", accent: "#6d28d9" }),
  style({ id: "formal-letter", name: "Formal letter", group: "Business", description: "Libre Baskerville with a centred title, ideal for letters.", tags: ["letter", "cover letter"] }, { font: "baskerville", fontSize: 11, lineHeight: 1.55, margin: 25, header: "center", footer: "dash", accent: "#7f1d1d" }),
  style({ id: "manuscript", name: "Standard manuscript", group: "Writing", description: "Courier 12, double spaced, 1 inch margins, indented paragraphs.", tags: ["submission", "novel", "agent"] }, { font: "courier", fontSize: 12, lineHeight: 2, margin: 25.4, footer: "right", indent: 5, accent: "#4b5563" }),
  style({ id: "novel-draft", name: "Novel draft", group: "Writing", description: "EB Garamond on warm paper with a centred running title.", tags: ["book", "fiction"] }, { font: "garamond", fontSize: 12, lineHeight: 1.6, margin: 24, header: "center", footer: "dash", indent: 4, paper: "#fffbf2", ink: "#2b2118", accent: "#92400e" }),
  style({ id: "literary", name: "Literary serif", group: "Writing", description: "Newsreader with a deep red rule for essays and stories.", tags: ["essay", "story"] }, { font: "newsreader", fontSize: 11.5, lineHeight: 1.6, margin: 24, header: "rule", footer: "dash", indent: 3, accent: "#9f1239" }),
  style({ id: "poetry", name: "Poetry", group: "Writing", description: "Lora with generous margins that let lines breathe.", tags: ["poems", "lyrics"] }, { font: "lora", fontSize: 13, lineHeight: 1.7, margin: 32, header: "center", footer: "dash", accent: "#1f2937" }),
  style({ id: "typewriter", name: "Typewriter", group: "Writing", description: "Courier on cream paper, like a typed page.", tags: ["vintage", "draft"] }, { font: "courier", fontSize: 11, lineHeight: 1.5, margin: 22, paper: "#f8f4e8", ink: "#222222", accent: "#5b4636" }),
  style({ id: "script", name: "Script and dialogue", group: "Writing", description: "Courier with tight spacing and numbered pages for scripts.", tags: ["screenplay", "play", "dialogue"] }, { font: "courier", fontSize: 12, lineHeight: 1.2, margin: 25, header: "rule", footer: "right", accent: "#111827" }),
  style({ id: "academic", name: "Academic paper", group: "Academic", description: "Times 12, double spaced, 1 inch margins, centred title.", tags: ["essay", "assignment", "apa", "mla"] }, { font: "times", fontSize: 12, lineHeight: 2, margin: 25.4, header: "center", footer: "right", indent: 4, accent: "#111827" }),
  style({ id: "thesis", name: "Thesis chapter", group: "Academic", description: "Source Serif with a blue rule and 30 mm binding margins.", tags: ["dissertation", "chapter"] }, { font: "source-serif", fontSize: 11.5, lineHeight: 1.8, margin: 30, header: "rule", footer: "page-of", indent: 4, accent: "#1e40af" }),
  style({ id: "lecture-notes", name: "Lecture notes", group: "Academic", description: "Ruled lines and a margin rule in blue, like a lined pad.", tags: ["notes", "class"] }, { font: "noto", fontSize: 11, lineHeight: 1.9, margin: 18, ruled: true, marginRule: true, accent: "#2563eb" }),
  style({ id: "revision-sheet", name: "Revision sheet", group: "Academic", description: "Lora under a green band for study guides and handouts.", tags: ["study", "handout"] }, { font: "lora", fontSize: 11, lineHeight: 1.6, margin: 18, header: "band", footer: "page-of", accent: "#047857" }),
  style({ id: "notebook", name: "Ruled notebook", group: "Personal", description: "Wide-ruled lines with a rose margin rule.", tags: ["lined", "journal"] }, { font: "noto", fontSize: 11.5, lineHeight: 2.1, margin: 16, ruled: true, marginRule: true, accent: "#be123c" }),
  style({ id: "journal", name: "Journal", group: "Personal", description: "Fraunces on warm paper with a centred date or title.", tags: ["diary"] }, { font: "fraunces", fontSize: 11.5, lineHeight: 1.7, margin: 22, header: "center", footer: "dash", paper: "#fdf8ef", ink: "#2a2420", accent: "#8a5a2b" }),
  style({ id: "recipe-card", name: "Recipe card", group: "Personal", description: "A5 pages with an orange band, sized for the kitchen.", tags: ["cooking", "kitchen"] }, { size: "a5", font: "merriweather", fontSize: 10.5, lineHeight: 1.6, margin: 16, header: "band", accent: "#c2410c" }),
  style({ id: "personal-letter", name: "Personal letter", group: "Personal", description: "Playfair Display, roomy lines, no page numbers.", tags: ["letter", "note"] }, { font: "playfair", fontSize: 12, lineHeight: 1.7, margin: 26, header: "center", pageNumbers: false, accent: "#9d174d" }),
  style({ id: "pocket-booklet", name: "Pocket booklet", group: "Personal", description: "A5 Garamond pages, compact and bookish.", tags: ["zine", "booklet"] }, { size: "a5", font: "garamond", fontSize: 10.5, lineHeight: 1.45, margin: 14, header: "center", footer: "dash", accent: "#374151" }),
  style({ id: "code-listing", name: "Code listing", group: "Technical", description: "JetBrains Mono with line numbers for source code.", tags: ["code", "source", "program"] }, { font: "jetbrains-mono", fontSize: 9, lineHeight: 1.45, margin: 14, header: "rule", footer: "page-of", lineNumbers: true, accent: "#0369a1" }),
  style({ id: "server-log", name: "Server log", group: "Technical", description: "Small JetBrains Mono with line numbers for logs and output.", tags: ["log", "terminal"] }, { font: "jetbrains-mono", fontSize: 8, lineHeight: 1.3, margin: 12, header: "band", footer: "page-of", lineNumbers: true, accent: "#111827" }),
  style({ id: "technical-spec", name: "Technical spec", group: "Technical", description: "Work Sans in a framed page with a magenta rule.", tags: ["spec", "requirements"] }, { font: "work-sans", fontSize: 10.5, lineHeight: 1.5, margin: 20, header: "rule", footer: "page-of", frame: true, accent: "#a21caf" }),
  style({ id: "legal-pleading", name: "Numbered legal draft", group: "Technical", description: "Times, double spaced, numbered lines and a margin rule.", tags: ["contract", "transcript", "legal"] }, { font: "times", fontSize: 12, lineHeight: 2, margin: 25.4, header: "center", footer: "page-of", lineNumbers: true, marginRule: true, accent: "#111827" }),
  style({ id: "bordered-handout", name: "Bordered handout", group: "Print", description: "Roboto Slab inside a teal frame for notices and handouts.", tags: ["notice", "flyer"] }, { font: "roboto-slab", fontSize: 11, lineHeight: 1.55, margin: 22, header: "center", frame: true, accent: "#0f766e" }),
  style({ id: "large-print", name: "Large print", group: "Print", description: "16 pt Noto Sans with clear spacing for easier reading.", tags: ["accessible", "low vision"] }, { font: "noto", fontSize: 16, lineHeight: 1.6, margin: 20, header: "rule", footer: "page-of", accent: "#111827" }),
  style({ id: "speaker-script", name: "Speaker script", group: "Print", description: "20 pt Inter for reading aloud at a lectern.", tags: ["speech", "teleprompter"] }, { font: "inter", fontSize: 20, lineHeight: 1.5, margin: 22, header: "band", footer: "right", accent: "#111827" }),
  style({ id: "night-reading", name: "Night reading", group: "Print", description: "Light text on a dark page for screen reading.", tags: ["dark"] }, { font: "noto", fontSize: 11.5, lineHeight: 1.6, margin: 20, header: "rule", paper: "#111827", ink: "#e5e7eb", accent: "#93c5fd" }),
];

export const TEXT_PDF_STYLE_BY_ID = Object.fromEntries(TEXT_PDF_STYLES.map((s) => [s.id, s])) as Record<string, TextPdfStyle>;

/** Apply a style while keeping the user's title and orientation. */
export const applyTextPdfStyle = (current: TextPdfOptions, s: TextPdfStyle): TextPdfOptions => ({ ...s.options, title: current.title, landscape: current.landscape });

/** The style whose settings match the current options exactly, if any. */
export function matchTextPdfStyle(o: TextPdfOptions): string | undefined {
  return TEXT_PDF_STYLES.find((s) => (Object.keys(s.options) as (keyof TextPdfStyleOptions)[]).every((k) => s.options[k] === o[k]))?.id;
}
