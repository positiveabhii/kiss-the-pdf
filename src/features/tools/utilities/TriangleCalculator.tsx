"use client";

import type { CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { triangleFromSides } from "./math-extra";
import { MultiCalc, type CalcMode } from "./MultiCalc";
import type { Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

const n = (v: number) => num(v, 6);

function sssCompute(v: CalcValues, t: Translate): CalcResult {
  const [a, b, c] = [v.n("a"), v.n("b"), v.n("c")];
  if (!(a > 0 && b > 0 && c > 0)) return { error: msg("All three side lengths must be positive.") };
  if (a + b <= c || a + c <= b || b + c <= a) {
    return { error: msg("Triangle inequality violated: the sum of any two sides must be strictly greater than the third side.") };
  }
  const m = triangleFromSides(a, b, c);
  return {
    primary: { label: msg("Area (Heron's formula)"), value: n(m.area), sub: `${t(m.sideKind)} (${t(m.angleKind)}) · ${t("Perimeter = {value}", { value: n(m.perimeter) })}` },
    items: [
      { label: msg("Perimeter"), value: n(m.perimeter) },
      { label: msg("Semi-perimeter (s)"), value: n(m.semiperimeter) },
      { label: msg("Angles (A / B / C)"), value: `${num(m.angles[0], 2)}° / ${num(m.angles[1], 2)}° / ${num(m.angles[2], 2)}°` },
      { label: msg("Height to base a"), value: n((2 * m.area) / a) },
      { label: msg("Inradius (r)"), value: n(m.area / m.semiperimeter) },
      { label: msg("Circumradius (R)"), value: n((a * b * c) / (4 * m.area)) },
    ],
  };
}

function bhCompute(v: CalcValues): CalcResult {
  const base = v.n("base");
  const height = v.n("height");
  if (!(base > 0 && height > 0)) return { error: msg("Base and height must be positive.") };
  const area = 0.5 * base * height;
  return {
    primary: { label: msg("Area (½ × base × height)"), value: n(area) },
    items: [
      { label: msg("Base"), value: n(base) },
      { label: msg("Height"), value: n(height) },
    ],
  };
}

function sasCompute(v: CalcValues, t: Translate): CalcResult {
  const a = v.n("a");
  const b = v.n("b");
  const deg = v.n("angle");
  if (!(a > 0 && b > 0)) return { error: msg("Both sides must be positive.") };
  if (!(deg > 0 && deg < 180)) return { error: msg("Included angle must be strictly between 0° and 180°.") };
  const rad = (deg * Math.PI) / 180;
  const c = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(rad));
  const m = triangleFromSides(a, b, c);
  return {
    primary: { label: msg("Area (½ab sin C)"), value: n(m.area), sub: t("Third side c = {side} · Perimeter = {perimeter}", { side: n(c), perimeter: n(m.perimeter) }) },
    items: [
      { label: msg("Third side (c)"), value: n(c) },
      { label: msg("Perimeter"), value: n(m.perimeter) },
      { label: msg("Angles (A / B / C)"), value: `${num(m.angles[0], 2)}° / ${num(m.angles[1], 2)}° / ${num(deg, 2)}°` },
    ],
  };
}

const MODES: CalcMode[] = [
  {
    id: "sss",
    label: msg("3 sides (SSS)"),
    fields: [
      { key: "a", label: msg("Side a"), kind: "number", default: 5, min: 0.0001 },
      { key: "b", label: msg("Side b"), kind: "number", default: 6, min: 0.0001 },
      { key: "c", label: msg("Side c"), kind: "number", default: 7, min: 0.0001 },
    ],
    compute: sssCompute,
  },
  {
    id: "bh",
    label: msg("Base & height"),
    fields: [
      { key: "base", label: msg("Base (b)"), kind: "number", default: 10, min: 0.0001 },
      { key: "height", label: msg("Height (h)"), kind: "number", default: 6, min: 0.0001 },
    ],
    compute: bhCompute,
  },
  {
    id: "sas",
    label: msg("2 sides & angle (SAS)"),
    fields: [
      { key: "a", label: msg("Side a"), kind: "number", default: 8, min: 0.0001 },
      { key: "b", label: msg("Side b"), kind: "number", default: 11, min: 0.0001 },
      { key: "angle", label: msg("Included angle (°)"), kind: "number", default: 60, min: 0.01, max: 179.99, suffix: "°" },
    ],
    compute: sasCompute,
  },
];

export default function TriangleCalculator({ mode }: { mode?: string }) {
  return <MultiCalc modes={MODES} initial={mode} />;
}
