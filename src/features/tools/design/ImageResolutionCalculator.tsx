"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { bytes, num } from "@/features/tools/kit/format";
import { CM_PER_INCH, PAPER, estimateSizes, fitsPaper, megapixels, nearestRatio, rawBytes, simplifyRatio } from "./calc-core";
import { msg } from "@/i18n/msg";
import type { Translate } from "@/i18n/format";
import { useT } from "@/i18n/client";

const FIELDS: CalcField[] = [
  { key: "w", label: msg("Width"), kind: "number", default: 6000, min: 1, step: 1, suffix: "px" },
  { key: "h", label: msg("Height"), kind: "number", default: 4000, min: 1, step: 1, suffix: "px" },
  {
    key: "depth",
    label: msg("Colour depth"),
    kind: "select",
    default: "24",
    options: [
      { value: "8", label: msg("8-bit greyscale") },
      { value: "24", label: msg("24-bit RGB") },
      { value: "32", label: msg("32-bit RGBA") },
      { value: "48", label: msg("48-bit RGB (16 bits per channel)") },
    ],
  },
];

function compute(v: CalcValues, t: Translate) {
  const w = Math.round(v.n("w"));
  const h = Math.round(v.n("h"));
  const depth = Number(v.s("depth"));
  if (!(w > 0 && h > 0)) return { error: msg("Enter a width and height in pixels.") };
  const mp = megapixels(w, h);
  const [rw, rh] = simplifyRatio(w, h);
  const near = nearestRatio(w, h);
  const ratio = rw <= 50 ? `${rw}:${rh}` : `≈ ${near.label.split(" ")[0]}`;
  const sizes = estimateSizes(w, h);
  const yes = (ok: boolean) => (ok ? t("Yes") : t("No"));
  return {
    primary: { label: msg("Resolution"), value: `${num(mp, mp < 1 ? 3 : 1)} MP`, sub: t("{count} pixels · {ratio}", { count: num(w * h, 0), ratio }) },
    items: [
      { label: msg("Max print at 300 DPI"), value: `${num(w / 300, 1)} × ${num(h / 300, 1)} in`, hint: t("{width} × {height} cm, photo quality", { width: num((w / 300) * CM_PER_INCH, 1), height: num((h / 300) * CM_PER_INCH, 1) }) },
      { label: msg("Max print at 150 DPI"), value: `${num(w / 150, 1)} × ${num(h / 150, 1)} in`, hint: t("{width} × {height} cm, posters", { width: num((w / 150) * CM_PER_INCH, 1), height: num((h / 150) * CM_PER_INCH, 1) }) },
      { label: msg("Uncompressed size"), value: bytes(rawBytes(w, h, depth)), hint: t("{depth}-bit, in memory or as TIFF/BMP", { depth: String(depth) }) },
      ...sizes.map((s) => ({ label: s.format, value: `${bytes(s.low)} – ${bytes(s.high)}`, hint: msg("Typical range for a photo") })),
    ],
    table: {
      caption: msg("Paper sizes this image can fill"),
      columns: [msg("Paper"), msg("At 300 DPI"), msg("At 200 DPI"), msg("At 150 DPI")],
      rows: PAPER.map((p) => [t(p.label), yes(fitsPaper(w, h, p, 300)), yes(fitsPaper(w, h, p, 200)), yes(fitsPaper(w, h, p, 150))]),
    },
    notes: [msg("File sizes are estimates: a detailed, noisy photo compresses far less than a flat graphic of the same resolution.")],
  };
}

/** Megapixels, print sizes and file-size estimates from pixel dimensions. */
export default function ImageResolutionCalculator() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} />;
}
