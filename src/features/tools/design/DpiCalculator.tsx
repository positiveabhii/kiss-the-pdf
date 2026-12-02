"use client";

import { useState } from "react";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { CM_PER_INCH, screenPpi, screenSize } from "./calc-core";

const DPI_OPTIONS = ["72", "96", "150", "200", "240", "300", "600"].map((d) => ({ value: d, label: `${d} DPI` }));
const unitField: CalcField = {
  key: "unit",
  label: "Units",
  kind: "segmented",
  default: "in",
  options: [
    { value: "in", label: "Inches" },
    { value: "cm", label: "cm" },
    { value: "mm", label: "mm" },
  ],
};
const perInch: Record<string, number> = { in: 1, cm: CM_PER_INCH, mm: CM_PER_INCH * 10 };

const PRINT_FIELDS: CalcField[] = [
  { key: "w", label: "Width", kind: "number", default: 3000, min: 1, step: 1, suffix: "px" },
  { key: "h", label: "Height", kind: "number", default: 2000, min: 1, step: 1, suffix: "px" },
  { key: "dpi", label: "Print resolution", kind: "number", default: 300, min: 1, step: 1, suffix: "DPI", hint: "300 for photo-quality prints, 150 for posters seen from a distance" },
  unitField,
];

const PIXEL_FIELDS: CalcField[] = [
  { key: "pw", label: "Print width", kind: "number", default: 8.5, min: 0, step: 0.1 },
  { key: "ph", label: "Print height", kind: "number", default: 11, min: 0, step: 0.1 },
  unitField,
  { key: "dpi", label: "Print resolution", kind: "select", default: "300", options: DPI_OPTIONS },
];

const SCREEN_FIELDS: CalcField[] = [
  { key: "w", label: "Horizontal pixels", kind: "number", default: 2560, min: 1, step: 1 },
  { key: "h", label: "Vertical pixels", kind: "number", default: 1440, min: 1, step: 1 },
  { key: "d", label: "Screen diagonal", kind: "number", default: 27, min: 0.1, step: 0.1, suffix: "in" },
];

function printCompute(v: CalcValues) {
  const w = v.n("w");
  const h = v.n("h");
  const dpi = v.n("dpi");
  const unit = v.s("unit");
  if (!(w > 0 && h > 0)) return { error: "Enter a width and height in pixels." };
  if (!(dpi > 0)) return { error: "Enter a print resolution above 0 DPI." };
  const f = perInch[unit];
  const pw = (w / dpi) * f;
  const ph = (h / dpi) * f;
  return {
    primary: { label: `Print size at ${num(dpi, 0)} DPI`, value: `${num(pw, 2)} × ${num(ph, 2)} ${unit}`, sub: `${num(w / dpi, 2)} × ${num(h / dpi, 2)} in · ${num((w / dpi) * CM_PER_INCH, 1)} × ${num((h / dpi) * CM_PER_INCH, 1)} cm` },
    items: [
      { label: "Megapixels", value: `${num((w * h) / 1e6, 2)} MP` },
      { label: "Pixels per cm", value: num(dpi / CM_PER_INCH, 1) },
    ],
    table: {
      caption: "Same image at other resolutions",
      columns: ["DPI", `Width (${unit})`, `Height (${unit})`, "Typical use"],
      rows: [
        [72, "Old screen standard"],
        [150, "Posters, large prints"],
        [200, "Good everyday prints"],
        [300, "Photo-quality prints"],
        [600, "Line art, fine text"],
      ].map(([d, use]) => [d, num((w / (d as number)) * f, 2), num((h / (d as number)) * f, 2), use]),
    },
    notes: ["DPI in an image file is only a label: changing it doesn't add or remove pixels. What matters for print quality is pixels ÷ print size."],
  };
}

function pixelCompute(v: CalcValues) {
  const pw = v.n("pw");
  const ph = v.n("ph");
  const dpi = Number(v.s("dpi"));
  const unit = v.s("unit");
  if (!(pw > 0 && ph > 0)) return { error: "Enter a print width and height above 0." };
  const inW = pw / perInch[unit];
  const inH = ph / perInch[unit];
  const w = Math.ceil(inW * dpi - 1e-9);
  const h = Math.ceil(inH * dpi - 1e-9);
  return {
    primary: { label: `Pixels needed at ${dpi} DPI`, value: `${num(w, 0)} × ${num(h, 0)} px`, sub: `${num((w * h) / 1e6, 1)} megapixels` },
    items: [
      { label: "At 150 DPI", value: `${num(Math.ceil(inW * 150), 0)} × ${num(Math.ceil(inH * 150), 0)} px` },
      { label: "At 300 DPI", value: `${num(Math.ceil(inW * 300), 0)} × ${num(Math.ceil(inH * 300), 0)} px` },
      { label: "With 3 mm bleed", value: `${num(Math.ceil((inW + 6 / 25.4) * dpi), 0)} × ${num(Math.ceil((inH + 6 / 25.4) * dpi), 0)} px` },
    ],
    notes: ["Bleed adds 3 mm on every side so the background can run to the edge after trimming. Ask your printer which bleed they need."],
  };
}

function screenCompute(v: CalcValues) {
  const w = v.n("w");
  const h = v.n("h");
  const d = v.n("d");
  if (!(w > 0 && h > 0 && d > 0)) return { error: "Enter the resolution and diagonal size." };
  const ppi = screenPpi(w, h, d);
  const s = screenSize(w, h, d);
  return {
    primary: { label: "Pixel density", value: `${num(ppi, 1)} PPI`, sub: `Dot pitch ${num(25.4 / ppi, 4)} mm` },
    items: [
      { label: "Screen width", value: `${num(s.width, 2)} in · ${num(s.width * CM_PER_INCH, 1)} cm` },
      { label: "Screen height", value: `${num(s.height, 2)} in · ${num(s.height * CM_PER_INCH, 1)} cm` },
      { label: "Total pixels", value: num(w * h, 0) },
      { label: "Retina at about", value: `${num(3438 / ppi, 1)} in away`, hint: "Distance where single pixels stop being visible (20/20 vision)" },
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
  const [mode, setMode] = useState<keyof typeof MODES>("print");
  return (
    <div className="w-full space-y-3 text-left">
      <SegmentedControl
        label="Calculate"
        size="sm"
        value={mode}
        onChange={setMode}
        options={[
          { value: "print", label: "Pixels → print size" },
          { value: "pixels", label: "Print size → pixels" },
          { value: "screen", label: "Screen PPI" },
        ]}
      />
      <CalculatorTool key={mode} fields={MODES[mode].fields} compute={MODES[mode].compute} />
    </div>
  );
}
