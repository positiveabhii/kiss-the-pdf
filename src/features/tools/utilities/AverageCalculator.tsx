"use client";

import { useMemo, useState } from "react";
import { Field, Notice, SecondaryButton, TextArea } from "@/features/tools/core/ui";
import { num } from "@/features/tools/kit/format";
import { ResultHero, StatGrid } from "@/features/tools/kit/ui";
import { parseNumberList, stats } from "./math";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { errorText } from "./user-error";

const SAMPLE = "72, 85, 85, 90, 64, 78, 85, 92, 70, 88";
const n = (v: number) => num(v, 6);

export default function AverageCalculator() {
  const t = useT();
  const [text, setText] = useState(SAMPLE);

  const result = useMemo(() => {
    if (!text.trim()) return { error: t("Type or paste some numbers.") };
    try {
      return { s: stats(parseNumberList(text)) };
    } catch (e) {
      return { error: errorText(e, t) };
    }
  }, [text, t]);

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
        <Field label={msg("Numbers")} htmlFor="avg-input" hint={msg("Separate with commas, spaces or new lines. You can paste a column from Excel or Google Sheets.")}>
          <TextArea id="avg-input" value={text} onChange={(e) => setText(e.target.value)} rows={9} className="kp-scroll font-mono" spellCheck={false} />
        </Field>
        <div className="flex flex-wrap gap-2">
          <SecondaryButton onClick={() => setText(SAMPLE)}>{t("Sample")}</SecondaryButton>
          <SecondaryButton onClick={() => setText("")}>{t("Clear")}</SecondaryButton>
        </div>
        {"s" in result && result.s && (
          <div className="rounded-lg border-2 border-ink bg-cream p-2">
            <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-ink-muted">{t("Sorted")}</p>
            <p className="kp-scroll max-h-24 overflow-auto break-words font-mono text-xs text-ink">{result.s.sorted.map((x) => n(x)).join(", ")}</p>
          </div>
        )}
      </div>

      <div className="min-w-0 space-y-3">
        {"error" in result ? (
          <Notice tone="warning">{result.error}</Notice>
        ) : (
          <>
            <ResultHero label={msg("Mean (average)")} value={n(result.s.mean)} sub={t("Sum {sum} ÷ count {count}", { sum: n(result.s.sum), count: String(result.s.count) })} />
            <StatGrid
              columns={3}
              items={[
                { label: msg("Median"), value: n(result.s.median), hint: msg("Middle value when sorted") },
                {
                  label: msg("Mode"),
                  value: result.s.modes.length ? result.s.modes.map((m) => n(m)).join(", ") : t("None"),
                  hint: result.s.modes.length ? t("Appears {count} times", { count: String(result.s.modeCount) }) : msg("Every value appears once"),
                },
                { label: msg("Range"), value: n(result.s.range), hint: t("{min} to {max}", { min: n(result.s.min), max: n(result.s.max) }) },
                { label: msg("Count"), value: String(result.s.count) },
                { label: msg("Sum"), value: n(result.s.sum) },
                { label: msg("Geometric mean"), value: n(result.s.geometric), hint: Number.isNaN(result.s.geometric) ? msg("Needs all values > 0") : undefined },
                { label: msg("Harmonic mean"), value: n(result.s.harmonic), hint: Number.isNaN(result.s.harmonic) ? msg("Needs all values > 0") : undefined },
                { label: msg("Std dev (sample)"), value: n(result.s.sampleSd), hint: msg("Divides by n − 1") },
                { label: msg("Std dev (population)"), value: n(result.s.popSd), hint: msg("Divides by n") },
              ]}
            />
            <Notice>{t("Use the sample standard deviation when your numbers are a sample of a larger group (most cases), and the population one when you have every value.")}</Notice>
          </>
        )}
      </div>
    </div>
  );
}
