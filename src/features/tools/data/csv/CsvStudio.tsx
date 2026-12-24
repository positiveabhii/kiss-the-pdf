"use client";

import { useCallback, useState } from "react";
import { ArrowDownWideNarrow, Filter as FilterIcon, ListPlus, Rows3, TableProperties } from "lucide-react";
import { Notice } from "@/features/tools/core/ui";
import { num } from "@/features/tools/kit/format";
import { cn } from "@/lib/utils";
import { CsvFileBar, CsvOpen, Popover, useCsvSource, type CsvSourceState } from "./CsvSource";
import { DataGrid, type CellEdit } from "./DataGrid";
import { FilterBar } from "./FilterBar";
import { addColumn, deleteColumns, deleteRows, insertRow, moveColumn, renameColumn, reorderRows } from "./ops";
import { ColumnsMenu, ExportMenu, SearchBox, StatusLine, UndoRedo, applyEdits, cellAddress, toolBtn, useTableView, useUndoKeys } from "./parts";
import { useTableHistory } from "./useHistory";
import { AiAssist } from "../../ai-kit/AiAssist";
import { askCsvAction, explainColumnsAction } from "./csv-ai";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

/**
 * CSV Studio: open a CSV and work with it like a lightweight spreadsheet.
 * `panel="filter"` opens with the filter bar showing (the sort & filter page).
 */
export default function CsvStudio({ panel = "" }: { panel?: string }) {
  const src = useCsvSource();
  if (!src.data) {
    return (
      <CsvOpen
        src={src}
        title={panel === "filter" ? msg("Drop a CSV to sort and filter") : msg("Drop a CSV file to open it")}
        hint={msg("Opens instantly, even with hundreds of thousands of rows. Nothing is uploaded: the file is read by your browser.")}
      />
    );
  }
  return <Studio key={`${src.data.fileName}-${src.data.size}-${src.data.delimiter}-${src.data.encoding}-${src.opts.header}`} src={src} panel={panel} />;
}

function Studio({ src, panel }: { src: CsvSourceState; panel: string }) {
  const t = useT();
  const data = src.data!;
  const hist = useTableHistory();
  const [opened, setOpened] = useState<typeof data | null>(null);
  if (opened !== data) {
    setOpened(data);
    hist.reset({ headers: data.headers, rows: data.rows });
  }
  const table = hist.table ?? { headers: data.headers, rows: data.rows };
  const view = useTableView(table);
  const [showFilters, setShowFilters] = useState(panel === "filter");
  const [active, setActive] = useState<{ row: number; col: number } | null>(null);
  const [notice, setNotice] = useState<{ tone: "info" | "error"; text: string } | null>(null);

  const onEdit = useCallback(
    (edits: CellEdit[]) => {
      if (!hist.table) return;
      const label = edits.length === 1 ? t("Edit {cell}", { cell: cellAddress(edits[0].col, edits[0].row) }) : t("Paste {count} cells", { count: edits.length });
      hist.commit(applyEdits(hist.table, edits), label);
    },
    [hist, t]
  );

  useUndoKeys(hist);

  const run = (fn: () => { table: typeof table; label: string; message?: string }) => {
    try {
      const r = fn();
      hist.commit(r.table, r.label);
      setNotice(r.message ? { tone: "info", text: r.message } : null);
    } catch (e) {
      setNotice({ tone: "error", text: e instanceof Error ? e.message : String(e) });
    }
  };

  const activeCol = active?.col ?? -1;
  const activeName = activeCol >= 0 ? table.headers[activeCol] : "";
  const sortedBy = view.sort.map((k) => `${table.headers[k.col]} ${k.dir === "asc" ? "↑" : "↓"}`).join(", ");
  const gridH = showFilters ? "clamp(260px, calc(100dvh - 430px), 900px)" : "clamp(300px, calc(100dvh - 310px), 1000px)";

  return (
    <div className="w-full space-y-2.5 text-left">
      <CsvFileBar src={src} rows={table.rows.length} cols={table.headers.length}>
        <AiAssist title={msg("AI: ask about this CSV")} actions={[askCsvAction(table), explainColumnsAction(table)]} />
        <UndoRedo hist={hist} />
      </CsvFileBar>

      <div className="flex flex-wrap items-center gap-2">
        <SearchBox view={view} />
        <button type="button" onClick={() => setShowFilters((v) => !v)} aria-pressed={showFilters} className={cn(toolBtn, showFilters && "bg-ink text-white hover:bg-ink")}>
          <FilterIcon size={13} /> {t("Filter")}{view.filters.length ? ` (${view.filters.length})` : ""}
        </button>
        <ColumnsMenu table={table} view={view} />
        <Popover label={msg("Edit")} icon={<TableProperties size={13} />}>
          <div className="space-y-1 text-xs">
            <MenuItem
              onClick={() => run(() => ({ table: insertRow(table, active ? active.row + 1 : table.rows.length), label: t("Insert row"), message: active ? t("Inserted a row below row {row}.", { row: active.row + 1 }) : t("Added a row at the end.") }))}
              icon={<ListPlus size={13} />}
            >
              {active ? t("Insert row below row {row}", { row: active.row + 1 }) : t("Add a row at the end")}
            </MenuItem>
            <MenuItem disabled={!active} onClick={() => active && run(() => ({ table: deleteRows(table, [active.row]), label: t("Delete row {row}", { row: active.row + 1 }) }))}>
              {active ? t("Delete row {row}", { row: active.row + 1 }) : t("Delete row")}
            </MenuItem>
            <hr className="my-1 border-ink/15" />
            <MenuItem onClick={() => run(() => ({ table: addColumn(table, t("New column"), activeCol >= 0 ? activeCol + 1 : table.headers.length), label: t("Add column") }))}>
              {activeCol >= 0 ? t('Add column after "{name}"', { name: activeName }) : t("Add a column at the end")}
            </MenuItem>
            {activeCol >= 0 && <RenameField key={activeCol} current={activeName} onRename={(name) => run(() => ({ ...renameColumn(table, activeCol, name, t), label: t("Rename column") }))} />}
            <MenuItem disabled={activeCol <= 0} onClick={() => run(() => ({ table: moveColumn(table, activeCol, activeCol - 1), label: t("Move column left") }))}>
              {t("Move column left")}
            </MenuItem>
            <MenuItem disabled={activeCol < 0 || activeCol >= table.headers.length - 1} onClick={() => run(() => ({ table: moveColumn(table, activeCol, activeCol + 1), label: t("Move column right") }))}>
              {t("Move column right")}
            </MenuItem>
            <MenuItem disabled={activeCol < 0 || table.headers.length < 2} onClick={() => run(() => ({ ...deleteColumns(table, [activeCol], t), label: t("Delete column {name}", { name: activeName }) }))}>
              {activeName ? t('Delete column "{name}"', { name: activeName }) : t("Delete column")}
            </MenuItem>
            <hr className="my-1 border-ink/15" />
            <MenuItem
              disabled={!view.isFiltered || view.order.length === 0}
              onClick={() => {
                const n = view.order.length;
                run(() => ({ table: deleteRows(table, view.order), label: t("Delete {count} filtered rows", { count: n }), message: t("Deleted {count} rows. Undo brings them back.", { count: num(n, 0) }) }));
              }}
            >
              {view.isFiltered ? t("Delete the {count} rows shown", { count: num(view.order.length, 0) }) : t("Delete the rows shown")}
            </MenuItem>
            <MenuItem
              disabled={!view.isFiltered}
              onClick={() => {
                const n = view.order.length;
                const kept = [...view.order].sort((a, b) => a - b);
                run(() => ({ table: reorderRows(table, kept), label: t("Keep filtered rows"), message: t("Kept {count} rows and removed the rest.", { count: num(n, 0) }) }));
                view.setFilters([]);
                view.setSearch("");
              }}
            >
              {t("Keep only the rows shown")}
            </MenuItem>
            <MenuItem
              disabled={!view.sort.length}
              icon={<ArrowDownWideNarrow size={13} />}
              onClick={() => {
                const all = view.isFiltered ? null : view.order;
                if (!all) return setNotice({ tone: "info", text: t("Clear the search and filters first, so no rows are left out of the saved order.") });
                run(() => ({ table: reorderRows(table, all), label: t("Save sort order"), message: t("Rows are now stored in this order.") }));
                view.setSort([]);
              }}
            >
              {t("Save the current sort order")}
            </MenuItem>
          </div>
        </Popover>
        <div className="ml-auto">
          <ExportMenu table={table} view={view} fileName={data.fileName} primary />
        </div>
      </div>

      {showFilters && <FilterBar headers={table.headers} filters={view.filters} onChange={view.setFilters} match={view.match} onMatch={view.setMatch} error={view.error} />}
      {notice && (
        <div className="flex items-start gap-2">
          <div className="flex-1">
            <Notice tone={notice.tone}>{t(notice.text)}</Notice>
          </div>
          <button type="button" onClick={() => setNotice(null)} className="text-xs font-bold text-ink-soft hover:underline">
            {t("Dismiss")}
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border-2 border-ink shadow-chunky-sm">
        <DataGrid
          table={table}
          order={view.order}
          cols={view.cols}
          types={view.types}
          sort={view.sort}
          onSort={view.toggleSort}
          onEdit={onEdit}
          highlight={view.query}
          onActiveChange={setActive}
          style={{ height: gridH }}
          emptyMessage={table.rows.length ? msg("No rows match the search or filters.") : msg("This file has a header but no rows yet. Use Edit › Add a row.")}
          label={t("{file} data", { file: data.fileName })}
        />
      </div>

      <StatusLine>
        <span>
          <Rows3 size={11} className="mr-1 inline" aria-hidden="true" />
          {view.isFiltered ? t("{shown} of {total} rows", { shown: num(view.order.length, 0), total: num(table.rows.length, 0) }) : t("{count} rows", { count: num(table.rows.length, 0) })}
        </span>
        {view.hidden.size > 0 && <span>{t("{count} hidden columns", { count: view.hidden.size })}</span>}
        {sortedBy && <span>{t("Sorted: {columns}", { columns: sortedBy })}</span>}
        {active && (
          <span className="normal-case">
            {cellAddress(view.cols.indexOf(active.col) >= 0 ? active.col : 0, active.row)} · {table.headers[active.col]}
          </span>
        )}
        {hist.steps > 0 && <span>{t("{count} edits · last: {action}", { count: hist.steps, action: t(hist.undoLabel) })}</span>}
        <span className="hidden normal-case lg:inline">{t("Double-click or Enter to edit · Shift-click headers for multi-sort")}</span>
      </StatusLine>
    </div>
  );
}

function MenuItem({ children, onClick, disabled, icon }: { children: React.ReactNode; onClick: () => void; disabled?: boolean; icon?: React.ReactNode }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={(e) => {
        onClick();
        (e.currentTarget.closest("details") as HTMLDetailsElement | null)?.removeAttribute("open");
      }}
      className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left font-bold text-ink hover:bg-butter-soft disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
    >
      {icon}
      {children}
    </button>
  );
}

function RenameField({ current, onRename }: { current: string; onRename: (name: string) => void }) {
  const t = useT();
  const [name, setName] = useState(current);
  return (
    <form
      className="flex items-center gap-1.5 px-2 py-1"
      onSubmit={(e) => {
        e.preventDefault();
        if (name.trim() && name !== current) onRename(name);
      }}
    >
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        aria-label={t("New name for column {name}", { name: current })}
        className="min-w-0 flex-1 rounded-md border-2 border-ink px-2 py-1 text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
      />
      <button type="submit" disabled={!name.trim() || name === current} className="rounded-md border-2 border-ink px-2 py-1 font-bold hover:bg-butter-soft disabled:opacity-40">
        {t("Rename")}
      </button>
    </form>
  );
}
