"use client";

import type { CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { rectangleMetrics } from "./math-extra";
import { MultiCalc, type CalcMode } from "./MultiCalc";
import type { Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

const n = (v: number) => num(v, 6);

function rectCompute(v: CalcValues, t: Translate): CalcResult {
  const w = v.n("w");
  const h = v.n("h");
  if (!(w > 0 && h > 0)) return { error: msg("Length and width must both be positive.") };
  const m = rectangleMetrics(w, h);
  return {
    primary: { label: msg("Area (length × width)"), value: n(m.area), sub: t("Perimeter = {perimeter} · Diagonal = {diagonal}", { perimeter: n(m.perimeter), diagonal: n(m.diagonal) }) },
    items: [
      { label: msg("Perimeter"), value: n(m.perimeter) },
      { label: msg("Diagonal √(l² + w²)"), value: n(m.diagonal) },
      { label: msg("Aspect ratio"), value: `${n(Math.max(w, h) / Math.min(w, h))} : 1` },
    ],
  };
}

function squareCompute(v: CalcValues, t: Translate): CalcResult {
  const s = v.n("side");
  if (!(s > 0)) return { error: msg("Side length must be positive.") };
  const m = rectangleMetrics(s, s);
  return {
    primary: { label: msg("Area (side²)"), value: n(m.area), sub: t("Perimeter = {perimeter} · Diagonal = {diagonal}", { perimeter: n(m.perimeter), diagonal: n(m.diagonal) }) },
    items: [
      { label: msg("Perimeter (4 × side)"), value: n(m.perimeter) },
      { label: msg("Diagonal (side × √2)"), value: n(m.diagonal) },
    ],
  };
}

const MODES: CalcMode[] = [
  {
    id: "rect",
    label: msg("Rectangle"),
    fields: [
      { key: "w", label: msg("Length (l)"), kind: "number", default: 12, min: 0.0001 },
      { key: "h", label: msg("Width (w)"), kind: "number", default: 8, min: 0.0001 },
    ],
    compute: rectCompute,
  },
  {
    id: "square",
    label: msg("Square"),
    fields: [{ key: "side", label: msg("Side length (a)"), kind: "number", default: 10, min: 0.0001 }],
    compute: squareCompute,
  },
];

export default function RectangleCalculator({ mode }: { mode?: string }) {
  return <MultiCalc modes={MODES} initial={mode} />;
}
