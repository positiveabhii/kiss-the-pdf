"use client";

import type { CalcField, CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { MultiCalc, type CalcMode } from "./MultiCalc";
import { ACTIVITY, bmrKatch, bmrMifflin, type Sex } from "./health";
import { IMPERIAL_BODY, METRIC_BODY, SEX_FIELD, bodyError, readBody } from "./body";
import type { Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

const kcal = (v: number) => `${num(Math.round(v), 0)} kcal`;

function makeCompute(imperial: boolean) {
  return (v: CalcValues, t: Translate): CalcResult => {
    const { kg, cm } = readBody(v, imperial);
    const err = bodyError(kg, cm);
    if (err) return { error: err };
    const age = v.n("age");
    if (!(age >= 15 && age <= 100)) return { error: msg("Enter an age between 15 and 100. The formula is not meant for children.") };
    const sex = v.s("sex") as Sex;
    const factor = Number(v.s("activity"));
    const bf = v.n("bodyfat");
    const useKatch = Number.isFinite(bf) && bf > 2 && bf < 70;
    const bmr = useKatch ? bmrKatch(kg, bf) : bmrMifflin(sex, kg, cm, age);
    const tdee = bmr * factor;
    const floor = sex === "male" ? 1500 : 1200;
    const unit = imperial ? "lb" : "kg";
    const rate = (kgPerWeek: number) => t("{amount}/week", { amount: imperial ? `${num(kgPerWeek * 2.20462, 1)} ${unit}` : `${num(kgPerWeek, 2)} ${unit}` });
    const goals: [string, number, string][] = [
      [msg("Lose fast"), -1000, rate(1)],
      [msg("Lose"), -500, rate(0.5)],
      [msg("Lose slowly"), -250, rate(0.25)],
      [msg("Maintain"), 0, "—"],
      [msg("Gain slowly"), 250, rate(0.25)],
      [msg("Gain"), 500, rate(0.5)],
    ];
    return {
      primary: { label: msg("Calories to maintain your weight"), value: kcal(tdee), sub: t("BMR {value} × activity {factor}", { value: kcal(bmr), factor: String(factor) }) },
      items: [
        { label: msg("BMR (at complete rest)"), value: kcal(bmr), hint: useKatch ? msg("Katch–McArdle (uses body fat)") : "Mifflin–St Jeor" },
        { label: msg("To lose about 0.5 kg / 1 lb a week"), value: kcal(Math.max(tdee - 500, floor)) },
        { label: msg("To gain about 0.5 kg / 1 lb a week"), value: kcal(tdee + 500) },
        { label: msg("Protein guide (1.2–1.6 g/kg)"), value: t("{range} g/day", { range: `${num(kg * 1.2, 0)}–${num(kg * 1.6, 0)}` }) },
      ],
      table: {
        caption: msg("Daily calories by goal"),
        columns: [msg("Goal"), msg("Calories/day"), msg("Approx. rate")],
        rows: goals.map(([label, delta, r]) => [t(label), kcal(tdee + delta) + (tdee + delta < floor ? `  ${t("(below the usual minimum)")}` : ""), r]),
      },
      notes: [
        msg("Mifflin–St Jeor: BMR = 10 × weight (kg) + 6.25 × height (cm) − 5 × age + 5 for men, or − 161 for women. Daily needs (TDEE) = BMR × activity factor."),
        t("A deficit of about 500 kcal a day loses roughly 0.5 kg a week, but real results vary. Eating under about {floor} kcal a day is not advised without medical supervision. This is an estimate, not medical or dietary advice.", { floor: String(floor) }),
      ],
    };
  };
}

const COMMON: CalcField[] = [
  { key: "age", label: msg("Age"), kind: "number", default: 30, min: 15, max: 100, step: 1, suffix: "years" },
  SEX_FIELD,
  { key: "activity", label: msg("Activity level"), kind: "select", default: "1.375", options: ACTIVITY },
  { key: "bodyfat", label: msg("Body fat % (optional)"), kind: "number", default: NaN, min: 3, max: 60, step: 0.5, suffix: "%", hint: msg("If you know it, the Katch–McArdle formula is used instead.") },
];

const MODES: CalcMode[] = [
  { id: "metric", label: msg("Metric (kg, cm)"), fields: [...METRIC_BODY, ...COMMON], compute: makeCompute(false), },
  { id: "imperial", label: msg("US / Imperial (lb, ft, in)"), fields: [...IMPERIAL_BODY, ...COMMON], compute: makeCompute(true) },
];

export default function CalorieCalculator() {
  return <MultiCalc modes={MODES} label={msg("Units")} columns={2} />;
}
