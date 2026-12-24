"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { fibonacciSequence } from "./math-extra";
import type { Translate } from "@/i18n/format";
import { useCompute } from "./use-compute";
import { msg } from "@/i18n/msg";

const FIELDS: CalcField[] = [
  { key: "n", label: msg("Terms to generate (or Nth index)"), kind: "number", default: 20, min: 1, max: 200, step: 1, hint: msg("Generates F(0) … F(N−1) up to 200 terms using exact BigInt.") },
];

function compute(v: CalcValues, t: Translate): CalcResult {
  const count = Math.floor(v.n("n"));
  if (!(count >= 1 && count <= 200)) return { error: msg("Enter between 1 and 200 terms.") };
  const seq = fibonacciSequence(count);
  const last = seq[seq.length - 1];
  const prev = seq.length >= 2 ? seq[seq.length - 2] : BigInt(0);
  const ratio = prev > BigInt(0) ? (Number(last) / Number(prev)).toFixed(10) : "—";
  const sumAll = seq.reduce((a, b) => a + b, BigInt(0));

  return {
    primary: {
      label: t("F({index}) (term {count}, starting at F₀=0)", { index: String(count - 1), count: String(count) }),
      value: last.toLocaleString("en-US"),
      sub: t("Ratio {expression} (φ ≈ 1.6180339887)", { expression: `F(${count - 1}) / F(${count - 2}) = ${ratio}` }),
    },
    items: [
      { label: msg("Sequence preview"), value: seq.slice(0, 15).map((x) => x.toString()).join(", ") + (seq.length > 15 ? "…" : "") },
      { label: t("Sum of first {count} terms", { count: String(count) }), value: sumAll.toLocaleString("en-US") },
      { label: msg("Digits in last term"), value: String(last.toString().length) },
    ],
    table: {
      caption: t("Fibonacci sequence (first {count} terms)", { count: String(count) }),
      columns: [msg("Index n"), "F(n)"],
      rows: seq.map((val, i) => [i, val.toLocaleString("en-US")]),
      csvName: "fibonacci-sequence.csv",
    },
  };
}

export default function FibonacciGenerator() {
  const translated = useCompute(compute);
  return <CalculatorTool fields={FIELDS} compute={translated} />;
}
