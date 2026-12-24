/**
 * SQL formatting (via the sql-formatter package, loaded on demand) and a
 * string-aware minifier that never touches the inside of literals.
 */

import { msg } from "@/i18n/msg";
import { UiError } from "../ui-error";
export const SQL_DIALECTS = [
  { value: "sql", label: "Standard SQL" },
  { value: "postgresql", label: "PostgreSQL" },
  { value: "mysql", label: "MySQL" },
  { value: "mariadb", label: "MariaDB" },
  { value: "sqlite", label: "SQLite" },
  { value: "transactsql", label: "SQL Server (T-SQL)" },
  { value: "plsql", label: "Oracle PL/SQL" },
  { value: "bigquery", label: "BigQuery" },
  { value: "snowflake", label: "Snowflake" },
  { value: "redshift", label: "Amazon Redshift" },
  { value: "spark", label: "Spark SQL" },
  { value: "hive", label: "Hive" },
  { value: "trino", label: "Trino / Presto" },
  { value: "duckdb", label: "DuckDB" },
  { value: "clickhouse", label: "ClickHouse" },
  { value: "db2", label: "IBM Db2" },
  { value: "db2i", label: "IBM Db2 for i" },
  { value: "n1ql", label: "Couchbase N1QL" },
  { value: "singlestoredb", label: "SingleStore" },
  { value: "tidb", label: "TiDB" },
] as const;

export type SqlDialect = (typeof SQL_DIALECTS)[number]["value"];
export type SqlCase = "preserve" | "upper" | "lower";
export type SqlIndent = "2" | "4" | "tab";

export type SqlFormatOptions = {
  dialect: SqlDialect;
  keywordCase: SqlCase;
  indent: SqlIndent;
  /** Blank lines between statements. */
  linesBetweenQueries?: number;
  /** "AND"/"OR" at the start of a line (default) or at the end. */
  logicalOperatorNewline?: "before" | "after";
  denseOperators?: boolean;
};

/** Pretty-prints SQL. Throws an Error with a readable message on parse errors. */
export async function formatSql(input: string, o: SqlFormatOptions): Promise<string> {
  const { format } = await import("sql-formatter");
  try {
    return format(input, {
      language: o.dialect,
      keywordCase: o.keywordCase,
      dataTypeCase: o.keywordCase,
      functionCase: o.keywordCase,
      tabWidth: o.indent === "4" ? 4 : 2,
      useTabs: o.indent === "tab",
      linesBetweenQueries: o.linesBetweenQueries ?? 1,
      logicalOperatorNewline: o.logicalOperatorNewline ?? "before",
      denseOperators: o.denseOperators ?? false,
    });
  } catch (e) {
    throw sqlError(e, o.dialect);
  }
}

function sqlError(e: unknown, dialect: string): UiError {
  const raw = e instanceof Error ? e.message : String(e);
  // sql-formatter: "Parse error: Unexpected "..." at line 3 column 7.\nSQL dialect used: ..."
  const first = raw.split("\n")[0].replace(/^Parse error:\s*/i, "").trim();
  const label = SQL_DIALECTS.find((d) => d.value === dialect)?.label ?? dialect;
  return new UiError(msg("Could not parse this as {dialect}: {problem}. Check for a typo near that spot, or pick the dialect your database uses (for example, backtick identifiers need MySQL or BigQuery, square brackets need SQL Server)."), { dialect: label, problem: first });
}

/**
 * Minifies SQL to a single line: removes -- and /* *\/ comments (keeps
 * optimizer hints /*+ ... *\/ and MySQL /*! ... *\/), collapses whitespace,
 * and drops spaces around punctuation. Quoted strings and identifiers
 * ('…', "…", `…`, […], $$…$$) are copied byte for byte.
 */
export function minifySql(input: string): string {
  let out = "";
  let i = 0;
  const n = input.length;
  let pendingSpace = false;

  const emit = (s: string) => {
    if (pendingSpace && out && needsSpace(out[out.length - 1], s[0])) out += " ";
    pendingSpace = false;
    out += s;
  };

  while (i < n) {
    const c = input[i];
    const next = input[i + 1];

    // Line comment (-- or #-style is MySQL only; we only treat -- as comment).
    if (c === "-" && next === "-") {
      const end = input.indexOf("\n", i);
      i = end === -1 ? n : end + 1;
      pendingSpace = true;
      continue;
    }
    // Block comment (keep hints and MySQL executable comments).
    if (c === "/" && next === "*") {
      const end = input.indexOf("*/", i + 2);
      const stop = end === -1 ? n : end + 2;
      const body = input.slice(i, stop);
      if (body.startsWith("/*+") || body.startsWith("/*!")) emit(body);
      else pendingSpace = true;
      i = stop;
      continue;
    }
    // Quoted literals / identifiers.
    if (c === "'" || c === '"' || c === "`") {
      let j = i + 1;
      while (j < n) {
        if (input[j] === "\\" && c === "'") {
          j += 2;
          continue;
        }
        if (input[j] === c) {
          if (input[j + 1] === c) {
            j += 2; // doubled quote escape
            continue;
          }
          break;
        }
        j++;
      }
      emit(input.slice(i, Math.min(j + 1, n)));
      i = j + 1;
      continue;
    }
    if (c === "[") {
      const end = input.indexOf("]", i);
      const stop = end === -1 ? n : end + 1;
      emit(input.slice(i, stop));
      i = stop;
      continue;
    }
    // PostgreSQL dollar-quoted strings: $$…$$ or $tag$…$tag$.
    if (c === "$") {
      const m = /^\$([A-Za-z_][A-Za-z0-9_]*)?\$/.exec(input.slice(i, i + 64));
      if (m) {
        const tag = m[0];
        const end = input.indexOf(tag, i + tag.length);
        const stop = end === -1 ? n : end + tag.length;
        emit(input.slice(i, stop));
        i = stop;
        continue;
      }
    }
    if (/\s/.test(c)) {
      pendingSpace = true;
      i++;
      continue;
    }
    emit(c);
    i++;
  }
  return out.trim();
}

const TIGHT = new Set(["(", ")", ",", ";", "=", "<", ">"]);

/** Whether a space is needed between two adjacent characters after minification. */
function needsSpace(prev: string, next: string): boolean {
  if (prev === undefined || next === undefined) return false;
  // Two minus signs must stay apart, or they would start a "--" comment.
  if (prev === "-" && next === "-") return true;
  // "/" next to "*" would open or close a block comment.
  if ((prev === "/" && next === "*") || (prev === "*" && next === "/")) return true;
  // Keep "count(x) AS n" readable: a word after ")" keeps its space.
  if (prev === ")" && /[\w@#$"`\[]/.test(next)) return true;
  if (TIGHT.has(prev) || TIGHT.has(next)) return false;
  return true;
}
