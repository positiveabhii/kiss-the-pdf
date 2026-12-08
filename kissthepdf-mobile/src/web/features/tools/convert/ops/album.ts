// Copied from kissthepdf-web/src/features/tools/convert/ops/album.ts by scripts/sync-from-web.mjs (source sha256 195896ca1fc0).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { StandardFonts, rgb, type PDFFont, type PDFPage } from "@cantoo/pdf-lib";

import { PLAIN_STYLE, autoTextColor, luminance, captionColorFor, captionsInMat, framedPlacement, type AlbumStyle, type CaptionFont } from "./album-style";

import {
  createImageDoc,
  drawCenteredText,
  drawImageInBox,
  embedHelvetica,
  embedPrepared,
  fitText,
  hexColor,
  saveImageDoc,
  type PreparedImage,
} from "./images-pdf";
import {
  PAGE_TEMPLATES,
  albumLayout,
  contactSheetLayout,
  orient,
  type AlbumLayout,
  type AlbumPerPage,
  type FitMode,
} from "./layout";

/** Images are produced on demand so only one decoded photo is in memory at a time. */
export type ImageSource = (index: number) => Promise<PreparedImage>;

interface Common {
  count: number;
  getImage: ImageSource;
  onProgress?: (i: number, n: number) => void;
  signal?: AbortSignal;
  title?: string;
}

function checkAbort(signal?: AbortSignal) {
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
}

// ---------------------------------------------------------------------------
// Photo album

export interface AlbumOptions {
  pageSize: keyof typeof PAGE_TEMPLATES;
  orientation: "portrait" | "landscape";
  perPage: AlbumPerPage;
  marginPt: number;
  gapPt: number;
  background: string;
  fit: FitMode;
  /** One caption per photo, or null for no captions. */
  captions: string[] | null;
  captionSize?: number;
  /** Mat, border, caption type and cover page (see album-style.ts). */
  style?: AlbumStyle;
  /** Cover page text, used when `style.cover` is on. */
  coverTitle?: string;
  coverSubtitle?: string;
}

export const CAPTION_SIZE = 9;

export function albumPageLayout(
  o: Pick<AlbumOptions, "pageSize" | "orientation" | "perPage" | "marginPt" | "gapPt"> & { captions: boolean; captionSize?: number; style?: AlbumStyle }
): AlbumLayout {
  const [pageWidth, pageHeight] = orient(PAGE_TEMPLATES[o.pageSize], o.orientation);
  const size = o.style?.captionSize ?? o.captionSize ?? CAPTION_SIZE;
  const strip = o.captions && !(o.style && captionsInMat(o.style));
  return albumLayout({
    pageWidth,
    pageHeight,
    perPage: o.perPage,
    marginPt: o.marginPt,
    gapPt: o.gapPt,
    captionHeightPt: strip ? size * 2.2 : 0,
  });
}

const STANDARD_FONT: Record<CaptionFont, StandardFonts> = {
  sans: StandardFonts.Helvetica,
  "sans-bold": StandardFonts.HelveticaBold,
  serif: StandardFonts.TimesRoman,
  "serif-italic": StandardFonts.TimesRomanItalic,
  mono: StandardFonts.Courier,
};

function drawCover(page: PDFPage, title: PDFFont, sub: PDFFont, o: AlbumOptions, style: AlbumStyle) {
  const { width: W, height: H } = page.getSize();
  const ink = hexColor(autoTextColor(o.background));
  const maxW = W - 2 * Math.max(48, o.marginPt);
  const t = (o.coverTitle ?? "").trim() || "Photo album";
  const titleSize = Math.min(34, Math.max(18, W / 18));
  const cy = H * 0.56;
  drawCenteredText(page, title, t, { x: (W - maxW) / 2, y: cy, width: maxW, height: titleSize * 1.4 }, titleSize, ink);
  page.drawLine({
    start: { x: W / 2 - 36, y: cy - 10 },
    end: { x: W / 2 + 36, y: cy - 10 },
    thickness: 1.2,
    color: hexColor(style.coverAccent),
  });
  const s = (o.coverSubtitle ?? "").trim();
  if (s) drawCenteredText(page, sub, s, { x: (W - maxW) / 2, y: cy - 44, width: maxW, height: 20 }, 11, ink);
}

export async function buildAlbumPdf(opts: AlbumOptions & Common): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const style = opts.style ?? { ...PLAIN_STYLE, captionSize: opts.captionSize ?? CAPTION_SIZE };
  const layout = albumPageLayout({ ...opts, captions: !!opts.captions, style });
  const doc = await createImageDoc(opts.coverTitle?.trim() || opts.title);
  const font = opts.captions ? await doc.embedFont(STANDARD_FONT[style.captionFont]) : null;
  const size = style.captionSize;
  const textColor = hexColor(captionColorFor(style, opts.background));
  const perPage = layout.cells.length;
  const shadow = rgb(0, 0, 0);
  if (style.cover) {
    const page = doc.addPage([layout.pageWidth, layout.pageHeight]);
    page.drawRectangle({ x: 0, y: 0, width: layout.pageWidth, height: layout.pageHeight, color: hexColor(opts.background) });
    const titleFont = await doc.embedFont(STANDARD_FONT[style.coverFont]);
    const subFont = await doc.embedFont(style.coverFont === "mono" ? StandardFonts.Courier : StandardFonts.Helvetica);
    drawCover(page, titleFont, subFont, opts, style);
  }
  let page = null as PDFPage | null;
  for (let i = 0; i < opts.count; i++) {
    checkAbort(opts.signal);
    opts.onProgress?.(i + 1, opts.count);
    const slot = i % perPage;
    if (slot === 0) {
      page = doc.addPage([layout.pageWidth, layout.pageHeight]);
      page.drawRectangle({ x: 0, y: 0, width: layout.pageWidth, height: layout.pageHeight, color: hexColor(opts.background) });
    }
    const cell = layout.cells[slot];
    const image = await embedPrepared(doc, await opts.getImage(i));
    const place = framedPlacement(cell, image.width, image.height, opts.fit, style);
    const framed = style.matPt > 0 || style.matBottomPt > 0;
    if (style.shadow) {
      const off = Math.max(1.2, Math.min(3, place.frame.width / 120));
      page!.drawRectangle({ ...place.frame, x: place.frame.x + off, y: place.frame.y - off, color: shadow, opacity: 0.16 });
    }
    if (framed) page!.drawRectangle({ ...place.frame, color: hexColor(style.matColor) });
    drawImageInBox(page!, image, place.photo, opts.fit);
    if (style.borderPt > 0) {
      const b = style.borderPt;
      page!.drawRectangle({
        x: place.frame.x + b / 2,
        y: place.frame.y + b / 2,
        width: Math.max(0, place.frame.width - b),
        height: Math.max(0, place.frame.height - b),
        borderColor: hexColor(style.borderColor),
        borderWidth: b,
      });
    }
    const raw = opts.captions?.[i]?.trim();
    const caption = raw && style.captionUpper ? raw.toUpperCase() : raw;
    if (font && place.caption && caption) {
      drawCenteredText(page!, font, caption, place.caption, size, textColor);
    }
  }
  return { bytes: await saveImageDoc(doc), pageCount: doc.getPageCount() };
}

// ---------------------------------------------------------------------------
// Contact sheet

export interface ContactSheetOptions {
  pageSize: keyof typeof PAGE_TEMPLATES;
  orientation: "portrait" | "landscape";
  cols: number;
  labels: string[] | null;
  title: string;
  pageNumbers: boolean;
  /** Thumbnail box height ÷ width (0.75 = 4:3 landscape box). */
  aspect?: number;
  /** "fit" shows the whole image, "fill" crops it to the box. */
  fit?: FitMode;
  /** Page colour; cells, borders and text follow it (light or dark). */
  background?: string;
  marginPt?: number;
  gapPt?: number;
  /** Blank ruled lines under each thumbnail for handwritten notes. */
  noteLines?: number;
}

export const CONTACT = {
  marginPt: 28,
  gapPt: 8,
  labelSize: 6.5,
  titleSize: 13,
  footerSize: 8,
  noteLinePt: 11,
};

function contactLabelBlock(labels: boolean, noteLines: number): number {
  return (labels ? CONTACT.labelSize * 2.2 : 0) + Math.max(0, noteLines) * CONTACT.noteLinePt;
}

export function contactPageLayout(
  o: Pick<ContactSheetOptions, "pageSize" | "orientation" | "cols" | "title" | "pageNumbers" | "aspect" | "marginPt" | "gapPt" | "noteLines"> & {
    labels: boolean;
    count: number;
  }
) {
  const [pageWidth, pageHeight] = orient(PAGE_TEMPLATES[o.pageSize], o.orientation);
  return contactSheetLayout({
    count: o.count,
    pageWidth,
    pageHeight,
    cols: o.cols,
    marginPt: o.marginPt ?? CONTACT.marginPt,
    gapPt: o.gapPt ?? CONTACT.gapPt,
    labelHeightPt: contactLabelBlock(o.labels, o.noteLines ?? 0),
    headerHeightPt: o.title.trim() ? CONTACT.titleSize * 2.2 : 0,
    footerHeightPt: o.pageNumbers ? CONTACT.footerSize * 2.4 : 0,
    boxAspect: o.aspect,
  });
}

/** Cell, border and text colours that suit a light or a dark page. */
export function contactPalette(background: string) {
  const dark = luminance(background) < 0.45;
  return dark
    ? { cell: "#1c1c1f", border: "#3f3f46", label: "#e4e4e7", title: "#fafafa", muted: "#a1a1aa", rule: "#52525b" }
    : { cell: "#f8fafc", border: "#e2e8f0", label: "#334155", title: "#0f172a", muted: "#64748b", rule: "#cbd5e1" };
}

export async function buildContactSheetPdf(opts: ContactSheetOptions & Common): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const layout = contactPageLayout({ ...opts, labels: !!opts.labels });
  const doc = await createImageDoc(opts.title.trim() || opts.title);
  const font = await embedHelvetica(doc);
  const bold = layout.header ? await doc.embedFont(StandardFonts.HelveticaBold) : font;
  const background = opts.background ?? "#ffffff";
  const pal = contactPalette(background);
  const paintPage = luminance(background) < 0.995;
  const fit = opts.fit ?? "fit";
  const noteLines = Math.max(0, opts.noteLines ?? 0);
  const labelH = opts.labels ? CONTACT.labelSize * 2.2 : 0;
  const pages: PDFPage[] = [];
  for (let i = 0; i < opts.count; i++) {
    checkAbort(opts.signal);
    opts.onProgress?.(i + 1, opts.count);
    const slot = i % layout.perPage;
    if (slot === 0) {
      const page = doc.addPage([layout.pageWidth, layout.pageHeight]);
      pages.push(page);
      if (paintPage) page.drawRectangle({ x: 0, y: 0, width: layout.pageWidth, height: layout.pageHeight, color: hexColor(background) });
      if (layout.header) {
        const t = opts.title.trim();
        page.drawText(fitText(bold, t, CONTACT.titleSize, layout.header.width), {
          x: layout.header.x,
          y: layout.header.y + (layout.header.height - CONTACT.titleSize) / 2,
          size: CONTACT.titleSize,
          font: bold,
          color: hexColor(pal.title),
        });
      }
    }
    const page = pages[pages.length - 1];
    const cell = layout.cells[slot];
    page.drawRectangle({ ...cell.image, color: hexColor(pal.cell), borderColor: hexColor(pal.border), borderWidth: 0.5 });
    const image = await embedPrepared(doc, await opts.getImage(i));
    const pad = fit === "fill" ? 0.5 : 2;
    drawImageInBox(
      page,
      image,
      { x: cell.image.x + pad, y: cell.image.y + pad, width: cell.image.width - 2 * pad, height: cell.image.height - 2 * pad },
      fit
    );
    if (cell.caption) {
      const label = opts.labels?.[i];
      const top = cell.caption.y + cell.caption.height;
      if (label && labelH > 0) {
        drawCenteredText(page, font, label, { ...cell.caption, y: top - labelH, height: labelH }, CONTACT.labelSize, hexColor(pal.label));
      }
      for (let n = 1; n <= noteLines; n++) {
        const y = top - labelH - n * CONTACT.noteLinePt + 2;
        page.drawLine({
          start: { x: cell.caption.x + 2, y },
          end: { x: cell.caption.x + cell.caption.width - 2, y },
          thickness: 0.4,
          color: hexColor(pal.rule),
        });
      }
    }
  }
  if (layout.footer) {
    pages.forEach((page, i) => {
      drawCenteredText(page, font, `Page ${i + 1} of ${pages.length}`, layout.footer!, CONTACT.footerSize, hexColor(pal.muted));
    });
  }
  return { bytes: await saveImageDoc(doc), pageCount: pages.length };
}
