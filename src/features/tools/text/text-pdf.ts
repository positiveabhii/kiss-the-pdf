/** Build a text PDF with pdf-lib (loaded on demand). Fonts are fetched from the site itself. */

import { PAGE_SIZES, layout, paginate, type PageSize } from "./pdf-layout";

export type PdfFont = "noto" | "courier" | "times" | "helvetica";

export const PDF_FONTS: { value: PdfFont; label: string }[] = [
  { value: "noto", label: "Noto Sans (most languages)" },
  { value: "courier", label: "Courier (monospace)" },
  { value: "times", label: "Times (serif)" },
  { value: "helvetica", label: "Helvetica" },
];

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
};

export const DEFAULT_TEXT_PDF: TextPdfOptions = { size: "a4", landscape: false, margin: 20, fontSize: 11, lineHeight: 1.4, font: "noto", title: "", pageNumbers: true, lineNumbers: false };

const MM = 72 / 25.4;
/**
 * Scripts that need complex shaping (Indic, Arabic, Thai, Myanmar, Khmer,
 * Tibetan…). pdf-lib can't shape them correctly, so they are reported as
 * unsupported rather than drawn as broken letters.
 */
const COMPLEX = /[\u0590-\u08FF\u0900-\u0DFF\u0E00-\u0FFF\u1000-\u109F\u1780-\u17FF\u1800-\u18AF\uA8E0-\uA8FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;
let notoCache: Promise<ArrayBuffer> | null = null;

export type TextPdfResult = { bytes: Uint8Array; pages: number; replaced: number; missing: string[] };

/** `noto` lets tests pass the font bytes instead of fetching them. */
export async function buildTextPdf(text: string, o: TextPdfOptions, noto?: ArrayBuffer | Uint8Array): Promise<TextPdfResult> {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const doc = await PDFDocument.create();
  doc.setTitle(o.title || "Text document");
  doc.setCreator("KissThePDF Text to PDF");
  doc.setProducer("KissThePDF");

  let font;
  if (o.font === "noto") {
    const fontkit = (await import("@pdf-lib/fontkit")).default;
    doc.registerFontkit(fontkit);
    if (!noto)
      notoCache ??= fetch("/fonts/NotoSans-Regular.ttf").then((r) => {
        if (!r.ok) throw new Error("The font file couldn't be loaded. Check your connection and try again.");
        return r.arrayBuffer();
      });
    // Full font, not a subset: pdf-lib subsetting needs regeneratorRuntime and drops glyphs in Apple Preview.
    font = await doc.embedFont(noto ?? (await notoCache!), { subset: false });
  } else {
    font = await doc.embedFont(o.font === "courier" ? StandardFonts.Courier : o.font === "times" ? StandardFonts.TimesRoman : StandardFonts.Helvetica);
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

  const base = PAGE_SIZES[o.size];
  const [pw, ph] = o.landscape ? [base.h, base.w] : [base.w, base.h];
  const margin = Math.max(5, Math.min(60, o.margin)) * MM;
  const size = Math.max(6, Math.min(36, o.fontSize));
  const lh = size * Math.max(1, Math.min(3, o.lineHeight));
  const headerH = o.title ? size * 2.2 : 0;
  const footerH = o.pageNumbers ? size * 2 : 0;
  const totalLines = clean.split("\n").length;
  const gutter = o.lineNumbers ? font.widthOfTextAtSize(String(totalLines), size * 0.8) + size : 0;
  const textW = pw - margin * 2 - gutter;
  const width = (s: string) => font.widthOfTextAtSize(s, size);
  const lines = layout(clean, textW, width);
  const perPage = Math.max(1, Math.floor((ph - margin * 2 - headerH - footerH) / lh));
  const pages = paginate(lines, perPage);
  const ink = rgb(0.1, 0.1, 0.12);
  const muted = rgb(0.45, 0.45, 0.5);

  pages.forEach((pageLines, p) => {
    const page = doc.addPage([pw, ph]);
    let y = ph - margin;
    if (o.title) {
      page.drawText(sanitizeFor(o.title, supported), { x: margin, y: y - size, size: size * 1.05, font, color: muted });
      y -= headerH;
    }
    for (const line of pageLines) {
      y -= lh;
      if (o.lineNumbers && line.source) {
        const n = String(line.source);
        page.drawText(n, { x: margin + gutter - size - font.widthOfTextAtSize(n, size * 0.8), y, size: size * 0.8, font, color: muted });
      }
      if (line.text) page.drawText(line.text, { x: margin + gutter, y, size, font, color: ink });
    }
    if (o.pageNumbers) {
      const label = `${p + 1} / ${pages.length}`;
      page.drawText(label, { x: pw / 2 - font.widthOfTextAtSize(label, size * 0.8) / 2, y: margin - size * 0.4, size: size * 0.8, font, color: muted });
    }
  });

  return { bytes: await doc.save(), pages: pages.length, replaced, missing: [...missing].slice(0, 20) };
}

const sanitizeFor = (s: string, supported: Set<number>) => Array.from(s, (c) => (supported.has(c.codePointAt(0)!) ? c : "")).join("");
