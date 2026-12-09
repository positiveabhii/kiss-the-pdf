import type { PDFDocumentProxy } from "pdfjs-dist";
import { buildPageText, isTextItem, type SearchTextItem } from "./search";

/**
 * Plain text per page, for AI actions that need to read a PDF. Uses the same
 * text building as the search tools, so a phrase the model quotes can be
 * found again with `searchPage`.
 */
export async function extractPageTexts(
  doc: PDFDocumentProxy,
  opts: { maxPages?: number; maxChars?: number; signal?: AbortSignal } = {}
): Promise<string[]> {
  const last = Math.min(doc.numPages, opts.maxPages ?? doc.numPages);
  const out: string[] = [];
  let chars = 0;
  for (let p = 1; p <= last; p++) {
    if (opts.signal?.aborted) break;
    const text = await extractPageText(doc, p);
    out.push(text);
    chars += text.length;
    // Stop reading once there's more than any AI request will send.
    if (opts.maxChars && chars > opts.maxChars) break;
  }
  return out;
}

export async function extractPageText(doc: PDFDocumentProxy, page: number): Promise<string> {
  const tc = await (await doc.getPage(page)).getTextContent();
  return buildPageText(tc.items.filter(isTextItem) as unknown as SearchTextItem[]).text.replace(/[ \t]+/g, " ").trim();
}

/**
 * "[Page N]"-tagged text of as many pages as fit in `budget` characters,
 * starting at page 1. Pages without text are skipped. Returns the text and
 * the last page included, so the prompt can say what was left out.
 */
export function taggedPages(texts: string[], budget: number): { text: string; included: number[] } {
  const parts: string[] = [];
  const included: number[] = [];
  let used = 0;
  for (let i = 0; i < texts.length; i++) {
    const t = texts[i].trim();
    if (!t) continue;
    const part = `[Page ${i + 1}]\n${t}`;
    if (used + part.length > budget) {
      // Always send something: trim the first page that doesn't fit when nothing has been sent yet.
      if (!parts.length) {
        parts.push(part.slice(0, budget));
        included.push(i + 1);
      }
      break;
    }
    parts.push(part);
    included.push(i + 1);
    used += part.length + 2;
  }
  return { text: parts.join("\n\n"), included };
}

/** Collapse whitespace and unify quotes/dashes, for verbatim matching of quoted text. */
export function normalizeForMatch(s: string): string {
  return s
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}
