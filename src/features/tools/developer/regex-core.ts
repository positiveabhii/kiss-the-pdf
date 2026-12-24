import { msg } from "@/i18n/msg";
import { UiError } from "./ui-error";

/**
 * Pure helpers for the regex tools (tester, escape, match extractor, splitter).
 * Everything here uses the browser's own JavaScript (ECMAScript) regex engine.
 * Matching that could hang (catastrophic backtracking) is run in a worker by
 * regex-runner.ts; these functions are synchronous and safe to call there.
 */

export const ALL_FLAGS = ["g", "i", "m", "s", "u", "v", "y", "d"] as const;
export type RegexFlag = (typeof ALL_FLAGS)[number];

export const FLAG_INFO: Record<RegexFlag, { name: string; help: string }> = {
  g: { name: msg("global"), help: msg("Find every match, not just the first.") },
  i: { name: msg("ignore case"), help: msg("Letters match regardless of case.") },
  m: { name: msg("multiline"), help: msg("^ and $ match at the start and end of every line.") },
  s: { name: msg("dotAll"), help: msg(". also matches line breaks.") },
  u: { name: msg("unicode"), help: msg("Full Unicode: astral characters, \\u{…} and \\p{…} escapes, strict syntax.") },
  v: { name: msg("unicodeSets"), help: msg("Like u, plus set operations in classes ([\\p{L}--[a-z]]). Cannot be combined with u.") },
  y: { name: msg("sticky"), help: msg("Each match must start exactly where the previous one ended.") },
  d: { name: msg("indices"), help: msg("Report start and end positions of every capture group.") },
};

/** Whether this JavaScript engine accepts a flag (v and d are newer). */
export function supportsFlag(flag: string): boolean {
  try {
    new RegExp("", flag);
    return true;
  } catch {
    return false;
  }
}

/** Reads a pasted regex literal like `/ab+c/gi`. Returns null if it isn't one. */
export function parseRegexLiteral(text: string): { source: string; flags: string } | null {
  const m = /^\/([\s\S]+)\/([a-z]*)$/.exec(text.trim());
  if (!m) return null;
  if (!/^[dgimsuvy]*$/.test(m[2])) return null;
  return { source: m[1], flags: normalizeFlags(m[2]) };
}

/** Removes duplicates and sorts flags in the canonical order (dgimsuvy). */
export function normalizeFlags(flags: string): string {
  return Array.from(new Set(flags.split("")))
    .filter((f) => "dgimsuvy".includes(f))
    .sort((a, b) => "dgimsuvy".indexOf(a) - "dgimsuvy".indexOf(b))
    .join("");
}

/** Plain-language explanations of the engine's syntax errors (V8, SpiderMonkey and JavaScriptCore wording). */
const ERROR_HELP: [RegExp, string][] = [
  [/unterminated group|missing \)|unterminated parenthetical/i, msg("A group was opened with ( but never closed. Add the matching ), or write \\( for a literal bracket.")],
  [/unmatched '?\)'?|unmatched parenthes|unbalanced parenthes/i, msg("There is a ) without an opening (. Write \\) if you mean a literal bracket.")],
  [/nothing to repeat|quantifier without|nothing to quantify/i, msg("A quantifier (*, +, ? or {n}) has nothing before it to repeat. This happens at the very start, right after | or (, or with two quantifiers in a row such as a**. Escape it (\\*, \\+, \\?) to match the character itself.")],
  [/unterminated character class|missing terminating \]|unterminated class/i, msg("A character class was opened with [ but never closed. Add the ], or write \\[ for a literal bracket.")],
  [/lone quantifier brackets|incomplete quantifier/i, msg("A { or } is on its own. With the u or v flag braces must form a quantifier like {2,5}; write \\{ or \\} for literal braces.")],
  [/numbers out of order/i, msg("In a {min,max} quantifier the first number must not be larger than the second, e.g. {2,5} not {5,2}.")],
  [/range out of order|out of order in character class/i, msg("A range in a character class goes backwards, like [z-a]. Put the lower character first, or escape the hyphen (\\-) to match it literally.")],
  [/invalid (?:named )?capture group name|invalid capture group name/i, msg("Group names must start with a letter, _ or $ and contain only letters, digits, _ or $, e.g. (?<year>\\d{4}).")],
  [/duplicate capture group name/i, msg("Two groups have the same name. Rename one of them; names must be unique (except in separate alternatives on the newest engines).")],
  [/invalid named (?:capture )?reference|invalid named capture referenced|invalid named back ?reference/i, msg("\\k<name> refers to a group name that does not exist in the pattern. Check the spelling of the (?<name>…) group.")],
  [/invalid property name|invalid unicode property|unknown unicode property/i, msg("The \\p{…} property name is not recognised. Examples that work: \\p{L} (letter), \\p{Lu} (uppercase letter), \\p{N} (number), \\p{Script=Devanagari}. \\p needs the u or v flag.")],
  [/invalid (?:class )?escape|invalid escape|invalid identity escape|\\ at end of pattern|escape at end/i, msg("There is a backslash escape the engine does not accept. With the u or v flag only escapes with a defined meaning are allowed (\\d, \\w, \\., \\n…), so \\a, \\- outside a class or \\ at the very end are errors. Remove the backslash, or turn off u/v.")],
  [/invalid group|invalid regular expression: .*\(\?/i, msg("Unknown (? syntax. JavaScript supports (?:…), (?=…), (?!…), (?<=…), (?<!…) and (?<name>…). Inline flags such as (?i) are not supported (newer engines only accept the scoped form (?i:…)). Very old browsers also reject lookbehind (?<=…).")],
  [/invalid regular expression flags|invalid flags|invalid regular expression: \/.*\/: invalid flag/i, msg("A flag is unknown, repeated, or not allowed with another one. Valid flags are d g i m s u v y, and u and v cannot be used together.")],
  [/invalid character class|invalid set operation|invalid class set/i, msg("This character class is not valid in v (unicodeSets) mode. With v, characters like ( ) [ ] { } / - | must be escaped inside classes, and && or -- must sit between two operands.")],
  [/regular expression too large/i, msg("The pattern is too large for the engine. Simplify it or split it into several patterns.")],
  [/invalid decimal escape|invalid back ?reference/i, msg("A backreference like \\2 points to a group that does not exist. Count your capturing groups, or use (?:…) for groups you do not want to capture.")],
];

export function explainRegexError(raw: string): string {
  for (const [re, help] of ERROR_HELP) if (re.test(raw)) return help;
  return msg("The pattern is not valid JavaScript regex syntax. Check brackets, escapes and quantifiers.");
}

export class RegexSyntaxError extends Error {
  raw: string;
  constructor(raw: string) {
    super(explainRegexError(raw));
    this.raw = raw;
    this.name = "RegexSyntaxError";
  }
}

/** Compiles a pattern, turning engine errors into plain-language ones. */
export function compileRegex(source: string, flags: string): RegExp {
  if (flags.includes("u") && flags.includes("v")) throw new RegexSyntaxError("Invalid flags: u and v together");
  try {
    return new RegExp(source, flags);
  } catch (e) {
    throw new RegexSyntaxError(e instanceof Error ? e.message : String(e));
  }
}

/** Number of capturing groups in a pattern (uses the alternation-with-empty trick). */
export function countGroups(source: string, flags: string): number {
  const re = new RegExp(`${source}|`, flags.replace(/[gy]/g, ""));
  return (re.exec("") as RegExpExecArray).length - 1;
}

/** Names of the named groups, indexed by group number (1-based; undefined for unnamed). */
export function groupNamesByNumber(source: string, flags: string): (string | undefined)[] {
  const n = countGroups(source, flags);
  const names: (string | undefined)[] = new Array(n + 1).fill(undefined);
  // Walk the source to number the capturing groups the same way the engine does.
  let num = 0;
  let inClass = false;
  for (let i = 0; i < source.length; i++) {
    const c = source[i];
    if (c === "\\") {
      i++;
      continue;
    }
    if (inClass) {
      if (c === "]") inClass = false;
      continue;
    }
    if (c === "[") {
      inClass = true;
      continue;
    }
    if (c !== "(") continue;
    if (source[i + 1] !== "?") {
      num++;
      continue;
    }
    const named = /^\(\?<([A-Za-z_$][\w$]*)>/.exec(source.slice(i));
    if (named) {
      num++;
      if (num <= n) names[num] = named[1];
    }
  }
  return names;
}

export type MatchInfo = {
  index: number;
  end: number;
  text: string;
  /** Capture groups 1..n (index 0 unused). */
  groups: (string | undefined)[];
  /** [start, end] of each group when the engine supports the d flag. */
  groupRanges: ([number, number] | undefined)[];
};

/** Moves past an empty match, stepping over a whole surrogate pair in u/v mode. */
function advance(text: string, i: number, unicode: boolean): number {
  if (unicode && i < text.length - 1) {
    const c = text.charCodeAt(i);
    if (c >= 0xd800 && c <= 0xdbff) {
      const d = text.charCodeAt(i + 1);
      if (d >= 0xdc00 && d <= 0xdfff) return i + 2;
    }
  }
  return i + 1;
}

/**
 * Every match as the engine sees it. Without g or y only the first match is
 * returned (like `exec`); with them, every match up to `max`.
 */
export function findMatches(source: string, flags: string, text: string, max = 10000): { matches: MatchInfo[]; truncated: boolean } {
  const base = compileRegex(source, flags);
  const withIndices = flags.includes("d") || supportsFlag("d") ? normalizeFlags(`${flags}d`) : flags;
  const all = flags.includes("g") || flags.includes("y");
  const re = new RegExp(base.source, all ? withIndices : normalizeFlags(`${withIndices}g`));
  const unicode = flags.includes("u") || flags.includes("v");
  const sticky = flags.includes("y");
  const matches: MatchInfo[] = [];
  let truncated = false;
  re.lastIndex = 0;
  while (true) {
    const m = re.exec(text);
    if (!m) break;
    const indices = (m as RegExpExecArray & { indices?: ([number, number] | undefined)[] }).indices;
    matches.push({
      index: m.index,
      end: m.index + m[0].length,
      text: m[0],
      groups: [undefined, ...m.slice(1)],
      groupRanges: indices ? [undefined, ...indices.slice(1)] : [],
    });
    if (!all) break;
    if (matches.length >= max) {
      truncated = re.lastIndex < text.length;
      break;
    }
    if (m[0] === "") {
      if (sticky && !flags.includes("g")) break;
      re.lastIndex = advance(text, re.lastIndex, unicode);
      if (re.lastIndex > text.length) break;
    }
  }
  return { matches, truncated };
}

/** String.prototype.replace with the user's pattern ($1, $<name>, $&, $`, $', $$ all work natively). */
export function replaceWith(source: string, flags: string, text: string, replacement: string): { output: string; count: number } {
  const re = compileRegex(source, flags);
  let count = 0;
  text.replace(re, (m) => {
    count++;
    return m;
  });
  re.lastIndex = 0;
  return { output: text.replace(re, replacement), count };
}

/* ------------------------------------------------------------------ escape */

export type EscapeStyle = "js" | "python" | "posix" | "class";

const PY_SPECIAL = new Set("()[]{}?*+-|^$\\.&~# \t\n\r\v\f".split(""));

/** Escapes literal text so a regex matches it exactly. */
export function escapeRegex(text: string, style: EscapeStyle = "js"): string {
  switch (style) {
    case "js":
      return text.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
    case "python":
      // Python 3.7+ re.escape: only regex-special characters (and whitespace) get a backslash.
      return Array.from(text, (c) => (PY_SPECIAL.has(c) ? `\\${c}` : c)).join("");
    case "posix":
      return text.replace(/[.[\]()*+?{}|^$\\]/g, "\\$&");
    case "class":
      return text.replace(/[\\\]\[^-]/g, "\\$&");
  }
}

const CLASS_ESCAPES = /^[dDwWsSbBpPkcK]$/;

/** Turns an escaped regex fragment back into the literal text it matches. */
export function unescapeRegex(text: string): string {
  let out = "";
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c !== "\\") {
      if ("*+?{}()|^$.[]".includes(c) && !/[\]}]/.test(c)) {
        throw new UiError(msg("\"{char}\" at position {position} is a regex operator, not a literal character. Escape it as \\{char}, or this text isn't a plain escaped string."), { char: c, position: String(i + 1) });
      }
      out += c;
      continue;
    }
    const n = text[i + 1];
    if (n === undefined) throw new Error(msg("The text ends with a lone backslash."));
    if (CLASS_ESCAPES.test(n)) throw new UiError(msg("\\{char} at position {position} is a character class or assertion, not a literal character, so it can't be unescaped to fixed text."), { char: n, position: String(i + 1) });
    const simple: Record<string, string> = { n: "\n", t: "\t", r: "\r", f: "\f", v: "\v", "0": "\0" };
    if (n in simple) {
      out += simple[n];
      i++;
    } else if (n === "x" && /^[0-9a-fA-F]{2}$/.test(text.slice(i + 2, i + 4))) {
      out += String.fromCharCode(parseInt(text.slice(i + 2, i + 4), 16));
      i += 3;
    } else if (n === "u" && text[i + 2] === "{") {
      const close = text.indexOf("}", i);
      const hex = text.slice(i + 3, close);
      if (close === -1 || !/^[0-9a-fA-F]{1,6}$/.test(hex) || parseInt(hex, 16) > 0x10ffff) throw new UiError(msg("Invalid \\u{…} escape at position {position}."), { position: String(i + 1) });
      out += String.fromCodePoint(parseInt(hex, 16));
      i = close;
    } else if (n === "u" && /^[0-9a-fA-F]{4}$/.test(text.slice(i + 2, i + 6))) {
      out += String.fromCharCode(parseInt(text.slice(i + 2, i + 6), 16));
      i += 5;
    } else {
      out += n;
      i++;
    }
  }
  return out;
}

/** A JavaScript string literal (double quotes) for code snippets. */
export function jsString(s: string): string {
  // U+2028/2029 are legal inside string literals since ES2019, so plain JSON is valid JavaScript.
  return JSON.stringify(s);
}

/** A Python string literal for code snippets: raw string when safe, otherwise escaped. */
export function pyString(s: string): string {
  if (!/["\n\r]/.test(s) && !/\\$/.test(s.replace(/\\\\/g, ""))) return `r"${s}"`;
  return `"${s.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/\t/g, "\\t")}"`;
}

/* ----------------------------------------------------------------- extract */

export type ExtractOptions = {
  /** "0" for the whole match, a group number, a group name, or "all" for every group (CSV/JSON). */
  group: string;
  unique: boolean;
  caseInsensitiveUnique: boolean;
  sort: "none" | "asc" | "desc" | "length";
  trim: boolean;
};

export type ExtractResult = { values: string[]; rows: string[][]; headers: string[]; total: number; truncated: boolean };

export function extractMatches(source: string, flags: string, text: string, o: ExtractOptions, max = 100000): ExtractResult {
  const f = normalizeFlags(flags.includes("g") ? flags : `${flags}g`);
  const { matches, truncated } = findMatches(source, f, text, max);
  const names = groupNamesByNumber(source, f);
  const n = names.length - 1;
  const headers = ["match", ...Array.from({ length: n }, (_, i) => names[i + 1] ?? `group ${i + 1}`)];

  let groupIndex = 0;
  if (o.group !== "all" && o.group !== "0") {
    if (/^\d+$/.test(o.group)) {
      groupIndex = +o.group;
      if (groupIndex > n) {
        const vars = { count: String(n), group: String(groupIndex) };
        if (n === 1) throw new UiError(msg("The pattern has {count} capture group, so group {group} doesn't exist."), vars);
        throw new UiError(msg("The pattern has {count} capture groups, so group {group} doesn't exist."), vars);
      }
    } else {
      groupIndex = names.indexOf(o.group);
      if (groupIndex < 1) throw new UiError(msg("There is no group named \"{group}\". Name a group with (?<{group}>…)."), { group: o.group });
    }
  }
  const clean = (s: string | undefined) => (s === undefined ? "" : o.trim ? s.trim() : s);
  let rows = matches.map((m) => [clean(m.text), ...m.groups.slice(1).map(clean)]);
  let values = o.group === "all" ? rows.map((r) => r[0]) : rows.map((r) => r[groupIndex]);

  if (o.unique) {
    const seen = new Set<string>();
    const keep: number[] = [];
    values.forEach((v, i) => {
      const k = o.caseInsensitiveUnique ? v.toLowerCase() : v;
      if (!seen.has(k)) {
        seen.add(k);
        keep.push(i);
      }
    });
    values = keep.map((i) => values[i]);
    rows = keep.map((i) => rows[i]);
  }
  if (o.sort !== "none") {
    const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
    const idx = values.map((_, i) => i);
    idx.sort((a, b) => {
      if (o.sort === "length") return values[a].length - values[b].length || collator.compare(values[a], values[b]);
      const c = collator.compare(values[a], values[b]);
      return o.sort === "desc" ? -c : c;
    });
    values = idx.map((i) => values[i]);
    rows = idx.map((i) => rows[i]);
  }
  return { values, rows, headers, total: matches.length, truncated };
}

/* ------------------------------------------------------------------ output */

export function csvCell(v: string): string {
  return /[",\n\r]/.test(v) || /^\s|\s$/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

export function toCsv(headers: string[], rows: string[][]): string {
  return [headers, ...rows].map((r) => r.map(csvCell).join(",")).join("\n");
}

export type ListFormat = "lines" | "comma" | "custom" | "json" | "csv";

export function formatValues(values: string[], format: ListFormat, separator = "; ", csv?: { headers: string[]; rows: string[][] }): string {
  switch (format) {
    case "lines":
      return values.join("\n");
    case "comma":
      return values.join(", ");
    case "custom":
      return values.join(separator.replace(/\\n/g, "\n").replace(/\\t/g, "\t"));
    case "json":
      return JSON.stringify(values, null, 2);
    case "csv":
      return csv ? toCsv(csv.headers, csv.rows) : toCsv(["value"], values.map((v) => [v]));
  }
}

/* ------------------------------------------------------------------- split */

export type DelimiterMode = "drop" | "separate" | "previous" | "next" | "groups";

export type SplitOptions = {
  /** Treat the pattern as plain text instead of a regex. */
  literal: boolean;
  /** Max number of splits; 0 = unlimited. The rest of the text stays in the last piece. */
  maxSplits: number;
  delimiters: DelimiterMode;
  trim: boolean;
  removeEmpty: boolean;
};

export function splitText(pattern: string, flags: string, text: string, o: SplitOptions): string[] {
  if (pattern === "") throw new Error(msg("Enter a delimiter to split on."));
  const source = o.literal ? escapeRegex(pattern, "js") : pattern;
  const f = normalizeFlags(`${flags.replace(/[gy]/g, "")}g`);
  const { matches } = findMatches(source, f, text, o.maxSplits > 0 ? o.maxSplits + 1 : 1_000_000);
  const pieces: string[] = [];
  let last = 0;
  let carry = "";
  let splits = 0;
  for (const m of matches) {
    if (o.maxSplits > 0 && splits >= o.maxSplits) break;
    // An empty match at the very start or end, or where the last one ended, would add an empty piece.
    if (m.text === "" && (m.index === 0 || m.index >= text.length || m.index === last)) continue;
    const before = carry + text.slice(last, m.index);
    carry = "";
    splits++;
    switch (o.delimiters) {
      case "drop":
        pieces.push(before);
        break;
      case "separate":
        pieces.push(before, m.text);
        break;
      case "previous":
        pieces.push(before + m.text);
        break;
      case "next":
        pieces.push(before);
        carry = m.text;
        break;
      case "groups":
        pieces.push(before, ...m.groups.slice(1).map((g) => g ?? ""));
        break;
    }
    last = m.end;
  }
  pieces.push(carry + text.slice(last));
  let out = o.trim ? pieces.map((p) => p.trim()) : pieces;
  if (o.removeEmpty) out = out.filter((p) => p !== "");
  return out;
}

/* ------------------------------------------------------- worker job contract */

export type RegexJob =
  | { kind: "test"; source: string; flags: string; text: string; replacement: string | null; max: number }
  | { kind: "extract"; source: string; flags: string; text: string; options: ExtractOptions }
  | { kind: "split"; source: string; flags: string; text: string; options: SplitOptions };

export type TestJobResult = { matches: MatchInfo[]; truncated: boolean; names: (string | undefined)[]; replaced: { output: string; count: number } | null };

export type RegexJobResult = TestJobResult | ExtractResult | string[];

export function runRegexJob(job: RegexJob): RegexJobResult {
  switch (job.kind) {
    case "test": {
      const { matches, truncated } = findMatches(job.source, job.flags, job.text, job.max);
      const names = groupNamesByNumber(job.source, job.flags);
      const replaced = job.replacement === null ? null : replaceWith(job.source, job.flags, job.text, job.replacement);
      return { matches, truncated, names, replaced };
    }
    case "extract":
      return extractMatches(job.source, job.flags, job.text, job.options);
    case "split":
      return splitText(job.source, job.flags, job.text, job.options);
  }
}

/* ---------------------------------------------------------------- snippets */

export type SnippetLang = "js" | "js-new" | "python" | "php" | "java";

/** Ready-to-paste code for a JavaScript pattern in other languages, with the differences converted. */
export function patternSnippet(pattern: string, flags: string, lang: SnippetLang): { code: string; caveat?: string } {
  const unicodeProps = /\\[pP]\{/.test(pattern);
  switch (lang) {
    case "js": {
      const body = pattern.replace(/(^|[^\\])\/(?![^[]*\])/g, "$1\\/");
      return { code: `const re = /${body}/${flags};` };
    }
    case "js-new":
      return { code: `const re = new RegExp(${jsString(pattern)}, ${jsString(flags)});` };
    case "python": {
      const py = pattern.replace(/\(\?<([A-Za-z_]\w*)>/g, "(?P<$1>").replace(/\\k<([A-Za-z_]\w*)>/g, "(?P=$1)");
      const map: Record<string, string> = { i: "re.IGNORECASE", m: "re.MULTILINE", s: "re.DOTALL" };
      const pf = flags.split("").filter((f) => map[f]).map((f) => map[f]);
      const call = flags.includes("g") ? "re.findall(pattern, text)" : "re.search(pattern, text)";
      return {
        code: `import re\n\npattern = re.compile(${pyString(py)}${pf.length ? `, ${pf.join(" | ")}` : ""})\n# ${call}`,
        caveat: unicodeProps ? msg("Python's built-in re module has no \\p{…} classes; install the regex package and use regex.compile instead.") : undefined,
      };
    }
    case "php": {
      const delim = pattern.includes("~") ? "#" : "~";
      const pf = flags.split("").filter((f) => "imsu".includes(f)).join("") + (unicodeProps && !flags.includes("u") ? "u" : "");
      const fn = flags.includes("g") ? "preg_match_all" : "preg_match";
      return { code: `${fn}('${delim}${pattern.replace(/'/g, "\\'")}${delim}${pf}', $text, $matches);` };
    }
    case "java": {
      const map: Record<string, string> = { i: "Pattern.CASE_INSENSITIVE", m: "Pattern.MULTILINE", s: "Pattern.DOTALL", u: "Pattern.UNICODE_CASE" };
      const pf = flags.split("").filter((f) => map[f]).map((f) => map[f]);
      return { code: `Pattern re = Pattern.compile(${jsString(pattern)}${pf.length ? `, ${pf.join(" | ")}` : ""});` };
    }
  }
}
