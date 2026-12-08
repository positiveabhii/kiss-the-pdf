// Copied from kissthepdf-web/src/features/tools/utilities/IdealWeightCalculator.tsx by scripts/sync-from-web.mjs (source sha256 7c666e0a2c35).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import type { CalcResult, CalcValues } from "@/kit/CalculatorTool";
import { num } from "@/kit/format";
import { MultiCalc, type CalcMode } from "@/kit/MultiCalc";
import { IDEAL_FORMULAS, IN_CM, idealWeight, kgToLb, weightForBmi, type Sex } from "./health";
import { SEX_FIELD, bodyError } from "./body";

function makeCompute(imperial: boolean) {
  return (v: CalcValues): CalcResult => {
    const cm = imperial ? (v.n("ft") * 12 + (Number.isFinite(v.n("in")) ? v.n("in") : 0)) * IN_CM : v.n("cm");
    const err = bodyError(0, cm, false);
    if (err) return { error: err };
    const sex = v.s("sex") as Sex;
    const w = (kg: number) => (imperial ? `${num(kgToLb(kg), 1)} lb` : `${num(kg, 1)} kg`);
    const results = IDEAL_FORMULAS.map((f) => ({ f, kg: idealWeight(f, sex, cm) }));
    const avg = results.reduce((s, r) => s + r.kg, 0) / results.length;
    const short = cm < 152.4;
    return {
      primary: { label: "Ideal weight (average of 4 formulas)", value: w(avg), sub: `Healthy BMI range: ${w(weightForBmi(18.5, cm))} – ${w(weightForBmi(24.9, cm))}` },
      items: [
        ...results.map((r) => ({ label: `${r.f.name} (${r.f.year})`, value: w(r.kg) })),
        { label: "Healthy BMI range (18.5–24.9)", value: `${w(weightForBmi(18.5, cm))} – ${w(weightForBmi(24.9, cm))}` },
        { label: "Asian BMI range (18.5–22.9)", value: `${w(weightForBmi(18.5, cm))} – ${w(weightForBmi(22.9, cm))}` },
      ],
      table: {
        caption: "The formulas (weight in kg, height in inches over 5 ft)",
        columns: ["Formula", sex === "male" ? "Men" : "Women"],
        rows: IDEAL_FORMULAS.map((f) => [`${f.name} (${f.year})`, `${f[sex][0]} kg + ${f[sex][1]} kg per inch over 5 ft`]),
      },
      notes: [
        ...(short ? ["These formulas were designed for people 5 ft (152 cm) and taller; below that they extrapolate and are less reliable. The BMI range is a better guide."] : []),
        "These formulas were created to estimate medication doses, not to define a perfect weight. They ignore build, muscle and age. A weight anywhere in the healthy BMI range can be healthy. Not medical advice.",
      ],
    };
  };
}

const MODES: CalcMode[] = [
  { id: "metric", label: "Centimetres", fields: [SEX_FIELD, { key: "cm", label: "Height", kind: "number", default: 170, min: 50, step: 0.5, suffix: "cm" }], compute: makeCompute(false) },
  {
    id: "imperial",
    label: "Feet and inches",
    fields: [
      SEX_FIELD,
      { key: "ft", label: "Height (feet)", kind: "number", default: 5, min: 1, max: 8, step: 1, suffix: "ft" },
      { key: "in", label: "Height (inches)", kind: "number", default: 7, min: 0, max: 11.9, step: 0.5, suffix: "in" },
    ],
    compute: makeCompute(true),
  },
];

export default function IdealWeightCalculator() {
  return <MultiCalc modes={MODES} label="Units" />;
}
