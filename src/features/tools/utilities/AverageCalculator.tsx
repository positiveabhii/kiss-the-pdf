"use client";

import { useMemo, useState } from "react";
import { Field, Notice, SecondaryButton, TextArea } from "@/features/tools/core/ui";
import { num } from "@/features/tools/kit/format";
import { ResultHero, StatGrid } from "@/features/tools/kit/ui";
import { parseNumberList, stats } from "./math";

const SAMPLE = "72, 85, 85, 90, 64, 78, 85, 92, 70, 88";
const n = (v: number) => num(v, 6);

export default function AverageCalculator() {
  const [text, setText] = useState(SAMPLE);

  const result = useMemo(() => {
    if (!text.trim()) return { error: "Type or paste some numbers." };
    try {
      return { s: stats(parseNumberList(text)) };
    } catch (e) {
      return { error: (e as Error).message };
    }
  }, [text]);

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
        <Field label="Numbers" htmlFor="avg-input" hint="Separate with commas, spaces or new lines. You can paste a column from Excel or Google Sheets.">
          <TextArea id="avg-input" value={text} onChange={(e) => setText(e.target.value)} rows={9} className="kp-scroll font-mono" spellCheck={false} />
        </Field>
        <div className="flex flex-wrap gap-2">
          <SecondaryButton onClick={() => setText(SAMPLE)}>Sample</SecondaryButton>
          <SecondaryButton onClick={() => setText("")}>Clear</SecondaryButton>
        </div>
        {"s" in result && result.s && (
          <div className="rounded-lg border-2 border-ink bg-cream p-2">
            <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-ink-muted">Sorted</p>
            <p className="kp-scroll max-h-24 overflow-auto break-words font-mono text-xs text-ink">{result.s.sorted.map((x) => n(x)).join(", ")}</p>
          </div>
        )}
      </div>

      <div className="min-w-0 space-y-3">
        {"error" in result ? (
          <Notice tone="warning">{result.error}</Notice>
        ) : (
          <>
            <ResultHero label="Mean (average)" value={n(result.s.mean)} sub={`Sum ${n(result.s.sum)} ÷ count ${result.s.count}`} />
            <StatGrid
              columns={3}
              items={[
                { label: "Median", value: n(result.s.median), hint: "Middle value when sorted" },
                {
                  label: "Mode",
                  value: result.s.modes.length ? result.s.modes.map((m) => n(m)).join(", ") : "None",
                  hint: result.s.modes.length ? `Appears ${result.s.modeCount} times` : "Every value appears once",
                },
                { label: "Range", value: n(result.s.range), hint: `${n(result.s.min)} to ${n(result.s.max)}` },
                { label: "Count", value: String(result.s.count) },
                { label: "Sum", value: n(result.s.sum) },
                { label: "Geometric mean", value: n(result.s.geometric), hint: Number.isNaN(result.s.geometric) ? "Needs all values > 0" : undefined },
                { label: "Harmonic mean", value: n(result.s.harmonic), hint: Number.isNaN(result.s.harmonic) ? "Needs all values > 0" : undefined },
                { label: "Std dev (sample)", value: n(result.s.sampleSd), hint: "Divides by n − 1" },
                { label: "Std dev (population)", value: n(result.s.popSd), hint: "Divides by n" },
              ]}
            />
            <Notice>Use the sample standard deviation when your numbers are a sample of a larger group (most cases), and the population one when you have every value.</Notice>
          </>
        )}
      </div>
    </div>
  );
}
