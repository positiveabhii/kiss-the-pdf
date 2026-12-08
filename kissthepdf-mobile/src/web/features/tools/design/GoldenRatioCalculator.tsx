// Copied from kissthepdf-web/src/features/tools/design/GoldenRatioCalculator.tsx by scripts/sync-from-web.mjs (source sha256 91dd510d4aa4).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/kit/CalculatorTool";
import { num } from "@/kit/format";
import { PHI, goldenSequence } from "./calc-core";

const FIELDS: CalcField[] = [
  {
    key: "mode",
    label: "I know the",
    kind: "segmented",
    default: "total",
    options: [
      { value: "total", label: "Total (a + b)" },
      { value: "a", label: "Longer part (a)" },
      { value: "b", label: "Shorter part (b)" },
    ],
  },
  { key: "value", label: "Value", kind: "number", default: 960, min: 0, hint: "Any unit: px, mm, cm, inches…" },
  { key: "decimals", label: "Decimals", kind: "select", default: "2", options: ["0", "1", "2", "3", "4"].map((d) => ({ value: d, label: d })) },
];

function compute(v: CalcValues) {
  const x = v.n("value");
  const d = Number(v.s("decimals"));
  if (!(x > 0)) return { error: "Enter a value above 0." };
  const mode = v.s("mode");
  const a = mode === "total" ? x / PHI : mode === "a" ? x : x * PHI;
  const b = mode === "total" ? x - a : mode === "a" ? x / PHI : x;
  const total = a + b;
  const f = (n: number) => num(n, d);
  return {
    primary: { label: "a : b = 1.618 : 1", value: `${f(a)} + ${f(b)}`, sub: `Total ${f(total)} · a is ${num((a / total) * 100, 2)}% · b is ${num((b / total) * 100, 2)}%` },
    items: [
      { label: "Longer part (a)", value: f(a) },
      { label: "Shorter part (b)", value: f(b) },
      { label: "Total (a + b)", value: f(total) },
      { label: "Golden rectangle height for width a+b", value: f(total / PHI) },
    ],
    breakdown: [
      { label: "a", value: a, display: f(a), tone: "bg-butter" },
      { label: "b", value: b, display: f(b), tone: "bg-violet" },
    ],
    table: {
      caption: "Golden sequence (× φ per step)",
      columns: ["Step", "Value", "Use for"],
      rows: goldenSequence(mode === "total" ? total : mode === "a" ? a : b, 3, 3).map((s) => [
        s.step === 0 ? "0 (input)" : s.step > 0 ? `+${s.step}` : String(s.step),
        f(s.value),
        s.step === 0 ? "base" : s.step > 0 ? (s.step === 1 ? "next size up" : "larger heading / section") : s.step === -1 ? "next size down" : "small text / spacing",
      ]),
    },
    notes: [`φ (phi) = (1 + √5) ÷ 2 ≈ ${PHI.toFixed(6)}. Two lengths are in the golden ratio when a ÷ b = (a + b) ÷ a.`],
  };
}

/** Split a length in the golden ratio, or find the matching part. */
export default function GoldenRatioCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
