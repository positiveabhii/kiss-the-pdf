/**
 * Conservative minifiers for CSS, JavaScript and HTML. They only remove
 * comments and whitespace that cannot change behaviour; they never rename,
 * reorder or rewrite code. Strings, template literals, regular expressions,
 * url(...) values and <pre>/<textarea> content are copied untouched.
 */

// ---------- CSS ----------

/** Minifies CSS: strips comments (keeps /*! licence comments) and redundant whitespace. */
export function minifyCss(input: string, keepLicense = true): string {
  let out = "";
  let i = 0;
  const n = input.length;
  let space = false;

  const push = (s: string) => {
    if (space && out && !NO_SPACE_AFTER.has(out[out.length - 1]) && !NO_SPACE_BEFORE.has(s[0])) out += " ";
    space = false;
    out += s;
  };

  while (i < n) {
    const c = input[i];
    if (c === "/" && input[i + 1] === "*") {
      const end = input.indexOf("*/", i + 2);
      const stop = end === -1 ? n : end + 2;
      if (keepLicense && input[i + 2] === "!") push(input.slice(i, stop));
      else space = true;
      i = stop;
      continue;
    }
    if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < n && input[j] !== c && input[j] !== "\n") j += input[j] === "\\" ? 2 : 1;
      push(input.slice(i, j + 1));
      i = j + 1;
      continue;
    }
    // url( unquoted ) – copy verbatim.
    if ((c === "u" || c === "U") && /^url\(\s*[^"'\s)]/i.test(input.slice(i, i + 6))) {
      const end = input.indexOf(")", i);
      const stop = end === -1 ? n : end + 1;
      push(input.slice(i, stop).replace(/^url\(\s*/i, "url(").replace(/\s*\)$/, ")"));
      i = stop;
      continue;
    }
    if (/\s/.test(c)) {
      space = true;
      i++;
      continue;
    }
    if (c === ":" && space && isDeclarationColon(input, i)) space = false;
    if (c === "}") {
      // Drop the optional last semicolon in a block.
      if (out.endsWith(";")) out = out.slice(0, -1);
      space = false;
    }
    push(c);
    i++;
  }
  return out.replace(/;{2,}/g, ";").trim();
}

/** True when the ":" at `at` separates a property from its value (next of "{", ";", "}" is not "{"). */
function isDeclarationColon(src: string, at: number): boolean {
  let quote = "";
  for (let j = at + 1; j < src.length; j++) {
    const ch = src[j];
    if (quote) {
      if (ch === quote) quote = "";
    } else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === "{") return false;
    else if (ch === ";" || ch === "}") return true;
  }
  return true;
}

// Safe to drop whitespace around these in CSS. Not "+", "-" (calc), "(" (media
// "and (") or ":" before (descendant ":hover" selectors) – only after ":".
const NO_SPACE_BEFORE = new Set(["{", "}", ";", ",", ">", "~", ")", "!"]);
const NO_SPACE_AFTER = new Set(["{", "}", ";", ",", ">", "~", ":", "("]);

// ---------- JavaScript ----------

const REGEX_AFTER_WORDS = new Set(["return", "typeof", "instanceof", "case", "do", "else", "in", "of", "new", "delete", "void", "throw", "yield", "await"]);

/**
 * Whitespace-and-comments JavaScript minifier. Line breaks are kept (one per
 * statement line) so automatic semicolon insertion behaves exactly as before;
 * spaces next to punctuation are removed where that can never join tokens.
 */
export function minifyJs(input: string, keepLicense = true): string {
  const lines: string[] = [];
  let line = "";
  let i = 0;
  const n = input.length;
  let space = false;
  let lastSignificant = ""; // last non-space token text, for regex detection

  const push = (s: string) => {
    if (space && line && needsJsSpace(line[line.length - 1], s[0])) line += " ";
    space = false;
    line += s;
    lastSignificant = s;
  };
  const newline = () => {
    if (line.trim()) lines.push(line.trim());
    line = "";
    space = false;
  };

  const regexAllowed = () => {
    if (!lastSignificant) return true;
    const last = lastSignificant[lastSignificant.length - 1];
    if (/[\w$]/.test(last)) return REGEX_AFTER_WORDS.has(lastSignificant);
    if (last === ")" || last === "]" || last === "}") return false;
    if (lastSignificant.length > 1 && /^["'`/]/.test(lastSignificant)) return false; // after a string/regex/template
    return true;
  };

  /** Scans a template literal from i (at the backtick); returns the end index (exclusive). */
  const scanTemplate = (start: number): number => {
    let j = start + 1;
    while (j < n) {
      const ch = input[j];
      if (ch === "\\") {
        j += 2;
        continue;
      }
      if (ch === "`") return j + 1;
      if (ch === "$" && input[j + 1] === "{") {
        j = scanBraces(j + 2);
        continue;
      }
      j++;
    }
    return n;
  };
  /** Skips an expression inside ${ … } (handles nested strings/templates); returns index after "}". */
  const scanBraces = (start: number): number => {
    let depth = 1;
    let j = start;
    while (j < n && depth > 0) {
      const ch = input[j];
      if (ch === "'" || ch === '"') j = scanString(j);
      else if (ch === "`") j = scanTemplate(j);
      else {
        if (ch === "{") depth++;
        else if (ch === "}") depth--;
        j++;
      }
    }
    return j;
  };
  const scanString = (start: number): number => {
    const q = input[start];
    let j = start + 1;
    while (j < n && input[j] !== q && input[j] !== "\n") j += input[j] === "\\" ? 2 : 1;
    return Math.min(j + 1, n);
  };

  while (i < n) {
    const c = input[i];
    const next = input[i + 1];
    if (c === "\n" || c === "\r" || c === "\u2028" || c === "\u2029") {
      newline();
      i++;
      continue;
    }
    if (c === "/" && next === "/") {
      const end = input.indexOf("\n", i);
      i = end === -1 ? n : end;
      space = true;
      continue;
    }
    if (c === "/" && next === "*") {
      const end = input.indexOf("*/", i + 2);
      const stop = end === -1 ? n : end + 2;
      const body = input.slice(i, stop);
      if (keepLicense && body.startsWith("/*!")) {
        push(body);
      } else if (/[\n\r\u2028\u2029]/.test(body)) {
        newline(); // a multi-line comment counts as a line break for ASI
      } else {
        space = true;
      }
      i = stop;
      continue;
    }
    if (c === "'" || c === '"') {
      const end = scanString(i);
      push(input.slice(i, end));
      i = end;
      continue;
    }
    if (c === "`") {
      const end = scanTemplate(i);
      // Template literals may span lines; keep them byte for byte.
      push(input.slice(i, end));
      i = end;
      continue;
    }
    if (c === "/" && regexAllowed()) {
      let j = i + 1;
      let inClass = false;
      while (j < n && input[j] !== "\n") {
        const ch = input[j];
        if (ch === "\\") {
          j += 2;
          continue;
        }
        if (ch === "[") inClass = true;
        else if (ch === "]") inClass = false;
        else if (ch === "/" && !inClass) break;
        j++;
      }
      j++;
      while (j < n && /[a-z]/i.test(input[j])) j++; // flags
      push(input.slice(i, j));
      i = j;
      continue;
    }
    if (c === " " || c === "\t" || c === "\f" || c === "\v" || c === "\u00a0" || c === "\ufeff") {
      space = true;
      i++;
      continue;
    }
    // Identifier / number run.
    if (/[\w$\u0080-￿]/.test(c)) {
      let j = i + 1;
      while (j < n && /[\w$\u0080-￿]/.test(input[j])) j++;
      push(input.slice(i, j));
      i = j;
      continue;
    }
    push(c);
    i++;
  }
  newline();
  return lines.join("\n");
}

const JS_PUNCT = new Set(["{", "}", "(", ")", "[", "]", ";", ",", ":", "=", "<", ">", "!", "?", "&", "|", "*", "%", "^", "~"]);

function needsJsSpace(prev: string, next: string): boolean {
  // Never let +/- merge into ++/-- or "/" into a comment or regex.
  if (prev === "+" || prev === "-" || next === "+" || next === "-") return true;
  if (prev === "/") return true; // "//" or "/*" would start a comment
  if (next === "/") return !JS_PUNCT.has(prev); // "a / /re/" must not become "a//re/"
  if (prev === "." || next === ".") return true; // "1 .toString()"
  return !(JS_PUNCT.has(prev) || JS_PUNCT.has(next));
}

// ---------- HTML ----------

export type HtmlMinifyOptions = {
  removeComments: boolean;
  /** Drop whitespace that sits only between two tags (can remove a visible space between inline elements). */
  removeInterTagSpace: boolean;
  minifyInlineCss: boolean;
  minifyInlineJs: boolean;
};

/** Minifies HTML: comments, whitespace runs, optional inline CSS/JS. <pre>, <textarea> are untouched. */
export function minifyHtml(input: string, o: HtmlMinifyOptions): string {
  // Even indexes are markup text, odd indexes are raw blocks (<pre>, <textarea>, <script>, <style>).
  const parts: string[] = [];
  const raw = /<(pre|textarea|script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = raw.exec(input))) {
    parts.push(minifyHtmlText(input.slice(last, m.index), o));
    parts.push(minifyRawBlock(m[0], m[1].toLowerCase(), o));
    last = m.index + m[0].length;
  }
  parts.push(minifyHtmlText(input.slice(last), o));
  if (o.removeInterTagSpace) {
    // Only between tags in markup text: the inside of raw blocks is never changed.
    for (let k = 0; k < parts.length; k += 2) {
      let t = parts[k].replace(/>\s+</g, "><");
      if (k > 0) t = t.replace(/^\s+</, "<");
      if (k < parts.length - 1) t = t.replace(/>\s+$/, ">");
      if (k > 0 && k < parts.length - 1 && !t.trim()) t = "";
      parts[k] = t;
    }
  }
  return parts.join("").trim();
}

function minifyHtmlText(s: string, o: HtmlMinifyOptions): string {
  let t = s;
  // Keep IE conditional comments and <!--! --> licence comments.
  if (o.removeComments) t = t.replace(/<!--(?!\[if|<!|!)[\s\S]*?-->/g, "");
  let out = "";
  let i = 0;
  const n = t.length;
  while (i < n) {
    const c = t[i];
    if (c === "<" && t.startsWith("<!--", i)) {
      const end = t.indexOf("-->", i);
      const stop = end === -1 ? n : end + 3;
      out += t.slice(i, stop);
      i = stop;
      continue;
    }
    if (c === "<" && /[A-Za-z/!?]/.test(t[i + 1] ?? "")) {
      // Inside a tag: collapse whitespace between attributes, keep quoted values exactly.
      let j = i + 1;
      let tag = "<";
      let ws = false;
      while (j < n && t[j] !== ">") {
        const ch = t[j];
        if (ch === '"' || ch === "'") {
          const close = t.indexOf(ch, j + 1);
          const stop = close === -1 ? n : close + 1;
          if (ws && !tag.endsWith("=")) tag += " ";
          ws = false;
          tag += t.slice(j, stop);
          j = stop;
          continue;
        }
        if (/\s/.test(ch)) ws = true;
        else {
          if (ws && !(ch === "/" && t[j + 1] === ">") && !tag.endsWith("=") && ch !== "=") tag += " ";
          ws = false;
          tag += ch;
        }
        j++;
      }
      out += tag + (j < n ? ">" : "");
      i = j + 1;
      continue;
    }
    if (/\s/.test(c)) {
      let j = i;
      while (j < n && /\s/.test(t[j])) j++;
      out += " ";
      i = j;
      continue;
    }
    out += c;
    i++;
  }
  return out;
}

function minifyRawBlock(block: string, tag: string, o: HtmlMinifyOptions): string {
  if (tag === "pre" || tag === "textarea") return block;
  const m = /^(<[^>]+>)([\s\S]*?)(<\/[^>]+>)$/.exec(block);
  if (!m) return block;
  const [, open, body, close] = m;
  const openMin = open.replace(/\s+/g, " ").replace(/\s+>$/, ">");
  if (tag === "style" && o.minifyInlineCss) return openMin + minifyCss(body) + close;
  if (tag === "script" && o.minifyInlineJs) {
    const type = /\btype\s*=\s*["']?([^"'\s>]+)/i.exec(open)?.[1]?.toLowerCase();
    const isJs = !type || /^(text|application)\/(javascript|ecmascript)$|^module$/.test(type);
    if (isJs) return openMin + minifyJs(body) + close;
    if (type && /json/.test(type)) {
      try {
        return openMin + JSON.stringify(JSON.parse(body)) + close;
      } catch {
        return openMin + body.trim() + close;
      }
    }
  }
  return openMin + body + close;
}
