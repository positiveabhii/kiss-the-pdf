// @mobile-adapted copy of kissthepdf-web/src/features/tools/text/text-pdf.ts (source sha256 3fe4a66d17ce). Only change: "pdf-lib" is imported as "@cantoo/pdf-lib".
// Not covered by scripts/sync-from-web.mjs yet; re-copy by hand if the web original changes.
/** Build a text PDF with pdf-lib (loaded on demand). Fonts are fetched from the site itself. */

import { PAGE_SIZES, layout, paginate, type PageSize } from "./pdf-layout";
import { PAGE_FONTS, PAGE_FONT_KEYS, contrastRatio, hexToRgb01, onColor, type PageFontKey } from "./page-fonts";

export { onColor };

export type PdfFont = PageFontKey;

/** Library fonts whose glyph data the bundled fontkit can't read; they're used for print CSS only. */
export const PDF_UNSUPPORTED_FONTS: ReadonlySet<PdfFont> = new Set<PdfFont>(["crimson", "space-grotesk", "plex-mono"]);

export const PDF_FONTS: { value: PdfFont; label: string }[] = PAGE_FONT_KEYS.filter((k) => !PDF_UNSUPPORTED_FONTS.has(k)).map((k) => ({ value: k, label: PAGE_FONTS[k].label }));

export type PdfHeader = "plain" | "rule" | "band" | "center";
export type PdfFooter = "center" | "right" | "page-of" | "dash";

export type TextPdfOptions = {
  size: PageSize;
  landscape: boolean;
  /** Margin in millimetres. */
  margin: number;
  fontSize: number;
  /** Line height as a multiple of the font size. */
  lineHeight: number;
  font: PdfFont;
  title: string;
  pageNumbers: boolean;
  lineNumbers: boolean;
  // --- Page style (set by the page-style templates) ---
  /** Body text colour, #rrggbb. */
  ink: string;
  /** Page colour, #rrggbb. */
  paper: string;
  /** Accent for the header, rules and page numbers, #rrggbb. */
  accent: string;
  /** How the title is drawn at the top of each page. */
  header: PdfHeader;
  /** How page numbers are written. */
  footer: PdfFooter;
  /** Notebook rules under every line. */
  ruled: boolean;
  /** A vertical rule left of the text (notebook or legal margin). */
  marginRule: boolean;
  /** A thin border around the page. */
  frame: boolean;
  /** First-line indent for paragraphs, in spaces (0 = none). */
  indent: number;
  /** Title in capitals. */
  upperTitle: boolean;
};

export const DEFAULT_TEXT_PDF: TextPdfOptions = {
  size: "a4",
  landscape: false,
  margin: 20,
  fontSize: 11,
  lineHeight: 1.4,
  font: "noto",
  title: "",
  pageNumbers: true,
  lineNumbers: false,
  ink: "#1a1a1f",
  paper: "#ffffff",
  accent: "#6b6b78",
  header: "plain",
  footer: "center",
  ruled: false,
  marginRule: false,
  frame: false,
  indent: 0,
  upperTitle: false,
};

/** Page-number text for a footer style. */
export function footerLabel(style: PdfFooter, page: number, total: number): string {
  if (style === "page-of") return `Page ${page} of ${total}`;
  if (style === "dash") return `- ${page} -`;
  if (style === "right") return String(page);
  return `${page} / ${total}`;
}


/** Indent the first line of every paragraph (a non-empty line after a blank line or at the start). */
export function indentParagraphs(text: string, spaces: number): string {
  if (spaces <= 0) return text;
  const pad = " ".repeat(Math.min(12, Math.round(spaces)));
  return text
    .split("\n")
    .map((l) => (l.trim() && !/^\s/.test(l) ? pad + l : l))
    .join("\n");
}

type FontSource = ArrayBuffer | Uint8Array | ((url: string) => Promise<ArrayBuffer | Uint8Array>);
const fontCache = new Map<string, Promise<ArrayBuffer>>();
function fetchFont(url: string): Promise<ArrayBuffer> {
  let p = fontCache.get(url);
  if (!p) {
    p = fetch(url).then((r) => {
      if (!r.ok) throw new Error("The font file couldn't be loaded. Check your connection and try again.");
      return r.arrayBuffer();
    });
    p.catch(() => fontCache.delete(url));
    fontCache.set(url, p);
  }
  return p;
}

const MM = 72 / 25.4;
/**
 * Scripts that need complex shaping (Indic, Arabic, Thai, Myanmar, Khmer,
 * Tibetan…). pdf-lib can't shape them correctly, so they are reported as
 * unsupported rather than drawn as broken letters.
 */
const COMPLEX = /[\u0590-\u08FF\u0900-\u0DFF\u0E00-\u0FFF\u1000-\u109F\u1780-\u17FF\u1800-\u18AF\uA8E0-\uA8FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;

export type TextPdfResult = { bytes: Uint8Array; pages: number; replaced: number; missing: string[] };

/**
 * `fonts` lets tests pass font bytes (used for every file font) or a loader,
 * instead of fetching from the site.
 */
export async function buildTextPdf(text: string, opts: TextPdfOptions, fonts?: FontSource): Promise<TextPdfResult> {
  const o: TextPdfOptions = { ...DEFAULT_TEXT_PDF, ...opts };
  const { PDFDocument, rgb } = await import("@cantoo/pdf-lib");
  const doc = await PDFDocument.create();
  doc.setTitle(o.title || "Text document");
  doc.setCreator("KissThePDF Text to PDF");
  doc.setProducer("KissThePDF");

  const spec = PAGE_FONTS[o.font] ?? PAGE_FONTS.noto;
  const decorated = !!o.title && o.header !== "plain";
  const load = async (url: string) => (typeof fonts === "function" ? fonts(url) : fonts ?? fetchFont(url));
  let font;
  let bold;
  if (spec.files) {
    const fontkit = (await import("@pdf-lib/fontkit")).default;
    doc.registerFontkit(fontkit);
    // Full font, not a subset: pdf-lib subsetting needs regeneratorRuntime and drops glyphs in Apple Preview.
    font = await doc.embedFont(await load(spec.files.regular), { subset: false });
    bold = decorated ? await doc.embedFont(await load(spec.files.bold), { subset: false }) : font;
  } else {
    const std = spec.standard!;
    font = await doc.embedFont(std.regular);
    bold = decorated ? await doc.embedFont(std.bold) : font;
  }

  // Replace characters the font can't draw, and report them.
  const supported = new Set(font.getCharacterSet());
  const missing = new Set<string>();
  let replaced = 0;
  const clean = Array.from(text.replace(/\r\n?/g, "\n"), (ch) => {
    if (ch === "\n" || ch === "\t") return ch;
    const cp = ch.codePointAt(0)!;
    if (supported.has(cp) && !COMPLEX.test(ch)) return ch;
    if (/[​-‍﻿­]/.test(ch)) return "";
    if (/\s/.test(ch)) return " ";
    missing.add(ch);
    replaced++;
    return supported.has(0x3f) ? "?" : "";
  }).join("");

  const color = (hex: string) => rgb(...hexToRgb01(hex));
  const ink = color(o.ink);
  const paper = color(o.paper);
  const accent = color(o.accent);
  const softText = contrastRatio(o.accent, o.paper) >= 4.5 ? accent : ink;

  const base = PAGE_SIZES[o.size];
  const [pw, ph] = o.landscape ? [base.h, base.w] : [base.w, base.h];
  const margin = Math.max(5, Math.min(60, o.margin)) * MM;
  const size = Math.max(6, Math.min(36, o.fontSize));
  const lh = size * Math.max(1, Math.min(3, o.lineHeight));
  const headerH = o.title ? size * (o.header === "plain" ? 2.2 : 3) : 0;
  const footerH = o.pageNumbers ? size * 2 : 0;
  const body = indentParagraphs(clean, o.indent);
  const totalLines = body.split("\n").length;
  const gutter = o.lineNumbers ? font.widthOfTextAtSize(String(totalLines), size * 0.8) + size : 0;
  const textW = pw - margin * 2 - gutter;
  const width = (s: string) => font.widthOfTextAtSize(s, size);
  const lines = layout(body, textW, width);
  const perPage = Math.max(1, Math.floor((ph - margin * 2 - headerH - footerH) / lh));
  const pages = paginate(lines, perPage);
  const boldSupported = new Set(bold.getCharacterSet());
  const titleText = o.title ? sanitizeFor(o.upperTitle ? o.title.toUpperCase() : o.title, decorated ? boldSupported : supported) : "";
  const titleSize = size * (o.header === "plain" ? 1.05 : 1.2);

  pages.forEach((pageLines, p) => {
    const page = doc.addPage([pw, ph]);
    if (o.paper.toLowerCase() !== "#ffffff") page.drawRectangle({ x: 0, y: 0, width: pw, height: ph, color: paper });
    if (o.frame) {
      const inset = margin * 0.45;
      page.drawRectangle({ x: inset, y: inset, width: pw - inset * 2, height: ph - inset * 2, borderColor: accent, borderWidth: 0.8 });
    }
    let y = ph - margin;
    if (o.title) {
      const tw = (decorated ? bold : font).widthOfTextAtSize(titleText, titleSize);
      if (o.header === "band") {
        const bandBottom = y - size * 1.9;
        page.drawRectangle({ x: 0, y: bandBottom, width: pw, height: ph - bandBottom, color: accent });
        page.drawText(titleText, { x: margin, y: y - titleSize, size: titleSize, font: bold, color: color(onColor(o.accent)) });
      } else if (o.header === "rule") {
        page.drawText(titleText, { x: margin, y: y - titleSize, size: titleSize, font: bold, color: ink });
        page.drawLine({ start: { x: margin, y: y - titleSize - size * 0.7 }, end: { x: pw - margin, y: y - titleSize - size * 0.7 }, thickness: 1.2, color: accent });
      } else if (o.header === "center") {
        page.drawText(titleText, { x: pw / 2 - tw / 2, y: y - titleSize, size: titleSize, font: bold, color: softText });
        page.drawLine({ start: { x: pw / 2 - size * 2, y: y - titleSize - size * 0.7 }, end: { x: pw / 2 + size * 2, y: y - titleSize - size * 0.7 }, thickness: 1, color: accent });
      } else {
        page.drawText(titleText, { x: margin, y: y - size, size: titleSize, font, color: softText });
      }
      y -= headerH;
    }
    if (o.ruled) {
      for (let i = 1; i <= perPage; i++) {
        const ly = y - i * lh - size * 0.3;
        page.drawLine({ start: { x: margin, y: ly }, end: { x: pw - margin, y: ly }, thickness: 0.5, color: accent, opacity: 0.35 });
      }
    }
    if (o.marginRule) {
      const mx = margin + gutter - size * 0.6;
      page.drawLine({ start: { x: mx, y: ph }, end: { x: mx, y: 0 }, thickness: 0.8, color: accent, opacity: 0.7 });
    }
    for (const line of pageLines) {
      y -= lh;
      if (o.lineNumbers && line.source) {
        const n = String(line.source);
        page.drawText(n, { x: margin + gutter - size - font.widthOfTextAtSize(n, size * 0.8), y, size: size * 0.8, font, color: softText });
      }
      if (line.text) page.drawText(line.text, { x: margin + gutter, y, size, font, color: ink });
    }
    if (o.pageNumbers) {
      const label = footerLabel(o.footer, p + 1, pages.length);
      const lw = font.widthOfTextAtSize(label, size * 0.8);
      const x = o.footer === "right" || o.footer === "page-of" ? pw - margin - lw : pw / 2 - lw / 2;
      page.drawText(label, { x, y: margin - size * 0.4, size: size * 0.8, font, color: softText });
    }
  });

  return { bytes: await doc.save(), pages: pages.length, replaced, missing: [...missing].slice(0, 20) };
}

const sanitizeFor = (s: string, supported: Set<number>) => Array.from(s, (c) => (supported.has(c.codePointAt(0)!) ? c : "")).join("");
