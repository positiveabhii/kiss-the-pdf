"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { Columns3, Download, Redo2, Search, Undo2, X } from "lucide-react";
import { CopyButton, downloadFile } from "@/features/tools/kit/ui";
import { num } from "@/features/tools/kit/format";
import { cn } from "@/lib/utils";
import { inferTableTypes, swapExt, type ColumnType, type Table } from "./csv-core";
import { EXPORT_FORMATS, exportTable, type ExportFormat } from "./export";
import { Popover } from "./CsvSource";
import { TYPE_BADGE } from "./DataGrid";
import { computeView, nextSort, type Filter, type SortKey } from "./view";
import type { useTableHistory } from "./useHistory";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

/** Search, filters, sort and hidden columns over a table, with the resulting row order. */
export function useTableView(table: Table | null) {
  const t = useT();
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Filter[]>([]);
  const [match, setMatch] = useState<"all" | "any">("all");
  const [sort, setSort] = useState<SortKey[]>([]);
  const [hidden, setHidden] = useState<Set<number>>(new Set());
  const [width, setWidth] = useState(table?.headers.length ?? 0);

  // Column indices change when columns are added or removed: start the view over.
  const w = table?.headers.length ?? 0;
  if (w !== width) {
    setWidth(w);
    setFilters([]);
    setSort([]);
    setHidden(new Set());
  }

  const q = useDeferredValue(search);
  const types: ColumnType[] = useMemo(() => (table ? inferTableTypes(table) : []), [table]);
  const cols = useMemo(() => (table ? table.headers.map((_, i) => i).filter((i) => !hidden.has(i)) : []), [table, hidden]);
  const activeFilters = useMemo(() => filters.filter((f) => f.op === "empty" || f.op === "not_empty" || f.value !== ""), [filters]);
  const { order, error } = useMemo(() => {
    if (!table) return { order: [] as number[], error: null };
    try {
      return { order: computeView(table, { filters: activeFilters, match, search: q, searchCols: cols, sort }, t), error: null };
    } catch (e) {
      return { order: computeView(table, { search: q, searchCols: cols, sort }), error: e instanceof Error ? e.message : String(e) };
    }
  }, [table, activeFilters, match, q, cols, sort, t]);

  const isFiltered = activeFilters.length > 0 || q.trim() !== "";
  return {
    search,
    setSearch,
    query: q,
    filters,
    setFilters,
    match,
    setMatch,
    sort,
    setSort,
    toggleSort: (col: number, additive: boolean) => setSort((s) => nextSort(s, col, additive)),
    hidden,
    setHidden,
    types,
    cols,
    order,
    error,
    isFiltered,
    reset: () => {
      setSearch("");
      setFilters([]);
      setSort([]);
      setHidden(new Set());
    },
  };
}

export type TableView = ReturnType<typeof useTableView>;

export const toolBtn =
  "inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px hover:bg-butter-soft active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-x-0 disabled:hover:translate-y-0";

export function SearchBox({ view, className }: { view: TableView; className?: string }) {
  const t = useT();
  return (
    <div className={cn("relative min-w-[150px] flex-1 sm:max-w-[260px]", className)}>
      <Search size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
      <input
        type="search"
        value={view.search}
        onChange={(e) => view.setSearch(e.target.value)}
        placeholder={t("Search all cells")}
        aria-label={t("Search all cells")}
        className="w-full rounded-lg border-2 border-ink bg-white py-1 pl-8 pr-7 text-xs text-ink placeholder:text-ink-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
      />
      {view.search && (
        <button type="button" aria-label={t("Clear search")} onClick={() => view.setSearch("")} className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-ink-muted hover:text-ink">
          <X size={13} />
        </button>
      )}
    </div>
  );
}

export function UndoRedo({ hist }: { hist: ReturnType<typeof useTableHistory> }) {
  const t = useT();
  return (
    <div className="flex items-center gap-1">
      <button type="button" onClick={hist.undo} disabled={!hist.canUndo} className={toolBtn} aria-label={hist.canUndo ? t("Undo: {action}", { action: t(hist.undoLabel) }) : t("Undo")} title={hist.canUndo ? t("Undo: {action} (Ctrl+Z)", { action: t(hist.undoLabel) }) : t("Nothing to undo")}>
        <Undo2 size={13} /> <span className="hidden sm:inline">{t("Undo")}</span>
      </button>
      <button type="button" onClick={hist.redo} disabled={!hist.canRedo} className={toolBtn} aria-label={hist.canRedo ? t("Redo: {action}", { action: t(hist.redoLabel) }) : t("Redo")} title={hist.canRedo ? t("Redo: {action} (Ctrl+Shift+Z)", { action: t(hist.redoLabel) }) : t("Nothing to redo")}>
        <Redo2 size={13} />
      </button>
    </div>
  );
}

/** Show/hide columns. */
export function ColumnsMenu({ table, view }: { table: Table; view: TableView }) {
  const t = useT();
  const [q, setQ] = useState("");
  const hiddenCount = view.hidden.size;
  const list = table.headers.map((h, i) => ({ h, i })).filter((x) => x.h.toLowerCase().includes(q.toLowerCase()));
  return (
    <Popover label={hiddenCount ? t("Columns ({count} hidden)", { count: hiddenCount }) : msg("Columns")} icon={<Columns3 size={13} />}>
      <div className="space-y-2">
        {table.headers.length > 8 && (
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Find a column")} aria-label={t("Find a column")} className="w-full rounded-lg border-2 border-ink px-2 py-1 text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-violet" />
        )}
        <div className="flex gap-3 text-xs font-bold">
          <button type="button" className="underline-offset-2 hover:underline" onClick={() => view.setHidden(new Set())}>
            {t("Show all")}
          </button>
          <button type="button" className="underline-offset-2 hover:underline" onClick={() => view.setHidden(new Set(table.headers.map((_, i) => i).slice(1)))}>
            {t("Hide all but first")}
          </button>
        </div>
        <ul className="kp-scroll max-h-64 space-y-0.5 overflow-auto">
          {list.map(({ h, i }) => (
            <li key={i}>
              <label className="flex cursor-pointer items-center gap-2 rounded px-1 py-0.5 text-xs text-ink hover:bg-cream">
                <input
                  type="checkbox"
                  className="accent-violet"
                  checked={!view.hidden.has(i)}
                  onChange={(e) => {
                    const next = new Set(view.hidden);
                    if (e.target.checked) next.delete(i);
                    else next.add(i);
                    view.setHidden(next);
                  }}
                />
                <span className={cn("rounded border border-ink/30 px-1 font-mono text-[9.5px] font-bold", TYPE_BADGE[view.types[i] ?? "string"].tone)}>{t(TYPE_BADGE[view.types[i] ?? "string"].label)}</span>
                <span className="truncate">{h}</span>
              </label>
            </li>
          ))}
        </ul>
      </div>
    </Popover>
  );
}

/** Download or copy the table (visible rows/columns or everything) as CSV, TSV or JSON. */
export function ExportMenu({ table, view, fileName, primary }: { table: Table; view: TableView; fileName: string; primary?: boolean }) {
  const t = useT();
  const [scope, setScope] = useState<"view" | "all">("view");
  const narrowed = view.isFiltered || view.hidden.size > 0 || view.sort.length > 0;
  const rows = scope === "view" ? view.order : table.rows.map((_, i) => i);
  const cols = scope === "view" ? view.cols : table.headers.map((_, i) => i);
  const make = (f: ExportFormat) => exportTable(table, rows, cols, f);
  return (
    <Popover
      label={msg("Export")}
      icon={<Download size={13} />}
      align="right"
      className={primary ? "[&>summary]:bg-violet [&>summary]:text-white [&>summary]:hover:bg-violet" : undefined}
    >
      <div className="space-y-3">
        {narrowed && (
          <fieldset className="space-y-1 text-xs text-ink">
            <legend className="mb-1 font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t("What to export")}</legend>
            <label className="flex items-center gap-2">
              <input type="radio" name="export-scope" className="accent-violet" checked={scope === "view"} onChange={() => setScope("view")} />
              {t("What you see: {rows} rows, {columns} columns", { rows: num(view.order.length, 0), columns: view.cols.length })}{view.sort.length ? t(", sorted") : ""}
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" name="export-scope" className="accent-violet" checked={scope === "all"} onChange={() => setScope("all")} />
              {t("Everything: {rows} rows, {columns} columns", { rows: num(table.rows.length, 0), columns: table.headers.length })}
            </label>
          </fieldset>
        )}
        <ul className="space-y-1">
          {EXPORT_FORMATS.map((f) => (
            <li key={f.value} className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => downloadFile(make(f.value), swapExt(fileName, f.ext), f.mime)}
                className="flex flex-1 items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs font-bold text-ink hover:bg-butter-soft"
              >
                <Download size={13} /> {t(f.label)}
              </button>
              {f.value !== "csv-excel" && rows.length <= 50000 && <CopyButton size="icon" label={t("Copy as {format}", { format: t(f.label) })} text={() => make(f.value)} />}
            </li>
          ))}
        </ul>
        <p className="text-[11px] text-ink-muted">{t("Files are created on your device. JSON numbers and true/false are typed per column; IDs with leading zeros stay text.")}</p>
      </div>
    </Popover>
  );
}

/** Applies a batch of cell edits, copying only the touched rows. */
export function applyEdits(table: Table, edits: { row: number; col: number; value: string }[]): Table {
  const rows = table.rows.slice();
  const copied = new Set<number>();
  for (const e of edits) {
    if (!copied.has(e.row)) {
      rows[e.row] = rows[e.row].slice();
      copied.add(e.row);
    }
    rows[e.row][e.col] = e.value;
  }
  return { headers: table.headers, rows };
}

/** "B12" style address for a 0-based column/row. */
export function cellAddress(col: number, row: number): string {
  let s = "";
  let n = col + 1;
  while (n > 0) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
  }
  return `${s}${row + 1}`;
}

export function StatusLine({ children }: { children: React.ReactNode }) {
  return <p className="flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted">{children}</p>;
}

/** Ctrl/Cmd+Z undoes and Ctrl/Cmd+Shift+Z (or Ctrl+Y) redoes, except while typing in a field. */
export function useUndoKeys(hist: ReturnType<typeof useTableHistory>) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, select, [contenteditable]")) return;
      if (!(e.metaKey || e.ctrlKey)) return;
      const k = e.key.toLowerCase();
      if (k === "z" && !e.shiftKey) {
        e.preventDefault();
        hist.undo();
      } else if ((k === "z" && e.shiftKey) || k === "y") {
        e.preventDefault();
        hist.redo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hist]);
}
