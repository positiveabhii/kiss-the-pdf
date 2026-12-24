import { makeTranslate, type Translate } from "@/i18n/format";
/**
 * SQL generation shared by CSV to SQL, JSON to SQL and the SQL INSERT
 * generator: column type inference from text values, per-dialect identifier
 * quoting, literal escaping, CREATE TABLE and batched multi-row INSERTs.
 */

/** Fills {placeholders} only; callers pass their `t` to get the page's language. */
const english: Translate = makeTranslate(undefined);

export type Dialect = "mysql" | "postgresql" | "sqlite" | "sqlserver";

export const DIALECTS: { value: Dialect; label: string }[] = [
  { value: "mysql", label: "MySQL" },
  { value: "postgresql", label: "PostgreSQL" },
  { value: "sqlite", label: "SQLite" },
  { value: "sqlserver", label: "SQL Server" },
];

export type SqlType = "integer" | "bigint" | "decimal" | "float" | "boolean" | "date" | "datetime" | "text" | "json";

export type SqlColumn = {
  name: string;
  type: SqlType;
  /** True when at least one value is NULL. */
  nullable: boolean;
  /** Longest text value (characters), for VARCHAR sizing. */
  maxLength: number;
  /** DECIMAL precision and scale, when type is decimal. */
  precision?: number;
  scale?: number;
  /** Every non-null value is distinct. */
  unique: boolean;
};

/** A cell as text; null means SQL NULL. */
export type Cell = string | null;

export type SqlTable = { name: string; columns: SqlColumn[]; rows: Cell[][] };

// ------------------------------------------------------------------ quoting

/** Quotes an identifier: `name` (MySQL), "name" (PostgreSQL/SQLite), [name] (SQL Server). */
export function quoteIdent(name: string, dialect: Dialect): string {
  if (dialect === "mysql") return "`" + name.replace(/`/g, "``") + "`";
  if (dialect === "sqlserver") return "[" + name.replace(/]/g, "]]") + "]";
  return '"' + name.replace(/"/g, '""') + '"';
}

/** Table names may be schema-qualified ("sales.orders"); each part is quoted. */
export function quoteTable(name: string, dialect: Dialect): string {
  return name
    .split(".")
    .map((p) => quoteIdent(p.trim(), dialect))
    .join(".");
}

/** A string literal. MySQL also escapes backslashes (its default mode treats them as escapes); SQL Server uses N'' for Unicode. */
export function quoteString(s: string, dialect: Dialect): string {
  let v = s.replace(/'/g, "''");
  if (dialect === "mysql") v = v.replace(/\\/g, "\\\\");
  if (dialect === "sqlserver") return `N'${v}'`;
  return `'${v}'`;
}

/** "Order Date" → "order_date", "userID" → "user_id". */
export function snakeCase(name: string): string {
  const s = name
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .replace(/[^A-Za-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .toLowerCase();
  if (!s) return "column";
  return /^\d/.test(s) ? `c_${s}` : s;
}

// ------------------------------------------------------------------ inference

const INT = /^[-+]?\d+$/;
const DEC = /^[-+]?(\d+\.\d*|\.\d+|\d+)$/;
const FLOAT = /^[-+]?(\d+\.?\d*|\.\d+)[eE][-+]?\d+$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const ISO_DATETIME = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2}(\.\d{1,7})?)?(Z|[+-]\d{2}:?\d{2})?$/;
const BOOL = /^(true|false|yes|no)$/i;
const NULL_TOKENS = /^(null|\\n|n\/a|#n\/a|nan)$/i;

/** True when a cell should become SQL NULL: blank always, NULL / \N / N/A / NaN when `nullTokens`. */
export function isNullCell(v: string | null | undefined, nullTokens = true): boolean {
  if (v == null) return true;
  const t = v.trim();
  return t === "" || (nullTokens && NULL_TOKENS.test(t));
}

function validDate(t: string): boolean {
  return !Number.isNaN(Date.parse(t.length === 10 ? t : t.replace(" ", "T")));
}

/** One value's narrowest SQL type. Numbers with leading zeros (zip codes, phone numbers) stay text. */
export function sqlValueType(v: string): SqlType {
  const t = v.trim();
  if (INT.test(t)) {
    if (/^[-+]?0\d/.test(t)) return "text";
    const n = Number(t);
    if (!Number.isSafeInteger(n)) return t.replace(/^[-+]/, "").length <= 18 ? "bigint" : "text";
    return Math.abs(n) <= 2147483647 ? "integer" : "bigint";
  }
  if (DEC.test(t)) return /^[-+]?0\d/.test(t) ? "text" : "decimal";
  if (FLOAT.test(t)) return "float";
  if (BOOL.test(t)) return "boolean";
  if (ISO_DATE.test(t) && validDate(t)) return "date";
  if (ISO_DATETIME.test(t) && validDate(t)) return "datetime";
  return "text";
}

const RANK: Partial<Record<SqlType, number>> = { integer: 1, bigint: 2, decimal: 3, float: 4 };

function widen(a: SqlType, b: SqlType): SqlType {
  if (a === b) return a;
  const ra = RANK[a];
  const rb = RANK[b];
  if (ra && rb) return ra > rb ? a : b;
  if ((a === "date" && b === "datetime") || (a === "datetime" && b === "date")) return "datetime";
  return "text";
}

/** Infers a column from its cells. `json` cells (objects from JSON input) are marked by the caller via `forceJson`. */
export function inferColumn(name: string, cells: Cell[], opts: { forceJson?: boolean; nullTokens?: boolean } = {}): SqlColumn {
  let type: SqlType | null = null;
  let nullable = false;
  let maxLength = 0;
  let intDigits = 0;
  let scale = 0;
  const seen = new Set<string>();
  let unique = true;
  for (const c of cells) {
    if (isNullCell(c, opts.nullTokens)) {
      nullable = true;
      continue;
    }
    const v = (c as string).trim();
    maxLength = Math.max(maxLength, [...(c as string)].length);
    if (unique) {
      if (seen.has(v)) unique = false;
      else seen.add(v);
    }
    if (opts.forceJson) continue;
    const t = sqlValueType(v);
    type = type ? widen(type, t) : t;
    if (t === "decimal" || t === "integer" || t === "bigint") {
      const [i, f = ""] = v.replace(/^[-+]/, "").split(".");
      intDigits = Math.max(intDigits, i.replace(/^0+(?=\d)/, "").length);
      scale = Math.max(scale, f.length);
    }
  }
  const col: SqlColumn = { name, type: opts.forceJson ? "json" : (type ?? "text"), nullable, maxLength, unique };
  if (col.type === "decimal") {
    col.scale = Math.min(scale, 10);
    col.precision = Math.min(38, Math.max(intDigits + col.scale, col.scale + 1));
  }
  return col;
}

// ------------------------------------------------------------------ type names

function varchar(len: number, dialect: Dialect): string {
  // Leave 50% headroom over the longest value seen so slightly longer rows still fit.
  const want = Math.ceil(len * 1.5);
  const sizes = [32, 64, 128, 255];
  const n = sizes.find((s) => s >= want);
  if (dialect === "sqlserver") return n ? `NVARCHAR(${n})` : want <= 4000 ? `NVARCHAR(${Math.ceil(want / 100) * 100})` : "NVARCHAR(MAX)";
  return n ? `VARCHAR(${n})` : "TEXT";
}

export function sqlTypeName(col: SqlColumn, dialect: Dialect): string {
  const { type } = col;
  if (dialect === "sqlite") {
    if (type === "integer" || type === "bigint" || type === "boolean") return "INTEGER";
    if (type === "decimal" || type === "float") return "REAL";
    return "TEXT";
  }
  const dec = `DECIMAL(${col.precision ?? 18},${col.scale ?? 2})`;
  switch (type) {
    case "integer":
      return dialect === "sqlserver" ? "INT" : dialect === "mysql" ? "INT" : "INTEGER";
    case "bigint":
      return "BIGINT";
    case "decimal":
      return dialect === "postgresql" ? dec.replace("DECIMAL", "NUMERIC") : dec;
    case "float":
      return dialect === "postgresql" ? "DOUBLE PRECISION" : dialect === "sqlserver" ? "FLOAT" : "DOUBLE";
    case "boolean":
      return dialect === "sqlserver" ? "BIT" : "BOOLEAN";
    case "date":
      return "DATE";
    case "datetime":
      return dialect === "postgresql" ? "TIMESTAMP" : dialect === "sqlserver" ? "DATETIME2" : "DATETIME";
    case "json":
      return dialect === "postgresql" ? "JSONB" : dialect === "mysql" ? "JSON" : "NVARCHAR(MAX)";
    default:
      return dialect === "postgresql" ? "TEXT" : varchar(col.maxLength, dialect);
  }
}

// ------------------------------------------------------------------ literals

export function sqlLiteral(cell: Cell, col: SqlColumn, dialect: Dialect, nullTokens = true): string {
  if (isNullCell(cell, nullTokens)) return "NULL";
  const v = (cell as string).trim();
  switch (col.type) {
    case "integer":
    case "bigint":
    case "decimal":
    case "float":
      return v.replace(/^\+/, "");
    case "boolean": {
      const yes = /^(true|yes|1)$/i.test(v);
      if (dialect === "sqlite" || dialect === "sqlserver") return yes ? "1" : "0";
      return yes ? "TRUE" : "FALSE";
    }
    case "datetime":
      return quoteString(dialect === "mysql" ? v.replace("T", " ").replace(/(Z|[+-]\d{2}:?\d{2})$/, "") : v, dialect === "sqlserver" ? "postgresql" : dialect);
    case "date":
      return quoteString(v, dialect === "sqlserver" ? "postgresql" : dialect);
    default:
      return quoteString(cell as string, dialect);
  }
}

// ------------------------------------------------------------------ statements

export type SqlOptions = {
  dialect: Dialect;
  /** Emit CREATE TABLE before the INSERTs. */
  createTable: boolean;
  dropIfExists: boolean;
  /** Column name to make PRIMARY KEY ("" for none). */
  primaryKey: string;
  /** Add NOT NULL to columns that have no missing values. */
  notNull: boolean;
  /** Rows per INSERT statement (SQL Server is capped at 1000). */
  batchSize: number;
  /** Wrap the INSERTs in a transaction. */
  transaction: boolean;
  /** Treat NULL, \N, N/A and NaN as NULL (blank cells are always NULL). */
  nullTokens: boolean;
};

export const DEFAULT_SQL_OPTIONS: SqlOptions = {
  dialect: "mysql",
  createTable: true,
  dropIfExists: false,
  primaryKey: "",
  notNull: true,
  batchSize: 100,
  transaction: false,
  nullTokens: true,
};

export function createTableSql(table: SqlTable, o: SqlOptions): string {
  const t = quoteTable(table.name, o.dialect);
  const lines = table.columns.map((c) => {
    let def = `  ${quoteIdent(c.name, o.dialect)} ${sqlTypeName(c, o.dialect)}`;
    if (c.name === o.primaryKey) def += " PRIMARY KEY";
    else if (o.notNull && !c.nullable && table.rows.length > 0) def += " NOT NULL";
    return def;
  });
  const drop = o.dropIfExists ? `DROP TABLE IF EXISTS ${t};\n` : "";
  return `${drop}CREATE TABLE ${t} (\n${lines.join(",\n")}\n);`;
}

export function insertSql(table: SqlTable, o: SqlOptions): string {
  if (!table.rows.length) return "";
  const t = quoteTable(table.name, o.dialect);
  const cols = table.columns.map((c) => quoteIdent(c.name, o.dialect)).join(", ");
  const max = o.dialect === "sqlserver" ? 1000 : 100000;
  const size = Math.max(1, Math.min(Math.floor(o.batchSize) || 1, max));
  const out: string[] = [];
  for (let i = 0; i < table.rows.length; i += size) {
    const chunk = table.rows.slice(i, i + size);
    const values = chunk.map((r) => `  (${table.columns.map((c, j) => sqlLiteral(r[j] ?? null, c, o.dialect, o.nullTokens)).join(", ")})`);
    out.push(`INSERT INTO ${t} (${cols}) VALUES\n${values.join(",\n")};`);
  }
  let body = out.join("\n\n");
  if (o.transaction) {
    const begin = o.dialect === "sqlserver" ? "BEGIN TRANSACTION;" : o.dialect === "mysql" ? "START TRANSACTION;" : "BEGIN;";
    body = `${begin}\n\n${body}\n\nCOMMIT;`;
  }
  return body;
}

export function generateSql(table: SqlTable, o: SqlOptions): string {
  const parts: string[] = [];
  if (o.createTable) parts.push(createTableSql(table, o));
  const ins = insertSql(table, o);
  if (ins) parts.push(ins);
  return parts.join("\n\n") + "\n";
}

/** Picks a sensible default primary key: a unique, non-null column named id (or *_id first). */
export function guessPrimaryKey(columns: SqlColumn[]): string {
  const ok = (c: SqlColumn) => c.unique && !c.nullable && c.type !== "json";
  const id = columns.find((c) => /^id$/i.test(c.name) && ok(c));
  return id ? id.name : "";
}

// ------------------------------------------------------------------ builders

export type ColumnOverride = "auto" | "text" | "number" | "boolean" | "date";

/** Builds a table from header + text rows, inferring each column (or applying an override). */
export function buildTable(
  name: string,
  headers: string[],
  rows: Cell[][],
  opts: { snake?: boolean; overrides?: ColumnOverride[]; jsonColumns?: boolean[]; nullTokens?: boolean } = {}
): SqlTable {
  const names = uniqueNames(headers.map((h, i) => (opts.snake ? snakeCase(h) : h.trim() || `column_${i + 1}`)));
  const columns = names.map((n, j) => {
    const cells = rows.map((r) => r[j] ?? null);
    const col = inferColumn(n, cells, { forceJson: opts.jsonColumns?.[j], nullTokens: opts.nullTokens });
    const ov = opts.overrides?.[j] ?? "auto";
    if (ov === "text") return { ...col, type: "text" as SqlType };
    if (ov === "boolean") return { ...col, type: "boolean" as SqlType };
    if (ov === "date") return { ...col, type: col.type === "datetime" ? col.type : ("date" as SqlType) };
    if (ov === "number" && !RANK[col.type]) return { ...col, type: "float" as SqlType };
    return col;
  });
  return { name: name.trim() || "my_table", columns, rows };
}

function uniqueNames(names: string[]): string[] {
  const seen = new Map<string, number>();
  return names.map((n) => {
    const k = n.toLowerCase();
    const c = seen.get(k) ?? 0;
    seen.set(k, c + 1);
    return c ? `${n}_${c + 1}` : n;
  });
}

/** Flattens nested objects to dot keys ("address.city"); arrays stay whole. */
export function flattenObject(obj: Record<string, unknown>, prefix = "", out: Record<string, unknown> = {}): Record<string, unknown> {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v) && Object.keys(v).length) flattenObject(v as Record<string, unknown>, key, out);
    else out[key] = v;
  }
  return out;
}

/**
 * JSON value → header + rows. Accepts an array of objects, a single object,
 * or an object whose only array property holds the records ({"data": [...]}).
 */
export function jsonToRows(value: unknown, nested: "json" | "flatten", t: Translate = english): { headers: string[]; rows: Cell[][]; jsonColumns: boolean[] } {
  let records: unknown[];
  if (Array.isArray(value)) records = value;
  else if (value && typeof value === "object") {
    const arrays = Object.values(value).filter(Array.isArray);
    records = arrays.length === 1 && Object.keys(value).length <= 3 ? (arrays[0] as unknown[]) : [value];
  } else throw new Error(t("Expected a JSON array of objects, like [{\"id\": 1, \"name\": \"Asha\"}]."));
  if (!records.length) throw new Error(t("The JSON array is empty, so there are no rows to insert."));

  const objs = records.map((r, i) => {
    if (r && typeof r === "object" && !Array.isArray(r)) return nested === "flatten" ? flattenObject(r as Record<string, unknown>) : (r as Record<string, unknown>);
    if (Array.isArray(r)) throw new Error(t("Item {n} is an array. Each item should be an object with named fields.", { n: i + 1 }));
    return { value: r };
  });
  const headers: string[] = [];
  const index = new Map<string, number>();
  for (const o of objs) for (const k of Object.keys(o)) if (!index.has(k)) index.set(k, headers.push(k) - 1);

  const jsonColumns = headers.map(() => false);
  const anyScalar = headers.map(() => false);
  const rows: Cell[][] = objs.map((o) =>
    headers.map((h, j) => {
      const v = o[h];
      if (v === undefined || v === null) return null;
      if (typeof v === "object") {
        jsonColumns[j] = true;
        return JSON.stringify(v);
      }
      anyScalar[j] = true;
      return String(v);
    })
  );
  // A column is JSON only if every non-null value is an object/array.
  for (let j = 0; j < headers.length; j++) if (anyScalar[j]) jsonColumns[j] = false;
  return { headers, rows, jsonColumns };
}
