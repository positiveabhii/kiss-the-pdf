"use client";

import { useMemo, useState } from "react";
import { Field, Notice, SecondaryButton, TextArea } from "@/features/tools/core/ui";
import { num } from "@/features/tools/kit/format";
import { CopyButton, DataTable, ResultHero, StatGrid } from "@/features/tools/kit/ui";
import { parseNumberList } from "./math";
import { useT } from "@/i18n/client";
import { errorText } from "./user-error";
import { msg } from "@/i18n/msg";

const SAMPLE = "124.50, 89.25, 340.00, 19.99, 512.40, 75.00";
const n = (v: number) => num(v, 6);

export default function SumCalculator() {
  const t = useT();
  const [text, setText] = useState(SAMPLE);

  const result = useMemo(() => {
    if (!text.trim()) return { error: t("Type or paste numbers to add up.") };
    try {
      const nums = parseNumberList(text);
      let running = 0;
      const rows = nums.map((x, idx) => {
        running += x;
        return [idx + 1, n(x), n(running)];
      });
      const positive = nums.filter((x) => x > 0).reduce((a, b) => a + b, 0);
      const negative = nums.filter((x) => x < 0).reduce((a, b) => a + b, 0);
      const min = Math.min(...nums);
      const max = Math.max(...nums);
      return { total: running, count: nums.length, mean: running / nums.length, min, max, positive, negative, rows };
    } catch (e) {
      return { error: errorText(e, t) };
    }
  }, [text, t]);

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
        <Field label={msg("Numbers to sum")} htmlFor="sum-input" hint={msg("Separate with commas, spaces or line breaks. Accepts negative numbers and decimals.")}>
          <TextArea id="sum-input" value={text} onChange={(e) => setText(e.target.value)} rows={9} className="kp-scroll font-mono" spellCheck={false} />
        </Field>
        <div className="flex flex-wrap gap-2">
          <SecondaryButton onClick={() => setText(SAMPLE)}>{t("Sample")}</SecondaryButton>
          <SecondaryButton onClick={() => setText("")}>{t("Clear")}</SecondaryButton>
        </div>
      </div>

      <div className="min-w-0 space-y-3">
        {"error" in result ? (
          <Notice tone="warning">{result.error}</Notice>
        ) : (
          <>
            <div className="space-y-2">
              <ResultHero
                label={msg("Total sum")}
                value={n(result.total)}
                sub={t("{count} numbers · Mean = {mean}", { count: String(result.count), mean: n(result.mean) })}
              />
              <div className="flex justify-end">
                <CopyButton text={n(result.total)} label={msg("Copy sum")} />
              </div>
            </div>
            <StatGrid
              columns={3}
              items={[
                { label: msg("Count"), value: String(result.count) },
                { label: msg("Average (mean)"), value: n(result.mean) },
                { label: msg("Minimum"), value: n(result.min) },
                { label: msg("Maximum"), value: n(result.max) },
                { label: msg("Positive sum"), value: n(result.positive) },
                { label: msg("Negative sum"), value: n(result.negative) },
              ]}
            />
            <DataTable
              caption={msg("Running total")}
              columns={["#", msg("Value"), msg("Running sum")]}
              rows={result.rows.slice(0, 200)}
              csvName="running-sum.csv"
            />
          </>
        )}
      </div>
    </div>
  );
}
