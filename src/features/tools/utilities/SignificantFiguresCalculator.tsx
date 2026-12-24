"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { countSignificantFigures, roundToSigFigs, toScientificNotation } from "./math-extra";
import type { Translate } from "@/i18n/format";
import { useCompute } from "./use-compute";
import { msg } from "@/i18n/msg";

const FIELDS: CalcField[] = [
  { key: "raw", label: msg("Number"), kind: "text", default: "0.004520", placeholder: "e.g. 0.004520, 1200, 3.1400e5" },
  { key: "sig", label: msg("Round to significant figures"), kind: "number", default: 3, min: 1, max: 15, step: 1 },
];

function compute(v: CalcValues, t: Translate): CalcResult {
  const raw = v.s("raw").trim();
  const sig = Math.floor(v.n("sig"));
  if (!raw) return { error: msg("Enter a number.") };
  if (!(sig >= 1 && sig <= 15)) return { error: msg("Significant figures target must be between 1 and 15.") };

  const counted = countSignificantFigures(raw);
  const parsed = Number(raw.replace(/,/g, ""));
  if (!Number.isFinite(parsed) || counted.count === 0) return { error: msg("Enter a valid decimal or E-notation number.") };

  const rounded = roundToSigFigs(parsed, sig);
  const sci = toScientificNotation(Number(rounded));
  return {
    primary: { label: msg("Significant figures"), value: String(counted.count), sub: t("Rounded to {count} sig figs: {value}", { count: String(sig), value: rounded }) },
    items: [
      { label: t("Rounded ({count} sig figs)", { count: String(sig) }), value: rounded },
      { label: msg("In scientific notation"), value: sci.scientific },
      { label: msg("Input digits counted"), value: counted.normalized },
    ],
    notes: [
      msg("Rules: non-zero digits and zeros between them are significant; leading zeros are not; trailing zeros after a decimal point are significant; trailing zeros in a whole number without a decimal point are ambiguous (treated as non-significant)."),
    ],
  };
}

export default function SignificantFiguresCalculator() {
  const translated = useCompute(compute);
  return <CalculatorTool fields={FIELDS} compute={translated} />;
}
