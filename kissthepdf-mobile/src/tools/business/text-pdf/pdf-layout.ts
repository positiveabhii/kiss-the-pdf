// @mobile-adapted copy of kissthepdf-web/src/features/tools/text/pdf-layout.ts (source sha256 e0dc2cbd5927). Only change: "pdf-lib" is imported as "@cantoo/pdf-lib".
// Not covered by scripts/sync-from-web.mjs yet; re-copy by hand if the web original changes.
/** Line wrapping and pagination for Text to PDF. Pure: the width function is injected. */

export type PageSize = "a4" | "letter" | "legal" | "a5";
/** Page sizes in PDF points (1/72 inch), portrait. */
export const PAGE_SIZES: Record<PageSize, { label: string; w: number; h: number }> = {
  a4: { label: "A4", w: 595.28, h: 841.89 },
  letter: { label: "US Letter", w: 612, h: 792 },
  legal: { label: "US Legal", w: 612, h: 1008 },
  a5: { label: "A5", w: 419.53, h: 595.28 },
};

export type LayoutLine = { text: string; /** 1-based source line, set on the first wrapped piece only */ source?: number };

/**
 * Wrap one paragraph to `maxWidth`, breaking at spaces, and breaking inside a
 * word only when the word alone is wider than the line.
 */
export function wrapLine(line: string, maxWidth: number, width: (s: string) => number): string[] {
  if (!line) return [""];
  if (width(line) <= maxWidth) return [line];
  const out: string[] = [];
  const tokens = line.match(/\s+|\S+/g) ?? [];
  let cur = "";
  for (const tok of tokens) {
    const next = cur + tok;
    if (width(next) <= maxWidth) {
      cur = next;
      continue;
    }
    if (/^\s+$/.test(tok)) {
      out.push(cur);
      cur = "";
      continue;
    }
    if (cur.trim()) out.push(cur.replace(/\s+$/, ""));
    cur = "";
    // Word longer than a line: hard-break it.
    let word = tok;
    while (width(word) > maxWidth) {
      let k = word.length - 1;
      while (k > 1 && width(word.slice(0, k)) > maxWidth) k--;
      out.push(word.slice(0, k));
      word = word.slice(k);
    }
    cur = word;
  }
  if (cur || !out.length) out.push(cur.replace(/\s+$/, ""));
  return out;
}

export function layout(text: string, maxWidth: number, width: (s: string) => number, tabSize = 4): LayoutLine[] {
  const out: LayoutLine[] = [];
  text
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .forEach((raw, i) => {
      const line = raw.replace(/\t/g, " ".repeat(tabSize));
      wrapLine(line, maxWidth, width).forEach((t, k) => out.push(k === 0 ? { text: t, source: i + 1 } : { text: t }));
    });
  return out;
}

/** Split laid-out lines into pages of `perPage` lines; form feeds (\f) are not special. */
export function paginate<T>(lines: T[], perPage: number): T[][] {
  const n = Math.max(1, Math.floor(perPage));
  const pages: T[][] = [];
  for (let i = 0; i < lines.length; i += n) pages.push(lines.slice(i, i + n));
  return pages.length ? pages : [[]];
}
