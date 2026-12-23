"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money } from "@/features/tools/kit/format";
import { depreciationSchedule, type DepreciationMethod } from "./extra-formulas";
import { currencyField, need } from "./shared";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const FIELDS: CalcField[] = [
  currencyField,
  {
    key: "method",
    label: msg("Depreciation method"),
    kind: "select",
    default: "sl",
    options: [
      { value: "sl", label: msg("Straight-Line (SL)") },
      { value: "ddb", label: msg("Double Declining Balance (200%)") },
      { value: "syd", label: msg("Sum of Years' Digits (SYD)") },
    ],
  },
  { key: "cost", label: msg("Asset cost"), kind: "number", default: 25000, min: 1, step: 500 },
  { key: "salvage", label: msg("Salvage / residual value"), kind: "number", default: 2500, min: 0, step: 100 },
  { key: "life", label: msg("Useful life (years)"), kind: "number", default: 5, min: 1, max: 50, step: 1 },
];

function compute(v: CalcValues, t: Translate) {
  const cur = v.s("currency");
  const cost = v.n("cost");
  const salvage = v.n("salvage");
  const life = Math.round(v.n("life"));
  const method = v.s("method") as DepreciationMethod;
  need(cost > 0, msg("Asset cost must be above 0."));
  need(salvage >= 0 && salvage <= cost, msg("Salvage value must be between 0 and the asset cost."));
  need(life >= 1 && life <= 50, msg("Useful life must be between 1 and 50 years."));

  const res = depreciationSchedule(cost, salvage, life, method, 2);
  const year1 = res.rows[0]?.expense ?? 0;

  return {
    primary: {
      label: msg("Year 1 depreciation expense"),
      value: money(year1, cur),
      sub: t("Total depreciable amount: {amount} over {years} years", { amount: money(res.depreciableBase, cur), years: life }),
    },
    items: [
      { label: msg("Total depreciation"), value: money(res.depreciableBase, cur) },
      { label: msg("Average yearly depreciation"), value: money(res.depreciableBase / life, cur) },
      { label: msg("Ending book value"), value: money(salvage, cur) },
      { label: msg("Depreciation rate (SL)"), value: t("{rate}% / yr", { rate: (100 / life).toFixed(2) }) },
    ],
    table: {
      caption: msg("Annual depreciation schedule"),
      columns: [msg("Year"), msg("Start Book Value"), msg("Depreciation"), msg("Accumulated"), msg("End Book Value")],
      rows: res.rows.map((r) => [
        t("Year {year}", { year: r.year }),
        money(r.startValue, cur),
        money(r.expense, cur),
        money(r.accumulated, cur),
        money(r.endValue, cur),
      ]),
      csvName: "depreciation-schedule.csv",
    },
  };
}

export default function DepreciationCalculator() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} />;
}
