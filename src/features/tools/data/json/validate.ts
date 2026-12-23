import { JsonSyntaxError, lineCol, parseJson } from "@/features/tools/developer/json-core";
import { isContainer } from "./path";
import { msg } from "@/i18n/msg";
import { makeTranslate, type Translate } from "@/i18n/format";

/**
 * JSON validation with plain-language hints, and a repair pass that turns
 * the usual "almost JSON" (JSON5, JavaScript object literals, Python dicts)
 * into strict JSON.
 */

export type Fix =
  | "comments"
  | "trailing-commas"
  | "single-quotes"
  | "unquoted-keys"
  | "special-numbers"
  | "python-literals"
  | "hex-numbers"
  | "number-format"
  | "bom";

export const FIX_LABELS: Record<Fix, string> = {
  comments: msg("Removed comments (// and /* */), which JSON does not allow."),
  "trailing-commas": msg("Removed trailing commas before } or ]."),
  "single-quotes": msg("Changed single-quoted strings to double quotes."),
  "unquoted-keys": msg("Put double quotes around unquoted object keys."),
  "special-numbers": msg("Replaced NaN, Infinity and undefined with null (JSON has no such values)."),
  "python-literals": msg("Changed Python True / False / None to true / false / null."),
  "hex-numbers": msg("Converted hexadecimal numbers to decimal."),
  "number-format": msg("Fixed numbers JSON rejects, like +1, .5 or 5."),
  bom: msg("Removed an invisible byte-order mark at the start."),
};


const EN: Translate = makeTranslate(undefined);

const IDENT_START = /[A-Za-z_$]/;
const IDENT_PART = /[A-Za-z0-9_$]/;

/** Converts JSON5 / JS-literal-style text to strict JSON. Doesn't validate the result. */
export function repairJson(input: string): { text: string; fixes: Fix[] } {
  const fixes = new Set<Fix>();
  let s = input;
  if (s.charCodeAt(0) === 0xfeff) {
    s = s.slice(1);
    fixes.add("bom");
  }
  let out = "";
  let i = 0;
  const n = s.length;

  const dropTrailingComma = () => {
    let j = out.length - 1;
    while (j >= 0 && /\s/.test(out[j])) j--;
    if (j >= 0 && out[j] === ",") {
      out = out.slice(0, j) + out.slice(j + 1);
      fixes.add("trailing-commas");
    }
  };
  const nextNonSpace = (from: number) => {
    let j = from;
    while (j < n) {
      if (/\s/.test(s[j])) j++;
      else if (s[j] === "/" && s[j + 1] === "/") {
        while (j < n && s[j] !== "\n") j++;
      } else if (s[j] === "/" && s[j + 1] === "*") {
        const end = s.indexOf("*/", j + 2);
        j = end < 0 ? n : end + 2;
      } else break;
    }
    return s[j];
  };

  while (i < n) {
    const c = s[i];
    if (c === '"') {
      // Copy a double-quoted string verbatim.
      let j = i + 1;
      while (j < n && s[j] !== '"') j += s[j] === "\\" ? 2 : 1;
      out += s.slice(i, j + 1);
      i = j + 1;
    } else if (c === "'") {
      let j = i + 1;
      let str = "";
      while (j < n && s[j] !== "'") {
        if (s[j] === "\\" && s[j + 1] === "'") {
          str += "'";
          j += 2;
        } else if (s[j] === "\\") {
          str += s[j] + (s[j + 1] ?? "");
          j += 2;
        } else if (s[j] === '"') {
          str += '\\"';
          j++;
        } else str += s[j++];
      }
      out += `"${str}"`;
      fixes.add("single-quotes");
      i = j + 1;
    } else if (c === "/" && s[i + 1] === "/") {
      while (i < n && s[i] !== "\n") i++;
      fixes.add("comments");
    } else if (c === "/" && s[i + 1] === "*") {
      const end = s.indexOf("*/", i + 2);
      i = end < 0 ? n : end + 2;
      fixes.add("comments");
    } else if (c === "}" || c === "]") {
      dropTrailingComma();
      out += c;
      i++;
    } else if (c === "0" && (s[i + 1] === "x" || s[i + 1] === "X") && /[0-9a-fA-F]/.test(s[i + 2] ?? "")) {
      let j = i + 2;
      while (j < n && /[0-9a-fA-F]/.test(s[j])) j++;
      out += String(parseInt(s.slice(i + 2, j), 16));
      fixes.add("hex-numbers");
      i = j;
    } else if ((c === "+" || c === ".") && /[0-9]/.test(s[i + 1] ?? "") && !/[0-9eE]/.test(out[out.length - 1] ?? "")) {
      // +1 → 1, .5 → 0.5
      out += c === "+" ? "" : "0.";
      fixes.add("number-format");
      i++;
    } else if (c === "." && /[0-9]/.test(out[out.length - 1] ?? "") && !/[0-9]/.test(s[i + 1] ?? "")) {
      // 5. → 5
      fixes.add("number-format");
      i++;
    } else if (IDENT_START.test(c) && !/[0-9A-Za-z_$]/.test(out[out.length - 1] ?? "")) {
      let j = i + 1;
      while (j < n && IDENT_PART.test(s[j])) j++;
      const word = s.slice(i, j);
      const after = nextNonSpace(j);
      if (after === ":") {
        out += JSON.stringify(word);
        fixes.add("unquoted-keys");
      } else if (word === "true" || word === "false" || word === "null") out += word;
      else if (word === "True" || word === "False" || word === "None") {
        out += word === "None" ? "null" : word.toLowerCase();
        fixes.add("python-literals");
      } else if (word === "NaN" || word === "Infinity" || word === "undefined") {
        // -Infinity: drop the sign we already copied.
        if (out.endsWith("-")) out = out.slice(0, -1);
        out += "null";
        fixes.add("special-numbers");
      } else out += word;
      i = j;
    } else {
      out += c;
      i++;
    }
  }
  return { text: out, fixes: [...fixes] };
}

/**
 * Finds the first syntax error in strict JSON: its offset and a plain
 * description. Used when the browser's own message has no position (newer
 * V8 says only "Unexpected token"). Returns null for valid JSON.
 */
export function locateJsonError(text: string, t: Translate = EN): { offset: number; message: string } | null {
  let i = 0;
  const n = text.length;
  const ws = () => {
    while (i < n && (text[i] === " " || text[i] === "\t" || text[i] === "\n" || text[i] === "\r")) i++;
  };
  class Stop {
    constructor(public offset: number, public message: string) {}
  }
  const fail = (reason: string, at = i): never => {
    throw new Stop(at, reason);
  };
  const describe = (at: number) => (at >= n ? t("end of input") : `"${text[at]}"`);
  const str = () => {
    i++; // opening quote
    while (i < n && text[i] !== '"') {
      const c = text.charCodeAt(i);
      if (c < 0x20) fail(c === 10 ? t("Line break inside a string; write it as \\n") : t("Control character inside a string; escape it"));
      if (text[i] === "\\") {
        const e = text[i + 1];
        if (e === "u") {
          if (!/^[0-9a-fA-F]{4}$/.test(text.slice(i + 2, i + 6))) fail(t("Invalid \\u escape: it needs four hex digits"));
          i += 6;
        } else if (e !== undefined && '"\\/bfnrt'.includes(e)) i += 2;
        else fail(t('Invalid escape "{escape}" in a string', { escape: `\\${e ?? ""}` }));
      } else i++;
    }
    if (i >= n) fail(t("A string is never closed: missing closing double quote"));
    i++;
  };
  const value = (depth: number): void => {
    if (depth > 5000) fail(t("Nesting is too deep"));
    ws();
    const c = text[i];
    if (c === "{") {
      i++;
      ws();
      if (text[i] === "}") {
        i++;
        return;
      }
      for (;;) {
        ws();
        if (text[i] === "}") fail(t("Trailing comma before }"));
        if (text[i] === "'") fail(t("Keys must use double quotes, not single quotes"));
        if (text[i] !== '"') fail(t("Expected a double-quoted key but found {found}", { found: describe(i) }));
        str();
        ws();
        if (text[i] !== ":") fail(t('Expected ":" after the key but found {found}', { found: describe(i) }));
        i++;
        value(depth + 1);
        ws();
        if (text[i] === ",") {
          i++;
          continue;
        }
        if (text[i] === "}") {
          i++;
          return;
        }
        fail(i >= n ? t("Missing closing } at the end") : t('Expected "," or "{brace}" after a value but found {found}', { brace: "}", found: describe(i) }));
      }
    }
    if (c === "[") {
      i++;
      ws();
      if (text[i] === "]") {
        i++;
        return;
      }
      for (;;) {
        ws();
        if (text[i] === "]") fail(t("Trailing comma before ]"));
        value(depth + 1);
        ws();
        if (text[i] === ",") {
          i++;
          continue;
        }
        if (text[i] === "]") {
          i++;
          return;
        }
        fail(i >= n ? t("Missing closing ] at the end") : t('Expected "," or "{brace}" after a value but found {found}', { brace: "]", found: describe(i) }));
      }
    }
    if (c === '"') return str();
    if (c === "'") fail(t("Strings must use double quotes, not single quotes"));
    const m = /^-?(0|[1-9]\d*)(\.\d+)?([eE][-+]?\d+)?/.exec(text.slice(i, i + 400));
    if (m && m[0] && m[0] !== "-") {
      i += m[0].length;
      return;
    }
    for (const lit of ["true", "false", "null"]) {
      if (text.startsWith(lit, i)) {
        i += lit.length;
        return;
      }
    }
    if (i >= n) fail(t("Unexpected end of input: a value is missing"));
    if (text.startsWith("//", i) || text.startsWith("/*", i)) fail(t("Comments are not allowed in JSON"));
    const word = /^[A-Za-z_$][\w$]*/.exec(text.slice(i, i + 40))?.[0];
    if (word) fail(t('Unexpected word "{word}": text values need double quotes, and JSON only knows true, false and null', { word: String(word) }));
    fail(t("Unexpected {found}: expected a value", { found: describe(i) }));
  };
  try {
    ws();
    if (i >= n) return { offset: 0, message: t("The input is empty") };
    value(0);
    ws();
    if (i < n) {
      if (text.startsWith("//", i) || text.startsWith("/*", i)) return { offset: i, message: t("Comments are not allowed in JSON") };
      return { offset: i, message: t("Unexpected {found} after the end of the JSON value (only one top-level value is allowed)", { found: describe(i) }) };
    }
    return null;
  } catch (e) {
    if (e instanceof Stop) return { offset: e.offset, message: e.message };
    throw e;
  }
}

/** JSON.parse with a precise line/column and plain-language reason on failure. */
export function parseJsonLoc(text: string, t: Translate = EN): unknown {
  try {
    return JSON.parse(text);
  } catch {
    const loc = locateJsonError(text, t);
    if (loc) {
      const { line, column } = lineCol(text, loc.offset);
      throw new JsonSyntaxError(t("Invalid JSON at line {line}, column {column}: {reason}.", { line: String(line), column: String(column), reason: loc.message }), line, column);
    }
    return parseJson(text);
  }
}

export type JsonStats = { rootType: string; keys: number; values: number; depth: number; arrays: number; objects: number };

/** Counts keys, values and nesting depth (iteratively, so deep documents can't overflow the stack). */
export function jsonStats(value: unknown): JsonStats {
  const stats: JsonStats = { rootType: Array.isArray(value) ? "array" : value === null ? "null" : typeof value, keys: 0, values: 0, depth: 0, arrays: 0, objects: 0 };
  const stack: [unknown, number][] = [[value, 1]];
  while (stack.length) {
    const [v, d] = stack.pop()!;
    stats.values++;
    if (d > stats.depth) stats.depth = d;
    if (Array.isArray(v)) {
      stats.arrays++;
      for (const x of v) stack.push([x, d + 1]);
    } else if (isContainer(v)) {
      stats.objects++;
      const o = v as Record<string, unknown>;
      for (const k in o) {
        stats.keys++;
        stack.push([o[k], d + 1]);
      }
    }
  }
  return stats;
}

export type Validation =
  | { ok: true; value: unknown; stats: JsonStats; warnings: string[] }
  | { ok: false; message: string; line: number; column: number; hints: string[]; repaired?: { text: string; fixes: Fix[] } };

/** Duplicate keys are legal-but-dangerous: parsers keep only the last one. */
export function findDuplicateKeys(text: string, limit = 20): string[] {
  const dups: string[] = [];
  const stack: Set<string>[] = [];
  let i = 0;
  while (i < text.length && dups.length < limit) {
    const c = text[i];
    if (c === '"') {
      let j = i + 1;
      while (j < text.length && text[j] !== '"') j += text[j] === "\\" ? 2 : 1;
      const raw = text.slice(i, j + 1);
      let k = j + 1;
      while (k < text.length && /\s/.test(text[k])) k++;
      if (text[k] === ":" && stack.length) {
        const set = stack[stack.length - 1];
        let key: string;
        try {
          key = JSON.parse(raw);
        } catch {
          key = raw;
        }
        if (set.has(key)) dups.push(key);
        else set.add(key);
      }
      i = j + 1;
    } else {
      if (c === "{") stack.push(new Set());
      else if (c === "[") stack.push(new Set(["\u0000array"]));
      else if (c === "}" || c === "]") stack.pop();
      i++;
    }
  }
  return dups;
}

export function validateJson(text: string, t: Translate = EN): Validation {
  if (!text.trim()) return { ok: false, message: t("Paste or open some JSON to validate."), line: 0, column: 0, hints: [] };
  try {
    const value = parseJsonLoc(text, t);
    const warnings: string[] = [];
    const dups = findDuplicateKeys(text);
    const keys = [...new Set(dups)].slice(0, 5).map((d) => `"${d}"`).join(", ");
    if (dups.length === 1) warnings.push(t("Duplicate key in the same object: {keys}. Most parsers keep only the last value.", { keys }));
    else if (dups.length) warnings.push(t("Duplicate keys in the same object: {keys}. Most parsers keep only the last value.", { keys }));
    if (text.charCodeAt(0) === 0xfeff) warnings.push(t("The text starts with a byte-order mark. Some parsers reject it."));
    return { ok: true, value, stats: jsonStats(value), warnings };
  } catch (e) {
    const err = e as JsonSyntaxError;
    const repaired = repairJson(text);
    let fixable: { text: string; fixes: Fix[] } | undefined;
    if (repaired.fixes.length) {
      try {
        JSON.parse(repaired.text);
        fixable = repaired;
      } catch {
        fixable = undefined;
      }
    }
    const hints: string[] = [];
    const lines = text.split(/\r?\n/).filter((l) => l.trim());
    if (lines.length > 1 && lines.every((l) => isJson(l))) {
      hints.unshift(t("Each line is valid JSON on its own: this is JSON Lines (NDJSON), not one JSON document. Wrap the lines in [ ] with commas to make an array."));
    }
    return { ok: false, message: err.message, line: err.line ?? 0, column: err.column ?? 0, hints: hintsFor(repaired.fixes, hints, t), repaired: fixable };
  }
}

function hintsFor(fixes: Fix[], base: string[], t: Translate): string[] {
  const map: Partial<Record<Fix, string>> = {
    comments: msg("The text has comments. JSON does not allow // or /* */ comments."),
    "trailing-commas": msg("There is a comma right before a closing } or ]. Remove it."),
    "single-quotes": msg("Strings use single quotes. JSON needs double quotes."),
    "unquoted-keys": msg("Some object keys are not in double quotes."),
    "special-numbers": msg("NaN, Infinity or undefined appear. JSON only has null for missing values."),
    "python-literals": msg("True, False or None appear (Python style). JSON uses true, false and null."),
    "hex-numbers": msg("Hexadecimal numbers like 0xFF are not valid JSON."),
    "number-format": msg("Numbers like +1, .5 or 5. are not valid JSON. Write 1, 0.5 and 5."),
  };
  const out = [...base];
  for (const f of fixes) if (map[f]) out.push(t(map[f]!));
  return out;
}

function isJson(t: string): boolean {
  try {
    JSON.parse(t);
    return true;
  } catch {
    return false;
  }
}
