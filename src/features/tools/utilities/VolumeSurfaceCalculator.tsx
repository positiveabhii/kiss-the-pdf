"use client";

import type { CalcField, CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { solidMetrics, type Shape3D } from "./math-extra";
import { MultiCalc, type CalcMode } from "./MultiCalc";
import type { Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

const n = (v: number) => num(v, 6);

const SHAPE_NOTES: Record<Shape3D, string> = {
  cube: msg("Cube: V = a³ · Total SA = 6a²"),
  box: msg("Box: V = a×b×c · Total SA = 2(ab + bc + ac)"),
  sphere: msg("Sphere: V = (4/3)πr³ · SA = 4πr²"),
  cylinder: msg("Cylinder: V = πr²h · Total SA = 2πr(r + h)"),
  cone: msg("Cone: V = (1/3)πr²h · Slant s = √(r² + h²)"),
  pyramid: msg("Square pyramid: V = (1/3)a²h · Total SA = a² + 2a√((a/2)² + h²)"),
};

const SHAPE_FIELD: CalcField = {
  key: "shape",
  label: msg("3D shape"),
  kind: "select",
  default: "cylinder",
  options: [
    { value: "cube", label: msg("Cube (a)") },
    { value: "box", label: msg("Rectangular prism / box (a × b × c)") },
    { value: "sphere", label: msg("Sphere (radius r)") },
    { value: "cylinder", label: msg("Cylinder (radius r, height h)") },
    { value: "cone", label: msg("Cone (radius r, height h)") },
    { value: "pyramid", label: msg("Square pyramid (base side a, height h)") },
  ],
};

const FIELDS: CalcField[] = [
  SHAPE_FIELD,
  { key: "a", label: msg("Dimension 1 (radius r or side a)"), kind: "number", default: 4, min: 0.0001 },
  { key: "b", label: msg("Dimension 2 (height h or width b)"), kind: "number", default: 10, min: 0.0001, hint: msg("Used for cylinder, cone, box, pyramid.") },
  { key: "c", label: msg("Dimension 3 (depth c — box only)"), kind: "number", default: 6, min: 0.0001 },
];

function compute(primaryTarget: "volume" | "surface", v: CalcValues, t: Translate): CalcResult {
  const shape = v.s("shape") as Shape3D;
  const a = v.n("a");
  const b = v.n("b");
  const c = v.n("c");
  if (!(a > 0)) return { error: msg("Dimension 1 must be positive.") };
  if (shape !== "cube" && shape !== "sphere" && !(b > 0)) return { error: msg("Height / width (Dimension 2) must be positive.") };
  if (shape === "box" && !(c > 0)) return { error: msg("Depth (Dimension 3) must be positive for a rectangular prism.") };

  const res = solidMetrics(shape, { a, b, c });
  return {
    primary:
      primaryTarget === "volume"
        ? { label: msg("Volume (cubic units)"), value: n(res.volume), sub: t("Total surface area = {value}", { value: n(res.surfaceArea) }) }
        : { label: msg("Total surface area (square units)"), value: n(res.surfaceArea), sub: t("Volume = {value}", { value: n(res.volume) }) },
    items: [
      { label: primaryTarget === "volume" ? msg("Surface area") : msg("Volume"), value: n(primaryTarget === "volume" ? res.surfaceArea : res.volume) },
      { label: msg("Lateral surface area"), value: res.lateralArea !== undefined ? n(res.lateralArea) : "—" },
    ],
    notes: [SHAPE_NOTES[shape]],
  };
}

const MODES: CalcMode[] = [
  { id: "volume", label: msg("Volume"), fields: FIELDS, compute: (v, t) => compute("volume", v, t) },
  { id: "surface", label: msg("Surface area"), fields: FIELDS, compute: (v, t) => compute("surface", v, t) },
];

export default function VolumeSurfaceCalculator({ mode }: { mode?: string }) {
  return <MultiCalc modes={MODES} initial={mode} />;
}
