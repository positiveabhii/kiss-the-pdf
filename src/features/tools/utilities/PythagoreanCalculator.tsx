"use client";

import type { CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { pythagoreanSolve } from "./math-extra";
import { MultiCalc, type CalcMode } from "./MultiCalc";
import type { Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

const n = (v: number) => num(v, 6);

function solveHypCompute(v: CalcValues, t: Translate): CalcResult {
  const a = v.n("a");
  const b = v.n("b");
  if (!(a > 0 && b > 0)) return { error: msg("Legs a and b must both be positive.") };
  const r = pythagoreanSolve("c", a, b);
  return {
    primary: { label: msg("Hypotenuse (c = √(a² + b²))"), value: n(r.c) },
    items: [
      { label: msg("Area (½ a b)"), value: n(r.area) },
      { label: msg("Perimeter (a + b + c)"), value: n(r.perimeter) },
      { label: msg("Acute angles"), value: t("{a} and {b}", { a: `${num(r.angleA, 3)}°`, b: `${num(r.angleB, 3)}°` }) },
    ],
    notes: [`√(${n(a)}² + ${n(b)}²) = √(${n(a * a + b * b)}) = ${n(r.c)}`],
  };
}

function solveLegCompute(v: CalcValues, t: Translate): CalcResult {
  const a = v.n("a");
  const c = v.n("c");
  if (!(a > 0 && c > 0)) return { error: msg("Known leg and hypotenuse must both be positive.") };
  if (c <= a) return { error: msg("Hypotenuse c must be strictly greater than leg a.") };
  const r = pythagoreanSolve("a", a, c);
  return {
    primary: { label: msg("Missing leg (b = √(c² − a²))"), value: n(r.b) },
    items: [
      { label: msg("Area (½ a b)"), value: n(r.area) },
      { label: msg("Perimeter (a + b + c)"), value: n(r.perimeter) },
      { label: msg("Acute angles"), value: t("{a} and {b}", { a: `${num(r.angleA, 3)}°`, b: `${num(r.angleB, 3)}°` }) },
    ],
  };
}

const MODES: CalcMode[] = [
  {
    id: "hyp",
    label: msg("Find hypotenuse (c)"),
    fields: [
      { key: "a", label: msg("Leg a"), kind: "number", default: 3, min: 0.0001 },
      { key: "b", label: msg("Leg b"), kind: "number", default: 4, min: 0.0001 },
    ],
    compute: solveHypCompute,
  },
  {
    id: "leg",
    label: msg("Find leg (b)"),
    fields: [
      { key: "a", label: msg("Known leg (a)"), kind: "number", default: 5, min: 0.0001 },
      { key: "c", label: msg("Hypotenuse (c)"), kind: "number", default: 13, min: 0.0001 },
    ],
    compute: solveLegCompute,
  },
];

export default function PythagoreanCalculator({ mode }: { mode?: string }) {
  return <MultiCalc modes={MODES} initial={mode} />;
}
