import { concatTransformationMatrix, drawObject, popGraphicsState, pushGraphicsState } from "pdf-lib";

import { loadPdf, savePdf } from "../../core/pdf-io";
import { layerToPdfMatrix, type OcrPageGeometry, type Size } from "./ocr-geometry";

/**
 * Adds invisible, selectable text to pages of an existing PDF.
 *
 * The text for a page arrives as a one-page "text-only" PDF written by the
 * OCR engine itself (Tesseract's PDF renderer): every recognised word is
 * placed on its position in the scanned image, in invisible text render mode,
 * using a tiny glyphless font with a ToUnicode map. Because that font maps
 * every Unicode character, the layer works for any script the engine reads
 * (Devanagari included), which pdf-lib's built-in WinAnsi fonts could not do.
 *
 * Each layer page is embedded as a form XObject and drawn over the original
 * page with the matrix from `layerToPdfMatrix`, so it stays aligned on pages
 * with /Rotate or a crop box that doesn't start at 0,0. The original page
 * content is left exactly as it was.
 */

export interface OcrLayer {
  /** 0-based index of the page the layer belongs to. */
  pageIndex: number;
  /** One-page text-only PDF covering the whole rendered image. */
  layerPdf: Uint8Array;
  /** How the image handed to the OCR engine relates to the PDF page. */
  geometry: OcrPageGeometry;
  /** Pixel size of that image. */
  image: Size;
}

export async function addTextLayers(
  bytes: Uint8Array,
  layers: OcrLayer[],
  signal?: AbortSignal
): Promise<Uint8Array> {
  const doc = await loadPdf(bytes);
  for (const layer of layers) {
    if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
    const [embedded] = await doc.embedPdf(layer.layerPdf, [0]);
    const page = doc.getPage(layer.pageIndex);
    const matrix = layerToPdfMatrix(layer.geometry, layer.image, {
      width: embedded.width,
      height: embedded.height,
    });
    const name = page.node.newXObject("OcrText", embedded.ref);
    // pdf-lib wraps the page's existing content in q/Q before appending, so
    // this matrix applies to plain user space whatever the page drew before.
    page.pushOperators(
      pushGraphicsState(),
      concatTransformationMatrix(...matrix),
      drawObject(name),
      popGraphicsState()
    );
  }
  return savePdf(doc);
}
