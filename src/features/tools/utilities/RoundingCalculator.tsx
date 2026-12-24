"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { roundWithMode, type RoundMode } from "./math-extra";
import type { Translate } from "@/i18n/format";
import { useCompute } from "./use-compute";
import { msg } from "@/i18n/msg";

const FIELDS: CalcField[] = [
  { key: "value", label: msg("Number to round"), kind: "number", default: 3.14159265, step: 0.0001 },
  { key: "decimals", label: msg("Decimal places"), kind: "number", default: 2, min: -6, max: 12, step: 1, hint: msg("Use negative values (−1 = nearest 10, −2 = nearest 100).") },
  {
    key: "mode",
    label: msg("Rounding rule"),
    kind: "select",
    default: "half-up",
    options: [
      { value: "half-up", label: msg("Half up (standard: 2.5 → 3)") },
      { value: "half-even", label: msg("Banker's / half to even (2.5 → 2)") },
      { value: "half-down", label: msg("Half down (2.5 → 2)") },
      { value: "ceil", label: msg("Ceiling (always up)") },
      { value: "floor", label: msg("Floor (always down)") },
      { value: "trunc", label: msg("Truncate (toward zero)") },
    ],
  },
];

function compute(v: CalcValues, t: Translate): CalcResult {
  const val = v.n("value");
  const decimals = Math.floor(v.n("decimals"));
  const mode = v.s("mode") as RoundMode;
  if (!Number.isFinite(val)) return { error: msg("Enter a finite number.") };
  if (!(decimals >= -6 && decimals <= 12)) return { error: msg("Decimal places must be between −6 and 12.") };

  const rounded = roundWithMode(val, decimals, mode);
  const fmt = (x: number) => (decimals >= 0 ? x.toFixed(decimals) : x.toLocaleString("en-US"));

  return {
    primary: { label: msg("Rounded value"), value: fmt(rounded), sub: t("Original: {value} · Rule: {rule}", { value: String(val), rule: mode }) },
    items: [
      { label: msg("Standard (half up)"), value: fmt(roundWithMode(val, decimals, "half-up")) },
      { label: msg("Banker's (half to even)"), value: fmt(roundWithMode(val, decimals, "half-even")) },
      { label: msg("Half down"), value: fmt(roundWithMode(val, decimals, "half-down")) },
      { label: msg("Ceiling (round up)"), value: fmt(roundWithMode(val, decimals, "ceil")) },
      { label: msg("Floor (round down)"), value: fmt(roundWithMode(val, decimals, "floor")) },
      { label: msg("Truncate"), value: fmt(roundWithMode(val, decimals, "trunc")) },
    ],
  };
}

export default function RoundingCalculator() {
  const translated = useCompute(compute);
  return <CalculatorTool fields={FIELDS} compute={translated} />;
}
