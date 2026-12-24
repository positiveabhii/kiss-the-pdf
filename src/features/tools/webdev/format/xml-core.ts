/**
 * A small, dependency-free XML tokenizer with a well-formedness checker
 * (line/column errors), a pretty-printer and a minifier. Works in Node and the
 * browser; the browser tool also cross-checks with DOMParser.
 */

import { msg } from "@/i18n/msg";
import { interpolate, type Translate, type TranslateVars } from "@/i18n/format";
export type XmlToken =
  | { type: "decl"; raw: string; pos: number }
  | { type: "pi"; raw: string; pos: number }
  | { type: "comment"; raw: string; pos: number }
  | { type: "cdata"; raw: string; pos: number }
  | { type: "doctype"; raw: string; pos: number }
  | { type: "open"; name: string; attrs: string; selfClose: boolean; raw: string; pos: number }
  | { type: "close"; name: string; raw: string; pos: number }
  | { type: "text"; raw: string; pos: number };

export class XmlError extends Error {
  constructor(
    /** msg()-marked English template and its values, for showing translated. */
    readonly source: string,
    public line: number,
    public column: number,
    readonly vars?: TranslateVars
  ) {
    super(`Line ${line}, column ${column}: ${interpolate(source, vars)}`);
  }
}

/** The error's message in the page's language. */
export function xmlErrorText(e: XmlError, t: Translate): string {
  return t("Line {line}, column {column}: {message}", { line: String(e.line), column: String(e.column), message: t(e.source, e.vars) });
}

export function lineCol(src: string, pos: number): { line: number; column: number } {
  let line = 1;
  let last = -1;
  for (let i = 0; i < pos && i < src.length; i++) {
    if (src.charCodeAt(i) === 10) {
      line++;
      last = i;
    }
  }
  return { line, column: pos - last };
}

const NAME = /^[A-Za-z_:À-￿][\w.\-:·À-￿]*/;

function fail(src: string, pos: number, source: string, vars?: TranslateVars): never {
  const { line, column } = lineCol(src, pos);
  throw new XmlError(source, line, column, vars);
}

/** Splits XML into tokens. Throws XmlError for unterminated constructs. */
export function tokenizeXml(src: string): XmlToken[] {
  const out: XmlToken[] = [];
  let i = 0;
  const n = src.length;
  while (i < n) {
    if (src[i] !== "<") {
      const next = src.indexOf("<", i);
      const end = next === -1 ? n : next;
      out.push({ type: "text", raw: src.slice(i, end), pos: i });
      i = end;
      continue;
    }
    if (src.startsWith("<!--", i)) {
      const end = src.indexOf("-->", i + 4);
      if (end === -1) fail(src, i, msg("Comment is never closed (missing -->)."));
      const body = src.slice(i + 4, end);
      if (body.includes("--")) fail(src, i + 4 + body.indexOf("--"), msg("Comments cannot contain \"--\"."));
      out.push({ type: "comment", raw: src.slice(i, end + 3), pos: i });
      i = end + 3;
      continue;
    }
    if (src.startsWith("<![CDATA[", i)) {
      const end = src.indexOf("]]>", i);
      if (end === -1) fail(src, i, msg("CDATA section is never closed (missing ]]>)."));
      out.push({ type: "cdata", raw: src.slice(i, end + 3), pos: i });
      i = end + 3;
      continue;
    }
    if (/^<!DOCTYPE/i.test(src.slice(i, i + 9))) {
      // May contain an internal subset in [ ... ].
      let j = i + 9;
      let depth = 0;
      let quote = "";
      for (; j < n; j++) {
        const c = src[j];
        if (quote) {
          if (c === quote) quote = "";
        } else if (c === '"' || c === "'") quote = c;
        else if (c === "[") depth++;
        else if (c === "]") depth--;
        else if (c === ">" && depth <= 0) break;
      }
      if (j >= n) fail(src, i, "DOCTYPE is never closed.");
      out.push({ type: "doctype", raw: src.slice(i, j + 1), pos: i });
      i = j + 1;
      continue;
    }
    if (src.startsWith("<?", i)) {
      const end = src.indexOf("?>", i + 2);
      if (end === -1) fail(src, i, "Processing instruction is never closed (missing ?>).");
      const raw = src.slice(i, end + 2);
      out.push({ type: /^<\?xml[\s?]/i.test(raw) ? "decl" : "pi", raw, pos: i });
      i = end + 2;
      continue;
    }
    if (src.startsWith("</", i)) {
      const m = NAME.exec(src.slice(i + 2));
      if (!m) fail(src, i + 2, msg("Expected a tag name after </."));
      let j = i + 2 + m[0].length;
      while (j < n && /\s/.test(src[j])) j++;
      if (src[j] !== ">") fail(src, j, msg("Expected \">\" to close </{name}."), { name: m[0] });
      out.push({ type: "close", name: m[0], raw: src.slice(i, j + 1), pos: i });
      i = j + 1;
      continue;
    }
    const m = NAME.exec(src.slice(i + 1));
    if (!m) fail(src, i, msg("A \"<\" must start a tag. Write &lt; for a literal less-than sign."));
    // Scan to the closing ">" while respecting quoted attribute values.
    let j = i + 1 + m[0].length;
    let quote = "";
    for (; j < n; j++) {
      const c = src[j];
      if (quote) {
        if (c === quote) quote = "";
        else if (c === "<") fail(src, j, msg("Attribute values cannot contain \"<\". Use &lt;."));
      } else if (c === '"' || c === "'") quote = c;
      else if (c === ">") break;
      else if (c === "<") fail(src, j, msg("Tag <{name}> is not closed with \">\"."), { name: m[0] });
    }
    if (j >= n) fail(src, i, msg("Tag <{name}> is never closed with \">\"."), { name: m[0] });
    const raw = src.slice(i, j + 1);
    const selfClose = src[j - 1] === "/";
    const attrs = src.slice(i + 1 + m[0].length, selfClose ? j - 1 : j);
    out.push({ type: "open", name: m[0], attrs, selfClose, raw, pos: i });
    i = j + 1;
  }
  return out;
}

const ATTR = /\s*([A-Za-z_:À-￿][\w.\-:·À-￿]*)\s*=\s*("[^"]*"|'[^']*')/y;

/** Parses an attribute string; throws XmlError (positioned at `base`) on malformed attributes. */
export function parseAttributes(src: string, attrs: string, base: number): { name: string; value: string }[] {
  const out: { name: string; value: string }[] = [];
  const seen = new Set<string>();
  let k = 0;
  while (k < attrs.length) {
    if (/^\s*$/.test(attrs.slice(k))) break;
    ATTR.lastIndex = k;
    const m = ATTR.exec(attrs);
    if (!m) {
      const at = base + k + (attrs.slice(k).length - attrs.slice(k).trimStart().length);
      const bit = attrs.slice(k).trim().split(/\s/)[0];
      fail(src, at, msg("Malformed attribute \"{attribute}\". Attributes need a name, \"=\" and a quoted value."), { attribute: bit });
    }
    if (k > 0 && !/^\s/.test(attrs.slice(k))) fail(src, base + k, msg("Attributes must be separated by whitespace."));
    if (seen.has(m[1])) fail(src, base + k, msg("Duplicate attribute \"{attribute}\"."), { attribute: m[1] });
    seen.add(m[1]);
    out.push({ name: m[1], value: m[2].slice(1, -1) });
    k = ATTR.lastIndex;
  }
  return out;
}

const PREDEFINED = new Set(["amp", "lt", "gt", "quot", "apos"]);

function checkEntities(src: string, text: string, base: number, hasDoctype: boolean) {
  const re = /&([^;\s<&]*)(;?)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const [, name, semi] = m;
    if (!semi) fail(src, base + m.index, msg("A bare \"&\" must be written as &amp;."));
    if (/^#x[0-9a-fA-F]+$/.test(name) || /^#[0-9]+$/.test(name)) continue;
    if (!PREDEFINED.has(name) && !hasDoctype) fail(src, base + m.index, msg("Unknown entity \"&{name};\". XML only predefines &amp; &lt; &gt; &quot; &apos;."), { name });
  }
}

export type XmlStats = { elements: number; attributes: number; maxDepth: number; root: string; comments: number };

/** Checks well-formedness; returns stats or throws XmlError with line/column. */
export function checkXml(src: string): XmlStats {
  const tokens = tokenizeXml(src);
  const stack: { name: string; pos: number }[] = [];
  const hasDoctype = tokens.some((t) => t.type === "doctype");
  let root = "";
  let rootClosed = false;
  const stats: XmlStats = { elements: 0, attributes: 0, maxDepth: 0, root: "", comments: 0 };
  tokens.forEach((t, idx) => {
    switch (t.type) {
      case "decl":
        if (idx !== 0 || t.pos !== 0) fail(src, t.pos, msg("The <?xml ...?> declaration must be the very first thing in the document (no spaces or BOM before it)."));
        break;
      case "comment":
        stats.comments++;
        break;
      case "doctype":
        if (root) fail(src, t.pos, msg("DOCTYPE must come before the root element."));
        break;
      case "text":
        if (!stack.length) {
          if (t.raw.trim()) fail(src, t.pos + (t.raw.length - t.raw.trimStart().length), root ? msg("Text after the root element. An XML document has exactly one root element.") : msg("Text before the root element."));
        } else {
          checkEntities(src, t.raw, t.pos, hasDoctype);
        }
        break;
      case "cdata":
        if (!stack.length) fail(src, t.pos, msg("CDATA must be inside an element."));
        break;
      case "open": {
        if (!stack.length) {
          if (rootClosed) fail(src, t.pos, msg("Second root element <{name}>. An XML document has exactly one root element; wrap everything in one parent."), { name: t.name });
          root = t.name;
        }
        const attrs = parseAttributes(src, t.attrs, t.pos + 1 + t.name.length);
        for (const a of attrs) checkEntities(src, a.value, t.pos, hasDoctype);
        stats.elements++;
        stats.attributes += attrs.length;
        if (t.selfClose) {
          if (!stack.length) rootClosed = true;
          stats.maxDepth = Math.max(stats.maxDepth, stack.length + 1);
        } else {
          stack.push({ name: t.name, pos: t.pos });
          stats.maxDepth = Math.max(stats.maxDepth, stack.length);
        }
        break;
      }
      case "close": {
        const top = stack.pop();
        if (!top) fail(src, t.pos, msg("Closing tag </{name}> has no matching opening tag."), { name: t.name });
        if (top.name !== t.name) {
          const o = lineCol(src, top.pos);
          fail(src, t.pos, msg("Expected </{expected}> (opened at line {line}, column {column}) but found </{found}>. Tag names are case-sensitive."), { expected: top.name, line: String(o.line), column: String(o.column), found: t.name });
        }
        if (!stack.length) rootClosed = true;
        break;
      }
    }
  });
  if (stack.length) {
    const top = stack[stack.length - 1];
    fail(src, top.pos, msg("<{name}> is never closed."), { name: top.name });
  }
  if (!root) fail(src, src.length, msg("No root element found."));
  stats.root = root;
  return stats;
}

/** Attributes re-serialised as ` name="value"` (whitespace normalised, values untouched). */
function normaliseAttrs(src: string, t: { attrs: string; pos: number; name: string }): string {
  return parseAttributes(src, t.attrs, t.pos + 1 + t.name.length)
    .map((a) => ` ${a.name}=${quoteAttr(a.value)}`)
    .join("");
}

export type XmlFormatOptions = { indent: string; /** Put each attribute on its own line when a tag has more than this many. 0 = never. */ wrapAttributes?: number };

/** Pretty-prints well-formed XML. Text-only elements stay on one line. */
export function formatXml(src: string, o: XmlFormatOptions): string {
  checkXml(src);
  const tokens = tokenizeXml(src).filter((t) => !(t.type === "text" && !t.raw.trim()));
  const lines: string[] = [];
  let depth = 0;
  const pad = () => o.indent.repeat(depth);
  const openTag = (t: Extract<XmlToken, { type: "open" }>) => {
    const attrs = parseAttributes(src, t.attrs, t.pos + 1 + t.name.length);
    const end = t.selfClose ? "/>" : ">";
    if (o.wrapAttributes && attrs.length > o.wrapAttributes) {
      const inner = o.indent.repeat(depth + 1);
      return `<${t.name}\n${attrs.map((a) => `${inner}${a.name}=${quoteAttr(a.value)}`).join("\n")}\n${pad()}${end}`;
    }
    const a = normaliseAttrs(src, t);
    return `<${t.name}${a}${t.selfClose ? (a ? " />" : "/>") : ">"}`;
  };
  for (let k = 0; k < tokens.length; k++) {
    const t = tokens[k];
    if (t.type === "open") {
      const a = tokens[k + 1];
      const b = tokens[k + 2];
      // <tag>text</tag> on one line.
      if (!t.selfClose && a && (a.type === "text" || a.type === "cdata") && b && b.type === "close") {
        lines.push(pad() + openTag(t) + (a.type === "text" ? a.raw.trim() : a.raw) + b.raw);
        k += 2;
        continue;
      }
      if (!t.selfClose && a && a.type === "close") {
        lines.push(pad() + openTag(t) + a.raw);
        k += 1;
        continue;
      }
      lines.push(pad() + openTag(t));
      if (!t.selfClose) depth++;
    } else if (t.type === "close") {
      depth = Math.max(0, depth - 1);
      lines.push(pad() + t.raw);
    } else if (t.type === "text") {
      lines.push(pad() + t.raw.trim());
    } else {
      lines.push(pad() + t.raw);
    }
  }
  return lines.join("\n");
}

function quoteAttr(v: string): string {
  return v.includes('"') ? `'${v}'` : `"${v}"`;
}

/** Removes whitespace between tags and (optionally) comments. Text content is trimmed but otherwise kept. */
export function minifyXml(src: string, keepComments = false): string {
  checkXml(src);
  return tokenizeXml(src)
    .filter((t) => !(t.type === "text" && !t.raw.trim()) && (keepComments || t.type !== "comment"))
    .map((t) => {
      if (t.type === "open") {
        const a = normaliseAttrs(src, t);
        return `<${t.name}${a}${t.selfClose ? "/>" : ">"}`;
      }
      if (t.type === "text") return t.raw.trim().replace(/\s+/g, " ");
      return t.raw;
    })
    .join("");
}
