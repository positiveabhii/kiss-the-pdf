/**
 * Geometry for OCR: how a rendered page image relates to the PDF page it came
 * from. Pure math, no DOM and no PDF library, so it runs under Vitest.
 *
 * Three coordinate spaces are involved:
 *
 *  - PDF user space: points, origin bottom-left, y up. Independent of /Rotate.
 *  - Image space: pixels of the page as pdf.js rendered it (so already turned
 *    by /Rotate and clipped to the visible box), origin top-left, y down.
 *  - Layer space: the page of the text-only PDF the OCR engine writes for one
 *    image. Points, origin bottom-left, y up, covering the whole image.
 *
 * A matrix is [a, b, c, d, e, f] as in a PDF `cm` operator:
 *   x' = a·x + c·y + e,  y' = b·x + d·y + f.
 */

export type Matrix = [number, number, number, number, number, number];

export interface OcrPageGeometry {
  /** Visible box in user space, [x0, y0, x1, y1] (pdf.js `page.view`). */
  view: [number, number, number, number];
  /** The page's /Rotate in degrees; any multiple of 90. */
  rotation: number;
  /** Image pixels per user-space unit (pdf.js `viewport.scale`). */
  scale: number;
}

export interface Size {
  width: number;
  height: number;
}

export function normalizeRotation(rotation: number): 0 | 90 | 180 | 270 {
  const r = ((Math.round(rotation / 90) * 90) % 360 + 360) % 360;
  return r as 0 | 90 | 180 | 270;
}

/** Size of the rendered image in pixels (before the canvas rounds it). */
export function imageSize(geom: OcrPageGeometry): Size {
  const [x0, y0, x1, y1] = geom.view;
  const w = Math.abs(x1 - x0) * geom.scale;
  const h = Math.abs(y1 - y0) * geom.scale;
  return normalizeRotation(geom.rotation) % 180 === 0 ? { width: w, height: h } : { width: h, height: w };
}

/** Image pixel (top-left origin, y down) → PDF user space. The inverse of pdf.js's viewport transform. */
export function imageToPdfMatrix(geom: OcrPageGeometry): Matrix {
  const [ax, ay, bx, by] = geom.view;
  const x0 = Math.min(ax, bx);
  const x1 = Math.max(ax, bx);
  const y0 = Math.min(ay, by);
  const y1 = Math.max(ay, by);
  const k = 1 / geom.scale;
  switch (normalizeRotation(geom.rotation)) {
    case 90:
      return [0, k, k, 0, x0, y0];
    case 180:
      return [-k, 0, 0, k, x1, y0];
    case 270:
      return [0, -k, -k, 0, x1, y1];
    default:
      return [k, 0, 0, -k, x0, y1];
  }
}

export function applyMatrix(m: Matrix, x: number, y: number): [number, number] {
  return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
}

/** The matrix that applies `first`, then `second`. */
export function compose(first: Matrix, second: Matrix): Matrix {
  const [a1, b1, c1, d1, e1, f1] = first;
  const [a2, b2, c2, d2, e2, f2] = second;
  return [
    a2 * a1 + c2 * b1,
    b2 * a1 + d2 * b1,
    a2 * c1 + c2 * d1,
    b2 * c1 + d2 * d1,
    a2 * e1 + c2 * f1 + e2,
    b2 * e1 + d2 * f1 + f2,
  ];
}

/**
 * Layer space → PDF user space: the matrix to draw the OCR engine's text-only
 * page with so every word lands on the pixels it was read from.
 *
 * `image` is the pixel size actually handed to the engine and `layer` the
 * page size of the PDF it returned; taking both as measured means the result
 * doesn't depend on what resolution the engine assumed for the image.
 */
export function layerToPdfMatrix(geom: OcrPageGeometry, image: Size, layer: Size): Matrix {
  const sx = image.width / layer.width;
  const sy = image.height / layer.height;
  const layerToImage: Matrix = [sx, 0, 0, -sy, 0, image.height];
  return compose(layerToImage, imageToPdfMatrix(geom));
}

/** A rectangle in image pixels → its bounding rectangle in PDF user space. */
export function imageRectToPdf(
  geom: OcrPageGeometry,
  rect: { x0: number; y0: number; x1: number; y1: number }
): { x: number; y: number; width: number; height: number } {
  const m = imageToPdfMatrix(geom);
  const [ax, ay] = applyMatrix(m, rect.x0, rect.y0);
  const [bx, by] = applyMatrix(m, rect.x1, rect.y1);
  return { x: Math.min(ax, bx), y: Math.min(ay, by), width: Math.abs(bx - ax), height: Math.abs(by - ay) };
}

export interface RenderLimits {
  /** Resolution to aim for. */
  dpi: number;
  /** Most pixels one page image may have. */
  maxPixels: number;
  /** Longest allowed side in pixels. */
  maxSide: number;
}

/** 300 DPI is what Tesseract is tuned for; the caps keep poster-sized pages from exhausting memory. */
export const OCR_RENDER_LIMITS: RenderLimits = { dpi: 300, maxPixels: 12_000_000, maxSide: 5000 };

/**
 * Render scale (pixels per point at `userUnit` 1) for a page of the given
 * size in points: the target DPI, lowered until the image fits the limits.
 */
export function ocrRenderScale(page: Size, limits: RenderLimits = OCR_RENDER_LIMITS): number {
  const w = Math.max(1, page.width);
  const h = Math.max(1, page.height);
  return Math.min(limits.dpi / 72, Math.sqrt(limits.maxPixels / (w * h)), limits.maxSide / Math.max(w, h));
}
