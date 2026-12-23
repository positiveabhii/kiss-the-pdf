import { msg } from "@/i18n/msg";
/**
 * CSV → PDF report, the DOM-free part: column widths, cell wrapping, page
 * breaks and drawing with pdf-lib (loaded on demand). Text is real PDF text,
 * so it can be selected, searched and copied from the result.
 *
 * Fonts: Noto Sans is embedded (Latin, Greek, Cyrillic, Vietnamese and more);
 * the Times and Courier styles use the PDF standard fonts, which cover
 * Western European text only. Characters a font can't draw are replaced and
 * reported, never silently dropped.
 */

export type ReportFont = "noto" | "times" | "courier";
export type Borders = "grid" | "rows" | "outer" | "none";

/** How a report looks. Set by the report-style templates; never touches the data. */
export interface ReportStyle {
  font: ReportFont;
  /** Body text size in points (fit to width may shrink it). */
  fontSize: number;
  /** Cell padding in points. */
  padding: number;
  ink: string;
  muted: string;
  paper: string;
  headBg: string;
  headInk: string;
  headUpper: boolean;
  /** Fill for every other body row, or null. */
  zebra: string | null;
  borders: Borders;
  rule: string;
  titleAlign: "left" | "center";
  titleColor: string;
  /** A full-width colour band behind the title on page 1 (uses headBg / headInk). */
  band: boolean;
  /** A thin accent line under the title. */
  accent: string | null;
}

export type PageSizeKey = "a4" | "letter" | "legal" | "a3" | "a5";

export const PAGE_SIZES_PT: Record<PageSizeKey, { label: string; w: number; h: number }> = {
  a4: { label: "A4", w: 595.28, h: 841.89 },
  letter: { label: msg("US Letter"), w: 612, h: 792 },
  legal: { label: msg("US Legal"), w: 612, h: 1008 },
  a3: { label: "A3", w: 841.89, h: 1190.55 },
  a5: { label: "A5", w: 419.53, h: 595.28 },
};

export interface CsvPdfOptions {
  title: string;
  subtitle: string;
  /** Header labels of the chosen columns (drawn when `showHeader`). */
  headers: string[];
  /** Body rows, already reduced to the chosen columns. */
  rows: string[][];
  showHeader: boolean;
  /** Per column: right-align numbers. */
  align: ("left" | "right")[];
  pageSize: PageSizeKey;
  landscape: boolean;
  /** Margin in millimetres. */
  margin: number;
  repeatHeader: boolean;
  /** Shrink the text (down to 5 pt) until every column's longest word fits the page width. */
  fitWidth: boolean;
  pageNumbers: boolean;
  style: ReportStyle;
}

export interface CsvPdfResult {
  bytes: Uint8Array;
  pages: number;
  /** Font size actually used (smaller than asked when fit to width shrank it). */
  fontSize: number;
  /** Characters replaced because the font has no glyph for them. */
  replaced: number;
  missing: string[];
  /** Cells cut because a single cell was taller than a whole page. */
  truncatedCells: number;
}

/** Most rows one report holds; past this a PDF gets unwieldy and the browser slow. */
export const MAX_PDF_ROWS = 50_000;
export const MIN_FONT_SIZE = 5;
const MM = 72 / 25.4;
/** Scripts that need shaping pdf-lib can't do (Indic, Arabic, Thai…): reported, not drawn broken. */
const COMPLEX = /[֐-ࣿऀ-෿฀-࿿က-႟ក-៿᠀-᢯꣠-ꣿיִ-﷿ﹰ-﻿]/;

export type Measure = (text: string, size: number, bold?: boolean) => number;

// ---------------------------------------------------------------- layout (pure)

/** Break text into lines no wider than `width`; words longer than a line are split by character. */
export function wrapText(text: string, width: number, size: number, measure: Measure, bold = false): string[] {
  const out: string[] = [];
  for (const para of text.split(/\r\n|\r|\n/)) {
    const words = para.split(/\s+/).filter(Boolean);
    if (!words.length) {
      out.push("");
      continue;
    }
    let line = "";
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (measure(candidate, size, bold) <= width) {
        line = candidate;
        continue;
      }
      if (line) out.push(line);
      line = "";
      if (measure(word, size, bold) <= width) {
        line = word;
        continue;
      }
      // A single word wider than the column: split it.
      let chunk = "";
      for (const ch of Array.from(word)) {
        if (chunk && measure(chunk + ch, size, bold) > width) {
          out.push(chunk);
          chunk = "";
        }
        chunk += ch;
      }
      line = chunk;
    }
    out.push(line);
  }
  // Trailing empty lines from a cell ending in a newline add nothing.
  while (out.length > 1 && out[out.length - 1] === "") out.pop();
  return out;
}

export interface ColumnPlan {
  widths: number[];
  fontSize: number;
}

/**
 * Column widths that fill `avail` points. Each column wants its natural
 * width (longest cell, capped at half the page) and needs at least its
 * longest word; space beyond the minimums goes to the columns that want it
 * most. With `fitWidth`, the font shrinks until the minimums fit.
 */
export function planColumns(headers: string[], rows: string[][], avail: number, fontSize: number, padding: number, measure: Measure, fitWidth: boolean, showHeader = true): ColumnPlan {
  const n = Math.max(headers.length, rows[0]?.length ?? 0);
  if (!n) return { widths: [], fontSize };
  const sample = rows.length > 3000 ? rows.filter((_, i) => i % Math.ceil(rows.length / 3000) === 0) : rows;
  const measureAt = (size: number) => {
    const natural = new Array<number>(n).fill(0);
    const minimum = new Array<number>(n).fill(0);
    const take = (text: string, c: number, bold: boolean) => {
      if (!text) return;
      for (const line of text.split(/\r\n|\r|\n/)) natural[c] = Math.max(natural[c], measure(line, size, bold));
      for (const w of text.split(/\s+/)) if (w) minimum[c] = Math.max(minimum[c], measure(w, size, bold));
    };
    if (showHeader) headers.forEach((h, c) => take(h, c, true));
    for (const r of sample) for (let c = 0; c < n; c++) take(r[c] ?? "", c, false);
    const floor = measure("0000", size);
    return {
      natural: natural.map((w) => Math.min(Math.max(w, floor) + padding * 2, avail * 0.5)),
      // A word longer than a third of the page is split anyway, so it doesn't set the minimum.
      minimum: minimum.map((w) => Math.min(Math.max(w, floor) + padding * 2, avail / 3)),
    };
  };

  let size = fontSize;
  let m = measureAt(size);
  const sumMin = () => m.minimum.reduce((a, b) => a + b, 0);
  if (fitWidth && sumMin() > avail) {
    for (let i = 0; i < 6 && sumMin() > avail && size > MIN_FONT_SIZE; i++) {
      size = Math.max(MIN_FONT_SIZE, Math.floor(size * (avail / sumMin()) * 10) / 10);
      m = measureAt(size);
    }
  }

  const sumNat = m.natural.reduce((a, b) => a + b, 0);
  let widths: number[];
  if (sumNat <= avail) {
    // Everything fits: share the spare width in proportion to the natural widths.
    widths = m.natural.map((w) => w + (avail - sumNat) * (w / sumNat));
  } else if (sumMin() >= avail) {
    widths = m.minimum.map((w) => (w * avail) / sumMin());
  } else {
    const spare = avail - sumMin();
    const want = m.natural.map((w, i) => Math.max(0, w - m.minimum[i]));
    const wantSum = want.reduce((a, b) => a + b, 0) || 1;
    widths = m.minimum.map((w, i) => w + spare * (want[i] / wantSum));
  }
  return { widths, fontSize: size };
}

// ---------------------------------------------------------------- fonts

type FontSource = ArrayBuffer | Uint8Array | ((url: string) => Promise<ArrayBuffer | Uint8Array>);
const fontCache = new Map<string, Promise<ArrayBuffer>>();
function fetchFont(url: string): Promise<ArrayBuffer> {
  let p = fontCache.get(url);
  if (!p) {
    p = fetch(url).then((r) => {
      if (!r.ok) throw new Error(msg("The font file couldn't be loaded. Check your connection and try again."));
      return r.arrayBuffer();
    });
    p.catch(() => fontCache.delete(url));
    fontCache.set(url, p);
  }
  return p;
}

export const NOTO_FILES = { regular: "/fonts/NotoSans-Regular.ttf", bold: "/fonts/NotoSans-Bold.ttf" };

const rgbHex = (hex: string): [number, number, number] => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  const n = m ? parseInt(m[1], 16) : 0;
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

// ---------------------------------------------------------------- build

/** Lay out and draw the report. `fonts` lets tests pass the Noto files instead of fetching them. */
export async function buildCsvPdf(opts: CsvPdfOptions, fonts?: FontSource): Promise<CsvPdfResult> {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const s = opts.style;
  const doc = await PDFDocument.create();
  doc.setTitle(opts.title || "CSV report");
  doc.setCreator("KissThePDF CSV to PDF");
  doc.setProducer("KissThePDF");

  let font;
  let bold;
  if (s.font === "noto") {
    const fontkit = (await import("@pdf-lib/fontkit")).default;
    doc.registerFontkit(fontkit);
    const load = async (url: string) => (typeof fonts === "function" ? fonts(url) : fonts ?? fetchFont(url));
    // Full fonts, not subsets: pdf-lib's subsetting drops glyphs in some viewers.
    font = await doc.embedFont(await load(NOTO_FILES.regular), { subset: false });
    bold = await doc.embedFont(await load(NOTO_FILES.bold), { subset: false });
  } else {
    const std = s.font === "times" ? [StandardFonts.TimesRoman, StandardFonts.TimesRomanBold] : [StandardFonts.Courier, StandardFonts.CourierBold];
    font = await doc.embedFont(std[0]);
    bold = await doc.embedFont(std[1]);
  }

  // Replace characters the fonts can't draw, and report them.
  const supported = new Set(font.getCharacterSet());
  const boldSupported = new Set(bold.getCharacterSet());
  const missing = new Set<string>();
  let replaced = 0;
  const clean = (text: string, isBold = false): string => {
    const set = isBold ? boldSupported : supported;
    let out = "";
    for (const ch of Array.from(text ?? "")) {
      if (ch === "\n") {
        out += ch;
        continue;
      }
      const cp = ch.codePointAt(0)!;
      if (set.has(cp) && !COMPLEX.test(ch)) out += ch;
      else if (/[​-‍﻿­]/.test(ch)) continue;
      else if (/\s/.test(ch)) out += " ";
      else {
        missing.add(ch);
        replaced++;
        out += set.has(0x3f) ? "?" : "";
      }
    }
    return out;
  };

  const base = PAGE_SIZES_PT[opts.pageSize] ?? PAGE_SIZES_PT.a4;
  const [pw, ph] = opts.landscape ? [base.h, base.w] : [base.w, base.h];
  const margin = Math.max(5, Math.min(40, opts.margin)) * MM;
  const avail = pw - margin * 2;
  const rows = opts.rows.slice(0, MAX_PDF_ROWS).map((r) => r.map((c) => clean(c ?? "")));
  const headers = opts.headers.map((h) => clean(s.headUpper ? h.toUpperCase() : h, true));
  const measure: Measure = (text, size, isBold) => (isBold ? bold : font).widthOfTextAtSize(text, size);
  const plan = planColumns(headers, rows, avail, Math.max(MIN_FONT_SIZE, Math.min(16, s.fontSize)), s.padding, measure, opts.fitWidth, opts.showHeader);
  const size = plan.fontSize;
  const lh = size * 1.25;
  const pad = s.padding;
  const ncol = plan.widths.length;
  const xs = plan.widths.reduce<number[]>((acc, w, i) => (acc.push(i ? acc[i - 1] + plan.widths[i - 1] : margin), acc), []);

  const color = (hex: string) => rgb(...rgbHex(hex));
  const ink = color(s.ink);
  const muted = color(s.muted);
  const rule = color(s.rule);
  const headInk = color(s.headInk);
  const headBg = color(s.headBg);
  const footerH = opts.pageNumbers ? size * 2.2 : 0;
  const bottom = margin + footerH;

  const cellLines = (text: string, c: number, isBold: boolean) => wrapText(text, Math.max(1, plan.widths[c] - pad * 2), size, measure, isBold);
  const headerLines = opts.showHeader ? headers.map((h, c) => cellLines(h, c, true)) : [];
  const headerH = opts.showHeader ? Math.max(1, ...headerLines.map((l) => l.length)) * lh + pad * 2 : 0;

  const pages: ReturnType<typeof doc.addPage>[] = [];
  let page = doc.addPage([pw, ph]);
  pages.push(page);
  let truncatedCells = 0;

  const paint = (p: typeof page) => {
    if (s.paper.toLowerCase() !== "#ffffff") p.drawRectangle({ x: 0, y: 0, width: pw, height: ph, color: color(s.paper) });
  };
  paint(page);

  // Title block (first page only).
  let y = ph - margin;
  const titleSize = Math.max(size * 1.9, 14);
  if (opts.title || opts.subtitle) {
    const title = clean(opts.title, true);
    const subtitle = clean(opts.subtitle);
    const subSize = Math.max(size, 8.5);
    const blockH = (title ? titleSize * 1.3 : 0) + (subtitle ? subSize * 1.5 : 0);
    if (s.band) {
      const bandTop = ph;
      const bandBottom = y - blockH - size * 0.6;
      page.drawRectangle({ x: 0, y: bandBottom, width: pw, height: bandTop - bandBottom, color: headBg });
    }
    const titleColor = s.band ? headInk : color(s.titleColor);
    const subColor = s.band ? headInk : muted;
    const xFor = (text: string, sz: number, f: typeof font) => (s.titleAlign === "center" ? pw / 2 - f.widthOfTextAtSize(text, sz) / 2 : margin);
    if (title) {
      const t = wrapText(title, avail, titleSize, (tx, sz) => bold.widthOfTextAtSize(tx, sz), true)[0] ?? "";
      y -= titleSize;
      page.drawText(t, { x: xFor(t, titleSize, bold), y, size: titleSize, font: bold, color: titleColor });
      y -= titleSize * 0.3;
    }
    if (subtitle) {
      const t = wrapText(subtitle, avail, subSize, (tx, sz) => font.widthOfTextAtSize(tx, sz))[0] ?? "";
      y -= subSize * 1.2;
      page.drawText(t, { x: xFor(t, subSize, font), y, size: subSize, font, color: subColor, opacity: s.band ? 0.85 : 1 });
      y -= subSize * 0.3;
    }
    y -= size * (s.band ? 1.6 : 0.8);
    if (s.accent && !s.band) {
      page.drawLine({ start: { x: margin, y: y + size * 0.4 }, end: { x: pw - margin, y: y + size * 0.4 }, thickness: 1.5, color: color(s.accent) });
      y -= size * 0.6;
    }
  }

  let tableTop = y;
  const drawHeader = () => {
    if (!opts.showHeader) return;
    page.drawRectangle({ x: margin, y: y - headerH, width: avail, height: headerH, color: headBg });
    for (let c = 0; c < ncol; c++) {
      headerLines[c].forEach((line, i) => {
        const w = bold.widthOfTextAtSize(line, size);
        const x = opts.align[c] === "right" ? xs[c] + plan.widths[c] - pad - w : xs[c] + pad;
        page.drawText(line, { x, y: y - pad - size * 0.95 - i * lh, size, font: bold, color: headInk });
      });
    }
    y -= headerH;
  };
  const closeTable = () => {
    if (s.borders === "outer" || s.borders === "grid") {
      page.drawRectangle({ x: margin, y, width: avail, height: tableTop - y, borderColor: rule, borderWidth: 0.75 });
    }
    if (s.borders === "grid") {
      for (let c = 1; c < ncol; c++) page.drawLine({ start: { x: xs[c], y: tableTop }, end: { x: xs[c], y }, thickness: 0.5, color: rule });
    }
  };
  const newPage = () => {
    closeTable();
    page = doc.addPage([pw, ph]);
    pages.push(page);
    paint(page);
    y = ph - margin;
    tableTop = y;
    if (opts.repeatHeader) drawHeader();
  };

  drawHeader();
  const maxLines = Math.max(1, Math.floor((ph - margin - bottom - (opts.repeatHeader ? headerH : 0) - pad * 2) / lh));
  rows.forEach((row, r) => {
    let lines = row.slice(0, ncol).map((cell, c) => cellLines(cell, c, false));
    while (lines.length < ncol) lines.push([""]);
    const tallest = Math.max(1, ...lines.map((l) => l.length));
    if (tallest > maxLines) {
      lines = lines.map((l) => {
        if (l.length <= maxLines) return l;
        truncatedCells++;
        const kept = l.slice(0, maxLines);
        kept[maxLines - 1] = `${kept[maxLines - 1]}…`;
        return kept;
      });
    }
    const rowH = Math.min(tallest, maxLines) * lh + pad * 2;
    if (y - rowH < bottom && y < tableTop - (opts.repeatHeader && opts.showHeader ? headerH : 0) - 0.5) newPage();
    if (s.zebra && r % 2 === 1) page.drawRectangle({ x: margin, y: y - rowH, width: avail, height: rowH, color: color(s.zebra) });
    for (let c = 0; c < ncol; c++) {
      lines[c].forEach((line, i) => {
        if (!line) return;
        const w = font.widthOfTextAtSize(line, size);
        const x = opts.align[c] === "right" ? xs[c] + plan.widths[c] - pad - w : xs[c] + pad;
        page.drawText(line, { x, y: y - pad - size * 0.95 - i * lh, size, font, color: ink });
      });
    }
    y -= rowH;
    if (s.borders === "rows" || s.borders === "grid") page.drawLine({ start: { x: margin, y }, end: { x: pw - margin, y }, thickness: 0.5, color: rule });
  });
  closeTable();

  if (opts.pageNumbers) {
    const total = pages.length;
    pages.forEach((p, i) => {
      const label = `Page ${i + 1} of ${total}`;
      const w = font.widthOfTextAtSize(label, size * 0.9);
      p.drawText(label, { x: pw - margin - w, y: margin, size: size * 0.9, font, color: muted });
    });
  }

  return { bytes: await doc.save(), pages: pages.length, fontSize: size, replaced, missing: [...missing].slice(0, 20), truncatedCells };
}
