/** Plain-text books: split into paragraphs and chapter-sized chunks. */

/** Paragraphs from plain text: blank lines separate them; single newlines inside are kept as spaces. */
export function paragraphs(text: string): string[] {
  return text
    .replace(/\r\n?/g, "\n")
    .replace(/^\uFEFF/, "")
    .split(/\n[ \t]*\n+/)
    .map((p) => p.replace(/[ \t]*\n[ \t]*/g, " ").replace(/\s+$/, "").replace(/^\s+/, ""))
    .filter((p) => p.length > 0);
}

/** Lines like "Chapter 7", "CHAPTER XII", "Part Two", "Book 3". */
export function isChapterHeading(p: string): boolean {
  return p.length <= 80 && /^(chapter|part|book|prologue|epilogue|section)\b[\s.:\-–—]*([0-9ivxlcdm]+|[a-z]+)?\b/i.test(p.trim());
}

/**
 * Group paragraphs into chunks of about `maxChars`, starting a new chunk at a
 * chapter heading when the current one already has some text. Each chunk keeps
 * whole paragraphs. Returns at least one chunk for non-empty text.
 */
export function chunkParagraphs(paras: string[], maxChars = 30_000): { title: string | null; paras: string[] }[] {
  const out: { title: string | null; paras: string[] }[] = [];
  let cur: { title: string | null; paras: string[] } = { title: null, paras: [] };
  let size = 0;
  for (const p of paras) {
    const heading = isChapterHeading(p);
    if ((heading && size > 200) || (size > 0 && size + p.length > maxChars)) {
      out.push(cur);
      cur = { title: null, paras: [] };
      size = 0;
    }
    if (heading && cur.paras.length === 0) cur.title = p;
    cur.paras.push(p);
    size += p.length;
  }
  if (cur.paras.length) out.push(cur);
  return out;
}

/** "my-book_final.txt" → "my book final". */
export function titleFromFileName(name: string): string {
  const base = name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
  return base || "Untitled";
}
