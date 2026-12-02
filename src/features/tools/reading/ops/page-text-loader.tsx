"use client";

import { useEffect } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { openPdfJs } from "../../core/pdfjs";
import { extractPageTexts } from "./page-texts";

/**
 * Reads the text of a PDF's pages in the background (from an open pdf.js
 * document, or from the bytes) and reports it once. Renders nothing. Used by
 * tools whose optional AI action needs the document's text; nothing is sent
 * anywhere until the person runs that action.
 */
export function PageTextLoader({
  source,
  maxChars,
  onDone,
}: {
  source: PDFDocumentProxy | Uint8Array | null;
  maxChars?: number;
  onDone: (texts: string[] | null) => void;
}) {
  useEffect(() => {
    if (!source) return;
    const controller = new AbortController();
    let opened: PDFDocumentProxy | null = null;
    (async () => {
      try {
        const doc = source instanceof Uint8Array ? (opened = await openPdfJs(source)) : source;
        const texts = await extractPageTexts(doc, { maxChars, signal: controller.signal });
        if (!controller.signal.aborted) onDone(texts);
      } catch {
        // No text available (damaged or protected file): the AI action explains it.
        if (!controller.signal.aborted) onDone([]);
      } finally {
        if (opened) void opened.loadingTask.destroy();
      }
    })();
    return () => controller.abort();
  }, [source, maxChars, onDone]);
  return null;
}
