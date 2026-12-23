"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { cagr } from "./formulas";
import { currencyField, need } from "./shared";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const FIELDS: CalcField[] = [
  currencyField,
  { key: "start", label: msg("Beginning value"), kind: "number", default: 100000, min: 0, step: 1000 },
  { key: "end", label: msg("Ending value"), kind: "number", default: 250000, min: 0, step: 1000 },
  { key: "years", label: msg("Duration"), kind: "number", default: 5, min: 0, step: 0.5, suffix: msg("years"), hint: msg("Use decimals for part years, e.g. 2.5.") },
];

function compute(v: CalcValues, t: Translate) {
  const cur = v.s("currency");
  const start = v.n("start");
  const end = v.n("end");
  const years = v.n("years");
  need(start > 0, msg("Enter a beginning value above zero."));
  need(end >= 0, msg("Enter an ending value (0 or more)."));
  need(years > 0 && years <= 200, msg("Enter a duration above zero."));
  const g = cagr(start, end, years);
  const absolute = (end - start) / start;
  const rows: (string | number)[][] = [];
  for (let y = 0; y <= Math.ceil(years) && y <= 100; y++) rows.push([y === 0 ? t("Start") : t("Year {year}", { year: y }), money(start * Math.pow(1 + g, Math.min(y, years)), cur, 0)]);
  return {
    primary: { label: "CAGR", value: `${num(g * 100, 2)}%`, sub: t("per year for {years} years", { years: num(years, 2) }) },
    items: [
      { label: msg("Absolute return"), value: `${num(absolute * 100, 2)}%` },
      { label: msg("Gain"), value: money(end - start, cur) },
      { label: msg("Growth multiple"), value: `${num(end / start, 3)}×` },
      { label: msg("Simple average per year"), value: `${num((absolute / years) * 100, 2)}%`, hint: msg("Overstates growth; CAGR is the true yearly rate") },
    ],
    table: { caption: msg("Smoothed path at the CAGR"), columns: [msg("Year"), msg("Value")], rows, csvName: "cagr-path.csv" },
  };
}

export default function CagrCalculator() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} />;
}
