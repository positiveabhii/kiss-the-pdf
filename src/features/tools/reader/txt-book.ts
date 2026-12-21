/** A plain .txt file as a reflowable book. */
import type { FlowBook, FlowChapter, TocEntry } from "./book-types";
import { chunkParagraphs, isChapterHeading, paragraphs, titleFromFileName } from "./txt";

/** Decode as UTF-8, falling back to Windows-1252 for older files. */
export function decodeText(bytes: Uint8Array): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
}

export function openTxt(bytes: Uint8Array, fileName: string): FlowBook {
  const chunks = chunkParagraphs(paragraphs(decodeText(bytes)));
  if (chunks.length === 0) chunks.push({ title: null, paras: ["(This file is empty.)"] });
  const chapters: FlowChapter[] = chunks.map((chunk, i) => {
    const nodes = document.createDocumentFragment();
    for (const p of chunk.paras) {
      const el = document.createElement(isChapterHeading(p) ? "h2" : "p");
      el.textContent = p;
      nodes.append(el);
    }
    return { path: `chunk-${i}`, title: chunk.title, nodes, css: "", bodyClass: "", chars: chunk.paras.reduce((n, p) => n + p.length, 0) };
  });
  const toc: TocEntry[] = chapters.flatMap((c, i) => (c.title ? [{ label: c.title, depth: 0, target: i, fragment: null }] : []));
  return { kind: "flow", format: "txt", title: titleFromFileName(fileName), author: null, chapters, toc, fixedLayout: false, dispose() {} };
}
