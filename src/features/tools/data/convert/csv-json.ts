import { parseCsv, typedValue } from "../csv/csv-core";
import { makeTranslate, type Translate } from "@/i18n/format";

/** CSV → JSON conversion (array of objects / arrays / keyed object, JSON Lines). */

export type JsonShape = "objects" | "arrays" | "keyed";
export type EmptyAs = "null" | "empty" | "omit";
export type JsonIndent = "2" | "4" | "tab" | "min";

export type CsvToJsonOptions = {
  delimiter?: string;
  header?: boolean;
  shape?: JsonShape;
  /** Header name used as the key for the keyed shape (defaults to the first column). */
  keyColumn?: string;
  /** Turn "42", "3.5", "true" and "null" into real numbers, booleans and null. */
  types?: boolean;
  /** Build nested objects from dotted headers like "address.city". */
  nested?: boolean;
  empty?: EmptyAs;
  indent?: JsonIndent;
  /** One JSON value per line instead of one array. */
  jsonl?: boolean;
};

export type CsvToJsonResult = {
  output: string;
  rows: number;
  columns: string[];
  delimiter: string;
  warnings: string[];
  notes: string[];
};

function cellValue(v: string, types: boolean, empty: EmptyAs): unknown {
  if (v === "") return empty === "empty" ? "" : null;
  if (!types) return v;
  return typedValue(v, { emptyAs: empty === "empty" ? "empty" : "null" });
}

/** Sets obj[a][b][c] = value for path "a.b.c". Returns false if a non-object is in the way. */
function setPath(obj: Record<string, unknown>, path: string[], value: unknown): boolean {
  let cur = obj;
  for (let i = 0; i < path.length - 1; i++) {
    const k = path[i];
    const next = cur[k];
    if (next === undefined) cur[k] = {};
    else if (next === null || typeof next !== "object" || Array.isArray(next)) return false;
    cur = cur[k] as Record<string, unknown>;
  }
  const last = path[path.length - 1];
  if (last in cur && cur[last] !== null && typeof cur[last] === "object") return false;
  cur[last] = value;
  return true;
}

/** Objects whose keys are exactly "0".."n-1" become arrays (from headers like "tags.0", "tags.1"). */
function arrayify(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(arrayify);
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    const keys = Object.keys(o);
    for (const k of keys) o[k] = arrayify(o[k]);
    if (keys.length && keys.every((k, i) => k === String(i))) return keys.map((k) => o[k]);
    return o;
  }
  return v;
}


const EN: Translate = makeTranslate(undefined);

function indentArg(indent: JsonIndent): string | number | undefined {
  return indent === "min" ? undefined : indent === "tab" ? "\t" : Number(indent);
}

export function csvToJson(text: string, opts: CsvToJsonOptions = {}, t: Translate = EN): CsvToJsonResult {
  const header = opts.header !== false;
  const shape = opts.shape ?? "objects";
  const types = opts.types !== false;
  const empty = opts.empty ?? "null";
  const indent = opts.indent ?? "2";
  const parsed = parseCsv(text, { delimiter: opts.delimiter, header });
  const { headers, rows } = parsed;
  if (!headers.length) throw new Error(t("No rows found. Paste CSV with a header row, or open a .csv file."));
  const warnings: string[] = [];
  if (parsed.issues.length) warnings.push(t("Row {row}: {message}", { row: parsed.issues[0].row, message: t(parsed.issues[0].message) }));
  if (parsed.ragged) warnings.push(parsed.ragged === 1 ? t("1 row has a different number of cells than the header; missing cells were left empty.") : t("{count} rows have a different number of cells than the header; missing cells were left empty.", { count: parsed.ragged }));

  // A column with any leading-zero number (zip codes, IDs) stays text in every row, so types are consistent.
  const textCols = headers.map((_, c) => types && rows.some((r) => /^[-+]?0\d+(\.\d+)?$/.test((r[c] ?? "").trim())));
  const notes: string[] = [];
  if (textCols.some(Boolean)) notes.push(t("Kept as text because of leading zeros: {columns}.", { columns: headers.filter((_, c) => textCols[c]).join(", ") }));
  const paths = headers.map((h) => (opts.nested && h.includes(".") ? h.split(".").filter(Boolean) : [h]));
  let blocked = 0;

  const toObject = (r: string[]): Record<string, unknown> => {
    const o: Record<string, unknown> = {};
    for (let c = 0; c < headers.length; c++) {
      const raw = r[c] ?? "";
      if (empty === "omit" && raw === "") continue;
      const v = cellValue(raw, types && !textCols[c], empty);
      if (paths[c].length > 1) {
        if (!setPath(o, paths[c], v)) {
          blocked++;
          o[headers[c]] = v;
        }
      } else o[headers[c]] = v;
    }
    return opts.nested ? (arrayify(o) as Record<string, unknown>) : o;
  };

  let values: unknown[] | Record<string, unknown>;
  if (shape === "arrays") {
    const body = rows.map((r) => r.map((v, c) => cellValue(v, types && !textCols[c], empty)));
    values = header ? [headers, ...body] : body;
  } else if (shape === "keyed") {
    const k = Math.max(0, opts.keyColumn ? headers.indexOf(opts.keyColumn) : 0);
    const out: Record<string, unknown> = {};
    let dupes = 0;
    let blanks = 0;
    for (const r of rows) {
      const key = (r[k] ?? "").trim();
      if (!key) {
        blanks++;
        continue;
      }
      if (key in out) dupes++;
      out[key] = toObject(r);
    }
    if (dupes) warnings.push(dupes === 1 ? t('1 duplicate key in "{column}": the last row with each key wins.', { column: headers[k] }) : t('{count} duplicate keys in "{column}": the last row with each key wins.', { count: dupes, column: headers[k] }));
    if (blanks) warnings.push(blanks === 1 ? t('1 row skipped because "{column}" is empty.', { column: headers[k] }) : t('{count} rows skipped because "{column}" is empty.', { count: blanks, column: headers[k] }));
    values = out;
  } else {
    values = rows.map(toObject);
  }
  if (blocked) warnings.push(t('Some dotted headers clash with a plain header of the same name (e.g. "a" and "a.b"); those were kept as flat keys.'));

  let output: string;
  if (opts.jsonl) {
    const list = Array.isArray(values) ? values : Object.entries(values).map(([key, v]) => ({ key, value: v }));
    output = list.map((v) => JSON.stringify(v)).join("\n");
  } else output = JSON.stringify(values, null, indentArg(indent));
  return { output, rows: rows.length, columns: headers, delimiter: parsed.delimiter, warnings, notes };
}
