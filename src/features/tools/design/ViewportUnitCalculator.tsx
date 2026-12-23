"use client";

import { useState } from "react";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { pxToViewport, viewportToPx, type ViewportUnit } from "./calc-core";
import { fmt } from "./type-core";
import { msg } from "@/i18n/msg";
import type { Translate } from "@/i18n/format";
import { useT } from "@/i18n/client";

const VIEWPORTS: { value: string; label: string; w: number; h: number }[] = [
  { value: "1440x900", label: msg("Desktop 1440 × 900"), w: 1440, h: 900 },
  { value: "1920x1080", label: msg("Full HD 1920 × 1080"), w: 1920, h: 1080 },
  { value: "1280x800", label: msg("Laptop 1280 × 800"), w: 1280, h: 800 },
  { value: "1024x768", label: msg("iPad landscape 1024 × 768"), w: 1024, h: 768 },
  { value: "768x1024", label: msg("iPad portrait 768 × 1024"), w: 768, h: 1024 },
  { value: "390x844", label: msg("iPhone 390 × 844"), w: 390, h: 844 },
  { value: "360x800", label: msg("Android 360 × 800"), w: 360, h: 800 },
  { value: "custom", label: msg("Custom size"), w: 0, h: 0 },
];

const UNITS: ViewportUnit[] = ["vw", "vh", "vmin", "vmax"];
const WIDTHS = [360, 390, 768, 1024, 1280, 1440, 1920, 2560];

const viewportFields: CalcField[] = [
  { key: "viewport", label: msg("Viewport"), kind: "select", default: "1440x900", options: VIEWPORTS.map((v) => ({ value: v.value, label: v.label })) },
  { key: "w", label: msg("Custom width"), kind: "number", default: 1440, min: 1, suffix: "px", hint: msg("Used when Viewport is Custom size") },
  { key: "h", label: msg("Custom height"), kind: "number", default: 900, min: 1, suffix: "px" },
];

function size(v: CalcValues): { w: number; h: number } {
  const preset = VIEWPORTS.find((x) => x.value === v.s("viewport"));
  if (preset && preset.value !== "custom") return { w: preset.w, h: preset.h };
  return { w: v.n("w"), h: v.n("h") };
}

const PX_FIELDS: CalcField[] = [{ key: "px", label: msg("Pixels"), kind: "number", default: 24, suffix: "px" }, ...viewportFields];
const VP_FIELDS: CalcField[] = [
  { key: "value", label: msg("Value"), kind: "number", default: 5 },
  { key: "unit", label: msg("Unit"), kind: "segmented", default: "vw", options: UNITS.map((u) => ({ value: u, label: u })) },
  ...viewportFields,
];

function pxCompute(v: CalcValues, t: Translate) {
  const px = v.n("px");
  const { w, h } = size(v);
  if (!Number.isFinite(px)) return { error: msg("Enter a pixel value.") };
  if (!(w > 0 && h > 0)) return { error: msg("Enter a viewport width and height above 0.") };
  const vals = UNITS.map((u) => ({ u, v: pxToViewport(px, u, w, h) }));
  return {
    primary: { label: t("{value} at {size}", { value: `${num(px)}px`, size: `${w} × ${h}` }), value: `${fmt(vals[0].v, 4)}vw`, sub: `${fmt(vals[1].v, 4)}vh · 1vw = ${fmt(w / 100, 2)}px · 1vh = ${fmt(h / 100, 2)}px` },
    items: vals.map(({ u, v: x }) => ({ label: u, value: `${fmt(x, 4)}${u}` })),
    table: {
      caption: t("{value} at other widths", { value: `${fmt(vals[0].v, 4)}vw` }),
      columns: [msg("Viewport width"), msg("Renders as")],
      rows: WIDTHS.map((ww) => [`${ww}px`, `${fmt(viewportToPx(vals[0].v, "vw", ww, h), 2)}px`]),
    },
    notes: [
      msg("dvh, svh and lvh use the same maths as vh, but against the dynamic, smallest or largest visible height on mobile (when the address bar shows or hides)."),
      t("Pure vw text doesn't respond to browser zoom. For fluid type, combine it with rem in clamp(), e.g. {example}.", { example: `clamp(1rem, ${fmt(vals[0].v / 2, 2)}vw + 0.5rem, 2rem)` }),
    ],
  };
}

function vpCompute(v: CalcValues, t: Translate) {
  const value = v.n("value");
  const unit = v.s("unit") as ViewportUnit;
  const { w, h } = size(v);
  if (!Number.isFinite(value)) return { error: msg("Enter a value.") };
  if (!(w > 0 && h > 0)) return { error: msg("Enter a viewport width and height above 0.") };
  const px = viewportToPx(value, unit, w, h);
  return {
    primary: { label: t("{value} at {size}", { value: `${fmt(value, 4)}${unit}`, size: `${w} × ${h}` }), value: `${fmt(px, 2)}px`, sub: t("{value} at a 16px root", { value: `${fmt(px / 16, 4)}rem` }) },
    items: UNITS.filter((u) => u !== unit).map((u) => ({ label: t("Same size in {unit}", { unit: u }), value: `${fmt(pxToViewport(px, u, w, h), 4)}${u}` })),
    table: {
      caption: t("{value} on common screens", { value: `${fmt(value, 4)}${unit}` }),
      columns: [msg("Viewport"), msg("Pixels")],
      rows: VIEWPORTS.filter((x) => x.value !== "custom").map((x) => [t(x.label), `${fmt(viewportToPx(value, unit, x.w, x.h), 2)}px`]),
    },
  };
}

/** px ⇄ vw / vh / vmin / vmax for any viewport. */
export default function ViewportUnitCalculator() {
  const t = useT();
  const [dir, setDir] = useState<"px" | "vp">("px");
  return (
    <div className="w-full space-y-3 text-left">
      <SegmentedControl
        label={msg("Convert")}
        size="sm"
        value={dir}
        onChange={setDir}
        options={[
          { value: "px", label: msg("px → vw / vh") },
          { value: "vp", label: msg("vw / vh → px") },
        ]}
      />
      {dir === "px" ? <CalculatorTool key="px" fields={PX_FIELDS} compute={(v) => pxCompute(v, t)} /> : <CalculatorTool key="vp" fields={VP_FIELDS} compute={(v) => vpCompute(v, t)} />}
    </div>
  );
}
