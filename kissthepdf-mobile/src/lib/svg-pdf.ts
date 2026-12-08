import { PDFDocument } from "@cantoo/pdf-lib";
import { UserFacingError } from "@web/features/tools/core/pdf-io";
import { parseSvgSize } from "@web/features/tools/convert/ops/sniff";

/**
 * SVG to PDF as vectors, with @cantoo/pdf-lib's SVG renderer (paths, shapes,
 * text, gradients-free fills, embedded PNG/JPEG images). Phones have no
 * built-in SVG decoder to fall back on, and the result stays sharp at any zoom.
 * Each SVG becomes one page at its own size (CSS px → pt).
 */
export async function svgsToPdf(files: { name: string; text: string }[]): Promise<{ bytes: Uint8Array; fallbackSizes: string[] }> {
  if (!files.length) throw new UserFacingError("Choose at least one SVG file.");
  const doc = await PDFDocument.create();
  doc.setTitle(files.length === 1 ? files[0].name.replace(/\.svg$/i, "") : "SVG images");
  doc.setProducer("KissThePDF");
  const fallbackSizes: string[] = [];
  for (const f of files) {
    if (!/<svg\b/i.test(f.text)) throw new UserFacingError(`${f.name} isn't an SVG image.`);
    const size = parseSvgSize(f.text);
    if (size.fallback) fallbackSizes.push(f.name);
    const w = size.width * 0.75;
    const h = size.height * 0.75;
    const page = doc.addPage([w, h]);
    const svg = /<image\b/i.test(f.text) ? await doc.embedSvg(f.text) : f.text;
    try {
      page.drawSvg(svg, { x: 0, y: h, width: w, height: h });
    } catch {
      throw new UserFacingError(`${f.name} uses SVG features this converter can't draw. The website's SVG to PDF can rasterise it instead.`);
    }
  }
  return { bytes: await doc.save({ useObjectStreams: true }), fallbackSizes };
}
