// Copied from kissthepdf-web/src/features/tools/developer/escape-core.ts by scripts/sync-from-web.mjs (source sha256 a769a1ac807e).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Unicode escape sequences: text → escapes in one language's syntax, and
 * escapes (any mix of styles) → text. Pure, unit-tested in escape-core.test.ts.
 */

export type EscapeStyle = "js" | "es6" | "python" | "json" | "html-hex" | "html-dec" | "css";
export type EscapeScope = "non-ascii" | "all";

export const ESCAPE_STYLES: { value: EscapeStyle; label: string; example: string }[] = [
  { value: "js", label: "JavaScript / Java \\uXXXX", example: "\\u00e9 \\ud83d\\ude00" },
  { value: "es6", label: "ES6 / Rust / Swift \\u{…}", example: "\\u{e9} \\u{1f600}" },
  { value: "python", label: "Python / C / C++ \\u \\U", example: "\\u00e9 \\U0001f600" },
  { value: "json", label: "JSON string", example: "\\u00e9 \\ud83d\\ude00 \\n" },
  { value: "html-hex", label: "HTML hex &#x…;", example: "&#xe9; &#x1f600;" },
  { value: "html-dec", label: "HTML decimal &#…;", example: "&#233; &#128512;" },
  { value: "css", label: "CSS \\XXXX", example: "\\e9 \\1f600" },
];

export type EscapeOptions = { style: EscapeStyle; scope: EscapeScope; upper?: boolean };

const hex = (n: number, width: number, upper: boolean) => {
  const h = n.toString(16).padStart(width, "0");
  return upper ? h.toUpperCase() : h;
};

/** UTF-16 code units of a code point (one or a surrogate pair). */
function units(cp: number): number[] {
  if (cp < 0x10000) return [cp];
  const v = cp - 0x10000;
  return [0xd800 + (v >> 10), 0xdc00 + (v & 0x3ff)];
}

const isPlainAscii = (cp: number) => cp >= 0x20 && cp < 0x7f;

const JSON_SHORT: Record<number, string> = { 0x08: "\\b", 0x09: "\\t", 0x0a: "\\n", 0x0c: "\\f", 0x0d: "\\r", 0x22: '\\"', 0x5c: "\\\\" };

/** Escapes text. In "non-ascii" scope, printable ASCII stays as is (except the style's own escape character). */
export function escapeText(text: string, { style, scope, upper = false }: EscapeOptions): string {
  const cps = Array.from(text, (c) => c.codePointAt(0)!);
  let out = "";
  for (let i = 0; i < cps.length; i++) {
    const cp = cps[i];
    const html = style === "html-hex" || style === "html-dec";
    const introducer = html ? cp === 0x26 : cp === 0x5c; // & or \
    if (style === "json" && JSON_SHORT[cp] !== undefined && (scope === "non-ascii" || cp === 0x22 || cp === 0x5c || cp < 0x20)) {
      out += JSON_SHORT[cp];
      continue;
    }
    if (scope === "non-ascii" && isPlainAscii(cp) && !introducer) {
      out += String.fromCodePoint(cp);
      continue;
    }
    if (introducer && scope === "non-ascii" && !html && style !== "css") {
      out += "\\\\";
      continue;
    }
    switch (style) {
      case "js":
      case "json":
        out += units(cp)
          .map((u) => `\\u${hex(u, 4, upper)}`)
          .join("");
        break;
      case "es6":
        out += `\\u{${hex(cp, 1, upper)}}`;
        break;
      case "python":
        out += cp < 0x10000 ? `\\u${hex(cp, 4, upper)}` : `\\U${hex(cp, 8, upper)}`;
        break;
      case "html-hex":
        out += `&#x${hex(cp, 1, upper)};`;
        break;
      case "html-dec":
        out += `&#${cp};`;
        break;
      case "css": {
        out += `\\${hex(cp, 1, upper)}`;
        // A following hex digit or space would be swallowed into the escape, so terminate it with a space.
        const next = cps[i + 1];
        if (next !== undefined && (/[0-9a-fA-F \t\n]/.test(String.fromCodePoint(next)) )) out += " ";
        break;
      }
    }
  }
  return out;
}

export type UnescapeResult = { text: string; counts: Record<string, number>; loneSurrogates: number };

const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00A0" };
const SHORT: Record<string, string> = { n: "\n", t: "\t", r: "\r", b: "\b", f: "\f", v: "\v", "0": "\0", '"': '"', "'": "'", "\\": "\\", "/": "/" };

/**
 * Decodes every escape it recognises, in any mix of styles: \uXXXX (with
 * surrogate pairs), \u{…}, \UXXXXXXXX, \xHH, &#x…;, &#…;, a few named HTML
 * entities, JSON/C short escapes. With `css`, a backslash followed by 1–6 hex
 * digits is a CSS escape instead (auto-detected when the input has no \u or \x).
 */
export function unescapeText(input: string, css?: boolean): UnescapeResult {
  const useCss = css ?? (/\\[0-9a-fA-F]{2,6}/.test(input) && !/\\[uUx]/.test(input));
  const counts: Record<string, number> = {};
  const bump = (k: string) => (counts[k] = (counts[k] ?? 0) + 1);
  const codeUnits: number[] = [];
  const pushCp = (cp: number) => codeUnits.push(...units(cp));
  const pushStr = (s: string) => {
    for (let k = 0; k < s.length; k++) codeUnits.push(s.charCodeAt(k));
  };
  const check = (cp: number, raw: string) => {
    if (cp > 0x10ffff) throw new Error(`${raw} is above U+10FFFF, the largest Unicode code point.`);
  };

  let i = 0;
  while (i < input.length) {
    const ch = input[i];
    const rest = input.slice(i, i + 12);
    let m: RegExpMatchArray | null;
    if (ch === "\\") {
      if ((m = rest.match(/^\\u\{([0-9a-fA-F]{1,6})\}/))) {
        const cp = parseInt(m[1], 16);
        check(cp, m[0]);
        pushCp(cp);
        bump("\\u{…}");
        i += m[0].length;
        continue;
      }
      if ((m = rest.match(/^\\u([0-9a-fA-F]{4})/))) {
        codeUnits.push(parseInt(m[1], 16));
        bump("\\uXXXX");
        i += 6;
        continue;
      }
      if ((m = rest.match(/^\\U([0-9a-fA-F]{8})/))) {
        const cp = parseInt(m[1], 16);
        check(cp, m[0]);
        pushCp(cp);
        bump("\\UXXXXXXXX");
        i += 10;
        continue;
      }
      if ((m = rest.match(/^\\x([0-9a-fA-F]{2})/))) {
        pushCp(parseInt(m[1], 16));
        bump("\\xHH");
        i += 4;
        continue;
      }
      if (useCss && (m = rest.match(/^\\([0-9a-fA-F]{1,6})(\r\n|[ \t\n\r\f])?/))) {
        const cp = parseInt(m[1], 16);
        check(cp, m[0].trim());
        pushCp(cp === 0 ? 0xfffd : cp);
        bump("CSS \\XXXX");
        i += m[0].length;
        continue;
      }
      const next = input[i + 1];
      if (next !== undefined && !useCss && SHORT[next] !== undefined) {
        pushStr(SHORT[next]);
        bump("short (\\n, \\t…)");
        i += 2;
        continue;
      }
      if (next !== undefined && useCss) {
        pushStr(next);
        i += 2;
        continue;
      }
    } else if (ch === "&") {
      if ((m = rest.match(/^&#[xX]([0-9a-fA-F]{1,6});/))) {
        const cp = parseInt(m[1], 16);
        check(cp, m[0]);
        pushCp(cp);
        bump("&#x…;");
        i += m[0].length;
        continue;
      }
      if ((m = rest.match(/^&#([0-9]{1,7});/))) {
        const cp = parseInt(m[1], 10);
        check(cp, m[0]);
        pushCp(cp);
        bump("&#…;");
        i += m[0].length;
        continue;
      }
      if ((m = rest.match(/^&([a-z]+);/)) && NAMED[m[1]]) {
        pushStr(NAMED[m[1]]);
        bump("&name;");
        i += m[0].length;
        continue;
      }
    }
    codeUnits.push(input.charCodeAt(i));
    i++;
  }

  let text = "";
  for (let k = 0; k < codeUnits.length; k += 4096) text += String.fromCharCode(...codeUnits.slice(k, k + 4096));
  let loneSurrogates = 0;
  for (let k = 0; k < text.length; k++) {
    const c = text.charCodeAt(k);
    if (c >= 0xd800 && c <= 0xdbff) {
      const d = text.charCodeAt(k + 1);
      if (d >= 0xdc00 && d <= 0xdfff) k++;
      else loneSurrogates++;
    } else if (c >= 0xdc00 && c <= 0xdfff) loneSurrogates++;
  }
  return { text, counts, loneSurrogates };
}
