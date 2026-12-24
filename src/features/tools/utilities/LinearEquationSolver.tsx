"use client";

import type { CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { solveLinear2x2, solveLinear3x3 } from "./math-extra";
import { MultiCalc, type CalcMode } from "./MultiCalc";
import type { Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

const n = (v: number) => num(v, 6);

function solve2x2Compute(v: CalcValues, t: Translate): CalcResult {
  const [a1, b1, c1, a2, b2, c2] = [v.n("a1"), v.n("b1"), v.n("c1"), v.n("a2"), v.n("b2"), v.n("c2")];
  if (![a1, b1, c1, a2, b2, c2].every(Number.isFinite)) return { error: msg("Enter all six coefficients.") };
  const res = solveLinear2x2(a1, b1, c1, a2, b2, c2);
  if (res.status !== "unique") {
    return {
      primary: { label: msg("System status"), value: res.status === "infinite" ? t("Infinitely many solutions") : t("No solution (parallel lines)") },
      items: [{ label: msg("Determinant (D)"), value: "0" }],
      notes: [msg("When the coefficient determinant a₁b₂ − a₂b₁ = 0, the two equations represent parallel or coincident lines.")],
    };
  }
  return {
    primary: { label: msg("Unique solution"), value: `x = ${n(res.x)}, y = ${n(res.y)}` },
    items: [
      { label: "x", value: n(res.x) },
      { label: "y", value: n(res.y) },
      { label: msg("Determinant (D)"), value: n(res.d) },
    ],
    notes: [msg("Solved using Cramer's rule / Gaussian elimination.")],
  };
}

function solve3x3Compute(v: CalcValues, t: Translate): CalcResult {
  const keys = ["a1", "b1", "c1", "d1", "a2", "b2", "c2", "d2", "a3", "b3", "c3", "d3"];
  const vals = keys.map((k) => v.n(k));
  if (!vals.every(Number.isFinite)) return { error: msg("Enter all twelve coefficients.") };
  const rows: [number, number, number, number][] = [
    [vals[0], vals[1], vals[2], vals[3]],
    [vals[4], vals[5], vals[6], vals[7]],
    [vals[8], vals[9], vals[10], vals[11]],
  ];
  const res = solveLinear3x3(rows);
  if (res.status !== "unique") {
    return {
      primary: { label: msg("System status"), value: t("No unique solution (singular system)") },
      items: [{ label: msg("Determinant"), value: "0" }],
      notes: [msg("The equations are linearly dependent or inconsistent.")],
    };
  }
  return {
    primary: { label: msg("Unique solution"), value: `x = ${n(res.x)}, y = ${n(res.y)}, z = ${n(res.z)}` },
    items: [
      { label: "x", value: n(res.x) },
      { label: "y", value: n(res.y) },
      { label: "z", value: n(res.z) },
      { label: msg("Determinant"), value: n(res.determinant) },
    ],
  };
}

const MODES: CalcMode[] = [
  {
    id: "2x2",
    label: msg("2 variables (x, y)"),
    fields: [
      { key: "a1", label: msg("Eq 1: a₁ (for x)"), kind: "number", default: 2 },
      { key: "b1", label: msg("Eq 1: b₁ (for y)"), kind: "number", default: 3 },
      { key: "c1", label: msg("Eq 1: constant c₁ (=)"), kind: "number", default: 8 },
      { key: "a2", label: msg("Eq 2: a₂ (for x)"), kind: "number", default: 4 },
      { key: "b2", label: msg("Eq 2: b₂ (for y)"), kind: "number", default: -1 },
      { key: "c2", label: msg("Eq 2: constant c₂ (=)"), kind: "number", default: 2 },
    ],
    compute: solve2x2Compute,
  },
  {
    id: "3x3",
    label: msg("3 variables (x, y, z)"),
    fields: [
      { key: "a1", label: msg("Eq 1: x coeff"), kind: "number", default: 1 },
      { key: "b1", label: msg("Eq 1: y coeff"), kind: "number", default: 1 },
      { key: "c1", label: msg("Eq 1: z coeff"), kind: "number", default: 1 },
      { key: "d1", label: msg("Eq 1: = constant"), kind: "number", default: 6 },
      { key: "a2", label: msg("Eq 2: x coeff"), kind: "number", default: 2 },
      { key: "b2", label: msg("Eq 2: y coeff"), kind: "number", default: -1 },
      { key: "c2", label: msg("Eq 2: z coeff"), kind: "number", default: 1 },
      { key: "d2", label: msg("Eq 2: = constant"), kind: "number", default: 3 },
      { key: "a3", label: msg("Eq 3: x coeff"), kind: "number", default: 1 },
      { key: "b3", label: msg("Eq 3: y coeff"), kind: "number", default: 2 },
      { key: "c3", label: msg("Eq 3: z coeff"), kind: "number", default: -1 },
      { key: "d3", label: msg("Eq 3: = constant"), kind: "number", default: 2 },
    ],
    compute: solve3x3Compute,
  },
];

export default function LinearEquationSolver({ mode }: { mode?: string }) {
  return <MultiCalc modes={MODES} initial={mode} columns={2} />;
}
