"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { toScientificNotation } from "./math-extra";
import type { Translate } from "@/i18n/format";
import { useCompute } from "./use-compute";
import { msg } from "@/i18n/msg";

const FIELDS: CalcField[] = [
  { key: "value", label: msg("Number (decimal or E-notation)"), kind: "text", default: "0.000452", placeholder: "e.g. 299792458, 6.022e23, 0.000452" },
];

function compute(v: CalcValues, t: Translate): CalcResult {
  const raw = v.s("value").trim().replace(/,/g, "").replace(/[×*]\s*10\^/i, "e");
  if (!raw) return { error: msg("Enter a number.") };
  const x = Number(raw);
  if (!Number.isFinite(x)) return { error: msg("Could not parse that number. Try e.g. 123000 or 4.5e-6.") };
  const res = toScientificNotation(x);

  const abs = Math.abs(x);
  const decimalStr =
    abs === 0
      ? "0"
      : abs >= 1e21 || abs < 1e-6
        ? x.toPrecision(12)
        : x.toLocaleString("en-US", { maximumFractionDigits: 12 });

  return {
    primary: { label: msg("Scientific notation"), value: res.scientific, sub: t("E-notation: {value}", { value: res.eNotation }) },
    items: [
      { label: msg("E-notation"), value: res.eNotation },
      { label: msg("Engineering notation"), value: res.engineering },
      { label: msg("Order of magnitude"), value: x === 0 ? "—" : `10^${res.exponent}` },
      { label: msg("Mantissa (a)"), value: String(res.mantissa) },
      { label: msg("Standard decimal form"), value: decimalStr },
    ],
  };
}

export default function ScientificNotationConverter() {
  const translated = useCompute(compute);
  return <CalculatorTool fields={FIELDS} compute={translated} />;
}
