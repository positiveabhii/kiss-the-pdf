/**
 * Markdown → HTML for the Markdown tools. Covers CommonMark's everyday
 * syntax plus GitHub's extensions (tables, task lists, strikethrough, bare
 * URL autolinks, heading anchors).
 *
 * Safety: raw HTML in the source is shown as text, never passed through, and
 * link/image URLs are limited to http(s), mailto, tel, relative paths and
 * anchors (plus data:image for images). The output can be put in a page or a
 * sandboxed frame without running anything.
 */

export type MdHeading = { level: number; text: string; id: string; line: number };
export type MdLink = { kind: "link" | "image" | "autolink" | "reference" | "definition"; text: string; url: string; title?: string; line: number };
export type MdResult = { html: string; headings: MdHeading[]; links: MdLink[]; refs: Record<string, { url: string; title?: string }> };

export type MdOptions = {
  /** Turn bare https:// and www. addresses into links (GitHub style). */
  autolink?: boolean;
  /** Add id="…" anchors to headings. */
  headingIds?: boolean;
  /** Line breaks inside a paragraph become <br> (like GitHub comments). */
  breaks?: boolean;
};

// --- helpers --------------------------------------------------------------------

export const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Escape, but keep entity references the author wrote (&copy; &#169;). */
const escapeText = (s: string) => s.replace(/&(?!#\d{1,7};|#x[\da-f]{1,6};|[a-z][a-z\d]{1,31};)/gi, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** A URL safe to put in href/src, or "" when the scheme isn't allowed. */
export function safeUrl(url: string, image = false): string {
  const u = url.trim().replace(/[\u0000-\u001F\u007F\s]+/g, (m) => (m.includes(" ") ? "%20" : ""));
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(u)?.[1]?.toLowerCase();
  if (!scheme) return u;
  if (["http", "https", "mailto", "tel", "ftp"].includes(scheme)) return u;
  if (image && /^data:image\/(?:png|jpe?g|gif|webp|avif);base64,/i.test(u)) return u;
  return "";
}

/** GitHub's heading anchor: lowercase, punctuation removed, spaces → hyphens. */
export function slugify(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, "")
    .replace(/ /g, "-");
}

/** Plain text of inline Markdown (for heading anchors and TOC entries). */
export function inlineText(md: string): string {
  return md
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\[[^\]]*\]/g, "$1")
    .replace(/`+([^`]*)`+/g, "$1")
    .replace(/(\*\*|__|~~)(.+?)\1/g, "$2")
    .replace(/(?<![\w*])[*_](\S(?:.*?\S)?)[*_](?![\w*])/g, "$1")
    .replace(/\\([!-/:-@[-`{-~])/g, "$1")
    .trim();
}

const expandTabs = (line: string) => {
  if (!line.includes("\t")) return line;
  let col = 0;
  let out = "";
  for (const ch of line) {
    if (ch === "\t") {
      const n = 4 - (col % 4);
      out += " ".repeat(n);
      col += n;
    } else {
      out += ch;
      col++;
    }
  }
  return out;
};

const indentOf = (l: string) => /^ */.exec(l)![0].length;
const isBlank = (l: string) => !l.trim();

// --- block structure --------------------------------------------------------------

type ListItem = { task: boolean | null; blocks: Block[]; endsBlank: boolean };
type Block =
  | { t: "heading"; level: number; text: string; line: number }
  | { t: "para"; text: string; line: number }
  | { t: "code"; lang: string; text: string }
  | { t: "hr" }
  | { t: "quote"; blocks: Block[] }
  | { t: "list"; ordered: boolean; start: number; items: ListItem[]; loose: boolean }
  | { t: "table"; align: ("left" | "center" | "right" | "")[]; head: string[]; rows: string[][]; line: number };

const FENCE = /^( {0,3})(`{3,}|~{3,})[ \t]*([^`]*?)[ \t]*$/;
const ATX = /^ {0,3}(#{1,6})(?:[ \t]+(.*?))?(?:[ \t]+#+)?[ \t]*$/;
const HR = /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/;
const QUOTE = /^ {0,3}> ?/;
const ITEM = /^( {0,3})([-*+]|\d{1,9}[.)])(?:([ \t]+)(.*)|$)/;
const TABLE_DELIM = /^ {0,3}\|?[ \t]*:?-+:?[ \t]*(?:\|[ \t]*:?-+:?[ \t]*)*\|?[ \t]*$/;
const REF_DEF = /^ {0,3}\[([^\]]+)\]:[ \t]*<?([^\s>]+)>?(?:[ \t]+(?:"([^"]*)"|'([^']*)'|\(([^)]*)\)))?[ \t]*$/;

function splitRow(row: string): string[] {
  let r = row.trim();
  if (r.startsWith("|")) r = r.slice(1);
  if (r.endsWith("|") && !r.endsWith("\\|")) r = r.slice(0, -1);
  const cells: string[] = [];
  let cur = "";
  let inCode = false;
  for (let i = 0; i < r.length; i++) {
    const c = r[i];
    if (c === "\\" && r[i + 1] === "|") {
      cur += "|";
      i++;
    } else if (c === "`") {
      inCode = !inCode;
      cur += c;
    } else if (c === "|" && !inCode) {
      cells.push(cur.trim());
      cur = "";
    } else cur += c;
  }
  cells.push(cur.trim());
  return cells;
}

/** Does this line start a block that can interrupt a paragraph? */
function interrupts(line: string): boolean {
  if (ATX.test(line) || HR.test(line) || QUOTE.test(line) || FENCE.test(line)) return true;
  const m = ITEM.exec(line);
  if (m && m[4]?.trim()) return /^[-*+]$/.test(m[2]) || /^1[.)]$/.test(m[2]);
  return false;
}

class BlockParser {
  refs: Record<string, { url: string; title?: string }> = {};
  links: MdLink[] = [];

  parse(lines: string[], lineOffset = 0): Block[] {
    const out: Block[] = [];
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      const lineNo = lineOffset + i + 1;
      if (isBlank(line)) {
        i++;
        continue;
      }
      let m: RegExpExecArray | null;
      if ((m = FENCE.exec(line)) && !(m[2][0] === "`" && m[3].includes("`"))) {
        const indent = m[1].length;
        const marker = m[2];
        const body: string[] = [];
        i++;
        while (i < lines.length) {
          const close = new RegExp(`^ {0,3}${marker[0] === "`" ? "`" : "~"}{${marker.length},}[ \\t]*$`).test(lines[i]);
          if (close) {
            i++;
            break;
          }
          body.push(lines[i].replace(new RegExp(`^ {0,${indent}}`), ""));
          i++;
        }
        out.push({ t: "code", lang: m[3].split(/\s+/)[0] ?? "", text: body.join("\n") });
        continue;
      }
      if ((m = ATX.exec(line))) {
        out.push({ t: "heading", level: m[1].length, text: (m[2] ?? "").trim(), line: lineNo });
        i++;
        continue;
      }
      if (HR.test(line)) {
        out.push({ t: "hr" });
        i++;
        continue;
      }
      if (QUOTE.test(line)) {
        const body: string[] = [];
        while (i < lines.length && !isBlank(lines[i])) {
          if (QUOTE.test(lines[i])) body.push(lines[i].replace(QUOTE, ""));
          else if (!interrupts(lines[i]) && body.length && !isBlank(body[body.length - 1])) body.push(lines[i]);
          else break;
          i++;
        }
        out.push({ t: "quote", blocks: this.parse(body, lineOffset + i - body.length) });
        continue;
      }
      if ((m = ITEM.exec(line))) {
        const res = this.parseList(lines, i, lineOffset);
        out.push(res.block);
        i = res.next;
        continue;
      }
      if (indentOf(line) >= 4) {
        const body: string[] = [];
        while (i < lines.length && (indentOf(lines[i]) >= 4 || isBlank(lines[i]))) body.push(lines[i++].slice(4));
        while (body.length && isBlank(body[body.length - 1])) body.pop();
        out.push({ t: "code", lang: "", text: body.join("\n") });
        continue;
      }
      if (line.includes("|") && i + 1 < lines.length && TABLE_DELIM.test(lines[i + 1]) && lines[i + 1].includes("-")) {
        const head = splitRow(line);
        const delim = splitRow(lines[i + 1]);
        if (delim.length === head.length || (head.length > 1 && delim.length >= 1)) {
          const align = delim.map((d) => (d.startsWith(":") && d.endsWith(":") ? "center" : d.endsWith(":") ? "right" : d.startsWith(":") ? "left" : "")) as ("left" | "center" | "right" | "")[];
          const rows: string[][] = [];
          i += 2;
          while (i < lines.length && !isBlank(lines[i]) && !interrupts(lines[i])) rows.push(splitRow(lines[i++]));
          out.push({ t: "table", align, head, rows, line: lineNo });
          continue;
        }
      }
      // Paragraph (with reference definitions at its start, and setext headings).
      const para: string[] = [];
      let start = i;
      while (i < lines.length && !isBlank(lines[i])) {
        if (para.length && /^ {0,3}=+[ \t]*$/.test(lines[i])) {
          out.push({ t: "heading", level: 1, text: para.join("\n").trim(), line: lineOffset + start + 1 });
          para.length = 0;
          i++;
          start = i;
          break;
        }
        if (para.length && /^ {0,3}-+[ \t]*$/.test(lines[i])) {
          out.push({ t: "heading", level: 2, text: para.join("\n").trim(), line: lineOffset + start + 1 });
          para.length = 0;
          i++;
          start = i;
          break;
        }
        if (para.length && interrupts(lines[i])) break;
        if (para.length && lines[i].includes("|") && i + 1 < lines.length && TABLE_DELIM.test(lines[i + 1]) && lines[i + 1].includes("-")) break;
        const def = !para.length ? REF_DEF.exec(lines[i]) : null;
        if (def) {
          const key = def[1].trim().toLowerCase().replace(/\s+/g, " ");
          if (!(key in this.refs)) this.refs[key] = { url: def[2], title: def[3] ?? def[4] ?? def[5] };
          this.links.push({ kind: "definition", text: def[1], url: def[2], title: def[3] ?? def[4] ?? def[5], line: lineOffset + i + 1 });
          i++;
          start = i;
          continue;
        }
        para.push(lines[i].replace(/^ {0,3}/, ""));
        i++;
      }
      if (para.length) out.push({ t: "para", text: para.join("\n").replace(/[ \t]+$/, ""), line: lineOffset + start + 1 });
    }
    return out;
  }

  parseList(lines: string[], i: number, lineOffset: number): { block: Block; next: number } {
    const first = ITEM.exec(lines[i])!;
    const ordered = /\d/.test(first[2]);
    const bulletChar = first[2].slice(-1);
    const items: ListItem[] = [];
    let loose = false;
    let sawBlankBetween = false;
    while (i < lines.length) {
      const m = ITEM.exec(lines[i]);
      if (!m || /\d/.test(m[2]) !== ordered || m[2].slice(-1) !== bulletChar || HR.test(lines[i])) break;
      if (sawBlankBetween) loose = true;
      const markerEnd = m[1].length + m[2].length;
      const spaces = m[3]?.length ?? 1;
      const contentIndent = markerEnd + (spaces > 4 || !m[4] ? 1 : spaces);
      const body: string[] = [m[4] ?? ""];
      const startLine = i;
      i++;
      while (i < lines.length) {
        const l = lines[i];
        if (isBlank(l)) {
          body.push("");
          i++;
          continue;
        }
        if (indentOf(l) >= contentIndent) {
          body.push(l.slice(contentIndent));
          i++;
          continue;
        }
        const prevBlank = isBlank(body[body.length - 1]);
        if (!prevBlank && !interrupts(l) && !ITEM.test(l)) {
          body.push(l.trim()); // lazy continuation of the item's paragraph
          i++;
          continue;
        }
        break;
      }
      let endsBlank = false;
      while (body.length && isBlank(body[body.length - 1])) {
        body.pop();
        endsBlank = true;
      }
      sawBlankBetween = endsBlank;
      let task: boolean | null = null;
      const tm = /^\[([ xX])\][ \t]+/.exec(body[0]);
      if (tm) {
        task = tm[1] !== " ";
        body[0] = body[0].slice(tm[0].length);
      }
      // A blank line between two blocks inside the item makes the list loose.
      if (body.some((l, k) => isBlank(l) && k > 0 && k < body.length - 1)) loose = true;
      items.push({ task, blocks: this.parse(body, lineOffset + startLine), endsBlank });
    }
    const start = ordered ? Number(first[2].slice(0, -1)) : 1;
    // Trailing blank of the last item doesn't make it loose.
    return { block: { t: "list", ordered, start, items, loose }, next: i };
  }
}

// --- inline ---------------------------------------------------------------------

class Inline {
  constructor(
    private refs: Record<string, { url: string; title?: string }>,
    private links: MdLink[],
    private o: MdOptions
  ) {}

  private line = 0;

  render(src: string, line = 0, allowLinks = true): string {
    this.line = line;
    const slots: string[] = [];
    const slot = (html: string) => `\u0000${slots.push(html) - 1}\u0000`;
    let s = src;

    // Backslash escapes.
    s = s.replace(/\\([!-/:-@[-`{-~])/g, (_m, c: string) => slot(escapeHtml(c)));
    // Code spans.
    s = s.replace(/(`+)([\s\S]*?[^`])\1(?!`)/g, (_m, _t, code: string) => {
      const c = code.replace(/\n/g, " ");
      return slot(`<code>${escapeHtml(/^ .*[^ ] $/.test(c) ? c.slice(1, -1) : c)}</code>`);
    });
    // Autolinks <https://…> and <me@example.com>.
    s = s.replace(/<((?:https?|ftp|mailto):[^\s<>]+|[\w.+-]+@[\w-]+(?:\.[\w-]+)+)>/gi, (_m, u: string) => {
      const href = u.includes("@") && !/^mailto:/i.test(u) && !u.includes(":") ? `mailto:${u}` : u;
      this.links.push({ kind: "autolink", text: u, url: href, line: this.line });
      return slot(`<a href="${escapeHtml(safeUrl(href))}">${escapeHtml(u)}</a>`);
    });
    if (allowLinks) {
      // Images and inline links: ![alt](url "title") / [text](url "title").
      s = this.replaceLinks(s, slot);
      // Reference links: [text][ref], [text][], [ref].
      s = s.replace(/(!?)\[((?:[^\[\]\u0000]|\u0000\d+\u0000)+)\](?:\[([^\]]*)\])?/g, (all, bang: string, text: string, ref?: string) => {
        const key = (ref || text).replace(/\u0000(\d+)\u0000/g, "").trim().toLowerCase().replace(/\s+/g, " ");
        const def = this.refs[key];
        if (!def) return all;
        const label = this.restore(text, slots);
        this.links.push({ kind: "reference", text: inlineText(label), url: def.url, title: def.title, line: this.line });
        return slot(this.anchor(bang === "!", label, def.url, def.title));
      });
    }
    // Bare URLs (GitHub extension).
    if (this.o.autolink !== false && allowLinks) {
      s = s.replace(/(?<![\w/@"'=])(?:https?:\/\/|www\.)[^\s<>\u0000]*[^\s<>\u0000.,;:!?"')\]*_~]/gi, (u) => {
        const href = /^www\./i.test(u) ? `http://${u}` : u;
        this.links.push({ kind: "autolink", text: u, url: href, line: this.line });
        return slot(`<a href="${escapeHtml(safeUrl(href))}">${escapeHtml(u)}</a>`);
      });
    }

    // Everything left is text: escape it, then apply emphasis.
    s = s
      .split(/(\u0000\d+\u0000)/)
      .map((part) => (/^\u0000\d+\u0000$/.test(part) ? part : escapeText(part)))
      .join("");
    s = emphasis(s);
    // Line breaks.
    s = s.replace(/(?: {2,}|\\)\n/g, "<br>\n");
    if (this.o.breaks) s = s.replace(/(?<!<br>)\n/g, "<br>\n");
    return this.restore(s, slots);
  }

  private restore(s: string, slots: string[]): string {
    let out = s;
    for (let k = 0; k < 4 && /\u0000\d+\u0000/.test(out); k++) out = out.replace(/\u0000(\d+)\u0000/g, (_m, n: string) => slots[Number(n)]);
    return out;
  }

  private anchor(image: boolean, labelMd: string, url: string, title?: string): string {
    const t = title ? ` title="${escapeHtml(title)}"` : "";
    if (image) {
      const src = safeUrl(url, true);
      return `<img src="${escapeHtml(src)}" alt="${escapeHtml(inlineText(labelMd))}"${t}>`;
    }
    const inner = new Inline(this.refs, [], this.o).render(labelMd, this.line, false);
    const href = safeUrl(url);
    return `<a href="${escapeHtml(href)}"${t}>${inner}</a>`;
  }

  /** Finds [text](dest "title") with balanced brackets and parentheses. */
  private replaceLinks(s: string, slot: (html: string) => string): string {
    let out = "";
    let i = 0;
    while (i < s.length) {
      const open = s.indexOf("[", i);
      if (open < 0) break;
      const image = open > 0 && s[open - 1] === "!";
      // Matching ].
      let depth = 0;
      let close = -1;
      for (let k = open; k < s.length; k++) {
        if (s[k] === "[") depth++;
        else if (s[k] === "]" && --depth === 0) {
          close = k;
          break;
        }
      }
      if (close < 0 || s[close + 1] !== "(") {
        out += s.slice(i, open + 1);
        i = open + 1;
        continue;
      }
      // Matching ) with nesting.
      let pd = 0;
      let end = -1;
      for (let k = close + 1; k < s.length; k++) {
        if (s[k] === "(") pd++;
        else if (s[k] === ")" && --pd === 0) {
          end = k;
          break;
        }
      }
      if (end < 0) {
        out += s.slice(i, open + 1);
        i = open + 1;
        continue;
      }
      const inside = s.slice(close + 2, end).trim();
      const dm = /^(?:<([^>]*)>|(\S*))(?:\s+(?:"([^"]*)"|'([^']*)'|\(([^)]*)\)))?$/.exec(inside);
      if (!dm) {
        out += s.slice(i, open + 1);
        i = open + 1;
        continue;
      }
      const url = (dm[1] ?? dm[2] ?? "").replace(/\\([()])/g, "$1");
      const title = dm[3] ?? dm[4] ?? dm[5];
      const label = s.slice(open + 1, close);
      out += s.slice(i, image ? open - 1 : open);
      this.links.push({ kind: image ? "image" : "link", text: inlineText(label.replace(/\u0000\d+\u0000/g, "")), url, title, line: this.line });
      out += slot(this.anchor(image, label, url, title));
      i = end + 1;
    }
    return out + s.slice(i);
  }
}

/** Bold, italic and strikethrough on already-escaped text (slots are opaque). */
function emphasis(s: string): string {
  const W = "[\\p{L}\\p{N}]";
  return s
    .replace(/\*\*\*(?=\S)([\s\S]*?\S)\*\*\*/g, "<strong><em>$1</em></strong>")
    .replace(/\*\*(?=\S)([\s\S]*?\S)\*\*/g, "<strong>$1</strong>")
    .replace(new RegExp(`(?<!${W})___(?=\\S)([\\s\\S]*?\\S)___(?!${W})`, "gu"), "<strong><em>$1</em></strong>")
    .replace(new RegExp(`(?<!${W})__(?=\\S)([\\s\\S]*?\\S)__(?!${W})`, "gu"), "<strong>$1</strong>")
    .replace(/(?<![*\\])\*(?=[^\s*])([\s\S]*?[^\s*])\*(?!\*)/g, "<em>$1</em>")
    .replace(new RegExp(`(?<!${W}|_)_(?=[^\\s_])([\\s\\S]*?[^\\s_])_(?!${W}|_)`, "gu"), "<em>$1</em>")
    .replace(/~~(?=\S)([\s\S]*?\S)~~/g, "<del>$1</del>");
}

// --- render -----------------------------------------------------------------------

export function markdownToHtml(md: string, o: MdOptions = {}): MdResult {
  const lines = md.replace(/\r\n?/g, "\n").split("\n").map(expandTabs);
  const parser = new BlockParser();
  const blocks = parser.parse(lines);
  const inline = new Inline(parser.refs, parser.links, o);
  const headings: MdHeading[] = [];
  const used = new Map<string, number>();

  const renderBlocks = (bs: Block[], tight = false): string =>
    bs
      .map((b) => {
        switch (b.t) {
          case "heading": {
            const html = inline.render(b.text, b.line);
            const text = inlineText(b.text);
            const base = slugify(text) || "section";
            const n = used.get(base) ?? 0;
            used.set(base, n + 1);
            const id = n ? `${base}-${n}` : base;
            headings.push({ level: b.level, text, id, line: b.line });
            return `<h${b.level}${o.headingIds === false ? "" : ` id="${escapeHtml(id)}"`}>${html}</h${b.level}>`;
          }
          case "para": {
            const html = inline.render(b.text, b.line);
            return tight ? html : `<p>${html}</p>`;
          }
          case "code": {
            const lang = b.lang.replace(/[^\w#+.-]/g, "");
            return `<pre><code${lang ? ` class="language-${lang}"` : ""}>${escapeHtml(b.text)}${b.text ? "\n" : ""}</code></pre>`;
          }
          case "hr":
            return "<hr>";
          case "quote":
            return `<blockquote>\n${renderBlocks(b.blocks)}\n</blockquote>`;
          case "list": {
            const tag = b.ordered ? "ol" : "ul";
            const start = b.ordered && b.start !== 1 ? ` start="${b.start}"` : "";
            const hasTasks = b.items.some((it) => it.task !== null);
            const items = b.items
              .map((it) => {
                const box = it.task === null ? "" : `<input type="checkbox" disabled${it.task ? " checked" : ""}> `;
                const inner = renderBlocks(it.blocks, !b.loose);
                const body = b.loose ? `\n${inner}\n` : inner;
                return `<li${it.task !== null ? ' class="task-list-item"' : ""}>${box}${body}</li>`;
              })
              .join("\n");
            return `<${tag}${start}${hasTasks ? ' class="contains-task-list"' : ""}>\n${items}\n</${tag}>`;
          }
          case "table": {
            const cols = b.head.length;
            const al = (k: number) => (b.align[k] ? ` style="text-align:${b.align[k]}"` : "");
            const head = b.head.map((c, k) => `<th${al(k)}>${inline.render(c, b.line)}</th>`).join("");
            const rows = b.rows
              .map((r) => `<tr>${Array.from({ length: cols }, (_, k) => `<td${al(k)}>${inline.render(r[k] ?? "", b.line)}</td>`).join("")}</tr>`)
              .join("\n");
            return `<table>\n<thead>\n<tr>${head}</tr>\n</thead>${rows ? `\n<tbody>\n${rows}\n</tbody>` : ""}\n</table>`;
          }
        }
      })
      .join(tight ? "\n" : "\n");

  const html = renderBlocks(blocks);
  return { html: html ? `${html}\n` : "", headings, links: parser.links.sort((a, b) => a.line - b.line), refs: parser.refs };
}

/** Basic stats for the editor's status line. */
export function mdStats(md: string): { words: number; lines: number; characters: number } {
  const text = md.replace(/```[\s\S]*?```/g, " ");
  return { words: (text.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) ?? []).length, lines: md ? md.split("\n").length : 0, characters: md.length };
}
