"use client";

import type { CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { rectangleMetrics } from "./math-extra";
import { MultiCalc, type CalcMode } from "./MultiCalc";

const n = (v: number) => num(v, 6);

function rectCompute(v: CalcValues): CalcResult {
  const w = v.n("w");
  const h = v.n("h");
  if (!(w > 0 && h > 0)) return { error: "Length and width must both be positive." };
  const m = rectangleMetrics(w, h);
  return {
    primary: { label: "Area (length × width)", value: n(m.area), sub: `Perimeter = ${n(m.perimeter)} · Diagonal = ${n(m.diagonal)}` },
    items: [
      { label: "Perimeter", value: n(m.perimeter) },
      { label: "Diagonal √(l² + w²)", value: n(m.diagonal) },
      { label: "Aspect ratio", value: `${n(Math.max(w, h) / Math.min(w, h))} : 1` },
    ],
  };
}

function squareCompute(v: CalcValues): CalcResult {
  const s = v.n("side");
  if (!(s > 0)) return { error: "Side length must be positive." };
  const m = rectangleMetrics(s, s);
  return {
    primary: { label: "Area (side²)", value: n(m.area), sub: `Perimeter = ${n(m.perimeter)} · Diagonal = ${n(m.diagonal)}` },
    items: [
      { label: "Perimeter (4 × side)", value: n(m.perimeter) },
      { label: "Diagonal (side × √2)", value: n(m.diagonal) },
    ],
  };
}

const MODES: CalcMode[] = [
  {
    id: "rect",
    label: "Rectangle",
    fields: [
      { key: "w", label: "Length (l)", kind: "number", default: 12, min: 0.0001 },
      { key: "h", label: "Width (w)", kind: "number", default: 8, min: 0.0001 },
    ],
    compute: rectCompute,
  },
  {
    id: "square",
    label: "Square",
    fields: [{ key: "side", label: "Side length (a)", kind: "number", default: 10, min: 0.0001 }],
    compute: squareCompute,
  },
];

export default function RectangleCalculator({ mode }: { mode?: string }) {
  return <MultiCalc modes={MODES} initial={mode} />;
}
