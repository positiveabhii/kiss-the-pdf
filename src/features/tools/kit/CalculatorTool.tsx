"use client";

import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Checkbox, Field, Notice, Select, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { CURRENCIES, defaultCurrency, isoDate } from "./format";
import { BreakdownBar, DataTable, ResultHero, StatGrid } from "./ui";

/**
 * Schema-driven calculator: declare the fields and a pure `compute`, get a
 * consistent two-column tool (inputs left, live results right) with copyable
 * values, an optional proportion bar and an optional table with CSV export.
 */
export type CalcField =
  | { key: string; label: string; kind: "number"; default: number; min?: number; max?: number | ((values: CalcValues) => number); step?: number; suffix?: string; prefix?: string; hint?: string }
  | { key: string; label: string; kind: "select"; default: string; options: { value: string; label: string }[]; hint?: string }
  | { key: string; label: string; kind: "segmented"; default: string; options: { value: string; label: string }[] }
  | { key: string; label: string; kind: "date"; /** "today" or yyyy-mm-dd */ default: string; hint?: string }
  | { key: string; label: string; kind: "time"; default: string; hint?: string }
  | { key: string; label: string; kind: "text"; default: string; placeholder?: string; hint?: string }
  | { key: string; label: string; kind: "toggle"; default: boolean }
  | { key: string; label: string; kind: "currency" };

export type CalcValues = {
  /** Number field (NaN if empty). */
  n: (key: string) => number;
  /** Select / segmented / date / time / text / currency field. */
  s: (key: string) => string;
  /** Toggle field. */
  b: (key: string) => boolean;
};

export type CalcResult = {
  primary?: { label: string; value: string; sub?: string };
  items?: { label: string; value: string; hint?: string }[];
  breakdown?: { label: string; value: number; display?: string; tone?: string }[];
  table?: { caption?: string; columns: string[]; rows: (string | number)[][]; csvName?: string };
  notes?: string[];
  /** A message about invalid input; shown instead of results. */
  error?: string;
};

type Raw = Record<string, string | boolean>;

function initial(fields: CalcField[]): Raw {
  const out: Raw = {};
  for (const f of fields) {
    if (f.kind === "currency") out[f.key] = defaultCurrency();
    else if (f.kind === "date") out[f.key] = f.default === "today" ? isoDate() : f.default;
    else if (f.kind === "toggle") out[f.key] = f.default;
    else out[f.key] = String(f.default);
  }
  return out;
}

export function CalculatorTool({
  fields,
  compute,
  columns = 1,
  footer,
}: {
  fields: CalcField[];
  compute: (v: CalcValues) => CalcResult;
  /** Input grid columns on wide screens. */
  columns?: 1 | 2;
  /** Extra content under the results (explanations, formula). */
  footer?: React.ReactNode;
}) {
  const t = useT();
  const [raw, setRaw] = useState<Raw>(() => initial(fields));
  const set = (k: string, v: string | boolean) => setRaw((r) => ({ ...r, [k]: v }));

  const values: CalcValues = {
    n: (k) => {
      const x = raw[k];
      return typeof x === "string" && x.trim() !== "" ? Number(x) : NaN;
    },
    s: (k) => String(raw[k] ?? ""),
    b: (k) => raw[k] === true,
  };
  const result = useMemo(() => {
    try {
      return compute(values);
    } catch (e) {
      return { error: e instanceof Error ? e.message : msg("Check the values.") } as CalcResult;
    }
  }, [raw, compute, values]);

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="kp-scroll space-y-4 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm lg:max-h-[calc(100dvh-170px)] lg:overflow-auto">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[12px] font-bold uppercase tracking-[0.1em] text-ink">{t("Inputs")}</h2>
          <button type="button" onClick={() => setRaw(initial(fields))} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
            <RotateCcw size={13} /> {t("Reset")}
          </button>
        </div>
        <div className={cn("grid gap-4", columns === 2 && "sm:grid-cols-2")}>
          {fields.map((f) => {
            const id = `calc-${f.key}`;
            switch (f.kind) {
              case "number":
                return (
                  <Field key={f.key} label={f.label} hint={f.hint} htmlFor={id}>
                    <div className="flex items-center gap-2">
                      {f.prefix && <span className="text-sm font-bold text-ink-soft">{f.prefix}</span>}
                      <input
                        id={id}
                        type="number"
                        inputMode="decimal"
                        value={raw[f.key] as string}
                        min={f.min}
                        max={typeof f.max === "function" ? f.max(values) : f.max}
                        step={f.step ?? "any"}
                        onChange={(e) => set(f.key, e.target.value)}
                        className="w-full min-w-0 rounded-lg border-2 border-ink bg-white px-3 py-2 font-mono text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
                      />
                      {f.suffix && <span className="shrink-0 text-xs font-semibold text-ink-muted">{t(f.suffix)}</span>}
                    </div>
                  </Field>
                );
              case "select":
                return (
                  <Field key={f.key} label={f.label} hint={f.hint} htmlFor={id}>
                    <Select id={id} value={raw[f.key] as string} onChange={(v) => set(f.key, v)} options={f.options} />
                  </Field>
                );
              case "segmented":
                return <SegmentedControl key={f.key} label={f.label} value={raw[f.key] as string} onChange={(v) => set(f.key, v)} options={f.options} size="sm" />;
              case "currency":
                return (
                  <Field key={f.key} label={f.label} htmlFor={id}>
                    <Select id={id} value={raw[f.key] as string} onChange={(v) => set(f.key, v)} options={CURRENCIES.map((c) => ({ value: c, label: c }))} />
                  </Field>
                );
              case "date":
              case "time":
                return (
                  <Field key={f.key} label={f.label} hint={f.hint} htmlFor={id}>
                    <TextInput id={id} type={f.kind} value={raw[f.key] as string} onChange={(e) => set(f.key, e.target.value)} className="font-mono" />
                  </Field>
                );
              case "text":
                return (
                  <Field key={f.key} label={f.label} hint={f.hint} htmlFor={id}>
                    <TextInput id={id} value={raw[f.key] as string} placeholder={f.placeholder ? t(f.placeholder) : undefined} onChange={(e) => set(f.key, e.target.value)} />
                  </Field>
                );
              case "toggle":
                return <Checkbox key={f.key} id={id} label={f.label} checked={raw[f.key] === true} onChange={(v) => set(f.key, v)} />;
            }
          })}
        </div>
      </div>

      <div className="kp-scroll min-w-0 space-y-3 lg:max-h-[calc(100dvh-170px)] lg:overflow-auto lg:pb-2 lg:pr-2">
        {result.error ? (
          <Notice tone="warning">{t(result.error)}</Notice>
        ) : (
          <>
            {result.primary && <ResultHero label={result.primary.label} value={result.primary.value} sub={result.primary.sub ? t(result.primary.sub) : undefined} />}
            {result.items && result.items.length > 0 && <StatGrid items={result.items} />}
            {result.breakdown && result.breakdown.length > 0 && (
              <div className="rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
                <BreakdownBar parts={result.breakdown} />
              </div>
            )}
            {result.table && result.table.rows.length > 0 && (
              <DataTable columns={result.table.columns} rows={result.table.rows} caption={result.table.caption} csvName={result.table.csvName} maxHeight="34vh" />
            )}
            {result.notes?.map((n) => (
              <Notice key={n}>{t(n)}</Notice>
            ))}
          </>
        )}
        {footer}
      </div>
    </div>
  );
}
