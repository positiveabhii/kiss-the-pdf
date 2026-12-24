import { compareCells, isMissing, toNumber, type Table } from "./csv-core";
import { msg } from "@/i18n/msg";
import { makeTranslate, type Translate } from "@/i18n/format";

const EN: Translate = makeTranslate(undefined);

/**
 * A view over a table: which rows are visible (filters + search) and in what
 * order (sort). Views never change the data; they produce an index list.
 */

export type FilterOp =
  | "contains"
  | "not_contains"
  | "equals"
  | "not_equals"
  | "starts"
  | "ends"
  | "gt"
  | "gte"
  | "lt"
  | "lte"
  | "empty"
  | "not_empty"
  | "regex";

export const FILTER_OPS: { value: FilterOp; label: string; needsValue: boolean }[] = [
  { value: "contains", label: msg("contains"), needsValue: true },
  { value: "not_contains", label: msg("does not contain"), needsValue: true },
  { value: "equals", label: msg("is"), needsValue: true },
  { value: "not_equals", label: msg("is not"), needsValue: true },
  { value: "starts", label: msg("starts with"), needsValue: true },
  { value: "ends", label: msg("ends with"), needsValue: true },
  { value: "gt", label: ">", needsValue: true },
  { value: "gte", label: "≥", needsValue: true },
  { value: "lt", label: "<", needsValue: true },
  { value: "lte", label: "≤", needsValue: true },
  { value: "empty", label: msg("is empty"), needsValue: false },
  { value: "not_empty", label: msg("is not empty"), needsValue: false },
  { value: "regex", label: msg("matches regex"), needsValue: true },
];

export type Filter = { col: number; op: FilterOp; value: string };
export type SortKey = { col: number; dir: "asc" | "desc" };

export type ViewSpec = {
  filters?: Filter[];
  /** "all" = every filter must match, "any" = at least one. */
  match?: "all" | "any";
  search?: string;
  /** Columns the search looks in (default: all). */
  searchCols?: number[];
  sort?: SortKey[];
};

type Test = (row: string[]) => boolean;

/** Compiles a filter to a row predicate. Throws for an invalid regex. */
export function compileFilter(f: Filter, t: Translate = EN): Test {
  const c = f.col;
  const v = f.value;
  const lv = v.toLowerCase();
  const nv = toNumber(v);
  const cell = (r: string[]) => r[c] ?? "";
  const cmp = (r: string[]) => {
    const x = cell(r);
    const nx = toNumber(x);
    if (!Number.isNaN(nx) && !Number.isNaN(nv)) return nx - nv;
    if (isMissing(x, true)) return NaN;
    return compareCells(x, v);
  };
  switch (f.op) {
    case "contains":
      return (r) => cell(r).toLowerCase().includes(lv);
    case "not_contains":
      return (r) => !cell(r).toLowerCase().includes(lv);
    case "equals":
      return (r) => {
        const x = cell(r);
        if (!Number.isNaN(nv)) {
          const nx = toNumber(x);
          if (!Number.isNaN(nx)) return nx === nv;
        }
        return x.trim().toLowerCase() === lv.trim();
      };
    case "not_equals":
      return (r) => {
        const x = cell(r);
        if (!Number.isNaN(nv)) {
          const nx = toNumber(x);
          if (!Number.isNaN(nx)) return nx !== nv;
        }
        return x.trim().toLowerCase() !== lv.trim();
      };
    case "starts":
      return (r) => cell(r).toLowerCase().startsWith(lv);
    case "ends":
      return (r) => cell(r).toLowerCase().endsWith(lv);
    case "gt":
      return (r) => cmp(r) > 0;
    case "gte":
      return (r) => cmp(r) >= 0;
    case "lt":
      return (r) => cmp(r) < 0;
    case "lte":
      return (r) => cmp(r) <= 0;
    case "empty":
      return (r) => isMissing(cell(r), true);
    case "not_empty":
      return (r) => !isMissing(cell(r), true);
    case "regex": {
      let re: RegExp;
      try {
        re = new RegExp(v, "i");
      } catch {
        throw new Error(t('"{pattern}" is not a valid regular expression.', { pattern: v }));
      }
      return (r) => re.test(cell(r));
    }
  }
}

/** Builds a sort comparator over row indices, with per-column precomputed keys for speed. */
export function sortComparator(table: Table, keys: SortKey[]): (a: number, b: number) => number {
  const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
  const prepared = keys.map(({ col, dir }) => {
    const n = table.rows.length;
    const nums = new Float64Array(n);
    let numeric = true;
    let anyValue = false;
    for (let i = 0; i < n; i++) {
      const x = table.rows[i][col] ?? "";
      if (x.trim() === "") {
        nums[i] = NaN;
        continue;
      }
      anyValue = true;
      const v = toNumber(x);
      if (Number.isNaN(v)) {
        numeric = false;
        break;
      }
      nums[i] = v;
    }
    const sign = dir === "desc" ? -1 : 1;
    if (numeric && anyValue) {
      return (a: number, b: number) => {
        const x = nums[a];
        const y = nums[b];
        const xm = Number.isNaN(x);
        const ym = Number.isNaN(y);
        if (xm || ym) return xm === ym ? 0 : xm ? 1 : -1; // blanks last in both directions
        return (x - y) * sign;
      };
    }
    return (a: number, b: number) => {
      const x = table.rows[a][col] ?? "";
      const y = table.rows[b][col] ?? "";
      const xm = x.trim() === "";
      const ym = y.trim() === "";
      if (xm || ym) return xm === ym ? 0 : xm ? 1 : -1;
      return collator.compare(x, y) * sign;
    };
  });
  return (a, b) => {
    for (const cmp of prepared) {
      const r = cmp(a, b);
      if (r) return r;
    }
    return a - b; // stable
  };
}

/** Row indices visible under `spec`, in display order. */
export function computeView(table: Table, spec: ViewSpec, t: Translate = EN): number[] {
  const tests = (spec.filters ?? []).filter((f) => f.col >= 0 && f.col < table.headers.length).map((f) => compileFilter(f, t));
  const any = spec.match === "any";
  const q = (spec.search ?? "").trim().toLowerCase();
  const cols = spec.searchCols ?? table.headers.map((_, i) => i);
  const out: number[] = [];
  for (let i = 0; i < table.rows.length; i++) {
    const r = table.rows[i];
    if (tests.length) {
      const ok = any ? tests.some((test) => test(r)) : tests.every((test) => test(r));
      if (!ok) continue;
    }
    if (q) {
      let hit = false;
      for (const c of cols) {
        if ((r[c] ?? "").toLowerCase().includes(q)) {
          hit = true;
          break;
        }
      }
      if (!hit) continue;
    }
    out.push(i);
  }
  if (spec.sort?.length) out.sort(sortComparator(table, spec.sort));
  return out;
}

/** Cycles a header click: none → asc → desc → none. Shift-click adds a secondary key. */
export function nextSort(current: SortKey[], col: number, additive: boolean): SortKey[] {
  const existing = current.find((k) => k.col === col);
  const next: SortKey | null = !existing ? { col, dir: "asc" } : existing.dir === "asc" ? { col, dir: "desc" } : null;
  if (!additive) return next ? [next] : [];
  const rest = current.filter((k) => k.col !== col);
  return next ? (existing ? current.map((k) => (k.col === col ? next : k)) : [...rest, next]) : rest;
}
