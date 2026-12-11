"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { overtimePay } from "./extra-formulas";
import { currencyField, need } from "./shared";

const FIELDS: CalcField[] = [
  currencyField,
  { key: "rate", label: "Regular hourly rate", kind: "number", default: 28, min: 0.01, step: 0.5 },
  { key: "regHours", label: "Regular hours worked", kind: "number", default: 40, min: 0, max: 300, step: 0.5 },
  { key: "otHours", label: "Overtime hours", kind: "number", default: 8, min: 0, max: 200, step: 0.5 },
  { key: "otMult", label: "Overtime multiplier", kind: "number", default: 1.5, min: 1, max: 5, step: 0.1, suffix: "×" },
  { key: "dtHours", label: "Double-time / holiday hours", kind: "number", default: 0, min: 0, max: 200, step: 0.5 },
  { key: "dtMult", label: "Double-time multiplier", kind: "number", default: 2, min: 1, max: 5, step: 0.1, suffix: "×" },
];

function compute(v: CalcValues) {
  const cur = v.s("currency");
  const rate = v.n("rate");
  const regHours = v.n("regHours") || 0;
  const otHours = v.n("otHours") || 0;
  const otMult = v.n("otMult");
  const dtHours = v.n("dtHours") || 0;
  const dtMult = v.n("dtMult");
  need(rate > 0, "Hourly rate must be above 0.");
  need(regHours >= 0 && otHours >= 0 && dtHours >= 0, "Hours cannot be negative.");
  need(otMult >= 1 && dtMult >= 1, "Multipliers must be at least 1×.");

  const res = overtimePay(rate, regHours, otHours, otMult, dtHours, dtMult);
  return {
    primary: {
      label: "Total gross pay",
      value: money(res.totalPay, cur),
      sub: `${num(res.totalHours, 2)} total hours · Effective rate ${money(res.effectiveHourlyRate, cur)}/hr`,
    },
    items: [
      { label: `Regular pay (${num(regHours, 2)}h)`, value: money(res.regularPay, cur) },
      { label: `Overtime pay (${num(otHours, 2)}h @ ${otMult}×)`, value: money(res.overtimePayAmount, cur), hint: `${money(rate * otMult, cur)}/hr` },
      { label: `Double-time pay (${num(dtHours, 2)}h @ ${dtMult}×)`, value: money(res.doubleTimePay, cur), hint: `${money(rate * dtMult, cur)}/hr` },
      { label: "Effective hourly pay", value: `${money(res.effectiveHourlyRate, cur)}/hr` },
    ],
    breakdown: [
      { label: "Regular", value: res.regularPay, tone: "bg-violet" },
      { label: "Overtime", value: res.overtimePayAmount + res.doubleTimePay, tone: "bg-mint" },
    ],
  };
}

export default function OvertimeCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} columns={2} />;
}
