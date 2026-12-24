"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { circleFromRadius } from "./math-extra";
import type { Translate } from "@/i18n/format";
import { useCompute } from "./use-compute";
import { msg } from "@/i18n/msg";

const n = (v: number) => num(v, 6);

const FIELDS: CalcField[] = [
  {
    key: "given",
    label: msg("Known measurement"),
    kind: "select",
    default: "r",
    options: [
      { value: "r", label: msg("Radius (r)") },
      { value: "d", label: msg("Diameter (d)") },
      { value: "c", label: msg("Circumference (C)") },
      { value: "a", label: msg("Area (A)") },
    ],
  },
  { key: "val", label: msg("Value"), kind: "number", default: 5, min: 0.000001 },
];

function compute(v: CalcValues, t: Translate): CalcResult {
  const given = v.s("given");
  const val = v.n("val");
  if (!(val > 0)) return { error: msg("Enter a positive measurement.") };
  let r = val;
  if (given === "d") r = val / 2;
  else if (given === "c") r = val / (2 * Math.PI);
  else if (given === "a") r = Math.sqrt(val / Math.PI);

  const m = circleFromRadius(r);
  return {
    primary: { label: msg("Area (πr²)"), value: n(m.area), sub: t("Circumference = {value}", { value: n(m.circumference) }) },
    items: [
      { label: msg("Radius (r)"), value: n(m.radius) },
      { label: msg("Diameter (d = 2r)"), value: n(m.diameter) },
      { label: msg("Circumference (2πr)"), value: n(m.circumference) },
      { label: msg("Area (πr²)"), value: n(m.area) },
    ],
    notes: [msg("Formulas: d = 2r · C = 2πr · A = πr².")],
  };
}

export default function CircleCalculator() {
  const translated = useCompute(compute);
  return <CalculatorTool fields={FIELDS} compute={translated} />;
}
