"use client";

import type { CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { MultiCalc, type CalcMode } from "./MultiCalc";
import { IDEAL_FORMULAS, IN_CM, idealWeight, kgToLb, weightForBmi, type Sex } from "./health";
import { SEX_FIELD, bodyError } from "./body";
import type { Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

function makeCompute(imperial: boolean) {
  return (v: CalcValues, t: Translate): CalcResult => {
    const cm = imperial ? (v.n("ft") * 12 + (Number.isFinite(v.n("in")) ? v.n("in") : 0)) * IN_CM : v.n("cm");
    const err = bodyError(0, cm, false);
    if (err) return { error: err };
    const sex = v.s("sex") as Sex;
    const w = (kg: number) => (imperial ? `${num(kgToLb(kg), 1)} lb` : `${num(kg, 1)} kg`);
    const results = IDEAL_FORMULAS.map((f) => ({ f, kg: idealWeight(f, sex, cm) }));
    const avg = results.reduce((s, r) => s + r.kg, 0) / results.length;
    const short = cm < 152.4;
    return {
      primary: { label: msg("Ideal weight (average of 4 formulas)"), value: w(avg), sub: t("Healthy BMI range: {range}", { range: `${w(weightForBmi(18.5, cm))} – ${w(weightForBmi(24.9, cm))}` }) },
      items: [
        ...results.map((r) => ({ label: `${r.f.name} (${r.f.year})`, value: w(r.kg) })),
        { label: msg("Healthy BMI range (18.5–24.9)"), value: `${w(weightForBmi(18.5, cm))} – ${w(weightForBmi(24.9, cm))}` },
        { label: msg("Asian BMI range (18.5–22.9)"), value: `${w(weightForBmi(18.5, cm))} – ${w(weightForBmi(22.9, cm))}` },
      ],
      table: {
        caption: msg("The formulas (weight in kg, height in inches over 5 ft)"),
        columns: [msg("Formula"), sex === "male" ? msg("Men") : msg("Women")],
        rows: IDEAL_FORMULAS.map((f) => [`${f.name} (${f.year})`, t("{base} kg + {step} kg per inch over 5 ft", { base: String(f[sex][0]), step: String(f[sex][1]) })]),
      },
      notes: [
        ...(short ? [msg("These formulas were designed for people 5 ft (152 cm) and taller; below that they extrapolate and are less reliable. The BMI range is a better guide.")] : []),
        msg("These formulas were created to estimate medication doses, not to define a perfect weight. They ignore build, muscle and age. A weight anywhere in the healthy BMI range can be healthy. Not medical advice."),
      ],
    };
  };
}

const MODES: CalcMode[] = [
  { id: "metric", label: msg("Centimetres"), fields: [SEX_FIELD, { key: "cm", label: msg("Height"), kind: "number", default: 170, min: 50, step: 0.5, suffix: "cm" }], compute: makeCompute(false) },
  {
    id: "imperial",
    label: msg("Feet and inches"),
    fields: [
      SEX_FIELD,
      { key: "ft", label: msg("Height (feet)"), kind: "number", default: 5, min: 1, max: 8, step: 1, suffix: "ft" },
      { key: "in", label: msg("Height (inches)"), kind: "number", default: 7, min: 0, max: 11.9, step: 0.5, suffix: "in" },
    ],
    compute: makeCompute(true),
  },
];

export default function IdealWeightCalculator() {
  return <MultiCalc modes={MODES} label={msg("Units")} />;
}
