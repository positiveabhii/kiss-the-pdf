"use client";

import type { CalcField, CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { MultiCalc, type CalcMode } from "./MultiCalc";
import { lbToKg, waterLitres } from "./health";
import type { Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

const L_PER_FLOZ = 0.0295735295625;

function makeCompute(imperial: boolean) {
  return (v: CalcValues, t: Translate): CalcResult => {
    const kg = imperial ? lbToKg(v.n("weight")) : v.n("weight");
    if (!(kg >= 10 && kg <= 300)) return { error: imperial ? msg("Enter a weight between 22 and 660 lb.") : msg("Enter a weight between 10 and 300 kg.") };
    const minutes = Math.max(0, Number.isFinite(v.n("exercise")) ? v.n("exercise") : 0);
    const hot = v.b("hot");
    const status = v.s("status") as "none" | "pregnant" | "breastfeeding";
    const litres = waterLitres(kg, minutes, hot, status);
    const base = kg * 0.035;
    const show = (l: number) => (imperial ? `${num(l / L_PER_FLOZ, 0)} fl oz (${num(l, 1)} L)` : `${num(l, 2)} L`);
    return {
      primary: { label: msg("Suggested drinking water per day"), value: show(litres), sub: t("About {count} glasses of 250 ml", { count: num(litres / 0.25, 0) }) },
      items: [
        { label: msg("Base (35 ml per kg)"), value: show(base) },
        { label: msg("Exercise extra"), value: show((minutes / 60) * 0.5), hint: msg("≈ 0.5 L per hour of activity") },
        { label: msg("Hot weather extra"), value: hot ? show(0.5) : "—" },
        { label: msg("Per waking hour (16 h)"), value: imperial ? `${num(litres / L_PER_FLOZ / 16, 0)} fl oz` : `${num((litres * 1000) / 16, 0)} ml` },
      ],
      breakdown: [
        { label: msg("Base"), value: base },
        { label: msg("Exercise"), value: (minutes / 60) * 0.5 },
        { label: msg("Climate and other"), value: litres - base - (minutes / 60) * 0.5 },
      ],
      notes: [
        msg("Reference values for total water from food and drinks: about 2.5 L/day for men and 2.0 L/day for women (European Food Safety Authority), or 3.7 L and 2.7 L (US National Academies). Roughly 20% usually comes from food, so drinking 1.6–3 L covers most adults."),
        msg("Thirst and pale-yellow urine are good everyday guides. People with kidney, heart or liver conditions may need to limit fluids — follow your doctor's advice. Not medical advice."),
      ],
    };
  };
}

const common: CalcField[] = [
  { key: "exercise", label: msg("Exercise per day"), kind: "number", default: 30, min: 0, max: 600, step: 5, suffix: "minutes" },
  { key: "hot", label: msg("Hot or humid climate"), kind: "toggle", default: false },
  {
    key: "status",
    label: msg("Pregnancy / breastfeeding"),
    kind: "select",
    default: "none",
    options: [
      { value: "none", label: msg("Not applicable") },
      { value: "pregnant", label: msg("Pregnant (+0.3 L)") },
      { value: "breastfeeding", label: msg("Breastfeeding (+0.7 L)") },
    ],
  },
];

const MODES: CalcMode[] = [
  { id: "metric", label: msg("Kilograms"), fields: [{ key: "weight", label: msg("Body weight"), kind: "number", default: 70, min: 10, step: 0.5, suffix: "kg" }, ...common], compute: makeCompute(false) },
  { id: "imperial", label: msg("Pounds"), fields: [{ key: "weight", label: msg("Body weight"), kind: "number", default: 154, min: 22, step: 1, suffix: "lb" }, ...common], compute: makeCompute(true) },
];

export default function WaterIntakeCalculator() {
  return <MultiCalc modes={MODES} label={msg("Units")} />;
}
