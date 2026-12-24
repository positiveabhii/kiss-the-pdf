"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronRight } from "lucide-react";
import { Checkbox, Field, Notice, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { num, pct } from "@/features/tools/kit/format";
import { cn } from "@/lib/utils";
import { isMissing, type Table } from "./csv-core";
import { CsvFileBar, CsvOpen, useCsvSource, type CsvSourceState } from "./CsvSource";
import { DataGrid, type CellEdit } from "./DataGrid";
import {
  changeCase,
  deleteColumns,
  dropEmptyColumns,
  dropEmptyRows,
  dropRowsWithMissing,
  duplicateRows,
  fillMissing,
  findReplace,
  mergeColumns,
  missingSummary,
  moveColumn,
  removeDuplicates,
  renameColumn,
  splitColumn,
  splitValue,
  trimCells,
  type CaseMode,
  type FillMode,
  type OpResult,
} from "./ops";
import { ColumnsMenu, ExportMenu, SearchBox, StatusLine, UndoRedo, applyEdits, cellAddress, toolBtn, useTableView, useUndoKeys } from "./parts";
import { useTableHistory } from "./useHistory";
import { AiAssist } from "../../ai-kit/AiAssist";
import { cleanPlanAction, describeStep, runCleanPlan, type CleanPlan } from "./csv-ai";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";

export type CleanOp = "trim" | "dedupe" | "case" | "replace" | "missing" | "empty" | "split" | "merge" | "columns";

const OPS: { id: CleanOp; label: string; hint: string }[] = [
  { id: "trim", label: msg("Trim spaces"), hint: msg("Leading, trailing and double spaces") },
  { id: "dedupe", label: msg("Remove duplicates"), hint: msg("Whole rows or by key columns") },
  { id: "missing", label: msg("Missing values"), hint: msg("Find, fill or drop blanks") },
  { id: "case", label: msg("Change case"), hint: msg("UPPER, lower, Title, Sentence") },
  { id: "replace", label: msg("Find & replace"), hint: msg("Text or regular expressions") },
  { id: "split", label: msg("Split column"), hint: msg("On a comma, space or pattern") },
  { id: "merge", label: msg("Merge columns"), hint: msg("Join columns with a separator") },
  { id: "empty", label: msg("Empty rows & columns"), hint: msg("Drop rows or columns with no data") },
  { id: "columns", label: msg("Rename & reorder"), hint: msg("Rename, move or delete columns") },
];

const TITLES: Partial<Record<CleanOp, string>> = {
  dedupe: msg("Drop a CSV to remove duplicate rows"),
  missing: msg("Drop a CSV to find missing values"),
  split: msg("Drop a CSV to split a column"),
  merge: msg("Drop a CSV to merge columns"),
};

/** CSV cleaner. `op` opens one operation first (used by the focused pages). */
export default function CsvCleaner({ op = "trim" }: { op?: string }) {
  const src = useCsvSource();
  const initial = (OPS.some((o) => o.id === op) ? op : "trim") as CleanOp;
  if (!src.data) {
    return (
      <CsvOpen
        src={src}
        title={TITLES[initial] ?? msg("Drop a CSV file to clean it")}
        hint={msg("Your file stays on this device. Every cleaning step can be undone, and you download the result when it looks right.")}
      />
    );
  }
  return <Cleaner key={`${src.data.fileName}-${src.data.size}-${src.data.delimiter}-${src.data.encoding}-${src.opts.header}`} src={src} initial={initial} />;
}

function Cleaner({ src, initial }: { src: CsvSourceState; initial: CleanOp }) {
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
  useUndoKeys(hist);
  const [op, setOp] = useState<CleanOp>(initial);
  const [notice, setNotice] = useState<{ tone: "info" | "error"; text: string } | null>(null);
  const [log, setLog] = useState<string[]>([]);
  // Row highlighting / narrowing contributed by the open operation (duplicates, missing values).
  const [focus, setFocus] = useState<{ rows: Set<number>; only: boolean; tone: "dup" | "missing" } | null>(null);
  const [strictMissing, setStrictMissing] = useState(false);

  const apply = useCallback(
    (fn: () => OpResult, label: string) => {
      try {
        const r = fn();
        if (r.changed) {
          hist.commit(r.table, label);
          setLog((l) => [r.message, ...l].slice(0, 30));
        }
        setNotice({ tone: "info", text: r.message });
      } catch (e) {
        setNotice({ tone: "error", text: e instanceof Error ? e.message : String(e) });
      }
    },
    [hist]
  );

  const onEdit = useCallback(
    (edits: CellEdit[]) => hist.table && hist.commit(applyEdits(hist.table, edits), edits.length === 1 ? t("Edit {cell}", { cell: cellAddress(edits[0].col, edits[0].row) }) : t("Paste {count} cells", { count: edits.length })),
    [hist, t]
  );

  const order = useMemo(() => (focus?.only ? view.order.filter((i) => focus.rows.has(i)) : view.order), [view.order, focus]);
  const rowTone = useCallback((r: number) => (focus?.tone === "dup" && focus.rows.has(r) ? "!bg-coral-soft" : undefined), [focus]);
  const cellTone = useCallback(
    (_r: number, _c: number, v: string) => (focus?.tone === "missing" && isMissing(v, strictMissing) ? "bg-butter-soft shadow-[inset_0_0_0_1px_rgba(0,0,0,0.12)]" : undefined),
    [focus, strictMissing]
  );

  const props: OpProps = { table, apply, setFocus, strict: strictMissing, setStrict: setStrictMissing };

  return (
    <div className="w-full space-y-2.5 text-left">
      <CsvFileBar src={src} rows={table.rows.length} cols={table.headers.length}>
        <AiAssist
          title={msg("AI: clean in plain words")}
          actions={[
            {
              ...cleanPlanAction(table, (plan) => {
                if (plan.steps.length) apply(() => runCleanPlan(table, plan.steps, t), t("AI cleaning"));
              }),
              render: (plan: CleanPlan) => (
                <div className="space-y-2 text-sm text-ink">
                  {plan.summary && <p>{plan.summary}</p>}
                  {plan.steps.length ? (
                    <ol className="list-decimal space-y-1 pl-5 text-[13px]">
                      {plan.steps.map((s, i) => (
                        <li key={i}>{describeStep(s, t)}</li>
                      ))}
                    </ol>
                  ) : (
                    <p className="text-ink-muted">{t("No cleaner steps match this request.")}</p>
                  )}
                </div>
              ),
            },
          ]}
        />
        <UndoRedo hist={hist} />
      </CsvFileBar>
      <div className="grid gap-3 lg:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="kp-scroll overflow-auto rounded-xl border-2 border-ink bg-white shadow-chunky-sm lg:max-h-[clamp(340px,calc(100dvh-250px),1060px)]" aria-label={t("Cleaning steps")}>
          <ul>
            {(initial === "trim" ? OPS : [...OPS.filter((o) => o.id === initial), ...OPS.filter((o) => o.id !== initial)]).map((o) => {
              const open = op === o.id;
              return (
                <li key={o.id} className="border-b-2 border-ink/10 last:border-b-0">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => {
                      setOp(open ? ("" as CleanOp) : o.id);
                      setFocus(null);
                      setNotice(null);
                    }}
                    className={cn("flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-butter-soft", open && "bg-cream")}
                  >
                    <ChevronRight size={14} className={cn("shrink-0 transition-transform", open && "rotate-90")} aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-[13px] font-bold text-ink">{t(o.label)}</span>
                      <span className="block truncate text-[11px] text-ink-muted">{t(o.hint)}</span>
                    </span>
                  </button>
                  {open && (
                    <div className="space-y-3 border-t-2 border-ink/10 bg-cream/40 px-3 py-3">
                      {o.id === "trim" && <TrimOp {...props} />}
                      {o.id === "dedupe" && <DedupeOp {...props} />}
                      {o.id === "missing" && <MissingOp {...props} />}
                      {o.id === "case" && <CaseOp {...props} />}
                      {o.id === "replace" && <ReplaceOp {...props} />}
                      {o.id === "split" && <SplitOp {...props} />}
                      {o.id === "merge" && <MergeOp {...props} />}
                      {o.id === "empty" && <EmptyOp {...props} />}
                      {o.id === "columns" && <ColumnsOp {...props} />}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </aside>

        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <SearchBox view={view} />
            <ColumnsMenu table={table} view={view} />
            {focus && focus.rows.size > 0 && (
              <button type="button" aria-pressed={focus.only} onClick={() => setFocus({ ...focus, only: !focus.only })} className={cn(toolBtn, focus.only && "bg-ink text-white hover:bg-ink")}>
                {focus.only ? t("Show all rows") : focus.tone === "dup" ? t("Show only {count} duplicates", { count: num(focus.rows.size, 0) }) : t("Show only {count} rows with blanks", { count: num(focus.rows.size, 0) })}
              </button>
            )}
            <div className="ml-auto">
              <ExportMenu table={table} view={view} fileName={data.fileName.replace(/(\.[^.]+)?$/, "-clean$1")} primary />
            </div>
          </div>
          {notice && <Notice tone={notice.tone}>{t(notice.text)}</Notice>}
          <div className="overflow-hidden rounded-xl border-2 border-ink shadow-chunky-sm">
            <DataGrid
              table={table}
              order={order}
              cols={view.cols}
              types={view.types}
              sort={view.sort}
              onSort={view.toggleSort}
              onEdit={onEdit}
              highlight={view.query}
              rowTone={focus?.tone === "dup" ? rowTone : undefined}
              cellTone={focus?.tone === "missing" ? cellTone : undefined}
              style={{ height: notice ? "clamp(260px, calc(100dvh - 380px), 900px)" : "clamp(280px, calc(100dvh - 320px), 960px)" }}
              label={msg("Data preview")}
            />
          </div>
          <StatusLine>
            <span>{order.length !== table.rows.length ? t("{shown} of {total} rows", { shown: num(order.length, 0), total: num(table.rows.length, 0) }) : t("{count} rows", { count: num(table.rows.length, 0) })}</span>
            <span>{t("{count} columns", { count: table.headers.length })}</span>
            {log.length > 0 && <span className="normal-case">{t("{count} steps · last: {action}", { count: log.length, action: log[0] })}</span>}
          </StatusLine>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- operation panels

type OpProps = {
  table: Table;
  apply: (fn: () => OpResult, label: string) => void;
  setFocus: (f: { rows: Set<number>; only: boolean; tone: "dup" | "missing" } | null) => void;
  strict: boolean;
  setStrict: (v: boolean) => void;
};

const applyBtn =
  "inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-ink bg-violet px-3 py-2 font-display text-sm font-bold text-white shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:cursor-not-allowed disabled:opacity-40";

/** Multi-select list of columns. An empty selection is shown as "All columns". */
function ColumnPicker({ headers, value, onChange, label = msg("Columns"), allLabel = msg("All columns") }: { headers: string[]; value: number[]; onChange: (v: number[]) => void; label?: string; allLabel?: string }) {
  const t = useT();
  const set = new Set(value);
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1 flex w-full items-center justify-between font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">
        {t(label)}
        <button type="button" onClick={() => onChange([])} className="font-sans text-[11px] normal-case tracking-normal text-ink underline-offset-2 hover:underline">
          {t(allLabel)}
        </button>
      </legend>
      <div className="kp-scroll max-h-[132px] space-y-0.5 overflow-auto rounded-lg border-2 border-ink bg-white p-1.5">
        {headers.map((h, i) => (
          <label key={i} className="flex cursor-pointer items-center gap-2 rounded px-1 text-xs text-ink hover:bg-cream">
            <input
              type="checkbox"
              className="accent-violet"
              checked={value.length === 0 || set.has(i)}
              onChange={(e) => {
                const base = value.length === 0 ? headers.map((_, k) => k) : value;
                const next = e.target.checked ? [...base, i] : base.filter((x) => x !== i);
                onChange(next.length === headers.length ? [] : next.sort((a, b) => a - b));
              }}
            />
            <span className="truncate">{h}</span>
          </label>
        ))}
      </div>
      <p className="mt-1 text-[11px] text-ink-muted">{value.length === 0 ? t("Using every column.") : t("{count} of {total} selected.", { count: value.length, total: headers.length })}</p>
    </fieldset>
  );
}

function ColumnSelect({ headers, value, onChange, id, label }: { headers: string[]; value: number; onChange: (v: number) => void; id: string; label: string }) {
  return (
    <Field label={label} htmlFor={id}>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full rounded-lg border-2 border-ink bg-white px-2 py-1.5 text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
      >
        {headers.map((h, i) => (
          <option key={i} value={i}>
            {h}
          </option>
        ))}
      </select>
    </Field>
  );
}

function TrimOp({ table, apply }: OpProps) {
  const t = useT();
  const [cols, setCols] = useState<number[]>([]);
  const [collapse, setCollapse] = useState(true);
  return (
    <>
      <ColumnPicker headers={table.headers} value={cols} onChange={setCols} />
      <Checkbox id="trim-collapse" label={msg("Collapse inner spaces (a  b → a b)")} checked={collapse} onChange={setCollapse} />
      <button type="button" className={applyBtn} onClick={() => apply(() => trimCells(table, cols, collapse, t), t("Trim spaces"))}>
        {t("Trim spaces")}
      </button>
    </>
  );
}

function DedupeOp({ table, apply, setFocus }: OpProps) {
  const t = useT();
  const [cols, setCols] = useState<number[]>([]);
  const [ignoreCase, setIgnoreCase] = useState(true);
  const [trim, setTrim] = useState(true);
  const [keep, setKeep] = useState<"first" | "last">("first");
  const opts = useMemo(() => ({ cols, ignoreCase, trim, keep }), [cols, ignoreCase, trim, keep]);
  const found = useMemo(() => duplicateRows(table, opts), [table, opts]);
  useEffect(() => setFocus(found.duplicates.size ? { rows: found.duplicates, only: false, tone: "dup" } : null), [found, setFocus]);
  return (
    <>
      <ColumnPicker headers={table.headers} value={cols} onChange={setCols} label={msg("Compare columns")} allLabel={msg("Whole row")} />
      <Checkbox id="dd-case" label={msg("Ignore upper/lower case")} checked={ignoreCase} onChange={setIgnoreCase} />
      <Checkbox id="dd-trim" label={msg("Ignore surrounding spaces")} checked={trim} onChange={setTrim} />
      <SegmentedControl
        label={msg("Keep")}
        size="sm"
        value={keep}
        onChange={setKeep}
        options={[
          { value: "first", label: msg("First copy") },
          { value: "last", label: msg("Last copy") },
        ]}
      />
      <p className="rounded-lg border-2 border-ink bg-white px-2.5 py-2 text-xs text-ink" aria-live="polite">
        {found.duplicates.size ? (
          rich(t("Duplicate rows: <b>{count}</b> (groups: {groups}), highlighted in the table.", { count: num(found.duplicates.size, 0), groups: num(found.groups, 0) }), { b: (c) => <b>{c}</b> })
        ) : (
          t("No duplicates with these settings.")
        )}
      </p>
      <button type="button" disabled={!found.duplicates.size} className={applyBtn} onClick={() => apply(() => removeDuplicates(table, opts, t), t("Remove duplicates"))}>
        {found.duplicates.size ? t("Remove {count} duplicates", { count: num(found.duplicates.size, 0) }) : t("Remove duplicates")}
      </button>
    </>
  );
}

function MissingOp({ table, apply, setFocus, strict, setStrict }: OpProps) {
  const t = useT();
  const summary = useMemo(() => missingSummary(table, strict), [table, strict]);
  const rows = useMemo(() => {
    const s = new Set<number>();
    table.rows.forEach((r, i) => {
      if (r.some((v) => isMissing(v, strict))) s.add(i);
    });
    return s;
  }, [table, strict]);
  useEffect(() => setFocus({ rows, only: false, tone: "missing" }), [rows, setFocus]);
  const [cols, setCols] = useState<number[]>([]);
  const [mode, setMode] = useState<FillMode>("value");
  const [value, setValue] = useState("");
  const total = summary.reduce((s, m) => s + m.missing, 0);
  const cells = table.rows.length * table.headers.length || 1;
  return (
    <>
      <p className="rounded-lg border-2 border-ink bg-white px-2.5 py-2 text-xs text-ink" aria-live="polite">
        {rich(t("Missing cells: <b>{cells}</b> ({percent}), in <r>{rows}</r> row(s), highlighted in yellow.", { cells: num(total, 0), percent: pct(total / cells, 1), rows: num(rows.size, 0) }), { b: (c) => <b>{c}</b>, r: (c) => <b>{c}</b> })}
      </p>
      <ul className="kp-scroll max-h-[160px] space-y-1 overflow-auto" aria-label={t("Missing values per column")}>
        {[...summary].sort((a, b) => b.missing - a.missing || a.col - b.col).map((m) => (
          <li key={m.col}>
            <button
              type="button"
              onClick={() => setCols(cols.length === 1 && cols[0] === m.col ? [] : [m.col])}
              aria-pressed={cols.length === 1 && cols[0] === m.col}
              className={cn("w-full rounded-md px-1.5 py-1 text-left hover:bg-white", cols.length === 1 && cols[0] === m.col && "bg-white ring-2 ring-violet")}
            >
              <span className="flex items-baseline justify-between gap-2 text-xs">
                <span className="truncate font-bold text-ink">{m.name}</span>
                <span className="shrink-0 font-mono text-[11px] text-ink-soft">
                  {num(m.missing, 0)} · {pct(m.pct, 0)}
                </span>
              </span>
              <span className="mt-0.5 block h-1.5 overflow-hidden rounded-full bg-ink/10">
                <span className={cn("block h-full", m.pct > 0.5 ? "bg-coral" : m.pct > 0 ? "bg-butter" : "bg-mint")} style={{ width: `${Math.max(m.missing ? 3 : 0, m.pct * 100)}%` }} />
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Checkbox id="miss-strict" label={msg("Blank cells only (treat NULL, N/A, - as values)")} checked={strict} onChange={setStrict} />
      <ColumnPicker headers={table.headers} value={cols} onChange={setCols} label={msg("Apply to")} />
      <Field label={msg("Fill with")} htmlFor="miss-mode">
        <select
          id="miss-mode"
          value={mode}
          onChange={(e) => setMode(e.target.value as FillMode)}
          className="w-full rounded-lg border-2 border-ink bg-white px-2 py-1.5 text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
        >
          <option value="value">{t("A fixed value")}</option>
          <option value="mean">{t("Column mean (numbers)")}</option>
          <option value="median">{t("Column median (numbers)")}</option>
          <option value="mode">{t("Most common value")}</option>
          <option value="previous">{t("Value above (fill down)")}</option>
          <option value="next">{t("Value below (fill up)")}</option>
        </select>
      </Field>
      {mode === "value" && <TextInput aria-label={t("Fill value")} value={value} onChange={(e) => setValue(e.target.value)} placeholder={t("e.g. 0 or Unknown")} />}
      <button type="button" disabled={!total} className={applyBtn} onClick={() => apply(() => fillMissing(table, cols, mode, value, strict, t), t("Fill missing values"))}>
        {t("Fill missing values")}
      </button>
      <button
        type="button"
        disabled={!total}
        className={cn(toolBtn, "w-full justify-center py-1.5")}
        onClick={() => apply(() => dropRowsWithMissing(table, cols, strict, t), t("Drop rows with missing values"))}
      >
        {cols.length ? t("Delete rows with a missing value in the selected columns") : t("Delete rows with a missing value")}
      </button>
    </>
  );
}

function CaseOp({ table, apply }: OpProps) {
  const t = useT();
  const [cols, setCols] = useState<number[]>([]);
  const [mode, setMode] = useState<CaseMode>("title");
  return (
    <>
      <ColumnPicker headers={table.headers} value={cols} onChange={setCols} />
      <SegmentedControl
        label={msg("Case")}
        size="sm"
        value={mode}
        onChange={setMode}
        options={[
          { value: "upper", label: "UPPER" },
          { value: "lower", label: "lower" },
          { value: "title", label: msg("Title") },
          { value: "sentence", label: msg("Sentence") },
        ]}
      />
      <button type="button" className={applyBtn} onClick={() => apply(() => changeCase(table, cols, mode, t), t("Change case"))}>
        {t("Change case")}
      </button>
    </>
  );
}

function ReplaceOp({ table, apply }: OpProps) {
  const t = useT();
  const [cols, setCols] = useState<number[]>([]);
  const [find, setFind] = useState("");
  const [rep, setRep] = useState("");
  const [regex, setRegex] = useState(false);
  const [matchCase, setMatchCase] = useState(false);
  const [wholeCell, setWholeCell] = useState(false);
  return (
    <>
      <Field label={msg("Find")} htmlFor="fr-find">
        <TextInput id="fr-find" value={find} onChange={(e) => setFind(e.target.value)} placeholder={regex ? t("e.g. {pattern}", { pattern: "\\s*\\(.*\\)" }) : t("Text to find")} className="font-mono" />
      </Field>
      <Field label={msg("Replace with")} htmlFor="fr-rep" hint={regex ? msg("Use $1, $2 for captured groups.") : msg("Leave empty to delete the matches.")}>
        <TextInput id="fr-rep" value={rep} onChange={(e) => setRep(e.target.value)} className="font-mono" />
      </Field>
      <div className="flex flex-col gap-1.5">
        <Checkbox id="fr-case" label={msg("Match case")} checked={matchCase} onChange={setMatchCase} />
        <Checkbox id="fr-whole" label={msg("Whole cell only")} checked={wholeCell} onChange={setWholeCell} />
        <Checkbox id="fr-regex" label={msg("Regular expression")} checked={regex} onChange={setRegex} />
      </div>
      <ColumnPicker headers={table.headers} value={cols} onChange={setCols} label={msg("Look in")} />
      <button type="button" disabled={!find && !wholeCell} className={applyBtn} onClick={() => apply(() => findReplace(table, cols, find, rep, { regex, matchCase, wholeCell }, t), t("Find and replace"))}>
        {t("Replace all")}
      </button>
    </>
  );
}

function SplitOp({ table, apply }: OpProps) {
  const t = useT();
  const [col, setCol] = useState(0);
  const [sepKind, setSepKind] = useState(",");
  const [custom, setCustom] = useState("");
  const [limit, setLimit] = useState(0);
  const [names, setNames] = useState("");
  const [keep, setKeep] = useState(false);
  const regex = sepKind === "ws";
  const separator = sepKind === "custom" ? custom : sepKind === "ws" ? "\\s+" : sepKind;
  const o = { separator, regex, limit, keepOriginal: keep, names: names.split(",").map((s) => s.trim()).filter(Boolean) };
  const preview = table.rows.slice(0, 3).map((r) => {
    try {
      return splitValue(r[col] ?? "", o);
    } catch {
      return [];
    }
  });
  return (
    <>
      <ColumnSelect headers={table.headers} value={Math.min(col, table.headers.length - 1)} onChange={setCol} id="sp-col" label={msg("Column to split")} />
      <Field label={msg("Split on")} htmlFor="sp-sep">
        <select
          id="sp-sep"
          value={sepKind}
          onChange={(e) => setSepKind(e.target.value)}
          className="w-full rounded-lg border-2 border-ink bg-white px-2 py-1.5 text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
        >
          <option value=",">{t("Comma ,")}</option>
          <option value=" ">{t("Space")}</option>
          <option value="ws">{t("Any spaces (one or more)")}</option>
          <option value=";">{t("Semicolon ;")}</option>
          <option value="|">{t("Pipe |")}</option>
          <option value="-">{t("Hyphen -")}</option>
          <option value="/">{t("Slash /")}</option>
          <option value="@">{t("At sign @ (emails)")}</option>
          <option value="custom">{t("Other text…")}</option>
        </select>
      </Field>
      {sepKind === "custom" && <TextInput aria-label={t("Custom separator")} value={custom} onChange={(e) => setCustom(e.target.value)} placeholder={t("Separator")} className="font-mono" />}
      <Field label={msg("Max parts")} htmlFor="sp-limit" hint={msg("0 = as many as needed. 2 puts everything after the first separator in part 2.")}>
        <input
          id="sp-limit"
          type="number"
          min={0}
          max={50}
          value={limit}
          onChange={(e) => setLimit(Math.max(0, Math.min(50, Number(e.target.value) || 0)))}
          className="w-24 rounded-lg border-2 border-ink bg-white px-2 py-1.5 font-mono text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
        />
      </Field>
      <Field label={msg("New column names")} htmlFor="sp-names" hint={msg("Comma-separated, optional. e.g. first, last")}>
        <TextInput id="sp-names" value={names} onChange={(e) => setNames(e.target.value)} placeholder={`${table.headers[col]} 1, ${table.headers[col]} 2`} />
      </Field>
      <Checkbox id="sp-keep" label={msg("Keep the original column")} checked={keep} onChange={setKeep} />
      <Preview rows={preview.map((p, i) => ({ from: table.rows[i]?.[col] ?? "", to: p }))} />
      <button type="button" disabled={!separator} className={applyBtn} onClick={() => apply(() => splitColumn(table, col, o, t), t("Split column"))}>
        {t("Split column")}
      </button>
    </>
  );
}

function MergeOp({ table, apply }: OpProps) {
  const t = useT();
  const [cols, setCols] = useState<number[]>([]);
  const [sep, setSep] = useState(" ");
  const [name, setName] = useState("");
  const [keep, setKeep] = useState(false);
  const [skipEmpty, setSkipEmpty] = useState(true);
  const o = { separator: sep.replace(/\\t/g, "\t"), name, keepOriginals: keep, skipEmpty };
  const preview = table.rows.slice(0, 3).map((r) => ({
    from: cols.map((c) => r[c] ?? "").join(" | "),
    to: [
      cols
        .map((c) => r[c] ?? "")
        .filter((v) => !skipEmpty || v.trim() !== "")
        .join(o.separator),
    ],
  }));
  return (
    <>
      <fieldset>
        <legend className="mb-1 font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t("Columns, in order")}</legend>
        <div className="kp-scroll max-h-[132px] space-y-0.5 overflow-auto rounded-lg border-2 border-ink bg-white p-1.5">
          {table.headers.map((h, i) => {
            const at = cols.indexOf(i);
            return (
              <label key={i} className="flex cursor-pointer items-center gap-2 rounded px-1 text-xs text-ink hover:bg-cream">
                <input type="checkbox" className="accent-violet" checked={at >= 0} onChange={(e) => setCols(e.target.checked ? [...cols, i] : cols.filter((x) => x !== i))} />
                <span className="min-w-0 flex-1 truncate">{h}</span>
                {at >= 0 && <span className="rounded bg-violet px-1.5 font-mono text-[10px] font-bold text-white">{at + 1}</span>}
              </label>
            );
          })}
        </div>
        <p className="mt-1 text-[11px] text-ink-muted">{t("Tick columns in the order you want them joined.")}</p>
      </fieldset>
      <Field label={msg("Separator")} htmlFor="mg-sep" hint={msg("Type \\t for a tab. Leave empty to join directly.")}>
        <TextInput id="mg-sep" value={sep} onChange={(e) => setSep(e.target.value)} className="font-mono" />
      </Field>
      <Field label={msg("New column name")} htmlFor="mg-name">
        <TextInput id="mg-name" value={name} onChange={(e) => setName(e.target.value)} placeholder={cols.map((c) => table.headers[c]).join(" ") || t("Merged")} />
      </Field>
      <Checkbox id="mg-skip" label={msg("Skip empty cells (no double separators)")} checked={skipEmpty} onChange={setSkipEmpty} />
      <Checkbox id="mg-keep" label={msg("Keep the original columns")} checked={keep} onChange={setKeep} />
      {cols.length >= 2 && <Preview rows={preview} />}
      <button type="button" disabled={cols.length < 2} className={applyBtn} onClick={() => apply(() => mergeColumns(table, cols, o, t), t("Merge columns"))}>
        {cols.length >= 2 ? t("Merge {count} columns", { count: cols.length }) : t("Merge columns")}
      </button>
    </>
  );
}

function EmptyOp({ table, apply, strict, setStrict }: OpProps) {
  const t = useT();
  const emptyRows = useMemo(() => table.rows.filter((r) => r.every((v) => isMissing(v, strict))).length, [table, strict]);
  const emptyCols = useMemo(() => table.headers.filter((_, c) => table.rows.every((r) => isMissing(r[c], strict))).length, [table, strict]);
  return (
    <>
      <Checkbox id="em-strict" label={msg("Blank cells only (treat NULL, N/A, - as values)")} checked={strict} onChange={setStrict} />
      <button type="button" disabled={!emptyRows} className={applyBtn} onClick={() => apply(() => dropEmptyRows(table, strict, t), t("Drop empty rows"))}>
        {emptyRows === 1 ? t("Remove 1 empty row") : t("Remove {count} empty rows", { count: num(emptyRows, 0) })}
      </button>
      <button type="button" disabled={!emptyCols} className={applyBtn} onClick={() => apply(() => dropEmptyColumns(table, strict, t), t("Drop empty columns"))}>
        {emptyCols === 1 ? t("Remove 1 empty column") : t("Remove {count} empty columns", { count: num(emptyCols, 0) })}
      </button>
    </>
  );
}

function ColumnsOp({ table, apply }: OpProps) {
  const t = useT();
  const [col, setCol] = useState(0);
  const c = Math.min(col, table.headers.length - 1);
  const [name, setName] = useState(table.headers[c] ?? "");
  const [forCol, setForCol] = useState(c);
  if (forCol !== c) {
    setForCol(c);
    setName(table.headers[c] ?? "");
  }
  return (
    <>
      <ColumnSelect headers={table.headers} value={c} onChange={setCol} id="co-col" label={msg("Column")} />
      <form
        className="flex items-end gap-1.5"
        onSubmit={(e) => {
          e.preventDefault();
          apply(() => renameColumn(table, c, name, t), t("Rename column"));
        }}
      >
        <Field label={msg("Rename to")} htmlFor="co-name">
          <TextInput id="co-name" value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <button type="submit" className={toolBtn} disabled={!name.trim() || name === table.headers[c]}>
          {t("Rename")}
        </button>
      </form>
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          className={toolBtn}
          disabled={c === 0}
          onClick={() => {
            apply(() => ({ table: moveColumn(table, c, c - 1), changed: 1, message: t('Moved "{name}" left.', { name: table.headers[c] }) }), t("Move column"));
            setCol(c - 1);
          }}
        >
          {t("Move left")}
        </button>
        <button
          type="button"
          className={toolBtn}
          disabled={c >= table.headers.length - 1}
          onClick={() => {
            apply(() => ({ table: moveColumn(table, c, c + 1), changed: 1, message: t('Moved "{name}" right.', { name: table.headers[c] }) }), t("Move column"));
            setCol(c + 1);
          }}
        >
          {t("Move right")}
        </button>
        <button type="button" className={cn(toolBtn, "hover:bg-coral-soft")} disabled={table.headers.length < 2} onClick={() => apply(() => deleteColumns(table, [c], t), t("Delete column"))}>
          {t("Delete column")}
        </button>
      </div>
    </>
  );
}

function Preview({ rows }: { rows: { from: string; to: string[] }[] }) {
  const t = useT();
  if (!rows.length) return null;
  return (
    <div className="space-y-1 rounded-lg border-2 border-dashed border-ink/40 bg-white p-2">
      <p className="font-display text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t("Preview")}</p>
      {rows.map((r, i) => (
        <div key={i} className="min-w-0 text-[11.5px]">
          <p className="truncate font-mono text-ink-muted">{r.from || t("(empty)")}</p>
          <p className="flex flex-wrap gap-1">
            {r.to.map((p, j) => (
              <span key={j} className="max-w-full truncate rounded border border-ink/30 bg-mint-soft px-1 font-mono text-ink">
                {p || "∅"}
              </span>
            ))}
          </p>
        </div>
      ))}
    </div>
  );
}
