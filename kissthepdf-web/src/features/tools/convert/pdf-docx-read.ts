import type { PDFDocumentProxy, PDFPageProxy } from "pdfjs-dist";

import { getPdfJs } from "../core/pdfjs";
import { fontStyle, multiplyMatrix, richPieces, type DocxImage, type FontStyle, type PageImage, type PageInput } from "./ops/pdf-docx";
import { drawPdfJsImage, getObj, type PdfJsImage } from "./pdfjs-images";

/**
 * Browser side of PDF to Word: read each page with pdf.js into the plain
 * `PageInput` the DOM-free model builder (ops/pdf-docx) works on.
 *
 *  - text items, mapped through the page's viewport so /Rotate is honoured;
 *  - bold/italic, from the real font names pdf.js loads with the operator list;
 *  - images, located by replaying the transforms in the operator list and
 *    re-encoded on a canvas. One image failing never fails the conversion.
 */

export interface ReadOptions {
  includeImages: boolean;
  onProgress?: (done: number, total: number) => void;
  signal?: AbortSignal;
}

export interface ReadResult {
  pages: PageInput[];
  images: Map<string, DocxImage>;
  /** Text fragments left out because they aren't horizontal (watermarks, sideways labels). */
  rotatedText: number;
  /** Images that could not be decoded or were over the limits. */
  imagesFailed: number;
  /** Full-page pictures behind text (scans with a text layer) that were left out. */
  backgroundsSkipped: number;
}

/** Longest side of an embedded picture, in pixels. */
const MAX_IMAGE_SIDE = 2400;
/** Pictures are resampled to at most this resolution at their size on the page. */
const MAX_IMAGE_DPI = 300;
const MAX_IMAGES = 400;
const MAX_IMAGE_BYTES = 200 * 1024 * 1024;
/** Smaller than this (points or pixels) is a rule, dot or spacer, not a picture. */
const MIN_IMAGE_SIZE = 8;

const aborted = () => new DOMException("Aborted", "AbortError");

interface Placed {
  objId: string | null;
  inline: PdfJsImage | null;
  x: number;
  top: number;
  width: number;
  height: number;
}

type Ops = { fnArray: number[]; argsArray: unknown[] };

/** Replay save/restore/transform to find where each image is painted, in upright page space (y up). */
function locateImages(list: Ops, OPS: Record<string, number>, viewport: { transform: number[]; height: number }): Placed[] {
  const out: Placed[] = [];
  const stack: number[][] = [];
  let ctm = [1, 0, 0, 1, 0, 0];
  const asMatrix = (v: unknown): number[] | null => {
    const m = v as ArrayLike<number> | null | undefined;
    return m && typeof m.length === "number" && m.length >= 6 ? Array.from({ length: 6 }, (_, i) => Number(m[i])) : null;
  };
  for (let i = 0; i < list.fnArray.length; i++) {
    const fn = list.fnArray[i];
    const args = list.argsArray[i] as unknown[] | null;
    if (fn === OPS.save) stack.push(ctm);
    else if (fn === OPS.restore) ctm = stack.pop() ?? ctm;
    else if (fn === OPS.transform) {
      // Arguments are either the six numbers or one array holding them.
      const m = asMatrix(args) ?? asMatrix(args?.[0]);
      if (m) ctm = multiplyMatrix(ctm, m);
    } else if (fn === OPS.paintFormXObjectBegin) {
      stack.push(ctm);
      const m = asMatrix(args?.[0]);
      if (m) ctm = multiplyMatrix(ctm, m);
    } else if (fn === OPS.paintFormXObjectEnd) ctm = stack.pop() ?? ctm;
    else if (fn === OPS.paintImageXObject || fn === OPS.paintInlineImageXObject) {
      const first = args?.[0];
      const objId = fn === OPS.paintImageXObject && typeof first === "string" ? first : null;
      const inline = fn === OPS.paintInlineImageXObject && first && typeof first === "object" ? (first as PdfJsImage) : null;
      if (!objId && !inline) continue;
      // The image fills the unit square of the current transform.
      const m = multiplyMatrix(viewport.transform, ctm);
      const xs = [m[4], m[0] + m[4], m[2] + m[4], m[0] + m[2] + m[4]];
      const ys = [m[5], m[1] + m[5], m[3] + m[5], m[1] + m[3] + m[5]];
      const width = Math.hypot(m[0], m[1]);
      const height = Math.hypot(m[2], m[3]);
      if (![width, height, ...xs, ...ys].every(Number.isFinite)) continue;
      out.push({ objId, inline, x: Math.min(...xs), top: viewport.height - Math.min(...ys), width, height });
    }
  }
  return out;
}

function canvasBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

/** Re-encode a decoded pdf.js image: PNG when it has transparency or is small, JPEG otherwise. */
async function encodeImage(img: PdfJsImage, widthPt: number, heightPt: number): Promise<DocxImage | null> {
  if (!(img.width >= 1) || !(img.height >= 1)) return null;
  const source = document.createElement("canvas");
  let target = source;
  try {
    if (!drawPdfJsImage(img, source)) return null;
    const scale = Math.min(
      1,
      MAX_IMAGE_SIDE / Math.max(img.width, img.height),
      Math.max((widthPt / 72) * MAX_IMAGE_DPI, 64) / img.width,
      Math.max((heightPt / 72) * MAX_IMAGE_DPI, 64) / img.height
    );
    if (scale < 1) {
      target = document.createElement("canvas");
      target.width = Math.max(1, Math.round(img.width * scale));
      target.height = Math.max(1, Math.round(img.height * scale));
      const ctx = target.getContext("2d");
      if (!ctx) return null;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(source, 0, 0, target.width, target.height);
    }
    let png = target.width * target.height <= 200 * 200;
    if (!png) {
      const px = target.getContext("2d")?.getImageData(0, 0, target.width, target.height).data;
      if (!px) return null;
      for (let i = 3; i < px.length; i += 4) {
        if (px[i] < 250) {
          png = true;
          break;
        }
      }
    }
    const blob = png ? await canvasBlob(target, "image/png") : await canvasBlob(target, "image/jpeg", 0.9);
    if (!blob || blob.size === 0) return null;
    // A browser that can't write the requested type falls back to PNG.
    return { data: new Uint8Array(await blob.arrayBuffer()), type: blob.type === "image/jpeg" ? "jpg" : "png" };
  } catch {
    return null;
  } finally {
    source.width = source.height = 0;
    target.width = target.height = 0;
  }
}

function fontStyles(page: PDFPageProxy, cache: Map<string, FontStyle>): (fontName: string) => FontStyle {
  return (fontName) => {
    const known = cache.get(fontName);
    if (known) return known;
    try {
      // Font objects are only present once the operator list has loaded them.
      if (page.commonObjs.has(fontName)) {
        const font = page.commonObjs.get(fontName) as { name?: string; bold?: boolean; italic?: boolean; black?: boolean } | null;
        const style = fontStyle(font?.name, { bold: font?.bold === true, italic: font?.italic === true, black: font?.black === true });
        cache.set(fontName, style);
        return style;
      }
    } catch {
      // fall through: unknown font, plain text
    }
    return { bold: false, italic: false };
  };
}

async function pageHasText(doc: PDFDocumentProxy, n: number): Promise<boolean> {
  const page = await doc.getPage(n);
  try {
    const content = await page.getTextContent();
    return content.items.some((it) => typeof (it as { str?: unknown }).str === "string" && (it as { str: string }).str.trim() !== "");
  } finally {
    page.cleanup();
  }
}

export async function readPdfForDocx(doc: PDFDocumentProxy, pageNumbers: number[], opts: ReadOptions): Promise<ReadResult> {
  const { includeImages, onProgress, signal } = opts;
  const result: ReadResult = { pages: [], images: new Map(), rotatedText: 0, imagesFailed: 0, backgroundsSkipped: 0 };
  const total = pageNumbers.length;

  // A scan has nothing to convert: find that out before decoding any images.
  let anyText = false;
  for (const n of pageNumbers) {
    if (signal?.aborted) throw aborted();
    if (await pageHasText(doc, n)) {
      anyText = true;
      break;
    }
  }
  if (!anyText) {
    for (const n of pageNumbers) result.pages.push({ number: n, width: 0, height: 0, pieces: [] });
    onProgress?.(total, total);
    return result;
  }

  const pdfjs = await getPdfJs();
  const OPS = pdfjs.OPS as unknown as Record<string, number>;
  const fontCache = new Map<string, FontStyle>();
  const failedKeys = new Set<string>();
  let imageBytes = 0;

  for (let i = 0; i < total; i++) {
    if (signal?.aborted) throw aborted();
    const n = pageNumbers[i];
    const page = await doc.getPage(n);
    try {
      const vp = page.getViewport({ scale: 1 });
      const viewport = { transform: Array.from(vp.transform as ArrayLike<number>), height: vp.height };

      // The operator list loads the fonts (for bold/italic) and decodes images.
      let list: Ops | null = null;
      try {
        list = (await page.getOperatorList()) as unknown as Ops;
      } catch {
        list = null; // damaged content stream: carry on with the text alone
      }
      const content = await page.getTextContent();
      const { pieces, rotated } = richPieces(content.items, { viewport, style: fontStyles(page, fontCache) });
      result.rotatedText += rotated;
      const hasText = pieces.some((p) => p.str.trim());

      const images: PageImage[] = [];
      if (includeImages && list) {
        let inlineCount = 0;
        for (const placed of locateImages(list, OPS, viewport)) {
          if (signal?.aborted) throw aborted();
          if (placed.width < MIN_IMAGE_SIZE || placed.height < MIN_IMAGE_SIZE) continue;
          if (hasText && placed.width * placed.height >= vp.width * vp.height * 0.85) {
            result.backgroundsSkipped++;
            continue;
          }
          const key = placed.objId ? (placed.objId.startsWith("g_") ? placed.objId : `p${n}_${placed.objId}`) : `p${n}_inline${inlineCount++}`;
          if (failedKeys.has(key)) {
            result.imagesFailed++;
            continue;
          }
          if (!result.images.has(key)) {
            let encoded: DocxImage | null = null;
            if (result.images.size < MAX_IMAGES && imageBytes < MAX_IMAGE_BYTES) {
              try {
                const obj = placed.inline ?? (placed.objId ? await getObj(page, placed.objId) : null);
                if (obj && obj.width >= MIN_IMAGE_SIZE && obj.height >= MIN_IMAGE_SIZE) encoded = await encodeImage(obj, placed.width, placed.height);
                else if (obj) continue; // a tiny bitmap stretched large: decoration
              } catch {
                encoded = null;
              }
            }
            if (!encoded) {
              failedKeys.add(key);
              result.imagesFailed++;
              continue;
            }
            imageBytes += encoded.data.byteLength;
            result.images.set(key, encoded);
          }
          images.push({ id: key, x: placed.x, top: placed.top, width: placed.width, height: placed.height });
        }
      }

      result.pages.push({ number: n, width: vp.width, height: vp.height, pieces, images });
    } finally {
      page.cleanup();
    }
    onProgress?.(i + 1, total);
  }
  return result;
}
