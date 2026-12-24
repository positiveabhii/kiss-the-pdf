"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import { Notice } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { num, pct } from "@/features/tools/kit/format";
import { DownloadButton, Panel, StatGrid } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { isMissing, serializeRows, swapExt, toNumber, type Table } from "./csv-core";
import { CsvFileBar, CsvOpen, useCsvSource, type CsvSourceState } from "./CsvSource";
import { TYPE_BADGE } from "./DataGrid";
import { duplicateRows } from "./ops";
import { correlation, profileColumn, type ColumnProfile } from "./profile";
import { AiAssist } from "../../ai-kit/AiAssist";
import { explainProfileAction } from "./csv-ai";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";

const TYPE_NAME: Record<string, string> = { integer: msg("Whole numbers"), number: msg("Numbers"), boolean: msg("True / false"), date: msg("Dates"), string: msg("Text"), empty: msg("Empty") };

/** Column-by-column profile of a CSV. */
export default function CsvAnalyzer() {
  const src = useCsvSource();
  if (!src.data) return <CsvOpen src={src} title={msg("Drop a CSV file to analyze it")} hint={msg("Every column is profiled in your browser: types, blanks, unique values, statistics, histograms and outliers.")} />;
  return <Analyzer key={`${src.data.fileName}-${src.data.size}-${src.data.delimiter}-${src.data.encoding}-${src.opts.header}`} src={src} />;
}

function fmt(x: number | undefined, d = 2) {
  return x === undefined || !Number.isFinite(x) ? "—" : num(x, Math.abs(x) >= 1000 ? 1 : d);
}

function Analyzer({ src }: { src: CsvSourceState }) {
  const t = useT();
  const data = src.data!;
  const table: Table = useMemo(() => ({ headers: data.headers, rows: data.rows }), [data]);
  const [profiles, setProfiles] = useState<ColumnProfile[]>([]);
  const [sel, setSel] = useState(0);
  const [tab, setTab] = useState<"column" | "corr">("column");

  // Profile one column per tick so big files don't freeze the page.
  useEffect(() => {
    let cancelled = false;
    let c = 0;
    const out: ColumnProfile[] = [];
    const step = () => {
      if (cancelled) return;
      const t0 = performance.now();
      while (c < table.headers.length && performance.now() - t0 < 40) out.push(profileColumn(table, c++));
      setProfiles([...out]);
      if (c < table.headers.length) setTimeout(step, 0);
    };
    const id = setTimeout(step, 0);
    return () => {
      cancelled = true;
      clearTimeout(id);
    };
  }, [table]);

  const done = profiles.length === table.headers.length;
  const dupes = useMemo(() => duplicateRows(table).duplicates.size, [table]);
  const missingCells = profiles.reduce((s, p) => s + p.missing, 0);
  const totalCells = table.rows.length * table.headers.length || 1;
  const numericCols = profiles.filter((p) => p.numeric).length;
  const p = profiles[sel];

  const summaryCsv = () =>
    serializeRows([
      ["column", "type", "rows", "missing", "missing_pct", "unique", "min", "max", "mean", "median", "std_dev", "q1", "q3", "outliers", "top_value", "top_count"],
      ...profiles.map((x) => [
        x.name,
        x.type,
        String(x.count),
        String(x.missing),
        (x.missing / (x.count || 1)).toFixed(4),
        String(x.unique),
        ...(x.numeric ? [x.numeric.min, x.numeric.max, x.numeric.mean, x.numeric.median, x.numeric.sd, x.numeric.q1, x.numeric.q3].map((v) => String(+v.toFixed(6))) : x.date ? [x.date.earliest, x.date.latest, "", "", "", "", ""] : ["", "", "", "", "", "", ""]),
        x.numeric ? String(x.numeric.outliers) : "",
        x.top[0]?.value ?? "",
        String(x.top[0]?.count ?? ""),
      ]),
    ]);

  return (
    <div className="w-full space-y-2.5 text-left">
      <CsvFileBar src={src}>
        <AiAssist title={msg("AI: explain this data")} actions={[explainProfileAction(() => ({ profiles, rows: table.rows.length, duplicates: dupes, done }))]} />
        <DownloadButton data={summaryCsv} fileName={swapExt(data.fileName, "summary.csv")} mime="text/csv;charset=utf-8" label={msg("Summary CSV")} />
      </CsvFileBar>

      <StatGrid
        columns={4}
        items={[
          { label: msg("Rows"), value: num(table.rows.length, 0), hint: t("{columns} columns, {numeric} numeric", { columns: table.headers.length, numeric: numericCols }), copy: false },
          { label: msg("Missing cells"), value: done ? pct(missingCells / totalCells, 1) : "…", hint: done ? t("{count} of {total}", { count: num(missingCells, 0), total: num(totalCells, 0) }) : undefined, copy: false },
          { label: msg("Duplicate rows"), value: num(dupes, 0), hint: dupes ? msg("Identical to an earlier row") : msg("Every row is unique"), copy: false },
          { label: msg("Complete rows"), value: num(table.rows.filter((r) => !r.some((v) => isMissing(v))).length, 0), hint: msg("No blank or N/A cells"), copy: false },
        ]}
      />

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <Panel title={done ? t("Columns · {count}", { count: table.headers.length }) : t("Profiling {done} / {total}…", { done: profiles.length, total: table.headers.length })} bodyClassName="p-0" className="lg:h-[clamp(320px,calc(100dvh-330px),900px)]">
          <div className="kp-scroll h-full max-h-[60vh] overflow-auto lg:max-h-none">
            <table className="w-full border-collapse text-left text-[12px]">
              <thead className="sticky top-0 z-10 bg-butter-soft">
                <tr>
                  {[msg("Column"), msg("Type"), msg("Missing"), msg("Unique"), msg("Min"), msg("Max"), msg("Mean")].map((h) => (
                    <th key={h} scope="col" className="whitespace-nowrap border-b-2 border-ink px-2 py-1.5 font-display text-[10.5px] font-bold uppercase tracking-wide text-ink">
                      {t(h)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {profiles.map((x, i) => (
                  <tr
                    key={x.col}
                    onClick={() => {
                      setSel(i);
                      setTab("column");
                    }}
                    className={cn("cursor-pointer border-b border-ink/10 hover:bg-butter-soft", sel === i ? "bg-lilac-soft" : i % 2 ? "bg-cream/50" : "bg-white")}
                  >
                    <th scope="row" className="max-w-[160px] px-2 py-1.5 font-bold text-ink">
                      <button type="button" className="block w-full truncate text-left" onClick={() => setSel(i)} aria-pressed={sel === i}>
                        {x.name}
                      </button>
                    </th>
                    <td className="px-2 py-1.5">
                      <span className={cn("rounded border border-ink/30 px-1 font-mono text-[10px] font-bold text-ink-soft", TYPE_BADGE[x.type].tone)}>{t(TYPE_BADGE[x.type].label)}</span>
                    </td>
                    <td className="whitespace-nowrap px-2 py-1.5 font-mono">
                      <span className={cn(x.missing / (x.count || 1) > 0.2 ? "font-bold text-ink" : "text-ink-soft")}>{pct(x.missing / (x.count || 1), 0)}</span>
                    </td>
                    <td className="px-2 py-1.5 font-mono text-ink-soft">{num(x.unique, 0)}</td>
                    <td className="max-w-[90px] truncate px-2 py-1.5 font-mono text-ink-soft">{x.numeric ? fmt(x.numeric.min) : x.date?.earliest ?? ""}</td>
                    <td className="max-w-[90px] truncate px-2 py-1.5 font-mono text-ink-soft">{x.numeric ? fmt(x.numeric.max) : x.date?.latest ?? ""}</td>
                    <td className="px-2 py-1.5 font-mono text-ink-soft">{x.numeric ? fmt(x.numeric.mean) : ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!done && (
              <p className="flex items-center gap-2 p-3 text-xs text-ink-muted">
                <Loader2 size={14} className="animate-spin" aria-hidden="true" /> {t("Profiling columns…")}
              </p>
            )}
          </div>
        </Panel>

        <Panel
          title={tab === "corr" ? msg("Correlations") : p ? p.name : msg("Column")}
          className="lg:h-[clamp(320px,calc(100dvh-330px),900px)]"
          bodyClassName="kp-scroll overflow-auto"
          actions={
            numericCols >= 2 ? (
              <SegmentedControl
                size="sm"
                value={tab}
                onChange={setTab}
                options={[
                  { value: "column", label: msg("Column") },
                  { value: "corr", label: msg("Correlations") },
                ]}
              />
            ) : undefined
          }
        >
          {tab === "corr" ? <Correlations table={table} profiles={profiles} /> : p ? <ColumnDetail p={p} table={table} /> : <p className="text-sm text-ink-muted">{t("Profiling…")}</p>}
        </Panel>
      </div>
    </div>
  );
}

function ColumnDetail({ p, table }: { p: ColumnProfile; table: Table }) {
  const t = useT();
  const filled = p.count - p.missing;
  const outlierRows = useMemo(() => {
    if (!p.numeric || !p.numeric.outliers) return [];
    const out: { row: number; value: string }[] = [];
    for (let i = 0; i < table.rows.length && out.length < 12; i++) {
      const v = toNumber(table.rows[i][p.col] ?? "");
      if (!Number.isNaN(v) && (v < p.numeric.lowFence || v > p.numeric.highFence)) out.push({ row: i + 1, value: table.rows[i][p.col] });
    }
    return out;
  }, [p, table]);
  const mismatchRows = useMemo(() => {
    if (!p.mismatches) return [];
    const out: { row: number; value: string }[] = [];
    for (let i = 0; i < table.rows.length && out.length < 8; i++) {
      const v = table.rows[i][p.col] ?? "";
      if (!isMissing(v) && (p.numeric ? Number.isNaN(toNumber(v)) : false)) out.push({ row: i + 1, value: v });
    }
    return out;
  }, [p, table]);

  return (
    <div className="space-y-3">
      <p className="text-xs text-ink-soft">
        <span className={cn("mr-1.5 rounded border border-ink/30 px-1 font-mono text-[10px] font-bold", TYPE_BADGE[p.type].tone)}>{t(TYPE_BADGE[p.type].label)}</span>
        {t(TYPE_NAME[p.type])} · {t("{filled} filled, {missing} missing ({percent}) · {unique} unique", { filled: num(filled, 0), missing: num(p.missing, 0), percent: pct(p.missing / (p.count || 1), 1), unique: num(p.unique, 0) })}
        {p.unique === filled && filled > 1 ? ` ${t("(every value is unique, a good ID column)")}` : ""}
      </p>
      {p.numeric && (
        <>
          <Histogram p={p} />
          <StatGrid
            columns={3}
            items={[
              { label: msg("Min"), value: fmt(p.numeric.min, 4) },
              { label: msg("Max"), value: fmt(p.numeric.max, 4) },
              { label: msg("Sum"), value: fmt(p.numeric.sum, 4) },
              { label: msg("Mean"), value: fmt(p.numeric.mean, 4) },
              { label: msg("Median"), value: fmt(p.numeric.median, 4) },
              { label: msg("Std dev (sample)"), value: fmt(p.numeric.sd, 4) },
              { label: msg("Q1 (25%)"), value: fmt(p.numeric.q1, 4) },
              { label: msg("Q3 (75%)"), value: fmt(p.numeric.q3, 4) },
              { label: msg("IQR"), value: fmt(p.numeric.iqr, 4) },
            ]}
          />
          <div className="rounded-lg border-2 border-ink bg-white p-2.5 text-xs text-ink">
            <p>
              {rich(t("Outliers: <b>{count}</b>, outside {low} to {high} (1.5 × IQR).", { count: num(p.numeric.outliers, 0), low: fmt(p.numeric.lowFence), high: fmt(p.numeric.highFence) }), { b: (c) => <b>{c}</b> })}{" "}
              {p.numeric.zeros > 0 && <>{t("Zeros: {count}.", { count: num(p.numeric.zeros, 0) })} </>}
              {p.numeric.negatives > 0 && <>{t("Negative values: {count}.", { count: num(p.numeric.negatives, 0) })}</>}
            </p>
            {outlierRows.length > 0 && (
              <p className="mt-1.5 flex flex-wrap gap-1">
                {outlierRows.map((o) => (
                  <span key={o.row} className="rounded border border-ink/30 bg-coral-soft px-1.5 font-mono text-[11px]">
                    {t("row {row}: {value}", { row: o.row, value: o.value })}
                  </span>
                ))}
              </p>
            )}
          </div>
        </>
      )}
      {p.mismatches > 0 && (
        <Notice tone="warning">
          {t("Values that don't match the column type ({type}): {count}.", { type: t(TYPE_NAME[p.type]), count: num(p.mismatches, 0) })}
          {mismatchRows.length > 0 && <> {mismatchRows.map((m) => t('row {row} "{value}"', { row: m.row, value: m.value })).join(", ")}</>}
        </Notice>
      )}
      {p.date && <StatGrid items={[{ label: msg("Earliest"), value: p.date.earliest }, { label: msg("Latest"), value: p.date.latest }]} />}
      {p.text && !p.numeric && (
        <StatGrid
          columns={3}
          items={[
            { label: msg("Shortest"), value: t("{count} chars", { count: p.text.minLength }), copy: false },
            { label: msg("Longest"), value: t("{count} chars", { count: p.text.maxLength }), copy: false },
            { label: msg("Average"), value: t("{count} chars", { count: num(p.text.avgLength, 1) }), copy: false },
          ]}
        />
      )}
      {p.top.length > 0 && <TopValues p={p} />}
    </div>
  );
}

function TopValues({ p }: { p: ColumnProfile }) {
  const t = useT();
  const max = p.top[0]?.count || 1;
  const filled = p.count - p.missing || 1;
  return (
    <div>
      <h3 className="mb-1.5 font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t("Most common values")}</h3>
      <ul className="space-y-1">
        {p.top.map((item) => (
          <li key={item.value} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 text-xs">
            <span className="relative block overflow-hidden rounded border border-ink/20 bg-white">
              <span className="absolute inset-y-0 left-0 bg-lilac-soft" style={{ width: `${(item.count / max) * 100}%` }} aria-hidden="true" />
              <span className="relative block truncate px-1.5 py-0.5 font-mono text-ink">{item.value}</span>
            </span>
            <span className="font-mono text-[11px] text-ink-soft">
              {num(item.count, 0)} · {pct(item.count / filled, 0)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Histogram with a box plot underneath (whiskers at the fences, outliers as dots). */
function Histogram({ p }: { p: ColumnProfile }) {
  const t = useT();
  const n = p.numeric!;
  const W = 460;
  const H = 150;
  const pad = { l: 34, r: 8, t: 8, b: 44 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const maxC = Math.max(...n.bins.map((b) => b.count), 1);
  const span = n.max - n.min || 1;
  const x = (v: number) => pad.l + ((v - n.min) / span) * iw;
  const bw = iw / n.bins.length;
  const by = H - 22;
  const lo = Math.max(n.min, n.lowFence);
  const hi = Math.min(n.max, n.highFence);
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={t("Histogram of {name}: {count} bins from {min} to {max}", { name: p.name, count: n.bins.length, min: fmt(n.min), max: fmt(n.max) })}>
        {[0, 0.5, 1].map((f) => (
          <g key={f}>
            <line x1={pad.l} x2={W - pad.r} y1={pad.t + ih * (1 - f)} y2={pad.t + ih * (1 - f)} stroke="currentColor" className="text-ink/10" />
            <text x={pad.l - 4} y={pad.t + ih * (1 - f) + 3} textAnchor="end" className="fill-ink-muted font-mono text-[9px]">
              {Math.round(maxC * f)}
            </text>
          </g>
        ))}
        {n.bins.map((b, i) => {
          const h = (b.count / maxC) * ih;
          return (
            <rect key={i} x={pad.l + i * bw + 0.5} y={pad.t + ih - h} width={Math.max(1, bw - 1)} height={h} rx={1.5} className="fill-violet">
              <title>
                {t("{from} to {to}: {count}", { from: fmt(b.x0), to: fmt(b.x1), count: num(b.count, 0) })}
              </title>
            </rect>
          );
        })}
        <line x1={pad.l} x2={W - pad.r} y1={pad.t + ih} y2={pad.t + ih} stroke="currentColor" className="text-ink" />
        <text x={pad.l} y={pad.t + ih + 11} className="fill-ink-muted font-mono text-[9px]">
          {fmt(n.min)}
        </text>
        <text x={W - pad.r} y={pad.t + ih + 11} textAnchor="end" className="fill-ink-muted font-mono text-[9px]">
          {fmt(n.max)}
        </text>
        {/* box plot */}
        <line x1={x(lo)} x2={x(hi)} y1={by} y2={by} stroke="currentColor" className="text-ink" />
        <line x1={x(lo)} x2={x(lo)} y1={by - 5} y2={by + 5} stroke="currentColor" className="text-ink" />
        <line x1={x(hi)} x2={x(hi)} y1={by - 5} y2={by + 5} stroke="currentColor" className="text-ink" />
        <rect x={x(n.q1)} y={by - 7} width={Math.max(1, x(n.q3) - x(n.q1))} height={14} className="fill-butter stroke-ink" strokeWidth={1.5} />
        <line x1={x(n.median)} x2={x(n.median)} y1={by - 7} y2={by + 7} stroke="currentColor" strokeWidth={2} className="text-ink" />
        {n.min < n.lowFence && <circle cx={x(n.min)} cy={by} r={3} className="fill-coral stroke-ink" />}
        {n.max > n.highFence && <circle cx={x(n.max)} cy={by} r={3} className="fill-coral stroke-ink" />}
      </svg>
      <figcaption className="text-[11px] text-ink-muted">{t("Bars: how many values fall in each range. Box: middle 50% (Q1 to Q3) with the median line; red dots are outliers.")}</figcaption>
    </figure>
  );
}

function Correlations({ table, profiles }: { table: Table; profiles: ColumnProfile[] }) {
  const t = useT();
  const cols = profiles.filter((p) => p.numeric).slice(0, 10);
  const matrix = useMemo(() => cols.map((a) => cols.map((b) => (a.col === b.col ? { r: 1, n: 0 } : correlation(table, a.col, b.col)))), [cols, table]);
  if (cols.length < 2) return <p className="text-sm text-ink-muted">{t("Needs at least two number columns.")}</p>;
  const tone = (r: number) => {
    if (!Number.isFinite(r)) return "transparent";
    const a = Math.min(1, Math.abs(r));
    return r >= 0 ? `rgba(91,61,245,${0.08 + a * 0.6})` : `rgba(255,138,107,${0.08 + a * 0.7})`;
  };
  return (
    <div className="space-y-2">
      <div className="kp-scroll overflow-auto">
        <table className="border-collapse text-[11px]">
          <thead>
            <tr>
              <th />
              {cols.map((c) => (
                <th key={c.col} scope="col" className="max-w-[70px] truncate px-1 pb-1 text-left font-bold text-ink" title={c.name}>
                  {c.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {cols.map((a, i) => (
              <tr key={a.col}>
                <th scope="row" className="max-w-[110px] truncate pr-2 text-left font-bold text-ink" title={a.name}>
                  {a.name}
                </th>
                {cols.map((b, j) => (
                  <td key={b.col} className="h-9 w-[70px] border border-white text-center font-mono text-ink" style={{ background: tone(matrix[i][j].r) }} title={t("{a} vs {b}: r = {r}", { a: a.name, b: b.name, r: fmt(matrix[i][j].r, 3) })}>
                    {Number.isFinite(matrix[i][j].r) ? matrix[i][j].r.toFixed(2) : "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-[11px] text-ink-muted">{t("Pearson correlation (r) over rows where both columns have a number. +1 = move together, −1 = move opposite, 0 = no straight-line relationship. Correlation is not causation.")}</p>
    </div>
  );
}
