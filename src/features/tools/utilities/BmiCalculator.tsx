"use client";

import type { CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { MultiCalc, type CalcMode } from "./MultiCalc";
import { ASIAN_BANDS, bmi, bmiBand, kgToLb, WHO_BANDS, weightForBmi } from "./health";
import { IMPERIAL_BODY, METRIC_BODY, bodyError, readBody } from "./body";
import type { Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

function makeCompute(imperial: boolean) {
  return (v: CalcValues, t: Translate): CalcResult => {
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
    const toHealthy = value < 18.5 ? t("Gain {weight} to reach BMI {bmi}", { weight: w(lo - kg), bmi: "18.5" }) : value > healthyMax ? t("Lose {weight} to reach BMI {bmi}", { weight: w(kg - hi), bmi: String(healthyMax) }) : t("Already in range");
    return {
      primary: { label: msg("Your BMI"), value: num(value, 1), sub: asian ? t("{category} (Asian cut-offs)", { category: t(band.label) }) : t("{category} (WHO adult categories)", { category: t(band.label) }) },
      items: [
        { label: msg("Healthy weight for your height"), value: `${w(lo)} – ${w(hi)}`, hint: `BMI 18.5 – ${healthyMax}` },
        { label: msg("To reach the healthy range"), value: toHealthy },
        { label: msg("BMI Prime"), value: num(value / (asian ? 23 : 25), 2), hint: msg("BMI ÷ upper healthy limit; 1.0 = at the limit") },
        { label: msg("Ponderal index"), value: `${num(kg / (cm / 100) ** 3, 1)} kg/m³` },
      ],
      table: {
        caption: asian ? msg("Categories for Asian adults") : msg("WHO categories for adults"),
        columns: [msg("Category"), msg("BMI"), msg("Weight for your height")],
        rows: bands.map((b) => [
          t(b.label) + (b === band ? `  ← ${t("you")}` : ""),
          b.max === Infinity ? t("{value} and above", { value: String(b.min) }) : b.min === 0 ? t("below {value}", { value: String(b.max) }) : `${b.min} – ${num(b.max - 0.1, 1)}`,
          b.max === Infinity ? `${w(weightForBmi(b.min, cm))}+` : b.min === 0 ? t("under {value}", { value: w(weightForBmi(b.max, cm)) }) : `${w(weightForBmi(b.min, cm))} – ${w(weightForBmi(b.max, cm))}`,
        ]),
      },
      notes: [
        msg("BMI = weight (kg) ÷ height (m)². It is a screening number for adults (18+), not a diagnosis: it does not tell muscle from fat, and it is not used the same way for children, pregnancy or older adults. Talk to a doctor about your health."),
        ...(asian ? [] : [msg("For South Asian, Chinese and other Asian adults, health risks rise at a lower BMI. The WHO suggests action from 23, and India's guidelines treat 23–24.9 as overweight and 25+ as obese. Tick \"Asian cut-offs\" to use them.")]),
      ],
    };
  };
}

const ASIAN = { key: "asian", label: msg("Use Asian cut-offs (overweight from 23, obese from 25)"), kind: "toggle" as const, default: false };

const MODES: CalcMode[] = [
  { id: "metric", label: msg("Metric (kg, cm)"), fields: [...METRIC_BODY, ASIAN], compute: makeCompute(false) },
  { id: "imperial", label: msg("US / Imperial (lb, ft, in)"), fields: [...IMPERIAL_BODY, ASIAN], compute: makeCompute(true) },
];

export default function BmiCalculator({ units }: { units?: string }) {
  return <MultiCalc modes={MODES} initial={units} label={msg("Units")} />;
}
