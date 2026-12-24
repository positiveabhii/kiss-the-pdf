"use client";

import type { CalcField, CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { MultiCalc, type CalcMode } from "./MultiCalc";
import { CGPA_PRESETS, cgpaToPercent, percentToCgpa, vtuPercent } from "./grades";
import type { Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

const RULE: CalcField = { key: "rule", label: msg("Conversion rule"), kind: "select", default: "cbse", options: CGPA_PRESETS.map((p) => ({ value: p.value, label: p.label })) };
const MULT: CalcField = { key: "mult", label: msg("Custom multiplier (if chosen)"), kind: "number", default: 9.5, min: 0.1, max: 30, step: 0.1, hint: msg("Use the factor printed on your mark sheet or university rules.") };

function rule(v: CalcValues) {
  const p = CGPA_PRESETS.find((x) => x.value === v.s("rule")) ?? CGPA_PRESETS[0];
  const mult = p.value === "custom" ? v.n("mult") : p.multiplier;
  return { p, mult, scale: p.scale };
}

const NOTE = msg(
  "There is no single national formula. CBSE states that an indicative percentage can be found by multiplying the CGPA by 9.5 (based on the average marks of students in the 90–100 band). Many universities use × 10, (CGPA − 0.75) × 10 or their own table, and some award no percentage at all. Use the rule on your mark sheet or ordinance, and check with your institution before quoting it on an application."
);

function toPercent(v: CalcValues, t: Translate): CalcResult {
  const { p, mult, scale } = rule(v);
  const cgpa = v.n("cgpa");
  if (!Number.isFinite(cgpa)) return { error: msg("Enter your CGPA.") };
  if (p.value === "custom" && !(mult > 0)) return { error: msg("Enter the custom multiplier.") };
  const pct = p.value === "vtu" ? vtuPercent(cgpa) : cgpaToPercent(cgpa, mult, scale);
  if (cgpa < 0 || cgpa > scale) return { error: t("Enter a CGPA between 0 and {scale}.", { scale: String(scale) }) };
  return {
    primary: { label: t("CGPA {value} as a percentage", { value: num(cgpa, 2) }), value: `${num(Math.max(0, pct), 2)}%`, sub: p.value === "vtu" ? `(${num(cgpa, 2)} − 0.75) × 10` : `${num(cgpa, 2)} × ${num(mult, 2)}` },
    items: CGPA_PRESETS.filter((x) => x.value !== "custom" && x.scale === scale && x.value !== p.value).map((x) => ({
      label: t(x.label).split(/[:：]/)[0],
      value: `${num(Math.max(0, x.value === "vtu" ? vtuPercent(cgpa) : cgpa * x.multiplier), 2)}%`,
    })),
    table: {
      caption: t("Quick table ({rule})", { rule: p.value === "vtu" ? "(CGPA − 0.75) × 10" : `× ${num(mult, 2)}` }),
      columns: ["CGPA", msg("Percentage")],
      rows: (scale === 4 ? [4, 3.7, 3.5, 3.3, 3, 2.7, 2.5, 2] : [10, 9.5, 9, 8.5, 8, 7.5, 7, 6.5, 6, 5.5, 5]).map((c) => [num(c, 1), `${num(Math.max(0, p.value === "vtu" ? vtuPercent(c) : c * mult), 2)}%`]),
    },
    notes: [NOTE],
  };
}

function toCgpa(v: CalcValues, t: Translate): CalcResult {
  const { p, mult, scale } = rule(v);
  const pct = v.n("pct");
  if (!Number.isFinite(pct)) return { error: msg("Enter your percentage.") };
  if (p.value === "custom" && !(mult > 0)) return { error: msg("Enter the custom multiplier.") };
  const cgpa = p.value === "vtu" ? Math.min(scale, pct / 10 + 0.75) : percentToCgpa(pct, mult, scale);
  if (pct < 0 || pct > 100) return { error: msg("Enter a percentage between 0 and 100.") };
  return {
    primary: { label: t("{percent}% as CGPA (out of {scale})", { percent: num(pct, 2), scale: String(scale) }), value: num(cgpa, 2), sub: p.value === "vtu" ? `${num(pct, 2)} ÷ 10 + 0.75` : `${num(pct, 2)} ÷ ${num(mult, 2)}` },
    items: [{ label: msg("Check"), value: `${num(cgpa, 2)} → ${num(p.value === "vtu" ? vtuPercent(cgpa) : cgpa * mult, 2)}%` }],
    notes: [
      ...(cgpa >= scale && pct < 100 ? [t("The result is capped at {scale}, the top of the scale.", { scale: String(scale) })] : []),
      NOTE,
    ],
  };
}

const MODES: CalcMode[] = [
  { id: "toPercent", label: msg("CGPA → Percentage"), fields: [{ key: "cgpa", label: "CGPA", kind: "number", default: 8.4, min: 0, max: 10, step: 0.01 }, RULE, MULT], compute: toPercent },
  { id: "toCgpa", label: msg("Percentage → CGPA"), fields: [{ key: "pct", label: msg("Percentage"), kind: "number", default: 80, min: 0, max: 100, step: 0.01, suffix: "%" }, RULE, MULT], compute: toCgpa },
];

export default function CgpaCalculator({ direction }: { direction?: string }) {
  return <MultiCalc modes={MODES} initial={direction} label={msg("Convert")} />;
}
