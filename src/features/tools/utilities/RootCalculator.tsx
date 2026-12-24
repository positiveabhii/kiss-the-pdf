"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { simplifyNthRoot } from "./math-extra";
import type { Translate } from "@/i18n/format";
import { useCompute } from "./use-compute";
import { msg } from "@/i18n/msg";

const n = (v: number) => num(v, 8);

const FIELDS: CalcField[] = [
  { key: "radicand", label: msg("Number (x)"), kind: "number", default: 72, step: 1 },
  { key: "index", label: msg("Root degree (n)"), kind: "number", default: 2, min: 2, max: 100, step: 1, hint: msg("2 = square root (√x), 3 = cube root (∛x), etc.") },
];

function compute(v: CalcValues, t: Translate): CalcResult {
  const x = v.n("radicand");
  const idx = Math.floor(v.n("index"));
  if (!Number.isFinite(x)) return { error: msg("Enter a valid number.") };
  if (!(idx >= 2 && idx <= 100)) return { error: msg("Root degree n must be an integer between 2 and 100.") };
  if (x < 0 && idx % 2 === 0) return { error: msg("Even roots of negative numbers are complex (imaginary): try an odd root degree or a positive number.") };

  const res = simplifyNthRoot(x, idx);
  const radicalSymbol = idx === 2 ? "√" : idx === 3 ? "∛" : idx === 4 ? "∜" : `${idx}√`;
  const simplifiedText = Number.isInteger(x) && Math.abs(x) <= 1e9
    ? res.inside === 1
      ? String(res.outside)
      : res.outside === 1
        ? `${radicalSymbol}${res.inside}`
        : `${res.outside}${radicalSymbol}${res.inside}`
    : t("Decimal input (exact form for integers)");

  return {
    primary: {
      label: `${idx === 2 ? t("Square root") : idx === 3 ? t("Cube root") : t("{degree}th root", { degree: String(idx) })} (${radicalSymbol}${x})`,
      value: n(res.value),
      sub: Number.isInteger(x) && Math.abs(x) <= 1e9 ? t("Simplified radical: {value}", { value: simplifiedText }) : undefined,
    },
    items: [
      { label: msg("Simplified radical form"), value: simplifiedText },
      { label: msg("Coefficient outside"), value: String(res.outside) },
      { label: msg("Radicand remaining inside"), value: String(res.inside) },
      { label: msg("Principal & opposite (even root)"), value: idx % 2 === 0 && x > 0 ? `± ${n(res.value)}` : n(res.value) },
      { label: msg("Reciprocal (1 / root)"), value: res.value !== 0 ? n(1 / res.value) : t("Undefined") },
    ],
  };
}

export default function RootCalculator() {
  const translated = useCompute(compute);
  return <CalculatorTool fields={FIELDS} compute={translated} />;
}
