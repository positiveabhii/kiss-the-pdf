/**
 * HTML → Markdown (GitHub flavour). Uses the DOM-free parser in html-parse.ts,
 * so nothing in the pasted HTML is ever loaded or run: scripts, styles,
 * iframes, forms and event handlers are dropped.
 */

import { parseHtml, textContent, type HElement, type HNode } from "./html-parse";

export type HtmlToMdOptions = {
  bullet: "-" | "*";
  headings: "atx" | "setext";
  /** Keep <img> as ![alt](src). */
  images: boolean;
  /** Keep links; off writes only the link text. */
  links: boolean;
  /** Tables as GitHub pipe tables (off: one line per row). */
  tables: boolean;
};

export const DEFAULT_HTML_TO_MD: HtmlToMdOptions = { bullet: "-", headings: "atx", images: true, links: true, tables: true };

const DROP = new Set(["script", "style", "head", "template", "noscript", "iframe", "object", "embed", "form", "input", "button", "select", "textarea", "svg", "math", "canvas", "video", "audio"]);
const BLOCKS = new Set(["p", "div", "section", "article", "header", "footer", "main", "aside", "nav", "figure", "figcaption", "address", "details", "summary", "body", "html", "center", "dl", "fieldset"]);

/** Escape characters that would turn plain text into Markdown syntax. */
function escapeMd(text: string): string {
  return text.replace(/([\\`*_[\]<>|])/g, "\\$1").replace(/^(\s*)([#>+-]|\d+\.)(?=\s)/gm, "$1\\$2").replace(/^(\s*)(=+|-{3,})\s*$/gm, "$1\\$2");
}

const collapse = (s: string) => s.replace(/[ \t\n\r\f]+/g, " ");

const safeHref = (u: string) => (/^\s*(?:javascript|vbscript|data):/i.test(u) && !/^\s*data:image\//i.test(u) ? "" : u.trim().replace(/ /g, "%20").replace(/[()]/g, (c) => `\\${c}`));

export function htmlToMarkdown(html: string, o: HtmlToMdOptions = DEFAULT_HTML_TO_MD): string {
  const root = parseHtml(html);
  // Use <body> if the input is a whole document.
  const find = (n: HElement, tag: string): HElement | null => {
    for (const c of n.children) {
      if (c.type !== "element") continue;
      if (c.tag === tag) return c;
      const d = find(c, tag);
      if (d) return d;
    }
    return null;
  };
  const start = find(root, "body") ?? root;
  const md = blocks(start.children, o, { list: 0 });
  return md.replace(/\n{3,}/g, "\n\n").replace(/[ \t]+$/gm, "").trim() + "\n";
}

type Ctx = { list: number; pre?: boolean };

/** Render a sequence of nodes as blocks separated by blank lines. */
function blocks(nodes: HNode[], o: HtmlToMdOptions, ctx: Ctx, sep = "\n\n"): string {
  const out: string[] = [];
  let inline = "";
  const flush = () => {
    const t = inline.replace(/^[ ]+|[ ]+$/g, "").replace(/ *\n */g, "\n");
    if (t.trim()) out.push(t);
    inline = "";
  };
  for (const n of nodes) {
    if (n.type === "text") {
      inline += escapeMd(collapse(n.text));
      continue;
    }
    if (DROP.has(n.tag)) continue;
    const b = block(n, o, ctx);
    if (b === null) inline += inlineMd(n, o);
    else {
      flush();
      if (b.trim()) out.push(b);
    }
  }
  flush();
  return out.join(sep);
}

function block(n: HElement, o: HtmlToMdOptions, ctx: Ctx): string | null {
  const tag = n.tag;
  const h = /^h([1-6])$/.exec(tag);
  if (h) {
    const text = inlineChildren(n, o).trim().replace(/\n+/g, " ");
    if (!text) return "";
    const level = Number(h[1]);
    if (o.headings === "setext" && level <= 2) return `${text}\n${(level === 1 ? "=" : "-").repeat(Math.max(3, text.length))}`;
    return `${"#".repeat(level)} ${text}`;
  }
  if (tag === "hr") return "---";
  if (tag === "pre") {
    const codeEl = n.children.find((c): c is HElement => c.type === "element" && c.tag === "code");
    const cls = (codeEl?.attrs.class ?? n.attrs.class ?? "").match(/(?:lang(?:uage)?-)([\w#+.-]+)/)?.[1] ?? "";
    const code = textContent(n).replace(/\n$/, "");
    const fence = "`".repeat(Math.max(3, ...(code.match(/`{3,}/g) ?? []).map((f) => f.length + 1)));
    return `${fence}${cls}\n${code}\n${fence}`;
  }
  if (tag === "blockquote") {
    const inner = blocks(n.children, o, ctx);
    return inner
      .split("\n")
      .map((l) => (l ? `> ${l}` : ">"))
      .join("\n");
  }
  if (tag === "ul" || tag === "ol") return list(n, o, ctx);
  if (tag === "table") return o.tables ? table(n, o) : rowsAsLines(n, o);
  if (tag === "dl") {
    return n.children
      .filter((c): c is HElement => c.type === "element")
      .map((c) => (c.tag === "dt" ? `**${inlineChildren(c, o).trim()}**` : c.tag === "dd" ? `: ${inlineChildren(c, o).trim()}` : ""))
      .filter(Boolean)
      .join("\n");
  }
  if (BLOCKS.has(tag)) return blocks(n.children, o, ctx);
  if (tag === "li") return blocks(n.children, o, ctx);
  return null;
}

function list(n: HElement, o: HtmlToMdOptions, ctx: Ctx): string {
  const ordered = n.tag === "ol";
  let num = Number(n.attrs.start) || 1;
  const items = n.children.filter((c): c is HElement => c.type === "element" && c.tag === "li");
  const lines: string[] = [];
  let loose = false;
  for (const li of items) {
    const marker = ordered ? `${num++}.` : o.bullet;
    const pad = " ".repeat(marker.length + 1);
    // Task list checkbox.
    const box = li.children.find((c): c is HElement => c.type === "element" && c.tag === "input" && c.attrs.type === "checkbox");
    const kids = li.children.filter((c) => c !== box);
    // Text plus a nested list stays tight; real paragraphs inside the item make the list loose.
    const hasBlocks = kids.some((c) => c.type === "element" && ["p", "pre", "blockquote", "table", "div", "h1", "h2", "h3", "h4", "h5", "h6"].includes(c.tag));
    const body = blocks(kids, o, { list: ctx.list + 1 }, hasBlocks ? "\n\n" : "\n");
    if (/\n\n/.test(body)) loose = true;
    const task = box ? ("checked" in box.attrs ? "[x] " : "[ ] ") : "";
    const [first, ...rest] = body.split("\n");
    lines.push(`${marker} ${task}${first ?? ""}` + rest.map((l) => (l ? `\n${pad}${l}` : "\n")).join(""));
  }
  return lines.join(loose ? "\n\n" : "\n");
}

function cellText(c: HElement, o: HtmlToMdOptions) {
  return inlineChildren(c, o).replace(/\n+/g, " ").trim();
}

function tableRows(n: HElement): HElement[] {
  const rows: HElement[] = [];
  const walk = (e: HElement) => {
    for (const c of e.children) {
      if (c.type !== "element") continue;
      if (c.tag === "tr") rows.push(c);
      else if (["thead", "tbody", "tfoot"].includes(c.tag)) walk(c);
    }
  };
  walk(n);
  return rows;
}

function table(n: HElement, o: HtmlToMdOptions): string {
  const rows = tableRows(n).map((r) => r.children.filter((c): c is HElement => c.type === "element" && (c.tag === "td" || c.tag === "th")));
  if (!rows.length) return "";
  const cols = Math.max(...rows.map((r) => r.length));
  const text = rows.map((r) => Array.from({ length: cols }, (_, k) => (r[k] ? cellText(r[k], o) : "")));
  const align = rows[0].map((c) => (c.attrs.align ?? /text-align:\s*(left|center|right)/i.exec(c.attrs.style ?? "")?.[1] ?? "").toLowerCase());
  const sep = Array.from({ length: cols }, (_, k) => (align[k] === "center" ? ":---:" : align[k] === "right" ? "---:" : align[k] === "left" ? ":---" : "---"));
  const line = (cells: string[]) => `| ${cells.join(" | ")} |`;
  return [line(text[0]), line(sep), ...text.slice(1).map(line)].join("\n");
}

function rowsAsLines(n: HElement, o: HtmlToMdOptions): string {
  return tableRows(n)
    .map((r) =>
      r.children
        .filter((c): c is HElement => c.type === "element")
        .map((c) => cellText(c, o))
        .join(" · ")
    )
    .join("\n");
}

function inlineChildren(n: HElement, o: HtmlToMdOptions): string {
  return n.children.map((c) => (c.type === "text" ? escapeMd(collapse(c.text)) : DROP.has(c.tag) ? "" : inlineMd(c, o))).join("");
}

function wrap(inner: string, mark: string): string {
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(inner)!;
  return m[2] ? `${m[1]}${mark}${m[2]}${mark}${m[3]}` : inner;
}

function inlineMd(n: HElement, o: HtmlToMdOptions): string {
  switch (n.tag) {
    case "br":
      return "\\\n";
    case "strong":
    case "b":
      return wrap(inlineChildren(n, o), "**");
    case "em":
    case "i":
    case "cite":
    case "dfn":
      return wrap(inlineChildren(n, o), "*");
    case "del":
    case "s":
    case "strike":
      return wrap(inlineChildren(n, o), "~~");
    case "code":
    case "kbd":
    case "samp":
    case "tt": {
      const code = textContent(n).replace(/\n/g, " ");
      const ticks = "`".repeat(Math.max(1, ...(code.match(/`+/g) ?? []).map((t) => t.length + 1)));
      return code ? `${ticks}${/^`|`$/.test(code) ? ` ${code} ` : code}${ticks}` : "";
    }
    case "a": {
      const label = inlineChildren(n, o).trim();
      const href = safeHref(n.attrs.href ?? "");
      if (!o.links || !href) return label;
      if (!label) return "";
      const title = n.attrs.title ? ` "${n.attrs.title.replace(/"/g, '\\"')}"` : "";
      if (label === href && /^https?:\/\//.test(href) && !title) return `<${href}>`;
      return `[${label}](${href}${title})`;
    }
    case "img": {
      if (!o.images) return n.attrs.alt ? escapeMd(n.attrs.alt) : "";
      const src = safeHref(n.attrs.src ?? "");
      if (!src) return "";
      const title = n.attrs.title ? ` "${n.attrs.title.replace(/"/g, '\\"')}"` : "";
      return `![${escapeMd(n.attrs.alt ?? "")}](${src}${title})`;
    }
    case "input":
      return "";
    default:
      return inlineChildren(n, o);
  }
}
