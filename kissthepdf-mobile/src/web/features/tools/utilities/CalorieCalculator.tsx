// Copied from kissthepdf-web/src/features/tools/utilities/CalorieCalculator.tsx by scripts/sync-from-web.mjs (source sha256 c8183e58a30f).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import type { CalcField, CalcResult, CalcValues } from "@/kit/CalculatorTool";
import { num } from "@/kit/format";
import { MultiCalc, type CalcMode } from "@/kit/MultiCalc";
import { ACTIVITY, bmrKatch, bmrMifflin, type Sex } from "./health";
import { IMPERIAL_BODY, METRIC_BODY, SEX_FIELD, bodyError, readBody } from "./body";

const kcal = (v: number) => `${num(Math.round(v), 0)} kcal`;

function makeCompute(imperial: boolean) {
  return (v: CalcValues): CalcResult => {
    const { kg, cm } = readBody(v, imperial);
    const err = bodyError(kg, cm);
    if (err) return { error: err };
    const age = v.n("age");
    if (!(age >= 15 && age <= 100)) return { error: "Enter an age between 15 and 100. The formula is not meant for children." };
    const sex = v.s("sex") as Sex;
    const factor = Number(v.s("activity"));
    const bf = v.n("bodyfat");
    const useKatch = Number.isFinite(bf) && bf > 2 && bf < 70;
    const bmr = useKatch ? bmrKatch(kg, bf) : bmrMifflin(sex, kg, cm, age);
    const tdee = bmr * factor;
    const floor = sex === "male" ? 1500 : 1200;
    const unit = imperial ? "lb" : "kg";
    const rate = (kgPerWeek: number) => (imperial ? `${num(kgPerWeek * 2.20462, 1)} ${unit}/week` : `${num(kgPerWeek, 2)} ${unit}/week`);
    const goals: [string, number, string][] = [
      ["Lose fast", -1000, rate(1)],
      ["Lose", -500, rate(0.5)],
      ["Lose slowly", -250, rate(0.25)],
      ["Maintain", 0, "—"],
      ["Gain slowly", 250, rate(0.25)],
      ["Gain", 500, rate(0.5)],
    ];
    return {
      primary: { label: "Calories to maintain your weight", value: kcal(tdee), sub: `BMR ${kcal(bmr)} × activity ${factor}` },
      items: [
        { label: "BMR (at complete rest)", value: kcal(bmr), hint: useKatch ? "Katch–McArdle (uses body fat)" : "Mifflin–St Jeor" },
        { label: "To lose about 0.5 kg / 1 lb a week", value: kcal(Math.max(tdee - 500, floor)) },
        { label: "To gain about 0.5 kg / 1 lb a week", value: kcal(tdee + 500) },
        { label: "Protein guide (1.2–1.6 g/kg)", value: `${num(kg * 1.2, 0)}–${num(kg * 1.6, 0)} g/day` },
      ],
      table: {
        caption: "Daily calories by goal",
        columns: ["Goal", "Calories/day", "Approx. rate"],
        rows: goals.map(([label, delta, r]) => [label, kcal(tdee + delta) + (tdee + delta < floor ? "  (below the usual minimum)" : ""), r]),
      },
      notes: [
        "Mifflin–St Jeor: BMR = 10 × weight (kg) + 6.25 × height (cm) − 5 × age + 5 for men, or − 161 for women. Daily needs (TDEE) = BMR × activity factor.",
        `A deficit of about 500 kcal a day loses roughly 0.5 kg a week, but real results vary. Eating under about ${floor} kcal a day is not advised without medical supervision. This is an estimate, not medical or dietary advice.`,
      ],
    };
  };
}

const COMMON: CalcField[] = [
  { key: "age", label: "Age", kind: "number", default: 30, min: 15, max: 100, step: 1, suffix: "years" },
  SEX_FIELD,
  { key: "activity", label: "Activity level", kind: "select", default: "1.375", options: ACTIVITY },
  { key: "bodyfat", label: "Body fat % (optional)", kind: "number", default: NaN, min: 3, max: 60, step: 0.5, suffix: "%", hint: "If you know it, the Katch–McArdle formula is used instead." },
];

const MODES: CalcMode[] = [
  { id: "metric", label: "Metric (kg, cm)", fields: [...METRIC_BODY, ...COMMON], compute: makeCompute(false), },
  { id: "imperial", label: "US / Imperial (lb, ft, in)", fields: [...IMPERIAL_BODY, ...COMMON], compute: makeCompute(true) },
];

export default function CalorieCalculator() {
  return <MultiCalc modes={MODES} label="Units" columns={2} />;
}
