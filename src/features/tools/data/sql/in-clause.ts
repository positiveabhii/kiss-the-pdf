import { quoteIdent, quoteString, type Dialect } from "./sql-core";

export type InQuote = "auto" | "always" | "never";
export type InSort = "none" | "asc" | "desc";

export type InClauseOptions = {
  dialect: Dialect | "oracle";
  quote: InQuote;
  dedupe: boolean;
  sort: InSort;
  /** Values per IN (…) list; 0 = no limit. Oracle allows at most 1000. */
  chunk: number;
  /** Column for `column IN (…)`; empty = just the list. */
  column: string;
  /** NOT IN instead of IN. */
  negate: boolean;
  /** One value per line inside the parentheses. */
  multiline: boolean;
};

export const DEFAULT_IN_OPTIONS: InClauseOptions = {
  dialect: "mysql",
  quote: "auto",
  dedupe: true,
  sort: "none",
  chunk: 1000,
  column: "id",
  negate: false,
  multiline: false,
};

/**
 * Splits a pasted list into values. Newlines always separate; commas, tabs and
 * semicolons separate too. Spaces separate only when there is no other
 * separator (so "New York" survives a newline list). Surrounding quotes are removed;
 * separators inside them are kept, and a doubled quote stands for one quote.
 */
export function splitList(text: string): string[] {
  const t = text.replace(/\r\n?/g, "\n").trim();
  const hasOther = /[\n,;\t]/.test(t);
  const quoted = hasOther ? /\s*(['"`])((?:(?!\1)[^\n]|\1\1)*)\1[^\S\n]*(?:[\n,;\t]|$)/y : /\s*(['"`])((?:(?!\1)[^\n]|\1\1)*)\1(?:\s|$)/y;
  const plain = hasOther ? /([^\n,;\t]*)(?:[\n,;\t]|$)/y : /(\S*)(?:\s+|$)/y;
  const values: string[] = [];
  let pos = 0;
  while (pos < t.length) {
    quoted.lastIndex = plain.lastIndex = pos;
    const q = quoted.exec(t);
    if (q) {
      values.push(q[2].replaceAll(q[1] + q[1], q[1]));
      pos = quoted.lastIndex;
    } else {
      values.push(plain.exec(t)![1].trim().replace(/^(['"`])([\s\S]*)\1$/, "$2"));
      pos = plain.lastIndex;
    }
  }
  return values.filter((v) => v !== "");
}

const NUM = /^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/;

export function buildInClause(text: string, o: InClauseOptions): { sql: string; count: number; duplicates: number; chunks: number } {
  let values = splitList(text);
  const before = values.length;
  if (o.dedupe) values = [...new Set(values)];
  const duplicates = before - values.length;
  const allNumeric = values.length > 0 && values.every((v) => NUM.test(v) && !/^[-+]?0\d/.test(v));
  if (o.sort !== "none") {
    values = [...values].sort((a, b) => (allNumeric ? Number(a) - Number(b) : a.localeCompare(b, undefined, { numeric: true })));
    if (o.sort === "desc") values.reverse();
  }
  const quoted = o.quote === "always" || (o.quote === "auto" && !allNumeric);
  const dialect: Dialect = o.dialect === "oracle" ? "postgresql" : o.dialect;
  const lit = (v: string) => (quoted ? quoteString(v, dialect) : v);
  const size = o.chunk > 0 ? Math.floor(o.chunk) : values.length || 1;
  const chunks: string[][] = [];
  for (let i = 0; i < values.length; i += size) chunks.push(values.slice(i, i + size));
  if (!chunks.length) return { sql: "", count: 0, duplicates, chunks: 0 };

  const col = o.column.trim();
  const colSql = col ? (/^[A-Za-z_][A-Za-z0-9_.]*$/.test(col) ? col : quoteIdent(col, dialect)) : "";
  const kw = o.negate ? "NOT IN" : "IN";
  const list = (c: string[]) => (o.multiline ? `(\n  ${c.map(lit).join(",\n  ")}\n)` : `(${c.map(lit).join(", ")})`);

  let sql: string;
  if (!colSql) sql = chunks.map(list).join("\n\n");
  else if (chunks.length === 1) sql = `${colSql} ${kw} ${list(chunks[0])}`;
  else {
    const joiner = o.negate ? "\n  AND " : "\n   OR ";
    sql = `(${chunks.map((c) => `${colSql} ${kw} ${list(c)}`).join(joiner)})`;
  }
  return { sql, count: values.length, duplicates, chunks: chunks.length };
}
