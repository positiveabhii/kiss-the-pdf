// Copied from kissthepdf-web/src/features/tools/design/AspectRatioCalculator.tsx by scripts/sync-from-web.mjs (source sha256 4c20526cb654).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/kit/CalculatorTool";
import { num } from "@/kit/format";
import { COMMON_RATIOS, nearestRatio, simplifyRatio } from "./calc-core";
import { fmt } from "./type-core";

const FIELDS: CalcField[] = [
  {
    key: "preset",
    label: "Ratio",
    kind: "select",
    default: "size",
    options: [{ value: "size", label: "From the width × height below" }, ...COMMON_RATIOS.map((r, i) => ({ value: String(i), label: r.label }))],
  },
  { key: "w", label: "Original width", kind: "number", default: 1920, min: 0, step: 1 },
  { key: "h", label: "Original height", kind: "number", default: 1080, min: 0, step: 1 },
  {
    key: "solve",
    label: "Resize by",
    kind: "segmented",
    default: "width",
    options: [
      { value: "width", label: "New width" },
      { value: "height", label: "New height" },
    ],
  },
  { key: "target", label: "New value", kind: "number", default: 1280, min: 0, step: 1 },
  { key: "round", label: "Round to whole pixels", kind: "toggle", default: true },
];

const WIDTHS = [320, 480, 640, 768, 1024, 1280, 1600, 1920, 2560, 3840];

function compute(v: CalcValues) {
  const preset = v.s("preset");
  const p = preset === "size" ? null : COMMON_RATIOS[Number(preset)];
  const rw = p ? p.w : v.n("w");
  const rh = p ? p.h : v.n("h");
  if (!(rw > 0 && rh > 0)) return { error: "Enter an original width and height above 0." };
  const target = v.n("target");
  const r = rw / rh;
  const round = v.b("round");
  const out = (n: number) => (round ? String(Math.round(n)) : fmt(n, 3));
  const exact = Number.isInteger(rw) && Number.isInteger(rh) && rw < 1e7 && rh < 1e7;
  const [sw, sh] = exact ? simplifyRatio(rw, rh) : [rw, rh];
  const near = nearestRatio(rw, rh);
  const ratioText = exact ? `${sw}:${sh}` : `${fmt(rw, 3)}:${fmt(rh, 3)}`;
  const solved = v.s("solve") === "width" ? { w: target, h: target / r } : { w: target * r, h: target };

  const items = [
    { label: "Decimal ratio", value: `${fmt(r, 4)} : 1` },
    { label: "CSS", value: `aspect-ratio: ${exact ? `${sw} / ${sh}` : fmt(r, 4)};` },
    { label: "Padding hack (old browsers)", value: `padding-top: ${fmt((rh / rw) * 100, 4)}%;` },
    { label: "Closest common ratio", value: near.error < 0.005 ? near.label : `${near.label} (${num(near.error * 100, 1)}% off)` },
  ];
  if (target > 0) items.unshift({ label: "Resized", value: `${out(solved.w)} × ${out(solved.h)}` });

  return {
    primary: { label: "Aspect ratio", value: ratioText, sub: target > 0 ? `Resized: ${out(solved.w)} × ${out(solved.h)} px` : undefined },
    items,
    table: {
      caption: `Common sizes at ${ratioText}`,
      columns: ["Width", "Height", "Exact?"],
      rows: WIDTHS.map((w) => {
        const h = w / r;
        return [w, round ? Math.round(h) : fmt(h, 3), Math.abs(h - Math.round(h)) < 1e-6 ? "Yes" : "Rounded"];
      }),
      csvName: "aspect-ratio-sizes.csv",
    },
  };
}

/** Simplify a ratio, solve the missing side and get the CSS. */
export default function AspectRatioCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} columns={2} />;
}
