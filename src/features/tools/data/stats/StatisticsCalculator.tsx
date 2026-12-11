"use client";

import { useMemo, useState } from "react";
import { Field, Select } from "@/features/tools/core/ui";
import { CopyButton, Panel, StatGrid } from "@/features/tools/kit/ui";
import { num } from "@/features/tools/kit/format";
import { QUARTILE_METHODS, sorted, summarize, type QuartileMethod } from "./stats-core";
import { BoxPlot, Histogram, NumbersPanel, stat, useNumbers } from "./shared";
import { AiAssist } from "../../ai-kit/AiAssist";
import { interpretStatsAction } from "./stats-ai";

const SAMPLE = "72, 85, 90, 66, 85, 78, 94, 59, 85, 71, 88, 77, 64, 92, 81, 70, 85, 99, 45, 80";

/** Descriptive statistics for a list of numbers, with box plot and histogram. */
export default function StatisticsCalculator() {
  const [text, setText] = useState(SAMPLE);
  const [method, setMethod] = useState<QuartileMethod>("inclusive");
  const { values, ignored } = useNumbers(text);
  const s = useMemo(() => (values.length ? summarize(values, method) : null), [values, method]);
  const sortedValues = useMemo(() => sorted(values), [values]);

  const groups = s
    ? [
        {
          title: "Centre",
          items: [
            { label: "Count (n)", value: num(s.n, 0) },
            { label: "Sum", value: stat(s.sum) },
            { label: "Mean", value: stat(s.mean) },
            { label: "Median", value: stat(s.median) },
            { label: "Mode", value: s.modes.length ? s.modes.slice(0, 5).map((m) => stat(m)).join(", ") + (s.modes.length > 5 ? "…" : "") : "None", hint: s.modes.length ? `appears ${s.modeCount}×` : "every value is unique" },
            { label: "Geometric mean", value: stat(s.geometricMean), hint: Number.isNaN(s.geometricMean) ? "needs all values > 0" : undefined },
          ],
        },
        {
          title: "Spread",
          items: [
            { label: "Minimum", value: stat(s.min) },
            { label: "Maximum", value: stat(s.max) },
            { label: "Range", value: stat(s.range) },
            { label: "Std dev (sample)", value: stat(s.sdSample), hint: "s, divides by n − 1" },
            { label: "Std dev (population)", value: stat(s.sdPopulation), hint: "σ, divides by n" },
            { label: "Variance (sample)", value: stat(s.varianceSample) },
            { label: "Variance (population)", value: stat(s.variancePopulation) },
            { label: "Mean abs. deviation", value: stat(s.mad), hint: "MAD from mean" },
            { label: "Standard error", value: stat(s.standardError), hint: "s / √n" },
            { label: "Coeff. of variation", value: Number.isFinite(s.cv) ? `${num(s.cv * 100, 2)}%` : "—", hint: "s / |mean|" },
          ],
        },
        {
          title: "Quartiles & shape",
          items: [
            { label: "Q1 (25th)", value: stat(s.q1) },
            { label: "Q3 (75th)", value: stat(s.q3) },
            { label: "IQR", value: stat(s.iqr), hint: "Q3 − Q1" },
            { label: "Outlier fences", value: `${stat(s.lowerFence)} to ${stat(s.upperFence)}`, hint: "Q1 − 1.5·IQR, Q3 + 1.5·IQR" },
            { label: "Outliers", value: s.outliers.length ? s.outliers.slice(0, 8).map((o) => stat(o)).join(", ") + (s.outliers.length > 8 ? "…" : "") : "None" },
            { label: "Skewness", value: stat(s.skewness, 4), hint: skewHint(s.skewness) },
            { label: "Excess kurtosis", value: stat(s.kurtosis, 4), hint: Number.isNaN(s.kurtosis) ? "needs 4+ values" : "Excel KURT; 0 = normal" },
          ],
        },
      ]
    : [];

  const report = groups.flatMap((g) => g.items.map((i) => `${i.label}\t${i.value}`)).join("\n");

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <NumbersPanel value={text} onChange={setText} sample={SAMPLE} count={values.length} ignored={ignored} className="h-[clamp(180px,calc(100dvh-560px),320px)]">
        <Field label="Quartile method" htmlFor="st-method" hint={QUARTILE_METHODS.find((m) => m.value === method)?.detail}>
          <Select id="st-method" value={method} onChange={setMethod} options={QUARTILE_METHODS.map(({ value, label }) => ({ value, label }))} />
        </Field>
        {s && s.n > 1 && (
          <Panel title="Distribution">
            <div className="space-y-3">
              <BoxPlot sortedValues={sortedValues} q1={s.q1} median={s.median} q3={s.q3} lowerFence={s.lowerFence} upperFence={s.upperFence} />
              <Histogram values={values} />
            </div>
          </Panel>
        )}
      </NumbersPanel>

      <Panel title="Results" bodyClassName="p-0" className="lg:h-[clamp(420px,calc(100dvh-200px),900px)]" actions={
          <>
            <AiAssist className="px-2.5 py-1 text-xs shadow-none" title="AI: interpret the results" actions={[interpretStatsAction(s, values)]} />
            {s && <CopyButton text={report} label="Copy all" />}
          </>
        }>
        <div className="kp-scroll h-full space-y-4 overflow-auto p-3">
          {!s ? (
            <p className="text-sm text-ink-muted">Enter at least one number to see the statistics.</p>
          ) : (
            groups.map((g) => (
              <section key={g.title} className="space-y-2">
                <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-ink-soft">{g.title}</h3>
                <StatGrid items={g.items} columns={3} />
              </section>
            ))
          )}
          {s && s.n === 1 && <p className="text-xs text-ink-muted">Sample variance, standard deviation and skewness need at least two (skewness: three) values.</p>}
        </div>
      </Panel>
    </div>
  );
}

function skewHint(v: number): string {
  if (Number.isNaN(v)) return "needs 3+ values";
  if (Math.abs(v) < 0.5) return "roughly symmetric";
  return v > 0 ? "right-skewed (long tail of high values)" : "left-skewed (long tail of low values)";
}
