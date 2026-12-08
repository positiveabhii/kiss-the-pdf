// @mobile-adapted from kissthepdf-web/src/features/tools/enhancement/ops/extract-links.ts (source sha256 4329cd4ca4be).
// Change: the pdf.js-based extractLinks/resolveDest are removed; the app reads link annotations with pdf-lib (src/lib/pdf-links.ts) and keeps these pure helpers.

/**
 * List every link in a document, using pdf.js (works in the browser and from
 * Node with the legacy build):
 *
 *  - link annotations with a web/mail address (URI actions);
 *  - link annotations that jump inside the document (target page);
 *  - addresses written in the page text but not clickable.
 */

export type LinkKind = "web" | "internal" | "text" | "other";

export interface FoundLink {
  /** 1-based. */
  page: number;
  kind: LinkKind;
  /** URL, "Page N", or a description. */
  target: string;
  /** 1-based target page for internal links. */
  targetPage?: number;
}

// http(s)://…, www.…, and e-mail addresses.
const URL_RE = /\b(?:https?:\/\/|www\.)[^\s<>"'`{}|\\^]+|\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;

/** Trim punctuation that usually ends a sentence rather than the URL. */
export function cleanUrl(raw: string): string {
  let s = raw.replace(/[.,;:!?'"»”’]+$/, "");
  // Drop an unbalanced closing bracket: "(see https://x.com/a)".
  for (const [open, close] of [
    ["(", ")"],
    ["[", "]"],
  ]) {
    while (s.endsWith(close) && s.split(open).length < s.split(close).length) s = s.slice(0, -1);
  }
  return s.replace(/[.,;:!?]+$/, "");
}

export function findUrlsInText(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(URL_RE)) {
    let u = cleanUrl(m[0]);
    if (!u) continue;
    if (/^www\./i.test(u)) u = `https://${u}`;
    else if (!/^https?:/i.test(u)) u = `mailto:${u}`;
    out.push(u);
  }
  return out;
}

interface TextItemLike {
  str?: string;
  hasEOL?: boolean;
  transform?: number[];
}

/** Join a page's text items into lines (pdf.js splits lines into many items). */
export function textLines(items: TextItemLike[]): string[] {
  const lines: string[] = [];
  let cur = "";
  let lastY: number | null = null;
  for (const it of items) {
    if (typeof it.str !== "string") continue;
    const y = it.transform ? it.transform[5] : null;
    if (lastY !== null && y !== null && Math.abs(y - lastY) > 2 && cur) {
      lines.push(cur);
      cur = "";
    }
    cur += it.str;
    if (y !== null) lastY = y;
    if (it.hasEOL) {
      lines.push(cur);
      cur = "";
      lastY = null;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

export function canonical(u: string): string {
  return u.replace(/\/$/, "").toLowerCase();
}

function csvCell(s: string | number | undefined): string {
  const v = s === undefined ? "" : String(s);
  return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

export const KIND_LABEL: Record<LinkKind, string> = {
  web: "Web / email link",
  internal: "Internal link",
  text: "Address in text (not clickable)",
  other: "Other",
};

export function linksToCsv(links: FoundLink[]): string {
  const rows = [["page", "type", "target", "target_page"]];
  for (const l of links) rows.push([String(l.page), l.kind, l.target, l.targetPage ? String(l.targetPage) : ""]);
  return rows.map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n";
}

export function linksToJson(links: FoundLink[]): string {
  return JSON.stringify(links, null, 2);
}
