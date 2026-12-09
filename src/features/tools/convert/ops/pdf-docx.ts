import { toLines, type Line, type Piece } from "./pdf-text";

/**
 * PDF → Word, the DOM-free part.
 *
 *   pdf.js text items ──richPieces──▶ positioned fragments with bold/italic
 *   fragments + images ──buildDocModel──▶ headings / paragraphs / list items
 *   model ──writeDocx──▶ .docx bytes (the `docx` library, loaded on demand)
 *
 * A PDF stores glyph positions, not structure, so everything here is inferred:
 * lines from baselines (shared with PDF to TXT), paragraphs from spacing and
 * line length, headings from font size relative to the document's body size,
 * bold/italic from font names, lists from leading markers. Multi-column
 * layouts, tables and forms come out as plain paragraphs.
 */

// ---------------------------------------------------------------------------
// Types

export interface RichPiece extends Piece {
  bold: boolean;
  italic: boolean;
}

export interface FontStyle {
  bold: boolean;
  italic: boolean;
}

/** An image placed on a page, in points, y measured upwards like the text. */
export interface PageImage {
  /** Key into the image map given to `writeDocx`. */
  id: string;
  x: number;
  /** Top edge (larger y = higher on the page). */
  top: number;
  width: number;
  height: number;
}

export interface PageInput {
  /** 1-based page number in the PDF. */
  number: number;
  width: number;
  height: number;
  pieces: RichPiece[];
  images?: PageImage[];
}

export interface Run {
  text: string;
  bold?: boolean;
  italic?: boolean;
}

interface BlockBase {
  /** PDF page (1-based) the block came from. */
  page: number;
  /** First block of a PDF page after the first: starts a new Word page. */
  pageBreakBefore?: boolean;
}

export type Block =
  | (BlockBase & { kind: "heading"; level: 1 | 2 | 3; runs: Run[]; align?: "center" })
  | (BlockBase & { kind: "paragraph"; runs: Run[]; align?: "center"; /** Font size in pt when it differs from the body size. */ size?: number })
  | (BlockBase & { kind: "listItem"; ordered: false; runs: Run[] })
  | (BlockBase & { kind: "listItem"; ordered: true; runs: Run[]; /** Which numbered list (index into `DocModel.lists`). */ listId: number; number: number })
  | (BlockBase & { kind: "image"; id: string; width: number; height: number })
  /** A page with nothing to show (blank, or scanned with images off): keeps the page count. */
  | (BlockBase & { kind: "blank" });

export type NumberFormat = "%1." | "%1)" | "(%1)";

export interface NumberedList {
  /** The number the list starts at in the PDF, so "3." stays "3.". */
  start: number;
  format: NumberFormat;
}

export interface DocModel {
  blocks: Block[];
  lists: NumberedList[];
  /** Most common font size (pt) by amount of text. */
  bodySize: number;
  /** Size of the first page, in points. */
  pageSize: { width: number; height: number };
  pageCount: number;
  /** Pages (1-based) with no text layer: usually scans. */
  emptyPages: number[];
}

// ---------------------------------------------------------------------------
// Fonts

/**
 * Bold / italic from a PDF font name ("ABCDEF+Calibri-BoldItalic",
 * "Arial,Bold", "Helvetica-Oblique", "CMBX10", "NimbusRomNo9L-MediItal").
 * `flags` are pdf.js's own guesses for the font, OR-ed in.
 */
export function fontStyle(name: string | null | undefined, flags?: { bold?: boolean; italic?: boolean; black?: boolean }): FontStyle {
  const n = (name ?? "").replace(/^[A-Z]{6}\+/, "");
  const bold =
    /bold|heavy|black/i.test(n) ||
    /(?:[a-z0-9]|[-_, ])(?:Demi|Bd|Medi)(?:It|Ital|Italic|Obl|Oblique)?(?![a-z])/.test(n) ||
    /^CMBX|^CMB\d|^CMSSBX/.test(n);
  const italic =
    /italic|oblique|kursiv/i.test(n) ||
    /(?:[a-z0-9]|[-_, ])(?:It|Ital|Obl)(?![a-z])/.test(n) ||
    /^CM(?:BX)?(?:TI|SL)|^CMSSI|^CMMI/.test(n);
  return { bold: bold || Boolean(flags?.bold) || Boolean(flags?.black), italic: italic || Boolean(flags?.italic) };
}

// ---------------------------------------------------------------------------
// Text items → pieces

interface TextItem {
  str: string;
  transform: number[];
  width: number;
  height: number;
  fontName?: string;
}

const isTextItem = (i: unknown): i is TextItem => typeof (i as TextItem)?.str === "string" && Array.isArray((i as TextItem).transform);

/** a∘b for PDF matrices [a b c d e f]: apply `b` first, then `a`. */
export function multiplyMatrix(a: ArrayLike<number>, b: ArrayLike<number>): number[] {
  return [
    a[0] * b[0] + a[2] * b[1],
    a[1] * b[0] + a[3] * b[1],
    a[0] * b[2] + a[2] * b[3],
    a[1] * b[2] + a[3] * b[3],
    a[0] * b[4] + a[2] * b[5] + a[4],
    a[1] * b[4] + a[3] * b[5] + a[5],
  ];
}

/** Characters XML 1.0 can't carry (they make Word refuse the file) and broken surrogates. */
export function cleanText(s: string): string {
  let out = "";
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c < 0x20 && c !== 0x09 && c !== 0x0a && c !== 0x0d) continue;
    if (c === 0xfffe || c === 0xffff) continue;
    if (c >= 0xd800 && c <= 0xdbff) {
      const next = s.charCodeAt(i + 1);
      if (next >= 0xdc00 && next <= 0xdfff) {
        out += s[i] + s[i + 1];
        i++;
      }
      continue;
    }
    if (c >= 0xdc00 && c <= 0xdfff) continue;
    out += c === 0x0a || c === 0x0d ? " " : s[i];
  }
  return out;
}

export interface RichPiecesOptions {
  /** Bold/italic for a pdf.js font id (`item.fontName`). */
  style?: (fontName: string) => FontStyle;
  /**
   * pdf.js viewport transform at scale 1 with the viewport height. Maps the
   * items into upright page space, so /Rotate and offset MediaBoxes work.
   */
  viewport?: { transform: ArrayLike<number>; height: number };
}

/**
 * pdf.js text items → positioned fragments (y up). Text that isn't roughly
 * horizontal on the upright page (watermarks, sideways labels) can't be put
 * into flowing text and is counted in `rotated` instead.
 */
export function richPieces(items: unknown[], opts: RichPiecesOptions = {}): { pieces: RichPiece[]; rotated: number } {
  const pieces: RichPiece[] = [];
  let rotated = 0;
  for (const it of items) {
    if (!isTextItem(it)) continue;
    const str = cleanText(it.str);
    if (!str) continue;
    const m = opts.viewport ? multiplyMatrix(opts.viewport.transform, it.transform) : it.transform;
    const along = Math.hypot(m[0], m[1]);
    if (along > 0 && !(m[0] > 0 && Math.abs(m[1]) <= 0.2 * m[0])) {
      if (str.trim()) rotated++;
      continue;
    }
    const size = Math.hypot(m[2], m[3]) || along || it.height || 10;
    const style = it.fontName && opts.style ? opts.style(it.fontName) : { bold: false, italic: false };
    pieces.push({
      str,
      x: m[4],
      y: opts.viewport ? opts.viewport.height - m[5] : m[5],
      width: it.width,
      size,
      eol: false,
      bold: style.bold,
      italic: style.italic,
    });
  }
  return { pieces, rotated };
}

// ---------------------------------------------------------------------------
// Lines

interface TextLine {
  y: number;
  top: number;
  x: number;
  right: number;
  /** Font size most of the line's text is set in. */
  size: number;
  runs: Run[];
  text: string;
  allBold: boolean;
}

function mergeRuns(runs: Run[]): Run[] {
  const out: Run[] = [];
  for (const r of runs) {
    if (!r.text) continue;
    const prev = out[out.length - 1];
    // Whitespace has no visible style: let it ride with the run before it.
    if (prev && (!r.text.trim() || (Boolean(prev.bold) === Boolean(r.bold) && Boolean(prev.italic) === Boolean(r.italic)))) {
      prev.text += r.text;
    } else {
      const run: Run = { text: r.text };
      if (r.bold) run.bold = true;
      if (r.italic) run.italic = true;
      out.push(run);
    }
  }
  return out;
}

const runsText = (runs: Run[]) => runs.map((r) => r.text).join("");

function trimRuns(runs: Run[]): Run[] {
  const out = runs.map((r) => ({ ...r }));
  while (out.length && !out[0].text.trim()) out.shift();
  while (out.length && !out[out.length - 1].text.trim()) out.pop();
  if (out.length) {
    out[0].text = out[0].text.replace(/^\s+/, "");
    out[out.length - 1].text = out[out.length - 1].text.replace(/\s+$/, "");
  }
  return out;
}

/** Drop the first `n` characters (a list marker) from a run list. */
function dropLeading(runs: Run[], n: number): Run[] {
  const out: Run[] = [];
  let left = n;
  for (const r of runs) {
    if (left >= r.text.length) {
      left -= r.text.length;
      continue;
    }
    out.push({ ...r, text: r.text.slice(left) });
    left = 0;
  }
  return trimRuns(out);
}

function toTextLine(line: Line<RichPiece>): TextLine | null {
  const visible = line.pieces.filter((p) => p.str.trim());
  if (!visible.length) return null;
  const runs: Run[] = [];
  let text = "";
  let end: number | null = null;
  const bySize = new Map<number, number>();
  for (const p of line.pieces) {
    // Same word-gap rule as PDF to TXT.
    if (end !== null && p.x - end > p.size * 0.15 && !/\s$/.test(text) && !/^\s/.test(p.str)) {
      runs.push({ text: " " });
      text += " ";
    }
    runs.push({ text: p.str, bold: p.bold, italic: p.italic });
    text += p.str;
    end = p.x + p.width;
    if (p.str.trim()) {
      const key = Math.round(p.size * 2) / 2;
      bySize.set(key, (bySize.get(key) ?? 0) + p.str.trim().length);
    }
  }
  let size = line.size;
  let most = 0;
  for (const [s, n] of bySize) {
    if (n > most) {
      most = n;
      size = s;
    }
  }
  const merged = trimRuns(mergeRuns(runs));
  return {
    y: line.y,
    top: line.y + size,
    x: Math.min(...visible.map((p) => p.x)),
    right: Math.max(...visible.map((p) => p.x + p.width)),
    size,
    runs: merged,
    text: runsText(merged),
    allBold: visible.every((p) => p.bold),
  };
}

function pageLines(pieces: RichPiece[]): TextLine[] {
  const out: TextLine[] = [];
  for (const l of toLines(pieces)) {
    const t = toTextLine(l);
    if (t) out.push(t);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Lists

const BULLET_GLYPH = /^[\u2022\u25E6\u25AA\u25AB\u25A0\u25A1\u25CF\u25CB\u2023\u2043\u2219\u00B7\uF0B7\uF0A7\u27A2\u2713]\s*(?=\S)/;
const BULLET_ASCII = /^[*\-\u2013]\s+(?=\S)/;
const NUMBERED = /^(\()?(\d{1,3})([.)])\s+(?=\S)/;

export type ListMarker = { ordered: false; length: number } | { ordered: true; length: number; number: number; format: NumberFormat };

/** A leading bullet ("• ", "- ", "* ") or number ("1. ", "2) ", "(3) "), if the text starts with one. */
export function listMarker(text: string): ListMarker | null {
  const b = BULLET_GLYPH.exec(text) ?? BULLET_ASCII.exec(text);
  if (b) return { ordered: false, length: b[0].length };
  const n = NUMBERED.exec(text);
  if (!n) return null;
  const [all, open, digits, close] = n;
  if (open && close !== ")") return null;
  return { ordered: true, length: all.length, number: parseInt(digits, 10), format: open ? "(%1)" : close === ")" ? "%1)" : "%1." };
}

// ---------------------------------------------------------------------------
// Paragraphs

/** Lines at least this much larger than the body text are headings. */
const HEADING_RATIO = 1.15;

function median(sorted: number[]): number {
  return sorted[Math.floor(sorted.length / 2)];
}

function groupParagraphs(lines: TextLine[], bodySize: number): TextLine[][] {
  if (!lines.length) return [];
  const gaps = lines.slice(1).map((l, i) => lines[i].y - l.y).filter((g) => g > 0).sort((a, b) => a - b);
  const typical = gaps.length ? median(gaps) : lines[0].size * 1.2;
  const isBig = (l: TextLine) => l.size >= bodySize * HEADING_RATIO;

  // Right edge of the column a line sits in: the furthest any line starting
  // near the same left edge reaches. Keeps two-column pages from looking like
  // a page full of short lines.
  const columnRight = (line: TextLine) => {
    let right = line.right;
    for (const l of lines) if (Math.abs(l.x - line.x) <= line.size * 6 && l.right > right) right = l.right;
    return right;
  };

  const paras: TextLine[][] = [[lines[0]]];
  for (let i = 1; i < lines.length; i++) {
    const prev = lines[i - 1];
    const l = lines[i];
    const para = paras[paras.length - 1];
    const inList = listMarker(para[0].text) !== null;
    let split = false;
    // Clearly more than this page's usual line spacing, or (on sparse pages,
    // where "usual" means little) more than double-spaced text would leave.
    if (prev.y - l.y > Math.min(typical, Math.max(prev.size, l.size) * 1.5) * 1.6) split = true;
    else if (Math.abs(l.size - prev.size) > Math.max(l.size, prev.size) * 0.1) split = true;
    else if (listMarker(l.text)) split = true;
    else if (prev.allBold !== l.allBold) split = true;
    else if (inList) {
      // A list item's wrapped lines hang under its text; a line back at (or
      // left of) the marker belongs to whatever comes next.
      if (l.x < para[0].x - l.size * 0.5) split = true;
    } else if (!isBig(l)) {
      // First-line indent.
      if (l.x > prev.x + l.size) split = true;
      else {
        // The previous line ended early although this line's first word would
        // have fitted on it: a deliberate break, so a new paragraph.
        const charW = (l.right - l.x) / Math.max(l.text.length, 1);
        const firstWord = (l.text.split(/\s+/)[0]?.length ?? 0) * charW;
        if (prev.right + charW + firstWord < columnRight(prev) - charW * 0.5) split = true;
      }
    }
    if (split) paras.push([l]);
    else para.push(l);
  }
  return paras;
}

/** Join a paragraph's lines into runs: a space between lines, and "exam-" + "ple" rejoined. */
function joinLines(lines: TextLine[]): Run[] {
  const runs: Run[] = [];
  lines.forEach((l, i) => {
    if (i > 0 && runs.length) {
      const last = runs[runs.length - 1];
      if (/[A-Za-z\u00C0-\u024F]-$/.test(last.text) && /^[a-z\u00DF-\u00FF]/.test(l.text)) last.text = last.text.slice(0, -1);
      else last.text += " ";
    }
    for (const r of l.runs) runs.push({ ...r });
  });
  return trimRuns(mergeRuns(runs));
}

function isCentered(lines: TextLine[], pageWidth: number): boolean {
  if (!(pageWidth > 0)) return false;
  return lines.every((l) => {
    const left = l.x;
    const right = pageWidth - l.right;
    return left >= pageWidth * 0.18 && Math.abs(left - right) <= Math.max(l.size * 1.5, pageWidth * 0.02);
  });
}

/** A block before numbered items are assigned to lists. */
type Pending =
  | Exclude<Block, { ordered: true }>
  | (BlockBase & { kind: "listItem"; ordered: true; runs: Run[]; number: number; format: NumberFormat });

function paragraphBlock(lines: TextLine[], page: PageInput, bodySize: number): Pending | null {
  const runs = joinLines(lines);
  const text = runsText(runs);
  if (!text.trim()) return null;
  const size = lines[0].size;
  const ratio = size / bodySize;
  const align = isCentered(lines, page.width) ? ({ align: "center" } as const) : {};

  if (ratio >= HEADING_RATIO && lines.length <= 3 && text.length <= 200) {
    const level = ratio >= 1.7 ? 1 : ratio >= 1.3 ? 2 : 3;
    // The heading style is already bold; keep only italics.
    const plain = mergeRuns(runs.map((r) => (r.italic ? { text: r.text, italic: true } : { text: r.text })));
    return { kind: "heading", level, runs: plain, page: page.number, ...align };
  }

  const marker = listMarker(text);
  if (marker) {
    const rest = dropLeading(runs, marker.length);
    if (rest.length) {
      return marker.ordered
        ? { kind: "listItem", ordered: true, runs: rest, number: marker.number, format: marker.format, page: page.number }
        : { kind: "listItem", ordered: false, runs: rest, page: page.number };
    }
  }

  const block: Extract<Block, { kind: "paragraph" }> = { kind: "paragraph", runs, page: page.number, ...align };
  if (Math.abs(ratio - 1) > 0.1) block.size = Math.round(size * 2) / 2;
  return block;
}

/** The font size (to the nearest half point) that most of the text is set in. */
export function bodyFontSize(pages: PageInput[]): number {
  const bySize = new Map<number, number>();
  for (const p of pages) {
    for (const piece of p.pieces) {
      const n = piece.str.trim().length;
      if (!n) continue;
      const key = Math.round(piece.size * 2) / 2;
      bySize.set(key, (bySize.get(key) ?? 0) + n);
    }
  }
  let best = 11;
  let most = 0;
  for (const [s, n] of bySize) {
    if (n > most || (n === most && s < best)) {
      most = n;
      best = s;
    }
  }
  return best;
}

interface OpenList {
  listId: number;
  next: number;
  format: NumberFormat;
}

/** Build the Word-shaped structure for a run of PDF pages. */
export function buildDocModel(pages: PageInput[]): DocModel {
  const bodySize = bodyFontSize(pages);
  const blocks: Block[] = [];
  const lists: NumberedList[] = [];
  const emptyPages: number[] = [];
  // The numbered list the previous block belongs to, while it can still grow.
  const state: { open: OpenList | null } = { open: null };

  pages.forEach((page, pageIndex) => {
    const lines = pageLines(page.pieces);
    if (!lines.length) emptyPages.push(page.number);
    const paras = groupParagraphs(lines, bodySize);
    const images = [...(page.images ?? [])].sort((a, b) => b.top - a.top || a.x - b.x);
    const pageBlocks: Block[] = [];
    let nextImage = 0;
    const pushImage = (img: PageImage) => {
      state.open = null;
      pageBlocks.push({ kind: "image", id: img.id, width: img.width, height: img.height, page: page.number });
    };
    state.open = null; // a list never continues across a page break

    for (const para of paras) {
      // An image goes before the first paragraph that starts below its top edge.
      while (nextImage < images.length && images[nextImage].top >= para[0].top - para[0].size * 0.5) pushImage(images[nextImage++]);
      const b = paragraphBlock(para, page, bodySize);
      if (!b) continue;
      if (b.kind === "listItem" && b.ordered) {
        const { format, ...item } = b;
        // (Read through a cast: the compiler can't see pushImage resetting it.)
        let list = state.open as OpenList | null;
        if (!list || list.next !== b.number || list.format !== format) {
          lists.push({ start: b.number, format });
          list = { listId: lists.length - 1, next: b.number, format };
        }
        pageBlocks.push({ ...item, listId: list.listId });
        state.open = { ...list, next: b.number + 1 };
      } else {
        state.open = null;
        pageBlocks.push(b);
      }
    }
    while (nextImage < images.length) pushImage(images[nextImage++]);

    if (!pageBlocks.length) pageBlocks.push({ kind: "blank", page: page.number });
    if (pageIndex > 0) pageBlocks[0].pageBreakBefore = true;
    blocks.push(...pageBlocks);
  });

  const first = pages[0];
  return {
    blocks,
    lists,
    bodySize,
    pageSize: first && first.width > 0 && first.height > 0 ? { width: first.width, height: first.height } : { width: 612, height: 792 },
    pageCount: pages.length,
    emptyPages,
  };
}

export interface ModelStats {
  headings: number;
  paragraphs: number;
  listItems: number;
  images: number;
  words: number;
}

export function modelStats(model: DocModel): ModelStats {
  const s: ModelStats = { headings: 0, paragraphs: 0, listItems: 0, images: 0, words: 0 };
  for (const b of model.blocks) {
    if (b.kind === "blank") continue;
    if (b.kind === "image") {
      s.images++;
      continue;
    }
    if (b.kind === "heading") s.headings++;
    else if (b.kind === "paragraph") s.paragraphs++;
    else s.listItems++;
    s.words += runsText(b.runs).match(/\S+/g)?.length ?? 0;
  }
  return s;
}

// ---------------------------------------------------------------------------
// Model → .docx

export const DOCX_MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export interface DocxImage {
  data: Uint8Array;
  type: "png" | "jpg";
}

const MARGIN_PT = 72;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * Write the model as a .docx (Office Open XML) file. Built-in heading styles,
 * real bullet and numbered lists, inline images scaled to fit the text width,
 * and the first PDF page's size as the Word page size.
 */
export async function writeDocx(
  model: DocModel,
  images: ReadonlyMap<string, DocxImage> = new Map(),
  meta: { title?: string } = {}
): Promise<Uint8Array> {
  const { AlignmentType, Document, HeadingLevel, ImageRun, LevelFormat, Packer, PageOrientation, Paragraph, TextRun } = await import("docx");

  // Word accepts pages from about 1 to 22 inches.
  const pageW = clamp(model.pageSize.width, 216, 1584);
  const pageH = clamp(model.pageSize.height, 216, 1584);
  const landscape = pageW > pageH;
  const contentW = pageW - MARGIN_PT * 2;
  const contentH = pageH - MARGIN_PT * 2;
  const body = clamp(model.bodySize, 7, 16);
  const half = (pt: number) => Math.max(2, Math.round(pt * 2));
  const twips = (pt: number) => Math.round(pt * 20);

  const textRuns = (runs: Run[], size?: number) =>
    runs.map((r) => new TextRun({ text: cleanText(r.text), bold: r.bold || undefined, italics: r.italic || undefined, size: size ? half(size) : undefined }));

  const headingLevels = { 1: HeadingLevel.HEADING_1, 2: HeadingLevel.HEADING_2, 3: HeadingLevel.HEADING_3 } as const;
  const children = model.blocks.map((b) => {
    const pageBreakBefore = b.pageBreakBefore || undefined;
    switch (b.kind) {
      case "heading":
        return new Paragraph({
          heading: headingLevels[b.level],
          alignment: b.align === "center" ? AlignmentType.CENTER : undefined,
          pageBreakBefore,
          children: textRuns(b.runs),
        });
      case "paragraph":
        return new Paragraph({
          alignment: b.align === "center" ? AlignmentType.CENTER : undefined,
          pageBreakBefore,
          children: textRuns(b.runs, b.size),
        });
      case "listItem":
        return b.ordered
          ? new Paragraph({ numbering: { reference: `list-${b.listId}`, level: 0 }, pageBreakBefore, children: textRuns(b.runs) })
          : new Paragraph({ bullet: { level: 0 }, pageBreakBefore, children: textRuns(b.runs) });
      case "image": {
        const img = images.get(b.id);
        if (!img || !(b.width > 0) || !(b.height > 0)) return new Paragraph({ pageBreakBefore });
        const scale = Math.min(1, contentW / b.width, contentH / b.height);
        return new Paragraph({
          pageBreakBefore,
          children: [
            new ImageRun({
              type: img.type,
              data: img.data,
              transformation: {
                width: Math.max(1, Math.round((b.width * scale * 96) / 72)),
                height: Math.max(1, Math.round((b.height * scale * 96) / 72)),
              },
            }),
          ],
        });
      }
      default:
        return new Paragraph({ pageBreakBefore });
    }
  });

  const headingStyle = (ratio: number) => ({
    run: { size: half(body * ratio), bold: true },
    paragraph: { spacing: { before: 240, after: 120 }, keepNext: true },
  });

  const doc = new Document({
    title: meta.title,
    styles: {
      default: {
        document: { run: { font: "Arial", size: half(body) }, paragraph: { spacing: { after: 120 } } },
        heading1: headingStyle(1.8),
        heading2: headingStyle(1.4),
        heading3: headingStyle(1.2),
      },
    },
    numbering: {
      config: model.lists.map((l, i) => ({
        reference: `list-${i}`,
        levels: [
          {
            level: 0,
            format: LevelFormat.DECIMAL,
            text: l.format,
            alignment: AlignmentType.START,
            start: l.start,
            style: { paragraph: { indent: { left: 720, hanging: 360 } } },
          },
        ],
      })),
    },
    sections: [
      {
        properties: {
          page: {
            // The library swaps width and height itself for landscape.
            size: {
              width: twips(Math.min(pageW, pageH)),
              height: twips(Math.max(pageW, pageH)),
              orientation: landscape ? PageOrientation.LANDSCAPE : PageOrientation.PORTRAIT,
            },
            margin: { top: twips(MARGIN_PT), right: twips(MARGIN_PT), bottom: twips(MARGIN_PT), left: twips(MARGIN_PT) },
          },
        },
        children,
      },
    ],
  });

  return new Uint8Array(await Packer.toArrayBuffer(doc));
}
