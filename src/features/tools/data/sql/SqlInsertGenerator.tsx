"use client";

import { useMemo, useState } from "react";
import { Eraser, Plus, Sparkles, X } from "lucide-react";
import { Checkbox, Field, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, DownloadButton, Panel } from "@/features/tools/kit/ui";
import { parseCsv } from "../csv/csv-core";
import { buildTable, DEFAULT_SQL_OPTIONS, DIALECTS, generateSql, sqlTypeName, type ColumnOverride, type Dialect } from "./sql-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

type Grid = { headers: string[]; types: ColumnOverride[]; rows: string[][] };

const SAMPLE: Grid = {
  headers: ["id", "product", "price", "in_stock", "added_on"],
  types: ["auto", "auto", "auto", "auto", "auto"],
  rows: [
    ["1", "Notebook A5", "4.50", "true", "2025-02-10"],
    ["2", "Gel pen (blue)", "1.20", "true", "2025-02-11"],
    ["3", "Desk lamp", "24.99", "false", "2025-03-01"],
  ],
};

const EMPTY: Grid = { headers: ["column_1", "column_2", "column_3"], types: ["auto", "auto", "auto"], rows: [["", "", ""], ["", "", ""], ["", "", ""]] };

const TYPE_OPTIONS: { value: ColumnOverride; label: string }[] = [
  { value: "auto", label: msg("Auto") },
  { value: "text", label: msg("Text") },
  { value: "number", label: msg("Number") },
  { value: "boolean", label: msg("Boolean") },
  { value: "date", label: msg("Date") },
];

const MAX_COLS = 50;

/** A small editable grid → INSERT statements. Paste a block from Excel or Sheets straight into it. */
export default function SqlInsertGenerator() {
  const t = useT();
  const [g, setG] = useState<Grid>(SAMPLE);
  const [dialect, setDialect] = useState<Dialect>("mysql");
  const [table, setTable] = useState("products");
  const [create, setCreate] = useState(false);
  const [single, setSingle] = useState(false);

  const width = g.headers.length;
  const setCell = (r: number, c: number, v: string) => setG((p) => ({ ...p, rows: p.rows.map((row, i) => (i === r ? row.map((x, j) => (j === c ? v : x)) : row)) }));
  const setHeader = (c: number, v: string) => setG((p) => ({ ...p, headers: p.headers.map((h, j) => (j === c ? v : h)) }));
  const setType = (c: number, v: ColumnOverride) => setG((p) => ({ ...p, types: p.types.map((type, j) => (j === c ? v : type)) }));
  const addRow = () => setG((p) => ({ ...p, rows: [...p.rows, Array(p.headers.length).fill("")] }));
  const addCol = () =>
    setG((p) => (p.headers.length >= MAX_COLS ? p : { headers: [...p.headers, `column_${p.headers.length + 1}`], types: [...p.types, "auto"], rows: p.rows.map((r) => [...r, ""]) }));
  const removeRow = (r: number) => setG((p) => ({ ...p, rows: p.rows.length > 1 ? p.rows.filter((_, i) => i !== r) : p.rows }));
  const removeCol = (c: number) =>
    setG((p) =>
      p.headers.length > 1 ? { headers: p.headers.filter((_, j) => j !== c), types: p.types.filter((_, j) => j !== c), rows: p.rows.map((r) => r.filter((_, j) => j !== c)) } : p
    );

  /** Pasting a tab- or comma-separated block fills the grid from the cell it lands in, growing it as needed. */
  const onPaste = (e: React.ClipboardEvent, r: number, c: number) => {
    const text = e.clipboardData.getData("text/plain");
    if (!/[\t\n]/.test(text.replace(/\n$/, ""))) return;
    e.preventDefault();
    const parsed = parseCsv(text.replace(/\r?\n$/, ""), { header: false, delimiter: text.includes("\t") ? "\t" : undefined });
    setG((p) => {
      let block = parsed.rows;
      let at = r;
      const headers = [...p.headers];
      const types = [...p.types];
      const rows = p.rows.map((x) => [...x]);
      if (at < 0) {
        // Pasted into a column name: the first line becomes column names.
        const [head, ...rest] = block;
        head.forEach((h, j) => {
          if (c + j < MAX_COLS) headers[c + j] = h.trim() || `column_${c + j + 1}`;
        });
        block = rest;
        at = 0;
        if (block.length) rows.length = 0;
      }
      const need = Math.min(MAX_COLS, c + Math.max(0, ...block.map((b) => b.length)));
      while (headers.length < need) {
        headers.push(`column_${headers.length + 1}`);
        types.push("auto");
      }
      for (const row of rows) while (row.length < headers.length) row.push("");
      block.forEach((b, i) => {
        while (rows.length <= at + i) rows.push(Array(headers.length).fill(""));
        b.forEach((v, j) => {
          if (c + j < headers.length) rows[at + i][c + j] = v;
        });
      });
      if (!rows.length) rows.push(Array(headers.length).fill(""));
      return { headers, types, rows };
    });
  };

  const { sql, types } = useMemo(() => {
    const filled = g.rows.filter((r) => r.some((v) => v.trim() !== ""));
    const built = buildTable(table, g.headers, filled, { overrides: g.types });
    const out = filled.length || create ? generateSql(built, { ...DEFAULT_SQL_OPTIONS, dialect, createTable: create, batchSize: single ? 1 : 1000, primaryKey: "", notNull: false }) : "";
    return { sql: out, types: built.columns.map((c) => sqlTypeName(c, dialect)) };
  }, [g, table, dialect, create, single]);

  const cellClass = "w-full min-w-[110px] bg-transparent px-2 py-1.5 font-mono text-[12.5px] text-ink focus:bg-butter-soft focus:outline-none";

  return (
    <div className="w-full space-y-3 text-left">
      <div className="flex flex-wrap items-end gap-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
        <SegmentedControl label={msg("Database")} size="sm" value={dialect} onChange={setDialect} options={DIALECTS} />
        <Field label={msg("Table name")} htmlFor="ins-table">
          <TextInput id="ins-table" value={table} onChange={(e) => setTable(e.target.value)} className="w-40 font-mono" spellCheck={false} />
        </Field>
        <div className="flex flex-wrap gap-x-4 gap-y-2 pb-2">
          <Checkbox id="ins-create" label={msg("Include CREATE TABLE")} checked={create} onChange={setCreate} />
          <Checkbox id="ins-single" label={msg("One INSERT per row")} checked={single} onChange={setSingle} />
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <Panel
          title={t("Data · {rows} × {columns}", { rows: g.rows.length, columns: width })}
          bodyClassName="p-0 flex flex-col"
          className="h-[clamp(300px,calc(100dvh-330px),620px)]"
          actions={
            <>
              <button type="button" onClick={() => setG(SAMPLE)} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
                <Sparkles size={13} /> {t("Sample")}
              </button>
              <button type="button" onClick={() => setG(EMPTY)} aria-label={t("Clear grid")} className="rounded-md p-1.5 text-ink hover:bg-butter-soft">
                <Eraser size={14} />
              </button>
            </>
          }
        >
          <div className="kp-scroll min-h-0 flex-1 overflow-auto">
            <table className="border-collapse text-left">
              <thead className="sticky top-0 z-10 bg-butter-soft">
                <tr>
                  <th className="w-8 border-b-2 border-r border-ink/20 border-b-ink" aria-label={t("Row")} />
                  {g.headers.map((h, c) => (
                    <th key={c} scope="col" className="border-b-2 border-r border-ink/20 border-b-ink p-0 align-top">
                      <div className="flex items-center">
                        <input
                          value={h}
                          onChange={(e) => setHeader(c, e.target.value)}
                          onPaste={(e) => onPaste(e, -1, c)}
                          aria-label={t("Column {n} name", { n: c + 1 })}
                          spellCheck={false}
                          className={`${cellClass} font-bold`}
                        />
                        <button type="button" onClick={() => removeCol(c)} disabled={width <= 1} aria-label={t("Remove column {name}", { name: h || c + 1 })} className="mr-1 rounded p-0.5 text-ink-muted hover:bg-coral-soft hover:text-ink disabled:opacity-30">
                          <X size={12} />
                        </button>
                      </div>
                      <div className="flex items-center gap-1 border-t border-ink/15 px-2 py-1">
                        <select
                          value={g.types[c]}
                          onChange={(e) => setType(c, e.target.value as ColumnOverride)}
                          aria-label={t("Column {name} type", { name: h || c + 1 })}
                          className="cursor-pointer rounded border border-ink/30 bg-white px-1 py-0.5 text-[11px] font-semibold text-ink"
                        >
                          {TYPE_OPTIONS.map((o) => (
                            <option key={o.value} value={o.value}>
                              {t(o.label)}
                            </option>
                          ))}
                        </select>
                        <span className="truncate font-mono text-[10px] text-ink-muted">{types[c]}</span>
                      </div>
                    </th>
                  ))}
                  <th className="border-b-2 border-ink px-1">
                    <button type="button" onClick={addCol} disabled={width >= MAX_COLS} aria-label={t("Add column")} className="rounded-md p-1 text-ink hover:bg-butter disabled:opacity-30">
                      <Plus size={14} />
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody>
                {g.rows.map((row, r) => (
                  <tr key={r} className="group border-b border-ink/10 odd:bg-white even:bg-cream/60">
                    <td className="border-r border-ink/20 px-1 text-center font-mono text-[10.5px] text-ink-muted">
                      <span className="group-hover:hidden">{r + 1}</span>
                      <button type="button" onClick={() => removeRow(r)} aria-label={t("Remove row {n}", { n: r + 1 })} className="hidden rounded p-0.5 hover:bg-coral-soft group-hover:inline-flex">
                        <X size={12} />
                      </button>
                    </td>
                    {row.map((v, c) => (
                      <td key={c} className="border-r border-ink/10 p-0">
                        <input value={v} onChange={(e) => setCell(r, c, e.target.value)} onPaste={(e) => onPaste(e, r, c)} aria-label={t("Row {n}, {column}", { n: r + 1, column: g.headers[c] })} spellCheck={false} className={cellClass} />
                      </td>
                    ))}
                    <td />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t-2 border-ink bg-cream px-3 py-2">
            <button type="button" onClick={addRow} className="inline-flex items-center gap-1 rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink shadow-chunky-sm hover:bg-butter-soft">
              <Plus size={13} /> {t("Row")}
            </button>
            <p className="text-[11px] text-ink-muted">{t("Tip: copy cells from Excel or Google Sheets and paste into any cell. Paste into a column name to use the first line as names.")}</p>
          </div>
        </Panel>

        <Panel
          title={`${DIALECTS.find((d) => d.value === dialect)?.label} SQL`}
          bodyClassName="p-0"
          className="h-[clamp(300px,calc(100dvh-330px),620px)]"
          actions={
            <>
              <DownloadButton data={sql} fileName={`${table || "table"}.sql`} mime="application/sql" />
              <CopyButton text={sql} />
            </>
          }
        >
          <pre className="kp-scroll h-full overflow-auto whitespace-pre p-3 font-mono text-[12.5px] leading-relaxed text-ink">{sql || <span className="text-ink-muted">{t("Type values into the grid to see INSERT statements.")}</span>}</pre>
        </Panel>
      </div>
    </div>
  );
}
