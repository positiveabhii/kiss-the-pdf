/** Markdown table of contents, link report and formatter. */

import { markdownToHtml, slugify, type MdHeading, type MdLink } from "./md-core";
import { msg } from "@/i18n/msg";

// --- Table of contents -------------------------------------------------------------

export type TocOptions = {
  minLevel: number;
  maxLevel: number;
  ordered: boolean;
  links: boolean;
  /** Spaces per nesting level. */
  indent: 2 | 4;
  /** Skip the first H1 (usually the document title). */
  skipTitle: boolean;
};

export const DEFAULT_TOC: TocOptions = { minLevel: 2, maxLevel: 3, ordered: false, links: true, indent: 2, skipTitle: true };

export const TOC_START = "<!-- toc -->";
export const TOC_END = "<!-- tocstop -->";

/** Headings without the content of an existing generated TOC. */
export function tocHeadings(md: string): MdHeading[] {
  return markdownToHtml(stripToc(md)).headings;
}

export function stripToc(md: string): string {
  const a = md.indexOf(TOC_START);
  const b = md.indexOf(TOC_END);
  return a >= 0 && b > a ? md.slice(0, a + TOC_START.length) + md.slice(b) : md;
}

export function buildToc(md: string, o: TocOptions): { toc: string; count: number } {
  let hs = tocHeadings(md);
  if (o.skipTitle) {
    const firstH1 = hs.findIndex((h) => h.level === 1);
    if (firstH1 >= 0 && hs.filter((h) => h.level === 1).length === 1) hs = hs.filter((_, i) => i !== firstH1);
  }
  hs = hs.filter((h) => h.level >= o.minLevel && h.level <= o.maxLevel);
  if (!hs.length) return { toc: "", count: 0 };
  const base = Math.min(...hs.map((h) => h.level));
  const counters: number[] = [];
  const lines = hs.map((h) => {
    const depth = h.level - base;
    counters.length = depth + 1;
    counters[depth] = (counters[depth] ?? 0) + 1;
    const label = h.text.replace(/([[\]])/g, "\\$1");
    const entry = o.links ? `[${label}](#${h.id})` : label;
    return `${" ".repeat(depth * (o.ordered ? Math.max(o.indent, 3) : o.indent))}${o.ordered ? `${counters[depth]}.` : "-"} ${entry}`;
  });
  return { toc: lines.join("\n"), count: hs.length };
}

/** Put the TOC between <!-- toc --> markers, adding them after the title (or at the top) if missing. */
export function insertToc(md: string, toc: string): string {
  const block = `${TOC_START}\n\n${toc}\n\n${TOC_END}`;
  const a = md.indexOf(TOC_START);
  const b = md.indexOf(TOC_END);
  if (a >= 0 && b > a) return md.slice(0, a) + block + md.slice(b + TOC_END.length);
  const lines = md.split("\n");
  const title = lines.findIndex((l) => /^#\s/.test(l));
  if (title >= 0 && lines.slice(0, title).every((l) => !l.trim())) {
    // After the title and its first paragraph, if any.
    let k = title + 1;
    while (k < lines.length && !lines[k].trim()) k++;
    while (k < lines.length && lines[k].trim() && !/^#{1,6}\s/.test(lines[k])) k++;
    return [...lines.slice(0, k), "", block, "", ...lines.slice(k).join("\n").replace(/^\n+/, "").split("\n")].join("\n");
  }
  return `${block}\n\n${md}`;
}

// --- Link report ------------------------------------------------------------------

export type LinkIssue = "empty" | "broken-anchor" | "unsafe" | "duplicate-definition" | "unused-definition" | "insecure" | "no-alt";
export type LinkRow = MdLink & { type: "web" | "email" | "phone" | "anchor" | "relative" | "image" | "other"; issues: LinkIssue[] };

export function linkReport(md: string): { rows: LinkRow[]; headings: MdHeading[] } {
  const { links, headings } = markdownToHtml(md);
  const anchors = new Set(headings.map((h) => h.id));
  const used = new Set(links.filter((l) => l.kind === "reference").map((l) => l.url));
  const defCount = new Map<string, number>();
  for (const l of links) if (l.kind === "definition") defCount.set(l.text.toLowerCase(), (defCount.get(l.text.toLowerCase()) ?? 0) + 1);
  const rows = links.map((l): LinkRow => {
    const u = l.url.trim();
    const type: LinkRow["type"] =
      l.kind === "image" ? "image" : /^mailto:/i.test(u) ? "email" : /^tel:/i.test(u) ? "phone" : u.startsWith("#") ? "anchor" : /^(?:https?:|ftp:)?\/\//i.test(u) ? "web" : /^[a-z][\w+.-]*:/i.test(u) ? "other" : "relative";
    const issues: LinkIssue[] = [];
    if (!u) issues.push("empty");
    if (type === "anchor" && u.length > 1 && !anchors.has(decodeURIComponent(u.slice(1)))) issues.push("broken-anchor");
    if (/^\s*(?:javascript|vbscript|data):/i.test(u) && !/^data:image\//i.test(u)) issues.push("unsafe");
    if (/^http:\/\//i.test(u) && !/^http:\/\/(?:localhost|127\.)/i.test(u)) issues.push("insecure");
    if (l.kind === "image" && !l.text.trim()) issues.push("no-alt");
    if (l.kind === "definition") {
      if ((defCount.get(l.text.toLowerCase()) ?? 0) > 1) issues.push("duplicate-definition");
      if (!used.has(l.url)) issues.push("unused-definition");
    }
    return { ...l, type, issues };
  });
  return { rows, headings };
}

export const ISSUE_LABEL: Record<LinkIssue, string> = {
  empty: msg("Empty URL"),
  "broken-anchor": msg("No heading with this anchor"),
  unsafe: msg("Unsafe scheme"),
  "duplicate-definition": msg("Defined more than once"),
  "unused-definition": msg("Defined but never used"),
  insecure: msg("Uses http, not https"),
  "no-alt": msg("Image has no alt text"),
};

// --- Formatter ----------------------------------------------------------------------

export type FormatOptions = {
  bullet: "-" | "*" | "+";
  /** Ordered lists: renumber 1, 2, 3 or write every item as 1. */
  numbering: "sequential" | "ones" | "keep";
  /** Setext (underlined) headings → # headings. */
  atxHeadings: boolean;
  /** Pad table cells so the pipes line up. */
  alignTables: boolean;
  /** Code fences: ``` (tildes are converted). */
  backtickFences: boolean;
  emphasis: "keep" | "asterisk" | "underscore";
  /** Wrap nothing; just tidy. Max consecutive blank lines is always one. */
  finalNewline: boolean;
};

export const DEFAULT_FORMAT: FormatOptions = { bullet: "-", numbering: "sequential", atxHeadings: true, alignTables: true, backtickFences: true, emphasis: "keep", finalNewline: true };

const width = (s: string) => {
  let w = 0;
  for (const ch of s) w += /[ᄀ-ᅟ⺀-꓏가-힣豈-﫿︰-﹏＀-｠￠-￦]|\p{Extended_Pictographic}/u.test(ch) ? 2 : /\p{M}/u.test(ch) ? 0 : 1;
  return w;
};

function formatTable(rows: string[]): string[] {
  const split = (r: string) => {
    let t = r.trim();
    if (t.startsWith("|")) t = t.slice(1);
    if (t.endsWith("|") && !t.endsWith("\\|")) t = t.slice(0, -1);
    const cells: string[] = [];
    let cur = "";
    let code = false;
    for (let i = 0; i < t.length; i++) {
      if (t[i] === "\\" && t[i + 1] === "|") {
        cur += "\\|";
        i++;
      } else if (t[i] === "`") {
        code = !code;
        cur += "`";
      } else if (t[i] === "|" && !code) {
        cells.push(cur.trim());
        cur = "";
      } else cur += t[i];
    }
    cells.push(cur.trim());
    return cells;
  };
  const cells = rows.map(split);
  const cols = Math.max(...cells.map((c) => c.length));
  const align = cells[1].map((d) => (d.startsWith(":") && d.endsWith(":") ? "c" : d.endsWith(":") ? "r" : d.startsWith(":") ? "l" : ""));
  const w = Array.from({ length: cols }, (_, k) => Math.max(3, ...cells.filter((_, i) => i !== 1).map((r) => width(r[k] ?? ""))));
  return cells.map((r, i) => {
    const out = Array.from({ length: cols }, (_, k) => {
      if (i === 1) {
        const a = align[k] ?? "";
        const dashes = "-".repeat(Math.max(1, w[k] - (a === "c" ? 2 : a ? 1 : 0)));
        return a === "c" ? `:${dashes}:` : a === "r" ? `${dashes}:` : a === "l" ? `:${dashes}` : dashes;
      }
      const v = r[k] ?? "";
      const pad = w[k] - width(v);
      const a = align[k];
      if (a === "r") return " ".repeat(pad) + v;
      if (a === "c") return " ".repeat(Math.floor(pad / 2)) + v + " ".repeat(Math.ceil(pad / 2));
      return v + " ".repeat(pad);
    });
    return `| ${out.join(" | ")} |`;
  });
}

/** Swap emphasis markers outside code spans. */
function emphasisStyle(line: string, style: FormatOptions["emphasis"]): string {
  if (style === "keep") return line;
  return line
    .split(/(`+[^`]*`+)/)
    .map((part, i) => {
      if (i % 2) return part;
      if (style === "asterisk") return part.replace(/(?<![\p{L}\p{N}_\\])__(\S(?:.*?\S)?)__(?![\p{L}\p{N}_])/gu, "**$1**").replace(/(?<![\p{L}\p{N}_\\])_([^\s_](?:.*?[^\s_])?)_(?![\p{L}\p{N}_])/gu, "*$1*");
      return part.replace(/(?<![*\\])\*\*(\S(?:.*?\S)?)\*\*(?!\*)/g, "__$1__").replace(/(?<![*\\\p{L}\p{N}])\*([^\s*](?:.*?[^\s*])?)\*(?![*\p{L}\p{N}])/gu, "_$1_");
    })
    .join("");
}

export function formatMarkdown(md: string, o: FormatOptions): string {
  const src = md.replace(/\r\n?/g, "\n").split("\n");
  const out: string[] = [];
  const blankBefore = () => {
    if (out.length && out[out.length - 1] !== "") out.push("");
  };
  const counters: Map<number, number> = new Map();
  let i = 0;
  let prevKind = "";
  while (i < src.length) {
    let line = src[i];
    // Fenced code: copy verbatim.
    const fence = /^(\s*)(`{3,}|~{3,})(.*)$/.exec(line);
    if (fence) {
      blankBefore();
      const indent = fence[1];
      const marker = fence[2];
      const open = o.backtickFences && marker[0] === "~" ? "`".repeat(Math.max(3, marker.length)) : marker;
      out.push(`${indent}${open}${fence[3].trim()}`);
      i++;
      while (i < src.length && !new RegExp(`^\\s*${marker[0] === "`" ? "`" : "~"}{${marker.length},}\\s*$`).test(src[i])) out.push(src[i++]);
      out.push(`${indent}${open}`);
      i++;
      out.push("");
      prevKind = "code";
      continue;
    }
    // Hard line break (two trailing spaces) is kept; other trailing whitespace goes.
    const following = src[i + 1] ?? "";
    const hardBreak = / {2,}$/.test(line) && following.trim() !== "" && !/^\s*(?:`{3,}|~{3,}|#{1,6}\s|[-*+]\s|\d+[.)]\s|>|\|)/.test(following);
    line = line.replace(/[ \t]+$/, "") + (hardBreak ? "  " : "");

    if (!line.trim()) {
      if (out.length && out[out.length - 1] !== "") out.push("");
      counters.clear();
      i++;
      prevKind = "blank";
      continue;
    }
    // Setext heading.
    const next = src[i + 1] ?? "";
    if (o.atxHeadings && prevKind !== "para" && /^ {0,3}(=+|-+)\s*$/.test(next) && !/^\s*([-*+]|\d+[.)])\s/.test(line) && !/^\s*$/.test(line) && !/^ {0,3}([-*_])(?:\s*\1){2,}\s*$/.test(line)) {
      blankBefore();
      out.push(`${next.trim()[0] === "=" ? "#" : "##"} ${line.trim()}`);
      out.push("");
      i += 2;
      prevKind = "heading";
      continue;
    }
    // ATX heading ("#Title" without a space isn't a heading in CommonMark, so it is left alone).
    const atx = /^ {0,3}(#{1,6})(?:[ \t]+(.*?))?(?:[ \t]+#+)?[ \t]*$/.exec(line);
    if (atx) {
      blankBefore();
      out.push(`${atx[1]} ${emphasisStyle((atx[2] ?? "").trim(), o.emphasis)}`.trimEnd());
      out.push("");
      i++;
      prevKind = "heading";
      continue;
    }
    // Table: header + delimiter + rows.
    if (line.includes("|") && /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/.test(next) && next.includes("-")) {
      const rows = [line, next];
      i += 2;
      while (i < src.length && src[i].trim() && src[i].includes("|")) rows.push(src[i++]);
      blankBefore();
      out.push(...(o.alignTables ? formatTable(rows) : rows.map((r) => r.trim())));
      out.push("");
      prevKind = "table";
      continue;
    }
    // List items.
    const item = /^(\s*)([-*+]|\d{1,9}[.)])(\s+)(.*)$/.exec(line);
    if (item && !/^ {0,3}([-*_])(?:\s*\1){2,}\s*$/.test(line)) {
      if (prevKind !== "list" && prevKind !== "list-cont") blankBefore();
      const indent = item[1].replace(/\t/g, "    ");
      const depth = indent.length;
      for (const k of [...counters.keys()]) if (k > depth) counters.delete(k);
      let marker = item[2];
      if (/^[-*+]$/.test(marker)) marker = o.bullet;
      else {
        const delim = marker.slice(-1);
        const n = Number(marker.slice(0, -1));
        const count = counters.has(depth) ? counters.get(depth)! + 1 : n;
        counters.set(depth, count);
        marker = o.numbering === "ones" ? `1${delim}` : o.numbering === "sequential" ? `${count}${delim}` : marker;
      }
      out.push(`${indent}${marker} ${emphasisStyle(item[4], o.emphasis)}`);
      i++;
      prevKind = "list";
      continue;
    }
    if (/^ {0,3}([-*_])(?:\s*\1){2,}\s*$/.test(line)) {
      blankBefore();
      out.push("---");
      out.push("");
      i++;
      prevKind = "hr";
      continue;
    }
    if ((prevKind === "list" || prevKind === "list-cont") && /^\s+\S/.test(line)) {
      out.push(emphasisStyle(line, o.emphasis));
      i++;
      prevKind = "list-cont";
      continue;
    }
    if (prevKind === "heading" || prevKind === "table" || prevKind === "hr" || prevKind === "code" || ((prevKind === "list" || prevKind === "list-cont") && !/^\s*>/.test(line))) blankBefore();
    out.push(emphasisStyle(line, o.emphasis));
    i++;
    prevKind = /^\s*>/.test(line) ? "quote" : "para";
  }
  while (out.length && out[out.length - 1] === "") out.pop();
  while (out.length && out[0] === "") out.shift();
  const text = out.join("\n").replace(/\n{3,}/g, "\n\n");
  return o.finalNewline && text ? `${text}\n` : text;
}

export { slugify };
