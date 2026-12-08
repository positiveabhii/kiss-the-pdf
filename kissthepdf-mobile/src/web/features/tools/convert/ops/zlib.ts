// @mobile-adapted from kissthepdf-web/src/features/tools/convert/ops/zlib.ts (source sha256 d074960e5799).
// Hermes has no CompressionStream / DecompressionStream, so this uses
// pdf-lib's own zlib code (the same code that reads and writes PDF
// /FlateDecode streams). Same exports and behaviour as the web file.
import { decodePDFRawStream, PDFContext, PDFDict, PDFName, PDFRawStream } from "@cantoo/pdf-lib";

let ctx: PDFContext | null = null;
const context = () => (ctx ??= PDFContext.create());

/** zlib-wrapped deflate (what PNG IDAT, PDF /FlateDecode and TIFF compression 8 use). */
export async function zlibDeflate(bytes: Uint8Array): Promise<Uint8Array> {
  const stream = context().flateStream(bytes);
  return (stream as PDFRawStream).contents;
}

/**
 * Inflate zlib data. pdf-lib's decoder (from pdf.js) is lenient with the
 * slightly broken streams PDFs often hold; if it still fails, the error is
 * thrown, like the web version.
 */
export async function zlibInflate(bytes: Uint8Array): Promise<Uint8Array> {
  const dict = PDFDict.withContext(context());
  dict.set(PDFName.of("Filter"), PDFName.of("FlateDecode"));
  const out = decodePDFRawStream(PDFRawStream.of(dict, bytes)).decode();
  if (out.length === 0 && bytes.length > 2) throw new Error("Could not decompress data.");
  return out;
}
