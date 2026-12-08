// Copied from kissthepdf-web/src/features/tools/text/html-parse.ts by scripts/sync-from-web.mjs (source sha256 777520a3c2b9).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * A small, forgiving HTML parser (no DOM needed, so it runs in tests and
 * never executes anything). It builds a plain tree that the HTML-to-text and
 * HTML-to-Markdown converters walk. It follows the parts of the HTML spec
 * that matter for real-world snippets: void elements, raw-text elements,
 * comments, entities, and implied end tags for p, li, td, tr, dt, dd, option.
 */

import { htmlDecode } from "@web/features/tools/developer/encoding-core";

export type HNode = HElement | HText;
export type HElement = { type: "element"; tag: string; attrs: Record<string, string>; children: HNode[] };
export type HText = { type: "text"; text: string };

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
const RAW = new Set(["script", "style", "textarea", "title", "xmp", "noscript", "template"]);
/** Opening one of these closes an open <p>. */
const CLOSES_P = new Set([
  "address", "article", "aside", "blockquote", "details", "div", "dl", "fieldset", "figcaption", "figure", "footer", "form",
  "h1", "h2", "h3", "h4", "h5", "h6", "header", "hr", "main", "menu", "nav", "ol", "p", "pre", "section", "table", "ul",
]);
/** Opening tag → open tags it implicitly closes (when they are the current element). */
const IMPLIED: Record<string, string[]> = {
  li: ["li"],
  dt: ["dt", "dd"],
  dd: ["dt", "dd"],
  tr: ["tr", "td", "th"],
  td: ["td", "th"],
  th: ["td", "th"],
  option: ["option"],
  thead: ["tbody", "tfoot"],
  tbody: ["thead", "tbody", "tfoot", "tr", "td", "th"],
  tfoot: ["thead", "tbody", "tr", "td", "th"],
};

export const decode = (s: string) => (s.includes("&") ? htmlDecode(s).text : s);

function parseAttrs(src: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const re = /([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    const name = m[1].toLowerCase();
    if (!(name in attrs)) attrs[name] = decode(m[2] ?? m[3] ?? m[4] ?? "");
  }
  return attrs;
}

/** Parse an HTML string into a root element ("#root"). */
export function parseHtml(html: string): HElement {
  const root: HElement = { type: "element", tag: "#root", attrs: {}, children: [] };
  const stack: HElement[] = [root];
  const top = () => stack[stack.length - 1];
  const closeTo = (tag: string) => {
    for (let i = stack.length - 1; i > 0; i--) {
      if (stack[i].tag === tag) {
        stack.length = i;
        return;
      }
    }
  };
  const pushText = (text: string) => {
    if (!text) return;
    const t = top();
    const last = t.children[t.children.length - 1];
    if (last && last.type === "text") last.text += text;
    else t.children.push({ type: "text", text });
  };

  let i = 0;
  const n = html.length;
  while (i < n) {
    const lt = html.indexOf("<", i);
    if (lt < 0) {
      pushText(decode(html.slice(i)));
      break;
    }
    if (lt > i) pushText(decode(html.slice(i, lt)));
    i = lt;
    if (html.startsWith("<!--", i)) {
      const end = html.indexOf("-->", i + 4);
      i = end < 0 ? n : end + 3;
      continue;
    }
    if (html.startsWith("<!", i) || html.startsWith("<?", i)) {
      const end = html.indexOf(">", i);
      i = end < 0 ? n : end + 1;
      continue;
    }
    const m = /^<(\/?)([a-zA-Z][a-zA-Z0-9:-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/.exec(html.slice(i, i + 4000));
    if (!m) {
      pushText("<");
      i += 1;
      continue;
    }
    i += m[0].length;
    const closing = m[1] === "/";
    const tag = m[2].toLowerCase();
    if (closing) {
      if (tag === "p" && !stack.some((e) => e.tag === "p")) continue;
      if (tag === "br") {
        top().children.push({ type: "element", tag: "br", attrs: {}, children: [] });
        continue;
      }
      closeTo(tag);
      continue;
    }
    const attrs = parseAttrs(m[3]);
    if (CLOSES_P.has(tag) && stack.some((e) => e.tag === "p")) closeTo("p");
    const implied = IMPLIED[tag];
    if (implied) {
      while (stack.length > 1 && implied.includes(top().tag)) stack.pop();
    }
    const el: HElement = { type: "element", tag, attrs, children: [] };
    top().children.push(el);
    if (VOID.has(tag) || /\/\s*$/.test(m[3])) continue;
    if (RAW.has(tag)) {
      const endRe = new RegExp(`</${tag}\\s*>`, "i");
      const rest = html.slice(i);
      const em = endRe.exec(rest);
      const body = em ? rest.slice(0, em.index) : rest;
      if (body) el.children.push({ type: "text", text: tag === "textarea" || tag === "title" ? decode(body) : body });
      i += em ? em.index + em[0].length : rest.length;
      continue;
    }
    stack.push(el);
  }
  return root;
}

/** Concatenated text of a node (no layout). */
export function textContent(node: HNode): string {
  return node.type === "text" ? node.text : node.children.map(textContent).join("");
}

// --- HTML to plain text --------------------------------------------------------

const BLOCK = new Set([
  "address", "article", "aside", "blockquote", "body", "dd", "details", "dialog", "div", "dl", "dt", "fieldset", "figcaption", "figure",
  "footer", "form", "h1", "h2", "h3", "h4", "h5", "h6", "header", "hr", "html", "li", "main", "nav", "ol", "p", "pre", "section",
  "summary", "table", "tbody", "thead", "tfoot", "tr", "ul",
]);
const SKIP = new Set(["script", "style", "head", "template", "noscript", "svg", "math", "iframe", "object", "button", "select", "option"]);
const PARAGRAPH = new Set(["p", "h1", "h2", "h3", "h4", "h5", "h6", "blockquote", "pre", "table", "ul", "ol", "dl", "hr", "figure"]);

export type HtmlTextOptions = {
  /** Write links as "text (url)". */
  keepLinks?: boolean;
  /** Prefix list items with "- " (or "1. " in ordered lists). */
  bullets?: boolean;
};

/**
 * Convert HTML to readable plain text: tags removed, entities decoded,
 * whitespace collapsed like a browser, paragraphs and list items on their
 * own lines, table cells separated by tabs.
 */
export function htmlToText(html: string, o: HtmlTextOptions = {}): string {
  const root = parseHtml(html);
  let out = "";
  /** Pending line breaks before the next text (max wins, never stacked). */
  let pendingBreaks = 0;
  const breakBefore = (n: number) => {
    if (out) pendingBreaks = Math.max(pendingBreaks, n);
  };
  const write = (text: string, pre = false) => {
    if (!text) return;
    if (!pre) {
      text = text.replace(/[ \t\n\r\f]+/g, " ");
      if (pendingBreaks || !out || out.endsWith("\n") || out.endsWith(" ") || out.endsWith("\t")) text = text.replace(/^ /, "");
      if (!text) return;
    }
    if (pendingBreaks) {
      out = out.replace(/[ \t]+$/, "") + "\n".repeat(pendingBreaks);
      pendingBreaks = 0;
    }
    out += text;
  };
  const walk = (node: HNode, ctx: { pre: boolean; list: { ordered: boolean; n: number }[] }) => {
    if (node.type === "text") return write(node.text, ctx.pre);
    const tag = node.tag;
    if (SKIP.has(tag)) return;
    if (tag === "br") {
      if (pendingBreaks) pendingBreaks += 1;
      else {
        out = out.replace(/[ \t]+$/, "") + "\n";
      }
      return;
    }
    if (tag === "img") {
      const alt = node.attrs.alt?.trim();
      if (alt) write(`[${alt}]`);
      return;
    }
    const isBlock = BLOCK.has(tag);
    if (isBlock) breakBefore(PARAGRAPH.has(tag) && ctx.list.length === 0 ? 2 : 1);
    if (tag === "hr") {
      write("----------");
      breakBefore(2);
      return;
    }
    if (tag === "td" || tag === "th") {
      const parent = out.endsWith("\n") || pendingBreaks || !out;
      if (!parent) out += "\t";
    }
    let next = ctx;
    if (tag === "pre") next = { ...ctx, pre: true };
    if (tag === "ul" || tag === "ol") next = { ...ctx, list: [...ctx.list, { ordered: tag === "ol", n: Number(node.attrs.start) || 1 }] };
    if (tag === "li" && o.bullets !== false) {
      const l = ctx.list[ctx.list.length - 1];
      const indent = "  ".repeat(Math.max(0, ctx.list.length - 1));
      write(`${indent}${l?.ordered ? `${l.n++}. ` : "- "}`, true);
    }
    for (const c of node.children) walk(c, next);
    if (tag === "a" && o.keepLinks) {
      const href = node.attrs.href;
      const label = textContent(node).trim();
      if (href && !href.startsWith("#") && !href.startsWith("javascript:") && href !== label) write(` (${href})`, true);
    }
    if (isBlock) breakBefore(PARAGRAPH.has(tag) && ctx.list.length === 0 ? 2 : 1);
  };
  walk(root, { pre: false, list: [] });
  return out
    .split("\n")
    .map((l) => l.replace(/[ \t]+$/, ""))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
