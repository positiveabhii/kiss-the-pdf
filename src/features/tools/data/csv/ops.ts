import { compareCells, isMissing, toNumber, uniqueHeaders, type Table } from "./csv-core";
import { makeTranslate, type Translate, type TranslateVars } from "@/i18n/format";
import { msg } from "@/i18n/msg";

const EN: Translate = makeTranslate(undefined);

/**
 * Table transformations used by the CSV cleaner and studio. Each returns a new
 * table (rows that didn't change are shared, so undo history stays cheap) and
 * a plain-English summary of what happened.
 */
export type OpResult = { table: Table; message: string; changed: number };

const allCols = (t: Table) => t.headers.map((_, i) => i);
const pick = (t: Table, cols?: number[]) => (cols && cols.length ? cols : allCols(t));
/** Picks the singular or plural sentence for `n`. */
const counted = (t: Translate, n: number, one: string, many: string, vars: TranslateVars = {}) => t(n === 1 ? one : many, { ...vars, count: n.toLocaleString("en-US") });

/** Applies `fn` to the chosen columns of every row; counts changed cells. */
export function mapCells(table: Table, cols: number[] | undefined, fn: (v: string) => string): { table: Table; changed: number } {
  const cs = pick(table, cols);
  let changed = 0;
  const rows = table.rows.map((r) => {
    let out: string[] | null = null;
    for (const c of cs) {
      const v = r[c] ?? "";
      const nv = fn(v);
      if (nv !== v) {
        if (!out) out = r.slice();
        out[c] = nv;
        changed++;
      }
    }
    return out ?? r;
  });
  return { table: { headers: table.headers, rows }, changed };
}

export function trimCells(table: Table, cols?: number[], collapse = false, t: Translate = EN): OpResult {
  const { table: next, changed } = mapCells(table, cols, (v) => (collapse ? v.replace(/\s+/g, " ").trim() : v.trim()));
  return { table: next, changed, message: changed ? counted(t, changed, msg("Trimmed {count} cell."), msg("Trimmed {count} cells.")) : t("No cells had extra spaces.") };
}

export type CaseMode = "upper" | "lower" | "title" | "sentence";

export function toCase(v: string, mode: CaseMode): string {
  switch (mode) {
    case "upper":
      return v.toUpperCase();
    case "lower":
      return v.toLowerCase();
    case "title":
      return v.toLowerCase().replace(/(^|[\s\-/(_"'])(\p{L})/gu, (_, p: string, ch: string) => p + ch.toUpperCase());
    case "sentence":
      return v.toLowerCase().replace(/(^\s*|[.!?]\s+)(\p{L})/gu, (_, p: string, ch: string) => p + ch.toUpperCase());
  }
}

export function changeCase(table: Table, cols: number[] | undefined, mode: CaseMode, t: Translate = EN): OpResult {
  const { table: next, changed } = mapCells(table, cols, (v) => toCase(v, mode));
  return { table: next, changed, message: changed ? counted(t, changed, msg("Changed case in {count} cell."), msg("Changed case in {count} cells.")) : t("Nothing to change.") };
}

export type FindOptions = { regex?: boolean; matchCase?: boolean; wholeCell?: boolean };

export function buildMatcher(find: string, o: FindOptions, t: Translate = EN): RegExp {
  let src = o.regex ? find : find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (o.wholeCell) src = `^(?:${src})$`;
  try {
    return new RegExp(src, o.matchCase ? "g" : "gi");
  } catch {
    throw new Error(t('"{pattern}" is not a valid regular expression.', { pattern: find }));
  }
}

export function findReplace(table: Table, cols: number[] | undefined, find: string, replace: string, o: FindOptions = {}, t: Translate = EN): OpResult {
  if (!find && !o.wholeCell) return { table, changed: 0, message: t("Type something to find.") };
  const re = buildMatcher(find, o, t);
  // In plain-text mode "$" in the replacement is literal.
  const rep = o.regex ? replace : replace.replace(/\$/g, "$$$$");
  const { table: next, changed } = mapCells(table, cols, (v) => {
    re.lastIndex = 0;
    return v.replace(re, rep);
  });
  return { table: next, changed, message: changed ? counted(t, changed, msg("Replaced in {count} cell."), msg("Replaced in {count} cells.")) : t("No matches found.") };
}

export type DedupeOptions = { cols?: number[]; ignoreCase?: boolean; trim?: boolean; keep?: "first" | "last" };

function rowKey(r: string[], cols: number[], o: DedupeOptions): string {
  let k = "";
  for (const c of cols) {
    let v = r[c] ?? "";
    if (o.trim) v = v.trim();
    if (o.ignoreCase) v = v.toLowerCase();
    k += v + "\u0000";
  }
  return k;
}

/** Index of rows that duplicate an earlier (or, with keep: "last", later) row. */
export function duplicateRows(table: Table, o: DedupeOptions = {}): { duplicates: Set<number>; groups: number } {
  const cols = pick(table, o.cols);
  const seen = new Map<string, number>();
  const dup = new Set<number>();
  const groups = new Set<string>();
  const n = table.rows.length;
  const order = o.keep === "last" ? Array.from({ length: n }, (_, i) => n - 1 - i) : Array.from({ length: n }, (_, i) => i);
  for (const i of order) {
    const k = rowKey(table.rows[i], cols, o);
    if (seen.has(k)) {
      dup.add(i);
      groups.add(k);
    } else seen.set(k, i);
  }
  return { duplicates: dup, groups: groups.size };
}

export function removeDuplicates(table: Table, o: DedupeOptions = {}, t: Translate = EN): OpResult {
  const { duplicates } = duplicateRows(table, o);
  const rows = table.rows.filter((_, i) => !duplicates.has(i));
  const n = duplicates.size;
  return { table: { headers: table.headers, rows }, changed: n, message: n ? counted(t, n, msg("Removed {count} duplicate row."), msg("Removed {count} duplicate rows.")) : t("No duplicate rows found.") };
}

export function dropEmptyRows(table: Table, strict = true, t: Translate = EN): OpResult {
  const rows = table.rows.filter((r) => !r.every((v) => isMissing(v, strict)));
  const n = table.rows.length - rows.length;
  return { table: { headers: table.headers, rows }, changed: n, message: n ? counted(t, n, msg("Removed {count} empty row."), msg("Removed {count} empty rows.")) : t("No empty rows.") };
}

export function deleteColumns(table: Table, cols: number[], t: Translate = EN): OpResult {
  const drop = new Set(cols);
  const keep = allCols(table).filter((c) => !drop.has(c));
  const n = table.headers.length - keep.length;
  return {
    table: { headers: keep.map((c) => table.headers[c]), rows: table.rows.map((r) => keep.map((c) => r[c] ?? "")) },
    changed: n,
    message: n ? counted(t, n, msg("Deleted {count} column."), msg("Deleted {count} columns.")) : t("No columns deleted."),
  };
}

export function dropEmptyColumns(table: Table, strict = true, t: Translate = EN): OpResult {
  const empty = allCols(table).filter((c) => table.rows.every((r) => isMissing(r[c], strict)));
  if (!empty.length) return { table, changed: 0, message: t("No empty columns.") };
  const res = deleteColumns(table, empty, t);
  return { ...res, message: counted(t, empty.length, msg("Removed {count} empty column: {names}."), msg("Removed {count} empty columns: {names}."), { names: empty.map((c) => table.headers[c]).join(", ") }) };
}

export function renameColumn(table: Table, col: number, name: string, t: Translate = EN): OpResult {
  const clean = name.trim();
  if (!clean) throw new Error(t("A column name can't be empty."));
  if (table.headers.some((h, i) => i !== col && h.toLowerCase() === clean.toLowerCase())) throw new Error(t('There is already a column called "{name}".', { name: clean }));
  const headers = table.headers.slice();
  const old = headers[col];
  headers[col] = clean;
  return { table: { headers, rows: table.rows }, changed: 1, message: t('Renamed "{old}" to "{name}".', { old, name: clean }) };
}

export type SplitOptions = {
  separator: string;
  regex?: boolean;
  /** Maximum number of parts (the last part keeps the remainder). 0 = as many as needed. */
  limit?: number;
  names?: string[];
  keepOriginal?: boolean;
  trim?: boolean;
};

/** Splits "a, b, c" with a remainder-preserving limit: limit 2 → ["a", "b, c"]. */
export function splitValue(v: string, o: SplitOptions, t: Translate = EN): string[] {
  if (!o.separator) return [v];
  let parts: string[];
  if (o.regex) {
    let re: RegExp;
    try {
      re = new RegExp(o.separator, "g");
    } catch {
      throw new Error(t('"{pattern}" is not a valid regular expression.', { pattern: o.separator }));
    }
    parts = [];
    let last = 0;
    for (const m of v.matchAll(re)) {
      if (m[0] === "") continue;
      if (o.limit && parts.length === o.limit - 1) break;
      parts.push(v.slice(last, m.index));
      last = (m.index ?? 0) + m[0].length;
    }
    parts.push(v.slice(last));
  } else {
    const all = v.split(o.separator);
    parts = o.limit && all.length > o.limit ? [...all.slice(0, o.limit - 1), all.slice(o.limit - 1).join(o.separator)] : all;
  }
  return o.trim !== false ? parts.map((p) => p.trim()) : parts;
}

export function splitColumn(table: Table, col: number, o: SplitOptions, t: Translate = EN): OpResult {
  if (!o.separator) throw new Error(t("Enter the separator to split on, e.g. a comma or a space."));
  const split = table.rows.map((r) => splitValue(r[col] ?? "", o, t));
  const width = Math.max(1, ...split.map((p) => p.length));
  const base = table.headers[col];
  const newNames = Array.from({ length: width }, (_, i) => o.names?.[i]?.trim() || `${base} ${i + 1}`);
  const before = table.headers.slice(0, o.keepOriginal ? col + 1 : col);
  const after = table.headers.slice(col + 1);
  const headers = uniqueHeaders([...before, ...newNames, ...after]);
  const rows = table.rows.map((r, i) => {
    const parts = split[i];
    const pad = Array.from({ length: width }, (_, k) => parts[k] ?? "");
    return [...r.slice(0, o.keepOriginal ? col + 1 : col), ...pad, ...r.slice(col + 1)];
  });
  return { table: { headers, rows }, changed: table.rows.length, message: counted(t, width, msg('Split "{name}" into {count} column.'), msg('Split "{name}" into {count} columns.'), { name: base }) };
}

export type MergeOptions = { separator: string; name?: string; keepOriginals?: boolean; skipEmpty?: boolean };

export function mergeColumns(table: Table, cols: number[], o: MergeOptions, t: Translate = EN): OpResult {
  if (cols.length < 2) throw new Error(t("Pick at least two columns to merge."));
  const sorted = [...cols];
  const name = o.name?.trim() || sorted.map((c) => table.headers[c]).join(" ");
  const first = Math.min(...sorted);
  const drop = new Set(o.keepOriginals ? [] : sorted);
  const merged = (r: string[]) =>
    sorted
      .map((c) => r[c] ?? "")
      .filter((v) => !o.skipEmpty || v.trim() !== "")
      .join(o.separator);
  const insertAt = o.keepOriginals ? Math.max(...sorted) + 1 : first;
  const layout: (number | "m")[] = [];
  for (let c = 0; c < table.headers.length; c++) {
    if (c === insertAt) layout.push("m");
    if (!drop.has(c)) layout.push(c);
  }
  if (insertAt >= table.headers.length) layout.push("m");
  const headers = uniqueHeaders(layout.map((x) => (x === "m" ? name : table.headers[x])));
  const rows = table.rows.map((r) => layout.map((x) => (x === "m" ? merged(r) : r[x] ?? "")));
  return { table: { headers, rows }, changed: table.rows.length, message: counted(t, sorted.length, msg('Merged {count} column into "{name}".'), msg('Merged {count} columns into "{name}".'), { name: headers[layout.indexOf("m")] }) };
}

// ---------------------------------------------------------------- missing values

export type MissingStat = { col: number; name: string; missing: number; pct: number };

export function missingSummary(table: Table, strict = false): MissingStat[] {
  const n = table.rows.length || 1;
  return table.headers.map((name, col) => {
    let missing = 0;
    for (const r of table.rows) if (isMissing(r[col], strict)) missing++;
    return { col, name, missing, pct: missing / n };
  });
}

export function rowsWithMissing(table: Table, cols?: number[], strict = false): number[] {
  const cs = pick(table, cols);
  const out: number[] = [];
  table.rows.forEach((r, i) => {
    if (cs.some((c) => isMissing(r[c], strict))) out.push(i);
  });
  return out;
}

export type FillMode = "value" | "mean" | "median" | "mode" | "previous" | "next";

export function fillMissing(table: Table, cols: number[] | undefined, mode: FillMode, value = "", strict = false, t: Translate = EN): OpResult {
  const cs = pick(table, cols);
  let changed = 0;
  const rows = table.rows.map((r) => r);
  const touched = new Set<number>();
  const set = (i: number, c: number, v: string) => {
    if (!touched.has(i)) {
      rows[i] = rows[i].slice();
      touched.add(i);
    }
    rows[i][c] = v;
    changed++;
  };
  for (const c of cs) {
    let fill = value;
    if (mode === "mean" || mode === "median") {
      const nums = table.rows.map((r) => toNumber(r[c] ?? "")).filter((x) => !Number.isNaN(x));
      if (!nums.length) continue;
      if (mode === "mean") fill = String(round(nums.reduce((s, x) => s + x, 0) / nums.length));
      else {
        nums.sort((a, b) => a - b);
        const m = nums.length >> 1;
        fill = String(round(nums.length % 2 ? nums[m] : (nums[m - 1] + nums[m]) / 2));
      }
    } else if (mode === "mode") {
      const counts = new Map<string, number>();
      for (const r of table.rows) if (!isMissing(r[c], strict)) counts.set(r[c], (counts.get(r[c]) ?? 0) + 1);
      let best = "";
      let bc = 0;
      for (const [k, v] of counts) if (v > bc) [best, bc] = [k, v];
      if (!bc) continue;
      fill = best;
    }
    if (mode === "previous") {
      let prev: string | null = null;
      for (let i = 0; i < rows.length; i++) {
        if (isMissing(rows[i][c], strict)) {
          if (prev !== null) set(i, c, prev);
        } else prev = rows[i][c];
      }
    } else if (mode === "next") {
      let next: string | null = null;
      for (let i = rows.length - 1; i >= 0; i--) {
        if (isMissing(rows[i][c], strict)) {
          if (next !== null) set(i, c, next);
        } else next = rows[i][c];
      }
    } else {
      for (let i = 0; i < rows.length; i++) if (isMissing(rows[i][c], strict)) set(i, c, fill);
    }
  }
  return { table: { headers: table.headers, rows }, changed, message: changed ? counted(t, changed, msg("Filled {count} missing cell."), msg("Filled {count} missing cells.")) : t("No missing cells to fill.") };
}

export function dropRowsWithMissing(table: Table, cols?: number[], strict = false, t: Translate = EN): OpResult {
  const bad = new Set(rowsWithMissing(table, cols, strict));
  const rows = table.rows.filter((_, i) => !bad.has(i));
  return { table: { headers: table.headers, rows }, changed: bad.size, message: bad.size ? counted(t, bad.size, msg("Removed {count} row with missing values."), msg("Removed {count} rows with missing values.")) : t("No rows with missing values.") };
}

function round(x: number): number {
  return Math.round(x * 1e6) / 1e6;
}

// ---------------------------------------------------------------- structure

/** Physically reorders rows (e.g. to save a sort). */
export function reorderRows(table: Table, order: number[]): Table {
  return { headers: table.headers, rows: order.map((i) => table.rows[i]) };
}

export function sortRows(table: Table, col: number, dir: "asc" | "desc", t: Translate = EN): OpResult {
  const idx = table.rows.map((_, i) => i);
  const s = dir === "asc" ? 1 : -1;
  idx.sort((a, b) => compareCells(table.rows[a][col] ?? "", table.rows[b][col] ?? "") * s || a - b);
  return { table: reorderRows(table, idx), changed: table.rows.length, message: t('Sorted by "{name}" {order}.', { name: table.headers[col], order: dir === "asc" ? "A→Z" : "Z→A" }) };
}

export function setCell(table: Table, row: number, col: number, value: string): Table {
  const rows = table.rows.slice();
  const r = rows[row].slice();
  r[col] = value;
  rows[row] = r;
  return { headers: table.headers, rows };
}

export function insertRow(table: Table, at: number): Table {
  const rows = table.rows.slice();
  rows.splice(at, 0, table.headers.map(() => ""));
  return { headers: table.headers, rows };
}

export function deleteRows(table: Table, idx: Iterable<number>): Table {
  const drop = new Set(idx);
  return { headers: table.headers, rows: table.rows.filter((_, i) => !drop.has(i)) };
}

export function addColumn(table: Table, name: string, at = table.headers.length): Table {
  const headers = table.headers.slice();
  headers.splice(at, 0, name);
  return { headers: uniqueHeaders(headers), rows: table.rows.map((r) => [...r.slice(0, at), "", ...r.slice(at)]) };
}

export function moveColumn(table: Table, from: number, to: number): Table {
  if (to < 0 || to >= table.headers.length || from === to) return table;
  const move = <T>(a: T[]) => {
    const b = a.slice();
    const [x] = b.splice(from, 1);
    b.splice(to, 0, x);
    return b;
  };
  return { headers: move(table.headers), rows: table.rows.map(move) };
}
