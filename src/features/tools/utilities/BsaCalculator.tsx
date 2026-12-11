"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { bodySurfaceArea } from "@/features/tools/business/finance/extra-formulas";

const n = (v: number) => num(v, 4);

const FIELDS: CalcField[] = [
  { key: "weight", label: "Weight", kind: "number", default: 70, min: 0.5, max: 500, step: 0.5 },
  {
    key: "wUnit",
    label: "Weight unit",
    kind: "segmented",
    default: "kg",
    options: [
      { value: "kg", label: "kg" },
      { value: "lb", label: "lb" },
    ],
  },
  { key: "height", label: "Height", kind: "number", default: 175, min: 20, max: 270, step: 0.5 },
  {
    key: "hUnit",
    label: "Height unit",
    kind: "segmented",
    default: "cm",
    options: [
      { value: "cm", label: "cm" },
      { value: "in", label: "in" },
    ],
  },
];

function compute(v: CalcValues): CalcResult {
  const rawW = v.n("weight");
  const rawH = v.n("height");
  if (!(rawW > 0 && rawH > 0)) return { error: "Weight and height must both be positive." };
  const kg = v.s("wUnit") === "lb" ? rawW * 0.45359237 : rawW;
  const cm = v.s("hUnit") === "in" ? rawH * 2.54 : rawH;
  const bsa = bodySurfaceArea(kg, cm);

  return {
    primary: { label: "Mosteller BSA (most widely used)", value: `${n(bsa.mosteller)} m²`, sub: `${num(kg, 1)} kg · ${num(cm, 1)} cm` },
    items: [
      { label: "Du Bois formula", value: `${n(bsa.duBois)} m²` },
      { label: "Haycock (pediatric & adult)", value: `${n(bsa.haycock)} m²` },
      { label: "Gehan & George", value: `${n(bsa.gehanGeorge)} m²` },
      { label: "Boyd formula", value: `${n(bsa.boyd)} m²` },
      { label: "BMI (for reference)", value: num(kg / (cm / 100) ** 2, 2) },
    ],
    notes: ["Mosteller = √((height in cm × weight in kg) ÷ 3600). Normal adult BSA is typically ~1.6–1.9 m²."],
  };
}

export default function BsaCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
