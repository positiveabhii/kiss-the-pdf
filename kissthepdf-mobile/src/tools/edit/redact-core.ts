import { PDFArray, PDFDict, PDFDocument, PDFName, PDFRawStream, PDFRef, decodePDFRawStream, type PDFPage } from "@cantoo/pdf-lib";
import { loadPdf, UserFacingError } from "@web/features/tools/core/pdf-io";
import type { VisualRect } from "@web/features/tools/forms/ops/geometry";
import type { Rgba } from "./png";

/**
 * True redaction, the phone version of the website's security/ops/redact.ts.
 *
 * Every page with a box is rendered to pixels by the app's native renderer,
 * the boxes are painted solid into those pixels (burnBoxes), and the page is
 * replaced by that one image. The page's text, vector content, images,
 * annotations and form fields are not copied at all, so nothing under a box
 * survives. Pages without boxes are copied unchanged and keep their text.
 *
 * Afterwards the output is re-opened and each redacted page is checked to be
 * just an image: no text operators, no fonts, no annotations, no nested forms.
 */

export type RedactColor = "black" | "white";

/**
 * Paint boxes (visual page points) into a rendered page, snapping outward to
 * whole pixels so an anti-aliased edge can't leak a sliver of a letter.
 */
export function burnBoxes(img: Rgba, boxes: VisualRect[], page: { width: number; height: number }, colorName: RedactColor): number {
  const sx = img.width / page.width;
  const sy = img.height / page.height;
  const v = colorName === "black" ? 0 : 255;
  let painted = 0;
  for (const b of boxes) {
    const x0 = Math.max(0, Math.floor(b.x * sx));
    const y0 = Math.max(0, Math.floor(b.y * sy));
    const x1 = Math.min(img.width, Math.ceil((b.x + b.width) * sx));
    const y1 = Math.min(img.height, Math.ceil((b.y + b.height) * sy));
    for (let y = y0; y < y1; y++) {
      let i = (y * img.width + x0) * 4;
      for (let x = x0; x < x1; x++, i += 4) {
        img.data[i] = v;
        img.data[i + 1] = v;
        img.data[i + 2] = v;
        img.data[i + 3] = 255;
        painted++;
      }
    }
  }
  return painted;
}

/** A redacted page as an encoded image, plus the page's displayed size in points. */
export type FlatPage = { bytes: Uint8Array; kind: "jpg" | "png"; width: number; height: number };

export type Verification = { ok: boolean; textOperators: number; fonts: number; annotations: number; formObjects: number };

export async function assembleRedacted(
  src: Uint8Array,
  flat: Map<number, FlatPage>,
  opts: { removeMetadata: boolean }
): Promise<{ bytes: Uint8Array; redactedPages: number[]; verification: Verification }> {
  if (flat.size === 0) throw new UserFacingError("Mark at least one area to redact.");
  const doc = await loadPdf(src);
  const out = await PDFDocument.create({ updateMetadata: false });
  const redactedPages: number[] = [];
  for (let i = 0; i < doc.getPageCount(); i++) {
    const f = flat.get(i);
    if (!f) {
      const [copied] = await out.copyPages(doc, [i]);
      if (opts.removeMetadata) {
        copied.node.delete(PDFName.of("Metadata"));
        copied.node.delete(PDFName.of("PieceInfo"));
      }
      out.addPage(copied);
      continue;
    }
    const img = f.kind === "png" ? await out.embedPng(f.bytes) : await out.embedJpg(f.bytes);
    const page = out.addPage([f.width, f.height]);
    page.drawImage(img, { x: 0, y: 0, width: f.width, height: f.height });
    redactedPages.push(i);
  }
  if (!opts.removeMetadata) {
    const title = doc.getTitle();
    const author = doc.getAuthor();
    const subject = doc.getSubject();
    const keywords = doc.getKeywords();
    const creator = doc.getCreator();
    const producer = doc.getProducer();
    const created = doc.getCreationDate();
    const modified = doc.getModificationDate();
    if (title) out.setTitle(title);
    if (author) out.setAuthor(author);
    if (subject) out.setSubject(subject);
    if (keywords) out.setKeywords([keywords]);
    if (creator) out.setCreator(creator);
    if (producer) out.setProducer(producer);
    if (created) out.setCreationDate(created);
    if (modified) out.setModificationDate(modified);
  }
  const bytes = await out.save({ useObjectStreams: true });
  return { bytes, redactedPages, verification: await verifyRedaction(bytes, redactedPages) };
}

function contentBytes(page: PDFPage): Uint8Array[] {
  const c = page.node.Contents();
  const streams = c instanceof PDFArray ? c.asArray().map((r) => page.doc.context.lookup(r)) : [c];
  const out: Uint8Array[] = [];
  for (const s of streams) {
    if (s instanceof PDFRawStream) out.push(decodePDFRawStream(s).decode());
  }
  return out;
}

const latin1 = (b: Uint8Array) => {
  let s = "";
  for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192));
  return s;
};

/** Re-open the output and confirm each redacted page carries nothing but its image. */
export async function verifyRedaction(bytes: Uint8Array, pages: number[]): Promise<Verification> {
  const doc = await PDFDocument.load(bytes, { updateMetadata: false });
  let textOperators = 0;
  let fonts = 0;
  let annotations = 0;
  let formObjects = 0;
  for (const i of pages) {
    const page = doc.getPage(i);
    for (const b of contentBytes(page)) {
      // Text-showing and text-object operators as whole tokens.
      textOperators += (latin1(b).match(/(^|[\s\]>)])(BT|Tj|TJ|'|")(?=[\s[(/<]|$)/g) ?? []).length;
    }
    const res = page.node.Resources();
    const fontDict = res?.lookup(PDFName.of("Font"));
    if (fontDict instanceof PDFDict) fonts += fontDict.keys().length;
    const xo = res?.lookup(PDFName.of("XObject"));
    if (xo instanceof PDFDict) {
      for (const k of xo.keys()) {
        const ref = xo.get(k);
        const obj = ref instanceof PDFRef ? doc.context.lookup(ref) : ref;
        const dict = obj instanceof PDFRawStream ? obj.dict : obj instanceof PDFDict ? obj : null;
        if (dict?.get(PDFName.of("Subtype")) !== PDFName.of("Image")) formObjects++;
      }
    }
    const annots = page.node.Annots();
    if (annots) annotations += annots.size();
  }
  return { ok: textOperators === 0 && fonts === 0 && annotations === 0 && formObjects === 0, textOperators, fonts, annotations, formObjects };
}
