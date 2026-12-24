"use client";

import type { CalcField, CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { MultiCalc, type CalcMode } from "./MultiCalc";
import { bodyFatCategory, IN_CM, kgToLb, lbToKg, navyBodyFat, type Sex } from "./health";
import { SEX_FIELD } from "./body";
import type { Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

function makeCompute(imperial: boolean) {
  return (v: CalcValues, t: Translate): CalcResult => {
    const k = imperial ? IN_CM : 1;
    const sex = v.s("sex") as Sex;
    const height = v.n("height") * k;
    const neck = v.n("neck") * k;
    const waist = v.n("waist") * k;
    const hip = v.n("hip") * k;
    const weightKg = imperial ? lbToKg(v.n("weight")) : v.n("weight");
    if (![height, neck, waist].every((x) => x > 0)) return { error: msg("Enter your height, neck and waist measurements.") };
    if (height < 100 || height > 250) return { error: msg("Enter a height between 100 and 250 cm (39–98 in).") };
    const pct = navyBodyFat(sex, height, neck, waist, hip);
    if (!(pct > 0 && pct < 75)) return { error: msg("These measurements give an unrealistic result. Measure again: neck below the larynx, waist at the navel (men) or narrowest point (women), hips at the widest point.") };
    const category = bodyFatCategory(sex, pct);
    const w = (kg: number) => (imperial ? `${num(kgToLb(kg), 1)} lb` : `${num(kg, 1)} kg`);
    const hasWeight = weightKg > 0;
    const fat = hasWeight ? (weightKg * pct) / 100 : NaN;
    const bands = sex === "male" ? [[msg("Essential fat"), "2–5%"], [msg("Athletes"), "6–13%"], [msg("Fitness"), "14–17%"], [msg("Average"), "18–24%"], [msg("Obese"), "25%+"]] : [[msg("Essential fat"), "10–13%"], [msg("Athletes"), "14–20%"], [msg("Fitness"), "21–24%"], [msg("Average"), "25–31%"], [msg("Obese"), "32%+"]];
    return {
      primary: { label: msg("Body fat (US Navy method)"), value: `${num(pct, 1)}%`, sub: category },
      items: [
        { label: msg("Fat mass"), value: hasWeight ? w(fat) : t("Add weight to see") },
        { label: msg("Lean mass"), value: hasWeight ? w(weightKg - fat) : t("Add weight to see") },
        { label: msg("Waist-to-height ratio"), value: num(waist / height, 2), hint: msg("Under 0.5 is generally considered healthy") },
        ...(sex === "female" && hip > 0 ? [{ label: msg("Waist-to-hip ratio"), value: num(waist / hip, 2) }] : []),
      ],
      breakdown: hasWeight ? [{ label: msg("Fat"), value: fat, display: w(fat), tone: "bg-butter" }, { label: msg("Lean"), value: weightKg - fat, display: w(weightKg - fat), tone: "bg-mint" }] : undefined,
      table: { caption: sex === "male" ? msg("Categories for men (American Council on Exercise)") : msg("Categories for women (American Council on Exercise)"), columns: [msg("Category"), msg("Body fat")], rows: bands.map(([c, r]) => [t(c) + (c === category ? `  ← ${t("you")}` : ""), r]) },
      notes: [
        sex === "male"
          ? msg("Men: %BF = 495 ÷ (1.0324 − 0.19077 × log10(waist − neck) + 0.15456 × log10(height)) − 450, in centimetres.")
          : msg("Women: %BF = 495 ÷ (1.29579 − 0.35004 × log10(waist + hip − neck) + 0.22100 × log10(height)) − 450, in centimetres."),
        msg("The tape-measure method is usually within about 3–4 percentage points of lab methods such as DEXA. Measure in the morning, relaxed, with the tape snug but not pressing. Not medical advice."),
      ],
    };
  };
}

const fields = (imperial: boolean): CalcField[] => {
  const u = imperial ? "in" : "cm";
  return [
    SEX_FIELD,
    { key: "height", label: msg("Height"), kind: "number", default: imperial ? 70 : 178, min: 1, step: 0.5, suffix: u },
    { key: "neck", label: msg("Neck (below the Adam's apple)"), kind: "number", default: imperial ? 15 : 38, min: 1, step: 0.5, suffix: u },
    { key: "waist", label: msg("Waist (men: at navel · women: narrowest)"), kind: "number", default: imperial ? 34 : 86, min: 1, step: 0.5, suffix: u },
    { key: "hip", label: msg("Hip (women only, widest point)"), kind: "number", default: imperial ? 39 : 100, min: 0, step: 0.5, suffix: u },
    { key: "weight", label: msg("Weight (optional, for fat mass)"), kind: "number", default: imperial ? 176 : 80, min: 0, step: 0.5, suffix: imperial ? "lb" : "kg" },
  ];
};

const MODES: CalcMode[] = [
  { id: "metric", label: msg("Centimetres"), fields: fields(false), compute: makeCompute(false) },
  { id: "imperial", label: msg("Inches"), fields: fields(true), compute: makeCompute(true) },
];

export default function BodyFatCalculator() {
  return <MultiCalc modes={MODES} label={msg("Units")} columns={2} />;
}
