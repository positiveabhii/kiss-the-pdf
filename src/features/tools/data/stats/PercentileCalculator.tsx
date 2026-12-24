"use client";

import { useMemo, useState } from "react";
import { Field, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { DataTable, Panel, ResultHero } from "@/features/tools/kit/ui";
import { num } from "@/features/tools/kit/format";
import { PERCENTILE_METHODS, percentile, percentileRank, sorted, type PercentileMethod } from "./stats-core";
import { NumbersPanel, stat, useNumbers } from "./shared";
import { useLocale, useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = "56, 61, 64, 67, 70, 71, 73, 75, 76, 78, 80, 81, 83, 85, 86, 88, 90, 92, 95, 98";
const COMMON = [1, 5, 10, 25, 50, 75, 90, 95, 99];

const ordinal = (p: number) => {
  const s = ["th", "st", "nd", "rd"];
  const v = Math.round(p) % 100;
  return `${num(p, 2)}${Number.isInteger(p) ? s[(v - 20) % 10] || s[v] || s[0] : "th"}`;
};

/** Value at a percentile (three methods) and the percentile rank of a value. */
export default function PercentileCalculator() {
  const t = useT();
  const locale = useLocale();
  const [text, setText] = useState(SAMPLE);
  const [method, setMethod] = useState<PercentileMethod>("inclusive");
  const [p, setP] = useState("90");
  const [x, setX] = useState("83");
  const { values, ignored } = useNumbers(text);
  const s = useMemo(() => sorted(values), [values]);

  const pNum = Number(p);
  const pValid = p.trim() !== "" && pNum >= 0 && pNum <= 100;
  const atP = pValid ? percentile(s, pNum / 100, method) : NaN;
  const xNum = Number(x);
  const rank = x.trim() !== "" && Number.isFinite(xNum) && s.length ? percentileRank(s, xNum) : null;
  const methodInfo = PERCENTILE_METHODS.find((m) => m.value === method)!;

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <NumbersPanel value={text} onChange={setText} sample={SAMPLE} count={values.length} ignored={ignored}>
        <SegmentedControl label={msg("Method")} size="sm" value={method} onChange={setMethod} options={PERCENTILE_METHODS.map(({ value, label }) => ({ value, label }))} />
        <p className="text-[11px] text-ink-muted">{t(methodInfo.detail)}</p>
      </NumbersPanel>

      <div className="kp-scroll min-w-0 space-y-3 lg:max-h-[calc(100dvh-200px)] lg:overflow-auto lg:pr-1">
        <div className="grid gap-3 sm:grid-cols-2">
          <Panel title={msg("Value at percentile")}>
            <div className="space-y-3">
              <Field label={msg("Percentile P (0–100)")} htmlFor="pc-p">
                <TextInput id="pc-p" type="number" inputMode="decimal" min={0} max={100} step="any" value={p} onChange={(e) => setP(e.target.value)} className="font-mono" />
              </Field>
              <ResultHero
                label={pValid ? t("{ordinal} percentile", { ordinal: locale === "en" ? ordinal(pNum) : num(pNum, 2) }) : msg("Percentile")}
                value={!s.length ? "—" : !pValid ? t("Enter 0–100") : Number.isNaN(atP) ? t("Undefined") : stat(atP)}
                sub={
                  s.length && pValid && Number.isNaN(atP)
                    ? t("The exclusive method needs P between {from} and {to} for {count} values.", { from: num(100 / (s.length + 1), 2), to: num((100 * s.length) / (s.length + 1), 2), count: s.length })
                    : s.length && pValid
                      ? t("{percent}% of values are at or below this.", { percent: num(pNum, 2) })
                      : undefined
                }
              />
            </div>
          </Panel>
          <Panel title={msg("Percentile rank of a value")}>
            <div className="space-y-3">
              <Field label={msg("Value")} htmlFor="pc-x">
                <TextInput id="pc-x" type="number" inputMode="decimal" step="any" value={x} onChange={(e) => setX(e.target.value)} className="font-mono" />
              </Field>
              <ResultHero
                tone="bg-mint"
                label={msg("Percentile rank")}
                value={rank ? `${num(rank.rank, 2)}` : "—"}
                sub={rank ? t("{below} below, {equal} equal, of {total} values. {percent}% are strictly below.", { below: rank.below, equal: rank.equal, total: s.length, percent: num(rank.strictlyBelowPct, 2) }) : undefined}
              />
            </div>
          </Panel>
        </div>
        <p className="text-[11px] text-ink-muted">{t("Percentile rank = (values below + ½ × values equal) ÷ count × 100. It is the same for every method.")}</p>
        {s.length > 0 && (
          <DataTable
            caption={t("Common percentiles · {method}", { method: t(methodInfo.label) })}
            columns={[msg("Percentile"), msg("Value")]}
            rows={[
              [t("Minimum"), stat(s[0])],
              ...COMMON.map((c) => {
                const v = percentile(s, c / 100, method);
                return [`P${c}${c === 25 ? " (Q1)" : c === 50 ? ` (${t("median")})` : c === 75 ? " (Q3)" : ""}`, Number.isNaN(v) ? t("undefined") : stat(v)];
              }),
              [t("Maximum"), stat(s[s.length - 1])],
            ]}
            csvName="percentiles.csv"
            maxHeight="40vh"
          />
        )}
      </div>
    </div>
  );
}
