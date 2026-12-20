/** pdf.js for Node (legacy build: no DOM needed for text extraction). */
import type { PDFDocumentProxy } from "pdfjs-dist";

type PdfJs = typeof import("pdfjs-dist");
let lib: Promise<PdfJs> | null = null;

function pdfjs(): Promise<PdfJs> {
  lib ??= import("pdfjs-dist/legacy/build/pdf.mjs") as unknown as Promise<PdfJs>;
  return lib;
}

export async function openPdfJs(bytes: Uint8Array, password?: string): Promise<PDFDocumentProxy> {
  const { getDocument } = await pdfjs();
  return getDocument({
    data: bytes.slice(),
    password,
    // 0 = errors only: pdf.js warnings go through console.log, which must stay quiet over stdio.
    verbosity: 0,
    disableFontFace: true,
    useSystemFonts: false,
  }).promise;
}
