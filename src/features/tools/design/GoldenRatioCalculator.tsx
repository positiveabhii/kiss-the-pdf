"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { PHI, goldenSequence } from "./calc-core";
import { msg } from "@/i18n/msg";
import type { Translate } from "@/i18n/format";
import { useT } from "@/i18n/client";

const FIELDS: CalcField[] = [
  {
    key: "mode",
    label: msg("I know the"),
    kind: "segmented",
    default: "total",
    options: [
      { value: "total", label: msg("Total (a + b)") },
      { value: "a", label: msg("Longer part (a)") },
      { value: "b", label: msg("Shorter part (b)") },
    ],
  },
  { key: "value", label: msg("Value"), kind: "number", default: 960, min: 0, hint: msg("Any unit: px, mm, cm, inches…") },
  { key: "decimals", label: msg("Decimals"), kind: "select", default: "2", options: ["0", "1", "2", "3", "4"].map((d) => ({ value: d, label: d })) },
];

function compute(v: CalcValues, t: Translate) {
  const x = v.n("value");
  const d = Number(v.s("decimals"));
  if (!(x > 0)) return { error: msg("Enter a value above 0.") };
  const mode = v.s("mode");
  const a = mode === "total" ? x / PHI : mode === "a" ? x : x * PHI;
  const b = mode === "total" ? x - a : mode === "a" ? x / PHI : x;
  const total = a + b;
  const f = (n: number) => num(n, d);
  return {
    primary: { label: "a : b = 1.618 : 1", value: `${f(a)} + ${f(b)}`, sub: t("Total {total} · a is {a}% · b is {b}%", { total: f(total), a: num((a / total) * 100, 2), b: num((b / total) * 100, 2) }) },
    items: [
      { label: msg("Longer part (a)"), value: f(a) },
      { label: msg("Shorter part (b)"), value: f(b) },
      { label: msg("Total (a + b)"), value: f(total) },
      { label: msg("Golden rectangle height for width a+b"), value: f(total / PHI) },
    ],
    breakdown: [
      { label: "a", value: a, display: f(a), tone: "bg-butter" },
      { label: "b", value: b, display: f(b), tone: "bg-violet" },
    ],
    table: {
      caption: msg("Golden sequence (× φ per step)"),
      columns: [msg("Step"), msg("Value"), msg("Use for")],
      rows: goldenSequence(mode === "total" ? total : mode === "a" ? a : b, 3, 3).map((s) => [
        s.step === 0 ? t("0 (input)") : s.step > 0 ? `+${s.step}` : String(s.step),
        f(s.value),
        s.step === 0 ? t("base") : s.step > 0 ? (s.step === 1 ? t("next size up") : t("larger heading / section")) : s.step === -1 ? t("next size down") : t("small text / spacing"),
      ]),
    },
    notes: [t("φ (phi) = (1 + √5) ÷ 2 ≈ {phi}. Two lengths are in the golden ratio when a ÷ b = (a + b) ÷ a.", { phi: PHI.toFixed(6) })],
  };
}

/** Split a length in the golden ratio, or find the matching part. */
export default function GoldenRatioCalculator() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} />;
}
