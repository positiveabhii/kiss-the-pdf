// Copied from kissthepdf-web/src/features/tools/design/ImageResolutionCalculator.tsx by scripts/sync-from-web.mjs (source sha256 6aac118d85dc).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/kit/CalculatorTool";
import { bytes, num } from "@/kit/format";
import { CM_PER_INCH, PAPER, estimateSizes, fitsPaper, megapixels, nearestRatio, rawBytes, simplifyRatio } from "./calc-core";

const FIELDS: CalcField[] = [
  { key: "w", label: "Width", kind: "number", default: 6000, min: 1, step: 1, suffix: "px" },
  { key: "h", label: "Height", kind: "number", default: 4000, min: 1, step: 1, suffix: "px" },
  {
    key: "depth",
    label: "Colour depth",
    kind: "select",
    default: "24",
    options: [
      { value: "8", label: "8-bit greyscale" },
      { value: "24", label: "24-bit RGB" },
      { value: "32", label: "32-bit RGBA" },
      { value: "48", label: "48-bit RGB (16 bits per channel)" },
    ],
  },
];

function compute(v: CalcValues) {
  const w = Math.round(v.n("w"));
  const h = Math.round(v.n("h"));
  const depth = Number(v.s("depth"));
  if (!(w > 0 && h > 0)) return { error: "Enter a width and height in pixels." };
  const mp = megapixels(w, h);
  const [rw, rh] = simplifyRatio(w, h);
  const near = nearestRatio(w, h);
  const ratio = rw <= 50 ? `${rw}:${rh}` : `≈ ${near.label.split(" ")[0]}`;
  const sizes = estimateSizes(w, h);
  const yes = (ok: boolean) => (ok ? "Yes" : "No");
  return {
    primary: { label: "Resolution", value: `${num(mp, mp < 1 ? 3 : 1)} MP`, sub: `${num(w * h, 0)} pixels · ${ratio}` },
    items: [
      { label: "Max print at 300 DPI", value: `${num(w / 300, 1)} × ${num(h / 300, 1)} in`, hint: `${num((w / 300) * CM_PER_INCH, 1)} × ${num((h / 300) * CM_PER_INCH, 1)} cm, photo quality` },
      { label: "Max print at 150 DPI", value: `${num(w / 150, 1)} × ${num(h / 150, 1)} in`, hint: `${num((w / 150) * CM_PER_INCH, 1)} × ${num((h / 150) * CM_PER_INCH, 1)} cm, posters` },
      { label: "Uncompressed size", value: bytes(rawBytes(w, h, depth)), hint: `${depth}-bit, in memory or as TIFF/BMP` },
      ...sizes.map((s) => ({ label: s.format, value: `${bytes(s.low)} – ${bytes(s.high)}`, hint: "Typical range for a photo" })),
    ],
    table: {
      caption: "Paper sizes this image can fill",
      columns: ["Paper", "At 300 DPI", "At 200 DPI", "At 150 DPI"],
      rows: PAPER.map((p) => [p.label, yes(fitsPaper(w, h, p, 300)), yes(fitsPaper(w, h, p, 200)), yes(fitsPaper(w, h, p, 150))]),
    },
    notes: ["File sizes are estimates: a detailed, noisy photo compresses far less than a flat graphic of the same resolution."],
  };
}

/** Megapixels, print sizes and file-size estimates from pixel dimensions. */
export default function ImageResolutionCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
