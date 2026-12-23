"use client";

import { useState } from "react";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { CM_PER_INCH, screenPpi, screenSize } from "./calc-core";
import { msg } from "@/i18n/msg";
import type { Translate } from "@/i18n/format";
import { useT } from "@/i18n/client";

const DPI_OPTIONS = ["72", "96", "150", "200", "240", "300", "600"].map((d) => ({ value: d, label: `${d} DPI` }));
const unitField: CalcField = {
  key: "unit",
  label: msg("Units"),
  kind: "segmented",
  default: "in",
  options: [
    { value: "in", label: msg("Inches") },
    { value: "cm", label: msg("cm") },
    { value: "mm", label: msg("mm") },
  ],
};
const perInch: Record<string, number> = { in: 1, cm: CM_PER_INCH, mm: CM_PER_INCH * 10 };

const PRINT_FIELDS: CalcField[] = [
  { key: "w", label: msg("Width"), kind: "number", default: 3000, min: 1, step: 1, suffix: "px" },
  { key: "h", label: msg("Height"), kind: "number", default: 2000, min: 1, step: 1, suffix: "px" },
  { key: "dpi", label: msg("Print resolution"), kind: "number", default: 300, min: 1, step: 1, suffix: "DPI", hint: msg("300 for photo-quality prints, 150 for posters seen from a distance") },
  unitField,
];

const PIXEL_FIELDS: CalcField[] = [
  { key: "pw", label: msg("Print width"), kind: "number", default: 8.5, min: 0, step: 0.1 },
  { key: "ph", label: msg("Print height"), kind: "number", default: 11, min: 0, step: 0.1 },
  unitField,
  { key: "dpi", label: msg("Print resolution"), kind: "select", default: "300", options: DPI_OPTIONS },
];

const SCREEN_FIELDS: CalcField[] = [
  { key: "w", label: msg("Horizontal pixels"), kind: "number", default: 2560, min: 1, step: 1 },
  { key: "h", label: msg("Vertical pixels"), kind: "number", default: 1440, min: 1, step: 1 },
  { key: "d", label: msg("Screen diagonal"), kind: "number", default: 27, min: 0.1, step: 0.1, suffix: "in" },
];

function printCompute(v: CalcValues, t: Translate) {
  const w = v.n("w");
  const h = v.n("h");
  const dpi = v.n("dpi");
  const unit = v.s("unit");
  if (!(w > 0 && h > 0)) return { error: msg("Enter a width and height in pixels.") };
  if (!(dpi > 0)) return { error: msg("Enter a print resolution above 0 DPI.") };
  const f = perInch[unit];
  const pw = (w / dpi) * f;
  const ph = (h / dpi) * f;
  return {
    primary: { label: t("Print size at {dpi} DPI", { dpi: num(dpi, 0) }), value: `${num(pw, 2)} × ${num(ph, 2)} ${unit}`, sub: `${num(w / dpi, 2)} × ${num(h / dpi, 2)} in · ${num((w / dpi) * CM_PER_INCH, 1)} × ${num((h / dpi) * CM_PER_INCH, 1)} cm` },
    items: [
      { label: msg("Megapixels"), value: `${num((w * h) / 1e6, 2)} MP` },
      { label: msg("Pixels per cm"), value: num(dpi / CM_PER_INCH, 1) },
    ],
    table: {
      caption: msg("Same image at other resolutions"),
      columns: ["DPI", t("Width ({unit})", { unit }), t("Height ({unit})", { unit }), msg("Typical use")],
      rows: [
        [72, t("Old screen standard")],
        [150, t("Posters, large prints")],
        [200, t("Good everyday prints")],
        [300, t("Photo-quality prints")],
        [600, t("Line art, fine text")],
      ].map(([d, use]) => [d, num((w / (d as number)) * f, 2), num((h / (d as number)) * f, 2), use]),
    },
    notes: [msg("DPI in an image file is only a label: changing it doesn't add or remove pixels. What matters for print quality is pixels ÷ print size.")],
  };
}

function pixelCompute(v: CalcValues, t: Translate) {
  const pw = v.n("pw");
  const ph = v.n("ph");
  const dpi = Number(v.s("dpi"));
  const unit = v.s("unit");
  if (!(pw > 0 && ph > 0)) return { error: msg("Enter a print width and height above 0.") };
  const inW = pw / perInch[unit];
  const inH = ph / perInch[unit];
  const w = Math.ceil(inW * dpi - 1e-9);
  const h = Math.ceil(inH * dpi - 1e-9);
  return {
    primary: { label: t("Pixels needed at {dpi} DPI", { dpi: String(dpi) }), value: `${num(w, 0)} × ${num(h, 0)} px`, sub: t("{count} megapixels", { count: num((w * h) / 1e6, 1) }) },
    items: [
      { label: msg("At 150 DPI"), value: `${num(Math.ceil(inW * 150), 0)} × ${num(Math.ceil(inH * 150), 0)} px` },
      { label: msg("At 300 DPI"), value: `${num(Math.ceil(inW * 300), 0)} × ${num(Math.ceil(inH * 300), 0)} px` },
      { label: msg("With 3 mm bleed"), value: `${num(Math.ceil((inW + 6 / 25.4) * dpi), 0)} × ${num(Math.ceil((inH + 6 / 25.4) * dpi), 0)} px` },
    ],
    notes: [msg("Bleed adds 3 mm on every side so the background can run to the edge after trimming. Ask your printer which bleed they need.")],
  };
}

function screenCompute(v: CalcValues, t: Translate) {
  const w = v.n("w");
  const h = v.n("h");
  const d = v.n("d");
  if (!(w > 0 && h > 0 && d > 0)) return { error: msg("Enter the resolution and diagonal size.") };
  const ppi = screenPpi(w, h, d);
  const s = screenSize(w, h, d);
  return {
    primary: { label: msg("Pixel density"), value: `${num(ppi, 1)} PPI`, sub: t("Dot pitch {size} mm", { size: num(25.4 / ppi, 4) }) },
    items: [
      { label: msg("Screen width"), value: `${num(s.width, 2)} in · ${num(s.width * CM_PER_INCH, 1)} cm` },
      { label: msg("Screen height"), value: `${num(s.height, 2)} in · ${num(s.height * CM_PER_INCH, 1)} cm` },
      { label: msg("Total pixels"), value: num(w * h, 0) },
      { label: msg("Retina at about"), value: t("{distance} in away", { distance: num(3438 / ppi, 1) }), hint: msg("Distance where single pixels stop being visible (20/20 vision)") },
    ],
  };
}

const MODES = {
  print: { fields: PRINT_FIELDS, compute: printCompute },
  pixels: { fields: PIXEL_FIELDS, compute: pixelCompute },
  screen: { fields: SCREEN_FIELDS, compute: screenCompute },
};

/** Pixels ⇄ print size at a DPI, and screen PPI. */
export default function DpiCalculator() {
  const t = useT();
  const [mode, setMode] = useState<keyof typeof MODES>("print");
  return (
    <div className="w-full space-y-3 text-left">
      <SegmentedControl
        label={msg("Calculate")}
        size="sm"
        value={mode}
        onChange={setMode}
        options={[
          { value: "print", label: msg("Pixels → print size") },
          { value: "pixels", label: msg("Print size → pixels") },
          { value: "screen", label: msg("Screen PPI") },
        ]}
      />
      <CalculatorTool key={mode} fields={MODES[mode].fields} compute={(v) => MODES[mode].compute(v, t)} />
    </div>
  );
}
