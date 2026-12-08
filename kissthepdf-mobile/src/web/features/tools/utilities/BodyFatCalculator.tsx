// Copied from kissthepdf-web/src/features/tools/utilities/BodyFatCalculator.tsx by scripts/sync-from-web.mjs (source sha256 79087042cbd6).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import type { CalcField, CalcResult, CalcValues } from "@/kit/CalculatorTool";
import { num } from "@/kit/format";
import { MultiCalc, type CalcMode } from "@/kit/MultiCalc";
import { bodyFatCategory, IN_CM, kgToLb, lbToKg, navyBodyFat, type Sex } from "./health";
import { SEX_FIELD } from "./body";

function makeCompute(imperial: boolean) {
  return (v: CalcValues): CalcResult => {
    const k = imperial ? IN_CM : 1;
    const sex = v.s("sex") as Sex;
    const height = v.n("height") * k;
    const neck = v.n("neck") * k;
    const waist = v.n("waist") * k;
    const hip = v.n("hip") * k;
    const weightKg = imperial ? lbToKg(v.n("weight")) : v.n("weight");
    if (![height, neck, waist].every((x) => x > 0)) return { error: "Enter your height, neck and waist measurements." };
    if (height < 100 || height > 250) return { error: "Enter a height between 100 and 250 cm (39–98 in)." };
    const pct = navyBodyFat(sex, height, neck, waist, hip);
    if (!(pct > 0 && pct < 75)) return { error: "These measurements give an unrealistic result. Measure again: neck below the larynx, waist at the navel (men) or narrowest point (women), hips at the widest point." };
    const category = bodyFatCategory(sex, pct);
    const w = (kg: number) => (imperial ? `${num(kgToLb(kg), 1)} lb` : `${num(kg, 1)} kg`);
    const hasWeight = weightKg > 0;
    const fat = hasWeight ? (weightKg * pct) / 100 : NaN;
    const bands = sex === "male" ? [["Essential fat", "2–5%"], ["Athletes", "6–13%"], ["Fitness", "14–17%"], ["Average", "18–24%"], ["Obese", "25%+"]] : [["Essential fat", "10–13%"], ["Athletes", "14–20%"], ["Fitness", "21–24%"], ["Average", "25–31%"], ["Obese", "32%+"]];
    return {
      primary: { label: "Body fat (US Navy method)", value: `${num(pct, 1)}%`, sub: category },
      items: [
        { label: "Fat mass", value: hasWeight ? w(fat) : "Add weight to see" },
        { label: "Lean mass", value: hasWeight ? w(weightKg - fat) : "Add weight to see" },
        { label: "Waist-to-height ratio", value: num(waist / height, 2), hint: "Under 0.5 is generally considered healthy" },
        ...(sex === "female" && hip > 0 ? [{ label: "Waist-to-hip ratio", value: num(waist / hip, 2) }] : []),
      ],
      breakdown: hasWeight ? [{ label: "Fat", value: fat, display: w(fat), tone: "bg-butter" }, { label: "Lean", value: weightKg - fat, display: w(weightKg - fat), tone: "bg-mint" }] : undefined,
      table: { caption: `Categories for ${sex === "male" ? "men" : "women"} (American Council on Exercise)`, columns: ["Category", "Body fat"], rows: bands.map(([c, r]) => [c + (c === category ? "  ← you" : ""), r]) },
      notes: [
        sex === "male"
          ? "Men: %BF = 495 ÷ (1.0324 − 0.19077 × log10(waist − neck) + 0.15456 × log10(height)) − 450, in centimetres."
          : "Women: %BF = 495 ÷ (1.29579 − 0.35004 × log10(waist + hip − neck) + 0.22100 × log10(height)) − 450, in centimetres.",
        "The tape-measure method is usually within about 3–4 percentage points of lab methods such as DEXA. Measure in the morning, relaxed, with the tape snug but not pressing. Not medical advice.",
      ],
    };
  };
}

const fields = (imperial: boolean): CalcField[] => {
  const u = imperial ? "in" : "cm";
  return [
    SEX_FIELD,
    { key: "height", label: "Height", kind: "number", default: imperial ? 70 : 178, min: 1, step: 0.5, suffix: u },
    { key: "neck", label: "Neck (below the Adam's apple)", kind: "number", default: imperial ? 15 : 38, min: 1, step: 0.5, suffix: u },
    { key: "waist", label: "Waist (men: at navel · women: narrowest)", kind: "number", default: imperial ? 34 : 86, min: 1, step: 0.5, suffix: u },
    { key: "hip", label: "Hip (women only, widest point)", kind: "number", default: imperial ? 39 : 100, min: 0, step: 0.5, suffix: u },
    { key: "weight", label: "Weight (optional, for fat mass)", kind: "number", default: imperial ? 176 : 80, min: 0, step: 0.5, suffix: imperial ? "lb" : "kg" },
  ];
};

const MODES: CalcMode[] = [
  { id: "metric", label: "Centimetres", fields: fields(false), compute: makeCompute(false) },
  { id: "imperial", label: "Inches", fields: fields(true), compute: makeCompute(true) },
];

export default function BodyFatCalculator() {
  return <MultiCalc modes={MODES} label="Units" columns={2} />;
}
