"use client";

import { useMemo, useState } from "react";
import { Field, Notice } from "@/features/tools/core/ui";
import { num } from "@/features/tools/kit/format";
import { CodeOutput, ResultHero, StatGrid } from "@/features/tools/kit/ui";
import { factorial, factorialTrailingZeros, FACTORIAL_LIMIT, scientific } from "./math";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

export default function FactorialCalculator() {
  const t = useT();
  const [raw, setRaw] = useState("52");

  const result = useMemo(() => {
    const text = raw.trim();
    if (!text) return { error: t("Enter a whole number.") };
    if (!/^\d+$/.test(text)) return { error: t("Factorial is defined for whole numbers 0, 1, 2, … (for decimals use the gamma function in the Scientific Calculator: 0.5! works there).") };
    const n = Number(text);
    if (n > FACTORIAL_LIMIT) return { error: t("Enter a number up to {max}. {max}! already has about 99,000 digits.", { max: num(FACTORIAL_LIMIT, 0) }) };
    const v = factorial(n);
    const s = v.toString();
    return { n, s, zeros: factorialTrailingZeros(n) };
  }, [raw, t]);

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
        <Field label="n" htmlFor="fact-n" hint={t("Whole number from 0 to {max}. Exact result, no rounding.", { max: num(FACTORIAL_LIMIT, 0) })}>
          <input
            id="fact-n"
            inputMode="numeric"
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            className="w-full rounded-lg border-2 border-ink bg-white px-3 py-2 font-mono text-lg text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
          />
        </Field>
        <div className="flex flex-wrap gap-1.5">
          {[5, 10, 20, 52, 100, 1000].map((x) => (
            <button key={x} type="button" onClick={() => setRaw(String(x))} className="rounded-full border-2 border-ink bg-white px-3 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
              {x}!
            </button>
          ))}
        </div>
        <Notice>{t("n! = n × (n − 1) × … × 2 × 1, and 0! = 1 by definition. 52! is the number of ways to shuffle a deck of cards.")}</Notice>
      </div>
      <div className="min-w-0 space-y-3">
        {"error" in result ? (
          <Notice tone="warning">{result.error}</Notice>
        ) : (
          <>
            <ResultHero label={`${result.n}!`} value={result.s.length <= 20 ? BigInt(result.s).toLocaleString("en-US") : scientific(result.s, 10)} sub={result.s.length > 20 ? t("Approximation shown; the exact value is below.") : undefined} />
            <StatGrid
              columns={3}
              items={[
                { label: msg("Digits"), value: num(result.s.length, 0) },
                { label: msg("Trailing zeros"), value: num(result.zeros, 0), hint: "⌊n/5⌋ + ⌊n/25⌋ + …" },
                { label: msg("Scientific"), value: scientific(result.s, 8) },
              ]}
            />
            <CodeOutput title={t("Exact value of {expression}", { expression: `${result.n}!` })} code={result.s} fileName={`factorial-${result.n}.txt`} wrap className="max-h-[40vh]" />
          </>
        )}
      </div>
    </div>
  );
}
