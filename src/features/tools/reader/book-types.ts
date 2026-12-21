import type { PDFDocumentProxy } from "pdfjs-dist";

/** One spine item (EPUB) or chunk (TXT), ready to clone into a page. */
export interface FlowChapter {
  path: string;
  title: string | null;
  /** Sanitized content, owned by the main document; clone it, never insert it directly. */
  nodes: DocumentFragment;
  /** Scoped publisher CSS (urls rewritten, html/body → .epub-body). */
  css: string;
  /** Classes the original <body> had, so publisher rules on body.x still match. */
  bodyClass: string;
  /** Characters of text, for progress estimates. */
  chars: number;
}

export interface TocEntry {
  label: string;
  depth: number;
  /** Flow books: chapter index; PDFs: page number. */
  target: number;
  fragment: string | null;
}

export interface FlowBook {
  kind: "flow";
  format: "epub" | "txt";
  title: string;
  author: string | null;
  chapters: FlowChapter[];
  toc: TocEntry[];
  /** Fixed-layout EPUB (comics, picture books): reflowing won't look as designed. */
  fixedLayout: boolean;
  dispose(): void;
}

export interface PdfBook {
  kind: "pdf";
  title: string;
  doc: PDFDocumentProxy;
  dispose(): void;
}

export type OpenBook = (FlowBook | PdfBook) & { fileName: string; fileSize: number };
