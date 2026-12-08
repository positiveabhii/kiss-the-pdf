// Copied from kissthepdf-web/src/features/tools/utilities/WaterIntakeCalculator.tsx by scripts/sync-from-web.mjs (source sha256 c1dcddd0e51c).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import type { CalcField, CalcResult, CalcValues } from "@/kit/CalculatorTool";
import { num } from "@/kit/format";
import { MultiCalc, type CalcMode } from "@/kit/MultiCalc";
import { lbToKg, waterLitres } from "./health";

const L_PER_FLOZ = 0.0295735295625;

function makeCompute(imperial: boolean) {
  return (v: CalcValues): CalcResult => {
    const kg = imperial ? lbToKg(v.n("weight")) : v.n("weight");
    if (!(kg >= 10 && kg <= 300)) return { error: `Enter a weight between ${imperial ? "22 and 660 lb" : "10 and 300 kg"}.` };
    const minutes = Math.max(0, Number.isFinite(v.n("exercise")) ? v.n("exercise") : 0);
    const hot = v.b("hot");
    const status = v.s("status") as "none" | "pregnant" | "breastfeeding";
    const litres = waterLitres(kg, minutes, hot, status);
    const base = kg * 0.035;
    const show = (l: number) => (imperial ? `${num(l / L_PER_FLOZ, 0)} fl oz (${num(l, 1)} L)` : `${num(l, 2)} L`);
    return {
      primary: { label: "Suggested drinking water per day", value: show(litres), sub: `About ${num(litres / 0.25, 0)} glasses of 250 ml` },
      items: [
        { label: "Base (35 ml per kg)", value: show(base) },
        { label: "Exercise extra", value: show((minutes / 60) * 0.5), hint: "≈ 0.5 L per hour of activity" },
        { label: "Hot weather extra", value: hot ? show(0.5) : "—" },
        { label: "Per waking hour (16 h)", value: imperial ? `${num(litres / L_PER_FLOZ / 16, 0)} fl oz` : `${num((litres * 1000) / 16, 0)} ml` },
      ],
      breakdown: [
        { label: "Base", value: base },
        { label: "Exercise", value: (minutes / 60) * 0.5 },
        { label: "Climate and other", value: litres - base - (minutes / 60) * 0.5 },
      ],
      notes: [
        "Reference values for total water from food and drinks: about 2.5 L/day for men and 2.0 L/day for women (European Food Safety Authority), or 3.7 L and 2.7 L (US National Academies). Roughly 20% usually comes from food, so drinking 1.6–3 L covers most adults.",
        "Thirst and pale-yellow urine are good everyday guides. People with kidney, heart or liver conditions may need to limit fluids — follow your doctor's advice. Not medical advice.",
      ],
    };
  };
}

const common: CalcField[] = [
  { key: "exercise", label: "Exercise per day", kind: "number", default: 30, min: 0, max: 600, step: 5, suffix: "minutes" },
  { key: "hot", label: "Hot or humid climate", kind: "toggle", default: false },
  {
    key: "status",
    label: "Pregnancy / breastfeeding",
    kind: "select",
    default: "none",
    options: [
      { value: "none", label: "Not applicable" },
      { value: "pregnant", label: "Pregnant (+0.3 L)" },
      { value: "breastfeeding", label: "Breastfeeding (+0.7 L)" },
    ],
  },
];

const MODES: CalcMode[] = [
  { id: "metric", label: "Kilograms", fields: [{ key: "weight", label: "Body weight", kind: "number", default: 70, min: 10, step: 0.5, suffix: "kg" }, ...common], compute: makeCompute(false) },
  { id: "imperial", label: "Pounds", fields: [{ key: "weight", label: "Body weight", kind: "number", default: 154, min: 22, step: 1, suffix: "lb" }, ...common], compute: makeCompute(true) },
];

export default function WaterIntakeCalculator() {
  return <MultiCalc modes={MODES} label="Units" />;
}
