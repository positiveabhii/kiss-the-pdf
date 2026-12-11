"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { circleFromRadius } from "./math-extra";

const n = (v: number) => num(v, 6);

const FIELDS: CalcField[] = [
  {
    key: "given",
    label: "Known measurement",
    kind: "select",
    default: "r",
    options: [
      { value: "r", label: "Radius (r)" },
      { value: "d", label: "Diameter (d)" },
      { value: "c", label: "Circumference (C)" },
      { value: "a", label: "Area (A)" },
    ],
  },
  { key: "val", label: "Value", kind: "number", default: 5, min: 0.000001 },
];

function compute(v: CalcValues): CalcResult {
  const given = v.s("given");
  const val = v.n("val");
  if (!(val > 0)) return { error: "Enter a positive measurement." };
  let r = val;
  if (given === "d") r = val / 2;
  else if (given === "c") r = val / (2 * Math.PI);
  else if (given === "a") r = Math.sqrt(val / Math.PI);

  const m = circleFromRadius(r);
  return {
    primary: { label: "Area (πr²)", value: n(m.area), sub: `Circumference = ${n(m.circumference)}` },
    items: [
      { label: "Radius (r)", value: n(m.radius) },
      { label: "Diameter (d = 2r)", value: n(m.diameter) },
      { label: "Circumference (2πr)", value: n(m.circumference) },
      { label: "Area (πr²)", value: n(m.area) },
    ],
    notes: ["Formulas: d = 2r · C = 2πr · A = πr²."],
  };
}

export default function CircleCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
