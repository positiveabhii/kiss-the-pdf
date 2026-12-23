"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { COMMON_RATIOS, nearestRatio, simplifyRatio } from "./calc-core";
import { fmt } from "./type-core";
import { msg } from "@/i18n/msg";
import type { Translate } from "@/i18n/format";
import { useT } from "@/i18n/client";

const FIELDS: CalcField[] = [
  {
    key: "preset",
    label: msg("Ratio"),
    kind: "select",
    default: "size",
    options: [{ value: "size", label: msg("From the width × height below") }, ...COMMON_RATIOS.map((r, i) => ({ value: String(i), label: r.label }))],
  },
  { key: "w", label: msg("Original width"), kind: "number", default: 1920, min: 0, step: 1 },
  { key: "h", label: msg("Original height"), kind: "number", default: 1080, min: 0, step: 1 },
  {
    key: "solve",
    label: msg("Resize by"),
    kind: "segmented",
    default: "width",
    options: [
      { value: "width", label: msg("New width") },
      { value: "height", label: msg("New height") },
    ],
  },
  { key: "target", label: msg("New value"), kind: "number", default: 1280, min: 0, step: 1 },
  { key: "round", label: msg("Round to whole pixels"), kind: "toggle", default: true },
];

const WIDTHS = [320, 480, 640, 768, 1024, 1280, 1600, 1920, 2560, 3840];

function compute(v: CalcValues, t: Translate) {
  const preset = v.s("preset");
  const p = preset === "size" ? null : COMMON_RATIOS[Number(preset)];
  const rw = p ? p.w : v.n("w");
  const rh = p ? p.h : v.n("h");
  if (!(rw > 0 && rh > 0)) return { error: msg("Enter an original width and height above 0.") };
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
    { label: msg("Decimal ratio"), value: `${fmt(r, 4)} : 1` },
    { label: "CSS", value: `aspect-ratio: ${exact ? `${sw} / ${sh}` : fmt(r, 4)};` },
    { label: msg("Padding hack (old browsers)"), value: `padding-top: ${fmt((rh / rw) * 100, 4)}%;` },
    { label: msg("Closest common ratio"), value: near.error < 0.005 ? t(near.label) : t("{ratio} ({percent}% off)", { ratio: t(near.label), percent: num(near.error * 100, 1) }) },
  ];
  if (target > 0) items.unshift({ label: msg("Resized"), value: `${out(solved.w)} × ${out(solved.h)}` });

  return {
    primary: { label: msg("Aspect ratio"), value: ratioText, sub: target > 0 ? t("Resized: {size} px", { size: `${out(solved.w)} × ${out(solved.h)}` }) : undefined },
    items,
    table: {
      caption: t("Common sizes at {size}", { size: ratioText }),
      columns: [msg("Width"), msg("Height"), msg("Exact?")],
      rows: WIDTHS.map((w) => {
        const h = w / r;
        return [w, round ? Math.round(h) : fmt(h, 3), Math.abs(h - Math.round(h)) < 1e-6 ? t("Yes") : t("Rounded")];
      }),
      csvName: "aspect-ratio-sizes.csv",
    },
  };
}

/** Simplify a ratio, solve the missing side and get the CSS. */
export default function AspectRatioCalculator() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} columns={2} />;
}
