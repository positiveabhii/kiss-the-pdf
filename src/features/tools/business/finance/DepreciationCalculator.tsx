"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money } from "@/features/tools/kit/format";
import { depreciationSchedule, type DepreciationMethod } from "./extra-formulas";
import { currencyField, need } from "./shared";

const FIELDS: CalcField[] = [
  currencyField,
  {
    key: "method",
    label: "Depreciation method",
    kind: "select",
    default: "sl",
    options: [
      { value: "sl", label: "Straight-Line (SL)" },
      { value: "ddb", label: "Double Declining Balance (200%)" },
      { value: "syd", label: "Sum of Years' Digits (SYD)" },
    ],
  },
  { key: "cost", label: "Asset cost", kind: "number", default: 25000, min: 1, step: 500 },
  { key: "salvage", label: "Salvage / residual value", kind: "number", default: 2500, min: 0, step: 100 },
  { key: "life", label: "Useful life (years)", kind: "number", default: 5, min: 1, max: 50, step: 1 },
];

function compute(v: CalcValues) {
  const cur = v.s("currency");
  const cost = v.n("cost");
  const salvage = v.n("salvage");
  const life = Math.round(v.n("life"));
  const method = v.s("method") as DepreciationMethod;
  need(cost > 0, "Asset cost must be above 0.");
  need(salvage >= 0 && salvage <= cost, "Salvage value must be between 0 and the asset cost.");
  need(life >= 1 && life <= 50, "Useful life must be between 1 and 50 years.");

  const res = depreciationSchedule(cost, salvage, life, method, 2);
  const year1 = res.rows[0]?.expense ?? 0;

  return {
    primary: {
      label: "Year 1 depreciation expense",
      value: money(year1, cur),
      sub: `Total depreciable amount: ${money(res.depreciableBase, cur)} over ${life} years`,
    },
    items: [
      { label: "Total depreciation", value: money(res.depreciableBase, cur) },
      { label: "Average yearly depreciation", value: money(res.depreciableBase / life, cur) },
      { label: "Ending book value", value: money(salvage, cur) },
      { label: "Depreciation rate (SL)", value: `${(100 / life).toFixed(2)}% / yr` },
    ],
    table: {
      caption: "Annual depreciation schedule",
      columns: ["Year", "Start Book Value", "Depreciation", "Accumulated", "End Book Value"],
      rows: res.rows.map((r) => [
        `Year ${r.year}`,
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
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
