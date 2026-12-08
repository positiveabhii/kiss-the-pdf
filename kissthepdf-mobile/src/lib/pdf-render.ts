import KissPdfRender, { type PdfInfo, type RenderedPage, type RenderOptions } from "../../modules/kiss-pdf-render";
import { UserError } from "./files";

/**
 * Page rendering through the app's own native module (PDFKit on iOS,
 * PdfRenderer on Android). It is not available in Expo Go, so every caller
 * gets a clear message instead of a crash.
 */

export const canRenderPdf = KissPdfRender != null;

function need() {
  if (!KissPdfRender) throw new UserError("Showing PDF pages needs the full KissThePDF app build (it isn't available in Expo Go).");
  return KissPdfRender;
}

export async function pdfInfo(uri: string, password?: string): Promise<PdfInfo> {
  return need().getInfo(uri, password ?? null);
}

export async function renderPdfPage(uri: string, index: number, options: RenderOptions = {}): Promise<RenderedPage> {
  return need().renderPage(uri, index, { width: 1200, format: "jpeg", quality: 0.85, ...options });
}

export function forgetRenderedPdf() {
  KissPdfRender?.forget();
}
