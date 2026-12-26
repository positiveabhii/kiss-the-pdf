import { serializeRows, type QuoteStyle } from "../csv/csv-core";
import { parseJsonLoc } from "../json/validate";
import { makeTranslate, type Translate } from "@/i18n/format";

const EN: Translate = makeTranslate(undefined);

/** JSON → CSV: accepts arrays, objects of objects, single objects and JSON Lines. */

export type ArrayMode = "json" | "join" | "index";

export type FlattenOptions = {
  /** Flatten nested objects to dot keys (address.city); otherwise nested objects become JSON text. */
  flatten?: boolean;
  arrays?: ArrayMode;
  joiner?: string;
};

/** Parses JSON, falling back to JSON Lines (one value per line). */
export function parseJsonInput(text: string, t: Translate = EN): { value: unknown; jsonl: boolean } {
  const src = text.trim();
  if (!src) throw new Error(t("Paste a JSON array of objects, e.g. {example}.", { example: '[{"id":1,"name":"Ada"}]' }));
  try {
    return { value: parseJsonLoc(src, t), jsonl: false };
  } catch (e) {
    const lines = src.split(/\r?\n/).filter((l) => l.trim());
    if (lines.length > 1) {
      try {
        return { value: lines.map((l) => JSON.parse(l)), jsonl: true };
      } catch {
        /* fall through to the original, more precise error */
      }
    }
    throw e;
  }
}

const isPlainObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

// Keep exact keys for column selection, including names that look like generated headers.
function arrayHeaders(head: unknown[], width: number): string[] {
  const reserved = new Set(head);
  const used = new Set<string>();
  const nextSuffix = new Map<string, number>();
  return Array.from({ length: width }, (_, i) => {
    const h = head[i];
    const base = typeof h === "string" && h ? h : `column_${i + 1}`;
    let name = base;
    let n = nextSuffix.get(base) ?? 2;
    while (used.has(name) || (name !== h && reserved.has(name))) name = `${base} (${n++})`;
    nextSuffix.set(base, n);
    used.add(name);
    return name;
  });
}

/**
 * Turns any JSON value into a list of records:
 * array of objects → as is; array of primitives → { value }; object whose
 * values are all objects → one record per entry with its key in "key";
 * any other object → a single record.
 */
export function toRecords(value: unknown, t: Translate = EN): { records: Record<string, unknown>[]; note?: string } {
  if (Array.isArray(value)) {
    if (!value.length) throw new Error(t("The array is empty, so there are no rows to convert."));
    if (value.every(Array.isArray)) {
      const [head, ...rest] = value as unknown[][];
      const width = rest.reduce((max, row) => Math.max(max, row.length), head.length);
      const names = arrayHeaders(head, width);
      return {
        records: rest.map((r) => Object.fromEntries(names.map((n, i) => [n, r[i]]))),
        note: t("Array of arrays: the first inner array was used as the header row."),
      };
    }
    return { records: value.map((v) => (isPlainObject(v) ? v : { value: v })) };
  }
  if (isPlainObject(value)) {
    const vals = Object.values(value);
    if (vals.length && vals.every(isPlainObject)) {
      return {
        records: Object.entries(value).map(([key, v]) => ({ key, ...(v as Record<string, unknown>) })),
        note: t("Object of objects: each entry became a row, with its name in the key column."),
      };
    }
    const arrayKey = Object.keys(value).find((k) => Array.isArray(value[k]) && (value[k] as unknown[]).length && (value[k] as unknown[]).every(isPlainObject));
    if (arrayKey && Object.keys(value).length <= 5) {
      return { records: value[arrayKey] as Record<string, unknown>[], note: t('Converted the "{key}" array inside the object.', { key: arrayKey }) };
    }
    return { records: [value], note: t("A single object becomes one row.") };
  }
  throw new Error(t("Expected a JSON array or object, not a single value."));
}

function scalar(v: unknown): string {
  if (v === null || v === undefined) return "";
  if (typeof v === "string") return v;
  if (typeof v === "number" || typeof v === "boolean" || typeof v === "bigint") return String(v);
  return JSON.stringify(v);
}

/** Flattens one record into column → cell text. */
export function flattenRecord(rec: Record<string, unknown>, opts: FlattenOptions = {}): Record<string, string> {
  const out: Record<string, string> = {};
  const arrays = opts.arrays ?? "json";
  const joiner = opts.joiner ?? "; ";
  const walk = (v: unknown, key: string) => {
    if (Array.isArray(v)) {
      if (arrays === "index" && opts.flatten !== false && v.length) v.forEach((x, i) => walk(x, `${key}.${i}`));
      else if (arrays === "join") out[key] = v.map(scalar).join(joiner);
      else out[key] = v.length ? JSON.stringify(v) : "";
    } else if (isPlainObject(v) && opts.flatten !== false && Object.keys(v).length) {
      for (const [k, x] of Object.entries(v)) walk(x, key ? `${key}.${k}` : k);
    } else out[key] = scalar(v);
  };
  for (const [k, v] of Object.entries(rec)) walk(v, k);
  return out;
}

/** All column names across all rows, in first-seen order. */
export function collectColumns(rows: Record<string, string>[]): string[] {
  const seen = new Set<string>();
  for (const r of rows) for (const k of Object.keys(r)) seen.add(k);
  return [...seen];
}

export type JsonToCsvOptions = FlattenOptions & {
  /** Columns to output, in order; undefined = all. */
  columns?: string[];
  /** Columns to leave out (applied after `columns`); new keys stay included. */
  exclude?: string[];
  delimiter?: string;
  quote?: QuoteStyle;
  header?: boolean;
  bom?: boolean;
  newline?: string;
};

export function jsonToCsv(text: string, opts: JsonToCsvOptions = {}, t: Translate = EN) {
  const { value, jsonl } = parseJsonInput(text, t);
  const { records, note } = toRecords(value, t);
  const flat = records.map((r) => flattenRecord(r, opts));
  const allColumns = collectColumns(flat);
  const skip = new Set(opts.exclude ?? []);
  const columns = (opts.columns ? opts.columns.filter((c) => allColumns.includes(c)) : allColumns).filter((c) => !skip.has(c));
  if (!columns.length) throw new Error(t("No columns selected. Tick at least one column to include."));
  const body = flat.map((r) => columns.map((c) => r[c] ?? ""));
  const rows = opts.header === false ? body : [columns, ...body];
  const output = serializeRows(rows, { delimiter: opts.delimiter ?? ",", quote: opts.quote ?? "minimal", bom: opts.bom, newline: opts.newline ?? "\r\n" });
  return { output, rows: body.length, columns, allColumns, note: jsonl ? t("Read as JSON Lines (one object per line).") : note };
}
