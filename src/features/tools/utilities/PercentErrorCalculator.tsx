"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { percentError } from "./math-extra";
import type { Translate } from "@/i18n/format";
import { useCompute } from "./use-compute";
import { msg } from "@/i18n/msg";

const n = (v: number) => num(v, 6);

const FIELDS: CalcField[] = [
  { key: "measured", label: msg("Observed / measured value"), kind: "number", default: 9.65, step: 0.01 },
  { key: "exact", label: msg("True / theoretical value"), kind: "number", default: 9.81, step: 0.01 },
];

function compute(v: CalcValues, t: Translate): CalcResult {
  const measured = v.n("measured");
  const exact = v.n("exact");
  if (!Number.isFinite(measured) || !Number.isFinite(exact)) return { error: msg("Enter valid observed and true values.") };
  if (exact === 0) return { error: msg("True value cannot be 0 because percent error divides by the theoretical value.") };
  const res = percentError(measured, exact);
  return {
    primary: {
      label: msg("Percent error"),
      value: `${n(res.pctError)}%`,
      sub: t("Absolute error = {absolute} · Signed error = {signed}", { absolute: n(res.absError), signed: `${res.signedPctError > 0 ? "+" : ""}${n(res.signedPctError)}%` }),
    },
    items: [
      { label: msg("Absolute error |O − T|"), value: n(res.absError) },
      { label: msg("Signed error (O − T)"), value: `${res.signedError > 0 ? "+" : ""}${n(res.signedError)}` },
      { label: msg("Relative error"), value: n(res.absError / Math.abs(exact)) },
      { label: msg("Signed percent error"), value: `${res.signedPctError > 0 ? "+" : ""}${n(res.signedPctError)}%` },
    ],
    notes: [msg("Formula: Percent Error = (|Observed − True| ÷ |True|) × 100.")],
  };
}

export default function PercentErrorCalculator() {
  const translated = useCompute(compute);
  return <CalculatorTool fields={FIELDS} compute={translated} />;
}
