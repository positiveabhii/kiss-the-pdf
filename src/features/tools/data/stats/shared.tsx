"use client";

import { useDeferredValue, useMemo } from "react";
import { Eraser, Sparkles } from "lucide-react";
import { Notice } from "@/features/tools/core/ui";
import { Panel } from "@/features/tools/kit/ui";
import { num } from "@/features/tools/kit/format";
import { histogram, parseNumbers } from "./stats-core";
import { useT } from "@/i18n/client";

/** Parses the textarea (deferred so typing stays smooth). */
export function useNumbers(text: string) {
  const deferred = useDeferredValue(text);
  return useMemo(() => parseNumbers(deferred), [deferred]);
}

/** The data entry panel used by every statistics tool. */
export function NumbersPanel({
  value,
  onChange,
  sample,
  count,
  ignored,
  children,
  className = "h-[clamp(220px,calc(100dvh-330px),560px)]",
}: {
  value: string;
  onChange: (v: string) => void;
  sample: string;
  count: number;
  ignored: string[];
  /** Options shown under the textarea. */
  children?: React.ReactNode;
  className?: string;
}) {
  const t = useT();
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <Panel
        title={count === 1 ? t("Data · 1 number") : t("Data · {count} numbers", { count: num(count, 0) })}
        bodyClassName="p-0"
        className={className}
        actions={
          <>
            <button type="button" onClick={() => onChange(sample)} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
              <Sparkles size={13} /> {t("Sample")}
            </button>
            <button type="button" onClick={() => onChange("")} disabled={!value} aria-label={t("Clear data")} className="rounded-md p-1.5 text-ink hover:bg-butter-soft disabled:opacity-30">
              <Eraser size={14} />
            </button>
          </>
        }
      >
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={t("Paste numbers separated by commas, spaces or new lines,\ne.g. 12, 15, 9, 21, 18\nor paste a column from a spreadsheet.")}
          spellCheck={false}
          aria-label={t("Numbers")}
          className="kp-scroll h-full w-full resize-none bg-white p-3 font-mono text-[13px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none"
        />
      </Panel>
      {ignored.length > 0 && (
        <Notice tone="warning">
          {ignored.length === 1
            ? t("Ignored 1 item that isn't a number: {items}", { items: ignored.slice(0, 6).join(", ") })
            : t("Ignored {count} items that aren't numbers: {items}", { count: ignored.length, items: ignored.slice(0, 6).join(", ") })}
          {ignored.length > 6 ? "…" : ""}
        </Notice>
      )}
      {children}
    </div>
  );
}

/** Horizontal box plot with whiskers to the most extreme non-outlier values. */
export function BoxPlot({ sortedValues, q1, median, q3, lowerFence, upperFence }: { sortedValues: number[]; q1: number; median: number; q3: number; lowerFence: number; upperFence: number }) {
  const t = useT();
  const n = sortedValues.length;
  if (!n) return null;
  const min = sortedValues[0];
  const max = sortedValues[n - 1];
  const span = max - min || 1;
  const W = 600;
  const pad = 16;
  const x = (v: number) => pad + ((v - min) / span) * (W - 2 * pad);
  const inside = sortedValues.filter((v) => v >= lowerFence && v <= upperFence);
  const lo = inside[0] ?? min;
  const hi = inside[inside.length - 1] ?? max;
  const outliers = sortedValues.filter((v) => v < lowerFence || v > upperFence);
  return (
    <figure className="space-y-1">
      <svg viewBox={`0 0 ${W} 70`} className="h-auto w-full" role="img" aria-label={t("Box plot: minimum {min}, Q1 {q1}, median {median}, Q3 {q3}, maximum {max}, {count} outliers", { min: num(min, 4), q1: num(q1, 4), median: num(median, 4), q3: num(q3, 4), max: num(max, 4), count: outliers.length })}>
        <line x1={x(lo)} x2={x(q1)} y1={32} y2={32} className="stroke-ink" strokeWidth={2} />
        <line x1={x(q3)} x2={x(hi)} y1={32} y2={32} className="stroke-ink" strokeWidth={2} />
        <line x1={x(lo)} x2={x(lo)} y1={22} y2={42} className="stroke-ink" strokeWidth={2} />
        <line x1={x(hi)} x2={x(hi)} y1={22} y2={42} className="stroke-ink" strokeWidth={2} />
        <rect x={x(q1)} y={14} width={Math.max(2, x(q3) - x(q1))} height={36} rx={4} className="fill-lilac stroke-ink" strokeWidth={2} />
        <line x1={x(median)} x2={x(median)} y1={14} y2={50} className="stroke-violet" strokeWidth={3} />
        {outliers.map((v, i) => (
          <circle key={i} cx={x(v)} cy={32} r={4} className="fill-coral stroke-ink" strokeWidth={1.5} />
        ))}
        <text x={pad} y={66} className="fill-ink font-mono text-[11px]">
          {num(min, 4)}
        </text>
        <text x={W - pad} y={66} textAnchor="end" className="fill-ink font-mono text-[11px]">
          {num(max, 4)}
        </text>
      </svg>
      <figcaption className="text-[11px] text-ink-muted">{t("Box = Q1 to Q3, violet line = median, whiskers = furthest values inside the 1.5 × IQR fences, red dots = outliers.")}</figcaption>
    </figure>
  );
}

export function Histogram({ values, bins }: { values: number[]; bins?: number }) {
  const t = useT();
  const h = histogram(values, bins);
  if (!h.length) return null;
  const max = Math.max(...h.map((b) => b.count));
  const W = 600;
  const H = 120;
  const bw = W / h.length;
  return (
    <figure className="space-y-1">
      <svg viewBox={`0 0 ${W} ${H + 18}`} className="h-auto w-full" role="img" aria-label={t("Histogram with {count} bins", { count: h.length })}>
        {h.map((b, i) => {
          const bh = max ? (b.count / max) * H : 0;
          return (
            <g key={i}>
              <title>{t("{from} to {to}: {count}", { from: num(b.from, 4), to: num(b.to, 4), count: b.count })}</title>
              <rect x={i * bw + 1} y={H - bh} width={Math.max(1, bw - 2)} height={bh} rx={2} className="fill-sky stroke-ink" strokeWidth={1.5} />
            </g>
          );
        })}
        <line x1={0} x2={W} y1={H} y2={H} className="stroke-ink" strokeWidth={2} />
        <text x={0} y={H + 14} className="fill-ink font-mono text-[11px]">
          {num(h[0].from, 4)}
        </text>
        <text x={W} y={H + 14} textAnchor="end" className="fill-ink font-mono text-[11px]">
          {num(h[h.length - 1].to, 4)}
        </text>
      </svg>
      <figcaption className="text-[11px] text-ink-muted">
        {t("{count} equal-width bins (Sturges' rule).", { count: h.length })} {max === 1 ? t("Tallest bin: 1 value.") : t("Tallest bin: {count} values.", { count: max })}
      </figcaption>
    </figure>
  );
}

/** Formats a statistic with enough precision to match a spreadsheet. */
export const stat = (v: number, max = 6) => num(v, max);
