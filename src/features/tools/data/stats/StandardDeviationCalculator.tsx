"use client";

import { useMemo, useState } from "react";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { DataTable, Panel, ResultHero, StatGrid } from "@/features/tools/kit/ui";
import { num } from "@/features/tools/kit/format";
import { deviationSteps, sum } from "./stats-core";
import { NumbersPanel, stat, useNumbers } from "./shared";
import { AiAssist } from "../../ai-kit/AiAssist";
import { interpretSdAction } from "./stats-ai";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";

const SAMPLE = "4, 8, 6, 5, 3, 7, 9, 6";
const MAX_STEP_ROWS = 2000;

type Kind = "sample" | "population";

/**
 * Standard deviation (or variance, with `focus="variance"`) with the full
 * working: deviations from the mean, their squares, the sum and the formula.
 */
export default function StandardDeviationCalculator({ kind: initialKind = "sample", focus = "sd" }: { kind?: string; focus?: string }) {
  const t = useT();
  const [text, setText] = useState(SAMPLE);
  const [kind, setKind] = useState<Kind>(initialKind === "population" ? "population" : "sample");
  const { values, ignored } = useNumbers(text);
  const steps = useMemo(() => deviationSteps(values), [values]);
  const n = values.length;
  const d = kind === "sample" ? n - 1 : n;
  const variance = d > 0 ? steps.sumSq / d : NaN;
  const sd = Math.sqrt(variance);
  const isVar = focus === "variance";
  const sym = kind === "sample" ? { sd: "s", v: "s²", mean: "x̄", div: "n − 1" } : { sd: "σ", v: "σ²", mean: "μ", div: "N" };

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <NumbersPanel value={text} onChange={setText} sample={SAMPLE} count={n} ignored={ignored}>
        <SegmentedControl
          label={msg("Data is a")}
          size="sm"
          value={kind}
          onChange={setKind}
          options={[
            { value: "sample", label: msg("Sample (n − 1)") },
            { value: "population", label: msg("Population (N)") },
          ]}
        />
        <p className="text-[11px] text-ink-muted">
          {rich(t("Use <b>Sample</b> when the numbers are a subset of a bigger group (most surveys and experiments). Use <b>Population</b> when you have every member of the group."), { b: (c) => <b>{c}</b> })}
        </p>
        <div>
          <AiAssist
            title={msg("AI: interpret the spread")}
            actions={[
              interpretSdAction(
                d > 0 && n > 0 ? { n, mean: steps.mean, sd, variance, kind, min: values.reduce((a, b) => Math.min(a, b), Infinity), max: values.reduce((a, b) => Math.max(a, b), -Infinity) } : null,
                values
              ),
            ]}
          />
        </div>
      </NumbersPanel>

      <div className="kp-scroll min-w-0 space-y-3 lg:max-h-[calc(100dvh-200px)] lg:overflow-auto lg:pr-1">
        {n === 0 ? (
          <Panel title={msg("Result")}>
            <p className="text-sm text-ink-muted">{isVar ? t("Enter some numbers to see the variance and the working.") : t("Enter some numbers to see the standard deviation and the working.")}</p>
          </Panel>
        ) : d <= 0 ? (
          <Panel title={msg("Result")}>
            <p className="text-sm text-ink">{t("A sample standard deviation needs at least two values (it divides by n − 1). Add another value or switch to Population.")}</p>
          </Panel>
        ) : (
          <>
            <ResultHero
              label={`${kind === "sample" ? (isVar ? t("Sample variance") : t("Sample standard deviation")) : isVar ? t("Population variance") : t("Population standard deviation")} (${isVar ? sym.v : sym.sd})`}
              value={stat(isVar ? variance : sd)}
              sub={isVar ? t("Standard deviation {symbol} = {value}", { symbol: sym.sd, value: stat(sd) }) : t("Variance {symbol} = {value}", { symbol: sym.v, value: stat(variance) })}
            />
            <StatGrid
              columns={4}
              items={[
                { label: kind === "sample" ? msg("Count (n)") : msg("Count (N)"), value: num(n, 0) },
                { label: t("Mean ({symbol})", { symbol: sym.mean }), value: stat(steps.mean) },
                { label: `Σ(x − ${sym.mean})²`, value: stat(steps.sumSq) },
                { label: isVar ? t("Std dev ({symbol})", { symbol: sym.sd }) : t("Variance ({symbol})", { symbol: sym.v }), value: stat(isVar ? sd : variance) },
              ]}
            />
            <Panel title={msg("Working")}>
              <ol className="list-decimal space-y-1.5 pl-5 text-[13px] text-ink">
                <li>
                  {t("Mean:")} {sym.mean} = Σx / {kind === "sample" ? "n" : "N"} = {stat(sum(values))} / {n} = <b>{stat(steps.mean)}</b>
                </li>
                <li>{t("Subtract the mean from each value and square the result (table below).")}</li>
                <li>
                  {t("Sum of squares:")} Σ(x − {sym.mean})² = <b>{stat(steps.sumSq)}</b>
                </li>
                <li>
                  {t("Variance:")} {sym.v} = Σ(x − {sym.mean})² / ({sym.div}) = {stat(steps.sumSq)} / {d} = <b>{stat(variance)}</b>
                </li>
                <li>
                  {t("Standard deviation:")} {sym.sd} = √{sym.v} = √{stat(variance)} = <b>{stat(sd)}</b>
                </li>
              </ol>
              <p className="mt-3 rounded-lg border-2 border-ink bg-cream px-3 py-2 font-mono text-[13px] text-ink">
                {sym.sd} = √( Σ(x − {sym.mean})² / ({sym.div}) )
              </p>
            </Panel>
            <DataTable
              caption={n > MAX_STEP_ROWS ? t("First {shown} of {total} values", { shown: num(MAX_STEP_ROWS, 0), total: num(n, 0) }) : t("{count} values", { count: num(n, 0) })}
              columns={["#", "x", `x − ${sym.mean}`, `(x − ${sym.mean})²`]}
              rows={steps.rows.slice(0, MAX_STEP_ROWS).map((r, i) => [i + 1, stat(r.x), stat(r.dev), stat(r.sq)])}
              csvName="standard-deviation-steps.csv"
              maxHeight="34vh"
            />
          </>
        )}
      </div>
    </div>
  );
}
