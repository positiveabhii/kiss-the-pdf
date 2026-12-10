import type { PDFDocumentProxy } from "pdfjs-dist";

import { richPieces } from "./pdf-docx";
import { toLines, type Piece } from "./pdf-text";

/**
 * PDF → spreadsheet, the DOM-free part: turn positioned text fragments into
 * rows and columns.
 *
 *   fragments ──toLines──▶ lines (shared with PDF to TXT and PDF to Word)
 *   each line ──segments──▶ cell texts, split where the horizontal gap is
 *                           wider than a word space
 *   lines with two or more cells ──gutters──▶ column boundaries: x ranges no
 *                           cell covers on any of those lines
 *   every line ──assign──▶ one row, each cell in the column it overlaps most
 *
 * A PDF stores where each glyph is drawn, not which cell it belongs to, so the
 * grid is inferred. Ruled and unruled tables both work when their columns are
 * separated by clear white space; merged cells, cells that wrap onto several
 * lines and tables without gaps between columns come out imperfectly.
 */

export interface Segment {
  text: string;
  x0: number;
  x1: number;
}

export interface TableRow {
  /** Baseline in page space (y up). */
  y: number;
  segments: Segment[];
}

export interface PageTable {
  /** 1-based page number. */
  page: number;
  /** Cell texts, every row as long as `columns`. */
  rows: string[][];
  columns: number;
}

export interface TableOptions {
  /** Drop lines that have only one cell (titles, paragraphs, page numbers). */
  tableRowsOnly?: boolean;
  /** Horizontal gap, as a multiple of the font size, that separates two cells. Default 0.9. */
  cellGap?: number;
}

/** No sensible page has more columns; a value above this means the gaps were misread. */
export const MAX_COLUMNS = 60;

/** Split one line's fragments into cells wherever the gap is wider than a word space. */
export function lineSegments(pieces: Piece[], cellGap = 0.9): Segment[] {
  const out: Segment[] = [];
  let cur: Segment | null = null;
  let end = 0;
  for (const p of [...pieces].sort((a, b) => a.x - b.x)) {
    const text = p.str;
    if (!text.trim()) continue;
    const x0 = p.x;
    const x1 = p.x + Math.max(0, p.width);
    const gap = cur ? x0 - end : Infinity;
    if (cur && gap <= p.size * cellGap) {
      // A visible gap of more than ~15% of the font size is a word space.
      if (gap > p.size * 0.15 && !/\s$/.test(cur.text) && !/^\s/.test(text)) cur.text += " ";
      cur.text += text;
      cur.x1 = Math.max(cur.x1, x1);
    } else {
      cur = { text, x0, x1 };
      out.push(cur);
    }
    end = Math.max(cur.x1, x1);
  }
  for (const s of out) s.text = s.text.replace(/\s+/g, " ").trim();
  return out.filter((s) => s.text);
}

/** Text lines of a page, top to bottom, each split into cells. */
export function pageRows(pieces: Piece[], opts: TableOptions = {}): TableRow[] {
  return toLines(pieces)
    .map((l) => ({ y: l.y, segments: lineSegments(l.pieces, opts.cellGap) }))
    .filter((r) => r.segments.length > 0);
}

/**
 * Column boundaries from the lines that look tabular (two or more cells):
 * merge the x ranges their cells cover; the gaps left between the merged
 * ranges are the gutters between columns. Returns [x0, x1] per column, left
 * to right.
 */
export function columnRanges(rows: TableRow[]): [number, number][] {
  const spans = rows
    .filter((r) => r.segments.length >= 2)
    .flatMap((r) => r.segments.map((s) => [s.x0, s.x1] as [number, number]))
    .sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const [a, b] of spans) {
    const last = merged[merged.length - 1];
    if (last && a <= last[1]) last[1] = Math.max(last[1], b);
    else merged.push([a, b]);
  }
  return merged;
}

/**
 * Index of the column a segment belongs to: the one it overlaps most, else
 * the nearest. A lone text on its line (a title, a paragraph) goes to the
 * column it starts in, so a left-aligned title lands in column A.
 */
function columnFor(seg: Segment, cols: [number, number][], alone: boolean): number {
  if (alone) {
    const start = cols.findIndex(([a, b]) => seg.x0 >= a - 1 && seg.x0 <= b);
    if (start >= 0) return start;
  }
  let best = 0;
  let bestScore = -Infinity;
  cols.forEach(([a, b], i) => {
    const overlap = Math.min(b, seg.x1) - Math.max(a, seg.x0);
    // Negative overlap is the distance to the column: nearer is better.
    if (overlap > bestScore) {
      bestScore = overlap;
      best = i;
    }
  });
  return best;
}

/**
 * Join neighbouring columns that are never filled in the same row and sit
 * close together: typically a left-aligned header above right-aligned
 * numbers, which share no x range. `maxGap` keeps genuinely separate sparse
 * columns (debit / credit) apart, as their gutter is wider.
 */
export function mergeDisjointColumns(rows: string[][], cols: [number, number][], maxGap: number): { rows: string[][]; cols: [number, number][] } {
  let grid = rows;
  let ranges = cols;
  for (let c = 0; c < ranges.length - 1; ) {
    const gap = ranges[c + 1][0] - ranges[c][1];
    const clash = grid.some((r) => r[c] && r[c + 1]);
    const used = grid.some((r) => r[c]) && grid.some((r) => r[c + 1]);
    if (!clash && used && gap <= maxGap) {
      grid = grid.map((r) => [...r.slice(0, c), r[c] || r[c + 1], ...r.slice(c + 2)]);
      ranges = [...ranges.slice(0, c), [ranges[c][0], ranges[c + 1][1]], ...ranges.slice(c + 2)];
    } else {
      c++;
    }
  }
  return { rows: grid, cols: ranges };
}

/** Lay one page's fragments out as a grid. */
export function pageToGrid(pieces: Piece[], opts: TableOptions = {}): { rows: string[][]; columns: number } {
  const rows = pageRows(pieces, opts);
  let cols = columnRanges(rows);
  if (cols.length > MAX_COLUMNS) {
    // Too many gutters: keep the widest gaps only.
    const gaps = cols.slice(1).map((c, i) => ({ i: i + 1, gap: c[0] - cols[i][1] }));
    const keep = new Set(gaps.sort((a, b) => b.gap - a.gap).slice(0, MAX_COLUMNS - 1).map((g) => g.i));
    const merged: [number, number][] = [];
    cols.forEach((c, i) => {
      if (i === 0 || keep.has(i)) merged.push([c[0], c[1]]);
      else merged[merged.length - 1][1] = c[1];
    });
    cols = merged;
  }
  const width = Math.max(1, cols.length);
  let out: string[][] = [];
  for (const r of rows) {
    if (opts.tableRowsOnly && r.segments.length < 2) continue;
    const cells = Array.from({ length: width }, () => "");
    for (const s of r.segments) {
      const c = cols.length ? columnFor(s, cols, r.segments.length === 1) : 0;
      cells[c] = cells[c] ? `${cells[c]} ${s.text}` : s.text;
    }
    out.push(cells);
  }
  if (cols.length > 1) {
    const sizes = pieces.map((p) => p.size).sort((a, b) => a - b);
    const typical = sizes[Math.floor(sizes.length / 2)] || 10;
    out = mergeDisjointColumns(out, cols, typical * 1.2).rows;
  }
  const columns = out.reduce((m, r) => Math.max(m, r.length), 0);
  return { rows: out, columns: out.length ? columns : 0 };
}

/** Pad every row to the same width (for one sheet holding several pages). */
export function padRows(rows: string[][]): string[][] {
  const w = rows.reduce((m, r) => Math.max(m, r.length), 0);
  return rows.map((r) => (r.length === w ? r : [...r, ...Array.from({ length: w - r.length }, () => "")]));
}

/**
 * A cell's number value, or null when it should stay text. Accepts thousands
 * separators, a leading currency sign, a trailing percent (kept as a
 * fraction, like Excel) and accounting negatives in brackets. Leading zeros
 * (IDs, PINs, phone numbers) stay text so nothing is lost.
 */
export function numericValue(text: string): { value: number; percent: boolean } | null {
  let s = text.trim();
  if (!s || s.length > 30) return null;
  let negative = false;
  if (/^\(.*\)$/.test(s)) {
    negative = true;
    s = s.slice(1, -1).trim();
  }
  if (/^[-−–]/.test(s)) {
    negative = !negative;
    s = s.slice(1).trim();
  }
  s = s.replace(/^[$€£₹¥]\s?/, "");
  if (/^[-−–]/.test(s)) {
    negative = !negative;
    s = s.slice(1).trim();
  }
  let percent = false;
  if (s.endsWith("%")) {
    percent = true;
    s = s.slice(0, -1).trim();
  }
  // 1,234,567.89 or 1234.5 or .5 ; reject 1,23 and 12,34,567 style ambiguity except the Indian lakh grouping.
  if (!/^(?:\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})+,\d{3}|\d+)?(?:\.\d+)?$/.test(s) || !/\d/.test(s)) return null;
  const digits = s.replace(/,/g, "");
  if (/^0\d/.test(digits)) return null;
  const n = Number(digits);
  if (!Number.isFinite(n)) return null;
  const v = negative ? -n : n;
  return { value: percent ? v / 100 : v, percent };
}

export interface ExtractTablesResult {
  pages: PageTable[];
  /** Pages (1-based) with no text at all: usually scanned. */
  emptyPages: number[];
  /** Sideways or diagonal text left out (watermarks, rotated labels). */
  rotated: number;
  /** Pages (1-based) whose only text runs sideways: the page needs turning first. */
  sidewaysPages: number[];
}

/** Read each page's text with pdf.js and lay it out as a grid. Runs in the browser and in Node. */
export async function extractTables(
  doc: PDFDocumentProxy,
  pageNumbers: number[],
  opts: TableOptions = {},
  onProgress?: (done: number, total: number) => void,
  signal?: AbortSignal
): Promise<ExtractTablesResult> {
  const result: ExtractTablesResult = { pages: [], emptyPages: [], rotated: 0, sidewaysPages: [] };
  for (let i = 0; i < pageNumbers.length; i++) {
    if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
    const n = pageNumbers[i];
    const page = await doc.getPage(n);
    try {
      const vp = page.getViewport({ scale: 1 });
      const content = await page.getTextContent();
      // Upright page space (y up), so rotated pages read the way they are shown.
      const { pieces, rotated } = richPieces(content.items, { viewport: { transform: Array.from(vp.transform as ArrayLike<number>), height: vp.height } });
      result.rotated += rotated;
      const grid = pageToGrid(pieces, opts);
      if (!pieces.some((p) => p.str.trim())) (rotated > 0 ? result.sidewaysPages : result.emptyPages).push(n);
      result.pages.push({ page: n, rows: grid.rows, columns: grid.columns });
    } finally {
      page.cleanup();
    }
    onProgress?.(i + 1, pageNumbers.length);
  }
  return result;
}
