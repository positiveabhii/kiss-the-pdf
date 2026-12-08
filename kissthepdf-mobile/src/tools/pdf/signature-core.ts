import { LineCapStyle, degrees, rgb, type PDFDocument } from "@cantoo/pdf-lib";
import { loadPdf, savePdf, UserFacingError } from "@web/features/tools/core/pdf-io";
import { clampToPage, cornerRect, localToUser, pageFrame, uprightPlacement, type Corner } from "@web/features/tools/forms/ops/geometry";
import { isolatePageContent } from "@web/features/tools/forms/ops/pdf-objects";

/** A stroke is a flat list of points [x0, y0, x1, y1, …] in pad coordinates (y down). */
export type Stroke = number[];

export type Bounds = { x: number; y: number; width: number; height: number };

export function strokeBounds(strokes: Stroke[], pad = 0): Bounds | null {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const s of strokes) {
    for (let i = 0; i + 1 < s.length; i += 2) {
      minX = Math.min(minX, s[i]);
      maxX = Math.max(maxX, s[i]);
      minY = Math.min(minY, s[i + 1]);
      maxY = Math.max(maxY, s[i + 1]);
    }
  }
  if (!Number.isFinite(minX)) return null;
  return { x: minX - pad, y: minY - pad, width: maxX - minX + 2 * pad, height: maxY - minY + 2 * pad };
}

/** SVG path data for strokes, shifted by (-dx, -dy). Single points become a zero-length line (a dot with round caps). */
export function strokesToPath(strokes: Stroke[], dx = 0, dy = 0): string {
  const r = (n: number) => Math.round(n * 10) / 10;
  return strokes
    .filter((s) => s.length >= 2)
    .map((s) => {
      const pts: string[] = [];
      for (let i = 0; i + 1 < s.length; i += 2) pts.push(`${r(s[i] - dx)} ${r(s[i + 1] - dy)}`);
      if (pts.length === 1) pts.push(pts[0]);
      return `M ${pts[0]} L ${pts.slice(1).join(" L ")}`;
    })
    .join(" ");
}

export type SignatureStamp = {
  strokes: Stroke[];
  /** Pen width in pad units. */
  penWidth: number;
  color: { r: number; g: number; b: number };
  /** 0-based pages. */
  pages: number[];
  corner: Corner;
  /** Width of the signature on the page, points. */
  widthPt: number;
  marginPt: number;
};

/** Draws the signature as vector paths into each page's content, upright on rotated pages. */
export async function stampSignature(bytes: Uint8Array, o: SignatureStamp): Promise<{ data: Uint8Array; pages: number }> {
  const b = strokeBounds(o.strokes, o.penWidth);
  if (!b || b.width <= 0 || b.height <= 0) throw new UserFacingError("Draw your signature first.");
  if (!o.pages.length) throw new UserFacingError("Choose at least one page.");
  const doc: PDFDocument = await loadPdf(bytes);
  const path = strokesToPath(o.strokes, b.x, b.y);
  const seen = new Set<number>();
  for (const idx of o.pages) {
    if (idx < 0 || idx >= doc.getPageCount()) throw new UserFacingError(`This PDF has no page ${idx + 1}.`);
    if (seen.has(idx)) continue;
    seen.add(idx);
    const page = doc.getPage(idx);
    const frame = pageFrame(page);
    const height = (o.widthPt * b.height) / b.width;
    const rect = clampToPage(frame, cornerRect(frame, o.corner, o.marginPt, o.widthPt, height));
    const p = uprightPlacement(frame, rect);
    const scale = rect.width / b.width;
    // drawSvgPath's origin is the path's top-left; that's local (0, height) in the upright placement.
    const origin = localToUser(p, 0, rect.height);
    isolatePageContent(doc, page);
    page.drawSvgPath(path, {
      x: origin.x,
      y: origin.y,
      scale,
      rotate: degrees(p.rotate),
      borderColor: rgb(o.color.r, o.color.g, o.color.b),
      borderWidth: o.penWidth,
      borderLineCap: LineCapStyle.Round,
    });
  }
  return { data: await savePdf(doc), pages: seen.size };
}
