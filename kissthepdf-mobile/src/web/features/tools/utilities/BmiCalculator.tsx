// Copied from kissthepdf-web/src/features/tools/utilities/BmiCalculator.tsx by scripts/sync-from-web.mjs (source sha256 22829127b8fc).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import type { CalcResult, CalcValues } from "@/kit/CalculatorTool";
import { num } from "@/kit/format";
import { MultiCalc, type CalcMode } from "@/kit/MultiCalc";
import { ASIAN_BANDS, bmi, bmiBand, kgToLb, WHO_BANDS, weightForBmi } from "./health";
import { IMPERIAL_BODY, METRIC_BODY, bodyError, readBody } from "./body";

function makeCompute(imperial: boolean) {
  return (v: CalcValues): CalcResult => {
    const { kg, cm } = readBody(v, imperial);
    const err = bodyError(kg, cm);
    if (err) return { error: err };
    const asian = v.b("asian");
    const bands = asian ? ASIAN_BANDS : WHO_BANDS;
    const value = bmi(kg, cm);
    const band = bmiBand(value, bands);
    const healthyMax = asian ? 22.9 : 24.9;
    const lo = weightForBmi(18.5, cm);
    const hi = weightForBmi(healthyMax, cm);
    const w = (x: number) => (imperial ? `${num(kgToLb(x), 1)} lb` : `${num(x, 1)} kg`);
    const toHealthy = value < 18.5 ? `Gain ${w(lo - kg)} to reach BMI 18.5` : value > healthyMax ? `Lose ${w(kg - hi)} to reach BMI ${healthyMax}` : "Already in range";
    return {
      primary: { label: "Your BMI", value: num(value, 1), sub: `${band.label}${asian ? " (Asian cut-offs)" : " (WHO adult categories)"}` },
      items: [
        { label: "Healthy weight for your height", value: `${w(lo)} – ${w(hi)}`, hint: `BMI 18.5 – ${healthyMax}` },
        { label: "To reach the healthy range", value: toHealthy },
        { label: "BMI Prime", value: num(value / (asian ? 23 : 25), 2), hint: "BMI ÷ upper healthy limit; 1.0 = at the limit" },
        { label: "Ponderal index", value: `${num(kg / (cm / 100) ** 3, 1)} kg/m³` },
      ],
      table: {
        caption: asian ? "Categories for Asian adults" : "WHO categories for adults",
        columns: ["Category", "BMI", "Weight for your height"],
        rows: bands.map((b) => [
          b.label + (b === band ? "  ← you" : ""),
          b.max === Infinity ? `${b.min} and above` : b.min === 0 ? `below ${b.max}` : `${b.min} – ${num(b.max - 0.1, 1)}`,
          b.max === Infinity ? `${w(weightForBmi(b.min, cm))}+` : b.min === 0 ? `under ${w(weightForBmi(b.max, cm))}` : `${w(weightForBmi(b.min, cm))} – ${w(weightForBmi(b.max, cm))}`,
        ]),
      },
      notes: [
        "BMI = weight (kg) ÷ height (m)². It is a screening number for adults (18+), not a diagnosis: it does not tell muscle from fat, and it is not used the same way for children, pregnancy or older adults. Talk to a doctor about your health.",
        ...(asian ? [] : ["For South Asian, Chinese and other Asian adults, health risks rise at a lower BMI. The WHO suggests action from 23, and India's guidelines treat 23–24.9 as overweight and 25+ as obese. Tick \"Asian cut-offs\" to use them."]),
      ],
    };
  };
}

const ASIAN = { key: "asian", label: "Use Asian cut-offs (overweight from 23, obese from 25)", kind: "toggle" as const, default: false };

const MODES: CalcMode[] = [
  { id: "metric", label: "Metric (kg, cm)", fields: [...METRIC_BODY, ASIAN], compute: makeCompute(false) },
  { id: "imperial", label: "US / Imperial (lb, ft, in)", fields: [...IMPERIAL_BODY, ASIAN], compute: makeCompute(true) },
];

export default function BmiCalculator({ units }: { units?: string }) {
  return <MultiCalc modes={MODES} initial={units} label="Units" />;
}
