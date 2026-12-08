// Copied from kissthepdf-web/src/features/tools/enhancement/ops/toc.ts by scripts/sync-from-web.mjs (source sha256 2110565a652e).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { PDFDocument, PDFName, PDFNull, PDFNumber, StandardFonts, rgb, type PDFFont } from "@cantoo/pdf-lib";

import { hexToRgb01, UserFacingError } from "../../core/pdf-io";
import { encodableText, visibleBox } from "./page-draw";

/**
 * Generate table-of-contents pages and insert them into the document. Each
 * entry gets dotted leaders, the page number it will have *after* the TOC is
 * inserted, and a clickable link to that page.
 */

export interface TocEntry {
  title: string;
  /** 0-based page in the ORIGINAL document. */
  pageIndex: number;
  level: number;
}

export type TocFamily = "Helvetica" | "Times" | "Courier";
export type TocLeader = "dots" | "dashes" | "line" | "none";
export type TocNumbering = "none" | "decimal" | "outline" | "roman";

/** How the contents page looks. Templates are presets of this. */
export interface TocStyle {
  family: TocFamily;
  /** Title size as a multiple of the entry size. */
  titleScale: number;
  titleAlign: "left" | "center";
  titleUppercase: boolean;
  /** A thin rule under the title, in the accent colour. */
  titleRule: boolean;
  titleColor: string;
  textColor: string;
  /** Leaders and the title rule. */
  accentColor: string;
  leader: TocLeader;
  topLevelBold: boolean;
  topLevelUppercase: boolean;
  /** Indent per level, points. */
  indent: number;
  /** Labels before entries: 1. / 1.2.3 / I. (top level only for decimal and roman). */
  numbering: TocNumbering;
  /** Line height as a multiple of the entry size. */
  lineSpacing: number;
  /** Extra space before each top-level entry after the first, as a multiple of the entry size. */
  groupSpacing: number;
}

export const DEFAULT_TOC_STYLE: TocStyle = {
  family: "Helvetica",
  titleScale: 1.8,
  titleAlign: "left",
  titleUppercase: false,
  titleRule: false,
  titleColor: "#1a1a1a",
  textColor: "#1a1a1a",
  accentColor: "#8c8c8c",
  leader: "dots",
  topLevelBold: true,
  topLevelUppercase: false,
  indent: 18,
  numbering: "none",
  lineSpacing: 1.7,
  groupSpacing: 0,
};

export interface TocOptions {
  title: string;
  entries: TocEntry[];
  /** Insert the TOC before this 0-based original page (0 = at the front). */
  insertAt: number;
  fontSize: number;
  style?: Partial<TocStyle>;
}

export interface TocPosition {
  /** 0-based TOC page this line is on. */
  page: number;
  /** Baseline y. */
  y: number;
}

const MARGIN = 72;

function toRomanUpper(n: number): string {
  const table: [number, string][] = [
    [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"],
    [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
  ];
  let out = "";
  let rest = n;
  for (const [v, s] of table) while (rest >= v) {
    out += s;
    rest -= v;
  }
  return out;
}

/** The label drawn before each entry ("" when the style has none for that level). */
export function tocLabels(levels: number[], numbering: TocNumbering): string[] {
  const counters: number[] = [];
  return levels.map((raw) => {
    const level = Math.max(0, Math.min(raw, 8));
    counters.length = level + 1;
    for (let i = 0; i < level; i++) counters[i] ??= 1;
    counters[level] = (counters[level] ?? 0) + 1;
    if (numbering === "outline") return counters.slice(0, level + 1).join(".");
    if (level !== 0) return "";
    if (numbering === "decimal") return `${counters[0]}.`;
    if (numbering === "roman") return `${toRomanUpper(counters[0])}.`;
    return "";
  });
}

/**
 * Where each entry's baseline goes. `levels` drives the extra space before
 * top-level entries (`groupSpacing`); a line that would cross the bottom
 * margin starts the next contents page.
 */
export function layoutToc(
  pageH: number,
  levels: number[],
  fontSize: number,
  style: Pick<TocStyle, "titleScale" | "titleRule" | "lineSpacing" | "groupSpacing"> = DEFAULT_TOC_STYLE
): { positions: TocPosition[]; pages: number; lineHeight: number; titleY: number; ruleY: number } {
  const lineHeight = fontSize * style.lineSpacing;
  const titleSize = fontSize * style.titleScale;
  const titleY = pageH - MARGIN - titleSize;
  const ruleY = titleY - titleSize * 0.45;
  let y = titleY - Math.max(fontSize * 2.6, titleSize * 1.44) - (style.titleRule ? fontSize * 0.6 : 0);
  let page = 0;
  const positions: TocPosition[] = [];
  levels.forEach((level, i) => {
    if (i > 0) y -= lineHeight + (level === 0 ? style.groupSpacing * fontSize : 0);
    if (y < MARGIN) {
      page++;
      y = pageH - MARGIN - fontSize;
    }
    positions.push({ page, y });
  });
  return { positions, pages: page + 1, lineHeight, titleY, ruleY };
}

const FONTS: Record<TocFamily, [StandardFonts, StandardFonts]> = {
  Helvetica: [StandardFonts.Helvetica, StandardFonts.HelveticaBold],
  Times: [StandardFonts.TimesRoman, StandardFonts.TimesRomanBold],
  Courier: [StandardFonts.Courier, StandardFonts.CourierBold],
};

const color = (hex: string) => {
  const c = hexToRgb01(hex);
  return rgb(c.r, c.g, c.b);
};

function truncate(font: PDFFont, text: string, size: number, maxWidth: number): string {
  if (font.widthOfTextAtSize(text, size) <= maxWidth) return text;
  let t = text;
  while (t.length > 1 && font.widthOfTextAtSize(`${t}…`, size) > maxWidth) t = t.slice(0, -1);
  return `${t.trimEnd()}…`;
}

export interface TocResult {
  bytes: Uint8Array;
  tocPages: number;
  replacedChars: boolean;
}

export async function insertToc(bytes: Uint8Array, opts: TocOptions): Promise<TocResult> {
  const style: TocStyle = { ...DEFAULT_TOC_STYLE, ...opts.style };
  const doc = await PDFDocument.load(bytes, { updateMetadata: false });
  const original = doc.getPages();
  const entries = opts.entries.filter((e) => e.pageIndex >= 0 && e.pageIndex < original.length);
  if (!entries.length) throw new UserFacingError("Add at least one entry that points at a page in this PDF.");
  const insertAt = Math.min(Math.max(0, opts.insertAt), original.length);

  // Match the visible size of the page it follows (or the first page), upright, no /Rotate.
  const ref = visibleBox(original[Math.max(0, insertAt - 1)]);
  const W = ref.width;
  const H = ref.height;
  const size = opts.fontSize;
  const [regularName, boldName] = FONTS[style.family] ?? FONTS.Helvetica;
  const font = await doc.embedFont(regularName);
  const bold = await doc.embedFont(boldName);
  const levels = entries.map((e) => e.level);
  const layout = layoutToc(H, levels, size, style);
  const labels = tocLabels(levels, style.numbering);
  const k = layout.pages;
  const finalPageNo = (origIndex: number) => (origIndex < insertAt ? origIndex : origIndex + k) + 1;
  const textColor = color(style.textColor);
  const accent = color(style.accentColor);

  const tocPages = Array.from({ length: k }, (_, i) => doc.insertPage(insertAt + i, [W, H]));
  let replacedChars = false;

  const rawTitle = opts.title.trim() || "Contents";
  const title = encodableText(bold, style.titleUppercase ? rawTitle.toUpperCase() : rawTitle);
  replacedChars ||= title.replaced;
  const titleSize = size * style.titleScale;
  const titleW = bold.widthOfTextAtSize(title.text, titleSize);
  tocPages[0].drawText(title.text, {
    x: style.titleAlign === "center" ? (W - titleW) / 2 : MARGIN,
    y: layout.titleY,
    size: titleSize,
    font: bold,
    color: color(style.titleColor),
  });
  if (style.titleRule) {
    tocPages[0].drawLine({
      start: { x: MARGIN, y: layout.ruleY },
      end: { x: W - MARGIN, y: layout.ruleY },
      thickness: 0.75,
      color: accent,
    });
  }

  // Label column width per level, so entries of one level line up after their numbers.
  const labelCol = new Map<number, number>();
  labels.forEach((l, i) => {
    if (!l) return;
    const lv = Math.min(entries[i].level, 6);
    const w = (lv === 0 && style.topLevelBold ? bold : font).widthOfTextAtSize(l, size) + size * 0.7;
    labelCol.set(lv, Math.max(labelCol.get(lv) ?? 0, w));
  });
  const topCol = labelCol.get(0) ?? 0;
  const leaderChar = style.leader === "dashes" ? "-" : ".";
  const leaderW = font.widthOfTextAtSize(leaderChar, size);
  const gapW = font.widthOfTextAtSize(".", size);
  entries.forEach((e, i) => {
    const pos = layout.positions[i];
    const page = tocPages[pos.page];
    const lv = Math.min(e.level, 6);
    // Unnumbered sub-levels under a numbered top level hang from the top-level text, not the number.
    const x =
      lv > 0 && style.numbering !== "outline" && topCol
        ? MARGIN + topCol + (lv - 1) * style.indent + Math.min(style.indent, 12)
        : MARGIN + lv * style.indent;
    const num = String(finalPageNo(e.pageIndex));
    const numW = font.widthOfTextAtSize(num, size);
    const numX = W - MARGIN - numW;
    const top = e.level === 0;
    const f = top && style.topLevelBold ? bold : font;
    if (labels[i]) {
      page.drawText(labels[i], { x, y: pos.y, size, font: f, color: textColor });
    }
    const textX = x + (labelCol.get(lv) ?? 0);
    const raw = e.title.trim() || "Untitled";
    const enc = encodableText(f, top && style.topLevelUppercase ? raw.toUpperCase() : raw);
    replacedChars ||= enc.replaced;
    const text = truncate(f, enc.text, size, numX - textX - gapW * 4);
    const textW = f.widthOfTextAtSize(text, size);
    page.drawText(text, { x: textX, y: pos.y, size, font: f, color: textColor });
    page.drawText(num, { x: numX, y: pos.y, size, font, color: textColor });
    const from = textX + textW + gapW * 1.5;
    const to = numX - gapW * 1.5;
    if (style.leader === "line") {
      if (to - from > gapW * 2) {
        page.drawLine({ start: { x: from, y: pos.y + size * 0.05 }, end: { x: to, y: pos.y + size * 0.05 }, thickness: 0.5, color: accent });
      }
    } else if (style.leader !== "none") {
      const unit = `${leaderChar} `;
      const count = Math.floor((to - from) / (leaderW + font.widthOfTextAtSize(" ", size)));
      if (count > 0) {
        const dots = unit.repeat(count).trimEnd();
        page.drawText(dots, { x: to - font.widthOfTextAtSize(dots, size), y: pos.y, size, font, color: accent });
      }
    }
    // Clickable area covering the whole line.
    const target = doc.getPage(finalPageNo(e.pageIndex) - 1);
    const annot = doc.context.register(
      doc.context.obj({
        Type: "Annot",
        Subtype: "Link",
        Rect: [x, pos.y - size * 0.3, W - MARGIN, pos.y + size * 0.9],
        Border: [0, 0, 0],
        Dest: [target.ref, PDFName.of("XYZ"), PDFNull, PDFNull, PDFNull],
        F: PDFNumber.of(4),
      })
    );
    page.node.addAnnot(annot);
  });

  return { bytes: await doc.save({ useObjectStreams: true }), tocPages: k, replacedChars };
}
