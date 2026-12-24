import Papa from "papaparse";
import { msg } from "@/i18n/msg";

/**
 * The CSV engine shared by every Data tool: decoding (BOM, UTF-8/UTF-16,
 * Windows-1252 fallback), delimiter detection, parsing into a rectangular
 * table, serialising back out, and per-column type inference.
 *
 * Everything here is pure and synchronous so it runs the same in the main
 * thread, in csv.worker.ts and in vitest.
 */

/** A rectangular table: every row has exactly `headers.length` cells. */
export type Table = { headers: string[]; rows: string[][] };

export type CsvIssue = { row: number; message: string; code: string };

export type ParsedCsv = Table & {
  delimiter: string;
  /** "\r\n" or "\n" as found in the input. */
  newline: string;
  hadBom: boolean;
  /** Rows that had fewer or more cells than the header (1-based line-ish row numbers, header = row 1). */
  ragged: number;
  issues: CsvIssue[];
};

export const DELIMITERS: { value: string; label: string; name: string }[] = [
  { value: ",", label: msg("Comma ,"), name: msg("comma") },
  { value: ";", label: msg("Semicolon ;"), name: msg("semicolon") },
  { value: "\t", label: msg("Tab"), name: msg("tab") },
  { value: "|", label: msg("Pipe |"), name: msg("pipe") },
];

export function delimiterName(d: string): string {
  return DELIMITERS.find((x) => x.value === d)?.name ?? `"${d}"`;
}

// ---------------------------------------------------------------- decoding

export type Decoded = { text: string; encoding: string; hadBom: boolean };

/**
 * Bytes → text. Honours a BOM (UTF-8, UTF-16 LE/BE); otherwise tries strict
 * UTF-8 and falls back to Windows-1252 (what Excel on Windows writes).
 */
export function decodeBytes(bytes: Uint8Array, encoding?: string): Decoded {
  if (encoding && encoding !== "auto") {
    const text = new TextDecoder(encoding).decode(bytes);
    return { text: stripBom(text), encoding, hadBom: text.charCodeAt(0) === 0xfeff };
  }
  if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    return { text: new TextDecoder("utf-8").decode(bytes.subarray(3)), encoding: "utf-8", hadBom: true };
  }
  if (bytes[0] === 0xff && bytes[1] === 0xfe) {
    return { text: new TextDecoder("utf-16le").decode(bytes.subarray(2)), encoding: "utf-16le", hadBom: true };
  }
  if (bytes[0] === 0xfe && bytes[1] === 0xff) {
    return { text: new TextDecoder("utf-16be").decode(bytes.subarray(2)), encoding: "utf-16be", hadBom: true };
  }
  try {
    return { text: new TextDecoder("utf-8", { fatal: true }).decode(bytes), encoding: "utf-8", hadBom: false };
  } catch {
    return { text: new TextDecoder("windows-1252").decode(bytes), encoding: "windows-1252", hadBom: false };
  }
}

export function stripBom(text: string): string {
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

// ---------------------------------------------------------------- detection

/** Splits the first lines of `text` outside quotes (enough for delimiter sniffing). */
function sampleLines(text: string, maxLines = 40): string[] {
  const lines: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < text.length && lines.length < maxLines; i++) {
    const c = text[i];
    if (c === '"') {
      inQuotes = !inQuotes;
      cur += c;
    } else if ((c === "\n" || c === "\r") && !inQuotes) {
      if (c === "\r" && text[i + 1] === "\n") i++;
      if (cur.trim()) lines.push(cur);
      cur = "";
    } else cur += c;
  }
  if (cur.trim() && lines.length < maxLines) lines.push(cur);
  return lines;
}

function countOutsideQuotes(line: string, d: string): number {
  let n = 0;
  let q = false;
  for (const c of line) {
    if (c === '"') q = !q;
    else if (c === d && !q) n++;
  }
  return n;
}

/**
 * Picks the delimiter that splits the sample lines most consistently.
 * Score = how many lines share the most common non-zero count, weighted by
 * that count. Ties go to comma, then semicolon, tab, pipe.
 */
export function detectDelimiter(text: string): string {
  const lines = sampleLines(stripBom(text));
  if (!lines.length) return ",";
  let best = ",";
  let bestScore = 0;
  for (const { value: d } of DELIMITERS) {
    const counts = lines.map((l) => countOutsideQuotes(l, d));
    const freq = new Map<number, number>();
    for (const c of counts) if (c > 0) freq.set(c, (freq.get(c) ?? 0) + 1);
    let modeCount = 0;
    let mode = 0;
    for (const [c, f] of freq) if (f > modeCount || (f === modeCount && c > mode)) [mode, modeCount] = [c, f];
    if (!mode) continue;
    const consistency = modeCount / lines.length;
    const score = consistency * consistency * Math.log2(mode + 1);
    if (score > bestScore + 1e-9) {
      best = d;
      bestScore = score;
    }
  }
  return best;
}

export function detectNewline(text: string): string {
  const i = text.indexOf("\n");
  return i > 0 && text[i - 1] === "\r" ? "\r\n" : "\n";
}

// ---------------------------------------------------------------- parsing

export type ParseOptions = {
  /** "" or undefined = detect. */
  delimiter?: string;
  /** First row is a header row (default true). Without it, headers are "Column 1"… */
  header?: boolean;
  /** Trim spaces around every cell. */
  trim?: boolean;
};

/** Makes header names unique and non-empty: "" → "Column 3", second "id" → "id (2)". */
export function uniqueHeaders(raw: string[]): string[] {
  const used = new Set<string>();
  return raw.map((h, i) => {
    const base = (h ?? "").trim() || `Column ${i + 1}`;
    let name = base;
    for (let k = 2; used.has(name.toLowerCase()); k++) name = `${base} (${k})`;
    used.add(name.toLowerCase());
    return name;
  });
}

/** Parses CSV/TSV text into a rectangular table. Never throws for malformed input; see `issues`. */
export function parseCsv(input: string, opts: ParseOptions = {}): ParsedCsv {
  const hadBom = input.charCodeAt(0) === 0xfeff;
  const text = stripBom(input);
  const delimiter = opts.delimiter || detectDelimiter(text);
  const newline = detectNewline(text);
  const res = Papa.parse<string[]>(text, { delimiter, skipEmptyLines: true, newline: undefined });
  let data = res.data;
  if (opts.trim) data = data.map((r) => r.map((c) => c.trim()));
  const issues: CsvIssue[] = res.errors
    .filter((e) => e.type === "Quotes")
    .slice(0, 200)
    .map((e) => ({ row: (e.row ?? 0) + 1, code: e.code, message: quoteMessage(e.code) }));

  const table = tableFromRows(data, opts.header !== false);
  return { ...table, delimiter, newline, hadBom, issues };
}

/** Raw parsed rows → rectangular table (pads short rows, names blank/duplicate headers). */
export function tableFromRows(data: string[][], header = true): Table & { ragged: number } {
  const width = data.reduce((m, r) => Math.max(m, r.length), 0);
  const rawHeaders = header && data.length ? data[0] : [];
  const headers = uniqueHeaders(Array.from({ length: width }, (_, i) => rawHeaders[i] ?? ""));
  const body = header ? data.slice(1) : data;
  const expected = header && data.length ? data[0].length : width;
  let ragged = 0;
  const rows = body.map((r) => {
    if (r.length !== expected) ragged++;
    if (r.length === width) return r;
    const out = r.slice();
    while (out.length < width) out.push("");
    return out;
  });
  return { headers, rows, ragged };
}

export function quoteMessage(code: string): string {
  if (code === "MissingQuotes") return msg("A quoted field is never closed, so the rest of the file may be read as one cell.");
  if (code === "InvalidQuotes") return msg("A quote appears inside an unquoted field or right after a closing quote.");
  return msg("Malformed quotes.");
}

// ---------------------------------------------------------------- writing

export type QuoteStyle = "minimal" | "all" | "nonnumeric" | "strings";

export type SerializeOptions = {
  delimiter?: string;
  newline?: string;
  quote?: QuoteStyle;
  /** Include the header row (default true). */
  header?: boolean;
  /** Prefix a UTF-8 BOM so Excel opens accents and emoji correctly. */
  bom?: boolean;
  /** Prefix cells starting with = + - @ with a quote so spreadsheets don't run them as formulas. */
  escapeFormulas?: boolean;
};

const NUMERIC = /^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/;

export function quoteCell(cell: string, delimiter: string, style: QuoteStyle = "minimal", escapeFormulas = false): string {
  let v = cell ?? "";
  if (escapeFormulas && /^[=+\-@\t\r]/.test(v) && !NUMERIC.test(v)) v = `'${v}`;
  const must = v.includes(delimiter) || v.includes('"') || v.includes("\n") || v.includes("\r");
  const want =
    must ||
    style === "all" ||
    (style === "nonnumeric" && !NUMERIC.test(v)) ||
    (style === "strings" && v !== "" && !NUMERIC.test(v));
  return want ? `"${v.replace(/"/g, '""')}"` : v;
}

export function serializeRows(rows: string[][], opts: SerializeOptions = {}): string {
  const d = opts.delimiter ?? ",";
  const nl = opts.newline ?? "\r\n";
  const q = opts.quote ?? "minimal";
  const parts: string[] = new Array(rows.length);
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    let line = "";
    for (let j = 0; j < r.length; j++) line += (j ? d : "") + quoteCell(r[j], d, q, opts.escapeFormulas);
    parts[i] = line;
  }
  return (opts.bom ? "﻿" : "") + parts.join(nl);
}

export function serializeCsv(table: Table, opts: SerializeOptions = {}): string {
  const rows = opts.header === false ? table.rows : [table.headers, ...table.rows];
  return serializeRows(rows, opts);
}

// ---------------------------------------------------------------- values & types

export type ColumnType = "empty" | "integer" | "number" | "boolean" | "date" | "string";

export const MISSING_TOKENS = new Set(["", "null", "na", "n/a", "nan", "none", "nil", "#n/a", "-", "--", "?", "undefined"]);

/** True for blank cells and common "no value" markers (NULL, N/A, NaN, -…). */
export function isMissing(v: string | undefined | null, strict = false): boolean {
  if (v == null) return true;
  const t = v.trim();
  return strict ? t === "" : MISSING_TOKENS.has(t.toLowerCase());
}

/** Parses "1234.5", "-1,234.50", "1e3", " 42 "; returns NaN for anything else. */
export function toNumber(v: string): number {
  const t = v.trim();
  if (!t) return NaN;
  if (NUMERIC.test(t)) return Number(t);
  if (/^[-+]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(t)) return Number(t.replace(/,/g, ""));
  return NaN;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?)?$/;
const DMY_DATE = /^\d{1,2}[/.-]\d{1,2}[/.-]\d{4}$/;
const YMD_SLASH = /^\d{4}\/\d{1,2}\/\d{1,2}$/;

export function isDateLike(v: string): boolean {
  const t = v.trim();
  if (ISO_DATE.test(t)) return !Number.isNaN(Date.parse(t.replace(" ", "T")));
  return DMY_DATE.test(t) || YMD_SLASH.test(t);
}

const BOOLS = new Set(["true", "false", "yes", "no"]);
export function isBooleanLike(v: string): boolean {
  return BOOLS.has(v.trim().toLowerCase());
}

/** Type of one non-missing value. */
export function valueType(v: string): Exclude<ColumnType, "empty"> {
  const t = v.trim();
  if (NUMERIC.test(t) || /^[-+]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(t)) {
    // Leading zeros (zip codes, IDs) are text, not numbers.
    if (/^[-+]?0\d/.test(t)) return "string";
    return /[.eE]/.test(t) ? "number" : "integer";
  }
  if (isBooleanLike(t)) return "boolean";
  if (isDateLike(t)) return "date";
  return "string";
}

/**
 * Column type from its values: the narrowest type every non-missing value
 * fits (integer ⊂ number). Mixed or unknown → string. `sample` limits the
 * number of rows looked at for speed.
 */
export function inferColumnType(values: Iterable<string>, sample = Infinity): ColumnType {
  let seen = 0;
  let type: ColumnType = "empty";
  for (const v of values) {
    if (seen >= sample) break;
    if (isMissing(v)) continue;
    seen++;
    const t = valueType(v);
    if (type === "empty") type = t;
    else if (type !== t) {
      if ((type === "integer" && t === "number") || (type === "number" && t === "integer")) type = "number";
      else return "string";
    }
  }
  return type;
}

export function columnValues(table: Table, col: number): string[] {
  const out = new Array<string>(table.rows.length);
  for (let i = 0; i < table.rows.length; i++) out[i] = table.rows[i][col] ?? "";
  return out;
}

export function inferTableTypes(table: Table, sample = 5000): ColumnType[] {
  return table.headers.map((_, c) => {
    function* it() {
      for (const r of table.rows) yield r[c] ?? "";
    }
    return inferColumnType(it(), sample);
  });
}

/** Typed value for JSON output: numbers, booleans and null where the text clearly is one. */
export function typedValue(v: string, opts: { emptyAs?: "null" | "empty" | "omit" } = {}): unknown {
  const t = v.trim();
  if (t === "") return opts.emptyAs === "empty" ? "" : null;
  if (/^null$/i.test(t)) return null;
  if (t === "true" || t === "TRUE" || t === "True") return true;
  if (t === "false" || t === "FALSE" || t === "False") return false;
  if (NUMERIC.test(t) && !/^[-+]?0\d/.test(t) && Number.isFinite(Number(t))) {
    const n = Number(t);
    // Keep huge integers (IDs) as text so they don't lose digits.
    if (Number.isInteger(n) && !Number.isSafeInteger(n)) return v;
    return n;
  }
  return v;
}

/** Locale-free natural comparison: numbers numerically, text case-insensitively with digits in order. */
const collator = typeof Intl !== "undefined" ? new Intl.Collator(undefined, { numeric: true, sensitivity: "base" }) : null;
export function compareCells(a: string, b: string): number {
  const am = a.trim() === "";
  const bm = b.trim() === "";
  if (am || bm) return am === bm ? 0 : am ? 1 : -1; // blanks last
  const na = toNumber(a);
  const nb = toNumber(b);
  if (!Number.isNaN(na) && !Number.isNaN(nb)) return na - nb;
  return collator ? collator.compare(a, b) : a < b ? -1 : a > b ? 1 : 0;
}

/** File name with a new extension: "sales.csv" → "sales.json". */
export function swapExt(name: string, ext: string): string {
  const base = name.replace(/\.[^./\\]+$/, "") || "data";
  return `${base}.${ext}`;
}
