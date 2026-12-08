// Copied from kissthepdf-web/src/features/tools/design/img-og.ts by scripts/sync-from-web.mjs (source sha256 284966a7d198).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/** Social card helpers (pure): text wrapping with a measure function and the meta tag snippet. */

import { escapeXml } from "./img-placeholder";

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

/**
 * Greedy word wrap. `measure` returns the drawn width of a string (canvas
 * measureText in the browser). Words longer than a line are broken by
 * character. Lines beyond `maxLines` are dropped and the last line gets "…".
 */
export function wrapText(text: string, maxWidth: number, measure: (s: string) => number, maxLines = Infinity): { lines: string[]; truncated: boolean } {
  const out: string[] = [];
  for (const para of text.split("\n")) {
    const words = para.split(/\s+/).filter(Boolean);
    if (!words.length) {
      out.push("");
      continue;
    }
    let line = "";
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (measure(next) <= maxWidth) {
        line = next;
        continue;
      }
      if (line) out.push(line);
      // Break a single long word into pieces that fit.
      let piece = "";
      for (const ch of [...word]) {
        if (measure(piece + ch) > maxWidth && piece) {
          out.push(piece);
          piece = ch;
        } else piece += ch;
      }
      line = piece;
    }
    out.push(line);
  }
  while (out.length > 1 && out[out.length - 1] === "") out.pop();
  if (out.length <= maxLines) return { lines: out, truncated: false };
  const lines = out.slice(0, maxLines);
  let last = lines[maxLines - 1];
  while (last && measure(`${last}…`) > maxWidth) last = [...last].slice(0, -1).join("");
  lines[maxLines - 1] = `${last.trimEnd()}…`;
  return { lines, truncated: true };
}

/**
 * Largest font size (stepping down from `max`) at which `text` fits in
 * `maxLines` lines. `measureAt(size)` returns a measure function for that size.
 */
export function fitFontSize(text: string, maxWidth: number, maxLines: number, max: number, min: number, measureAt: (size: number) => (s: string) => number): number {
  for (let size = max; size > min; size -= 2) {
    if (!wrapText(text, maxWidth, measureAt(size), maxLines).truncated) return size;
  }
  return min;
}

export function ogMetaTags(o: { title: string; description: string; url: string; image: string; siteName: string }): string {
  const a = (s: string) => escapeXml(s.trim());
  const tags = [
    `<meta property="og:type" content="website">`,
    o.siteName.trim() && `<meta property="og:site_name" content="${a(o.siteName)}">`,
    `<meta property="og:title" content="${a(o.title)}">`,
    o.description.trim() && `<meta property="og:description" content="${a(o.description)}">`,
    o.url.trim() && `<meta property="og:url" content="${a(o.url)}">`,
    `<meta property="og:image" content="${a(o.image)}">`,
    `<meta property="og:image:width" content="${OG_WIDTH}">`,
    `<meta property="og:image:height" content="${OG_HEIGHT}">`,
    `<meta property="og:image:alt" content="${a(o.title)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${a(o.title)}">`,
    o.description.trim() && `<meta name="twitter:description" content="${a(o.description)}">`,
    `<meta name="twitter:image" content="${a(o.image)}">`,
  ];
  return tags.filter(Boolean).join("\n");
}
