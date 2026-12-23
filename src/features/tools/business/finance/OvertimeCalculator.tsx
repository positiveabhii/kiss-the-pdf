"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { overtimePay } from "./extra-formulas";
import { currencyField, need } from "./shared";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const FIELDS: CalcField[] = [
  currencyField,
  { key: "rate", label: msg("Regular hourly rate"), kind: "number", default: 28, min: 0.01, step: 0.5 },
  { key: "regHours", label: msg("Regular hours worked"), kind: "number", default: 40, min: 0, max: 300, step: 0.5 },
  { key: "otHours", label: msg("Overtime hours"), kind: "number", default: 8, min: 0, max: 200, step: 0.5 },
  { key: "otMult", label: msg("Overtime multiplier"), kind: "number", default: 1.5, min: 1, max: 5, step: 0.1, suffix: "×" },
  { key: "dtHours", label: msg("Double-time / holiday hours"), kind: "number", default: 0, min: 0, max: 200, step: 0.5 },
  { key: "dtMult", label: msg("Double-time multiplier"), kind: "number", default: 2, min: 1, max: 5, step: 0.1, suffix: "×" },
];

function compute(v: CalcValues, t: Translate) {
  const cur = v.s("currency");
  const rate = v.n("rate");
  const regHours = v.n("regHours") || 0;
  const otHours = v.n("otHours") || 0;
  const otMult = v.n("otMult");
  const dtHours = v.n("dtHours") || 0;
  const dtMult = v.n("dtMult");
  need(rate > 0, msg("Hourly rate must be above 0."));
  need(regHours >= 0 && otHours >= 0 && dtHours >= 0, msg("Hours cannot be negative."));
  need(otMult >= 1 && dtMult >= 1, msg("Multipliers must be at least 1×."));

  const res = overtimePay(rate, regHours, otHours, otMult, dtHours, dtMult);
  return {
    primary: {
      label: msg("Total gross pay"),
      value: money(res.totalPay, cur),
      sub: t("{hours} total hours · Effective rate {rate}/hr", { hours: num(res.totalHours, 2), rate: money(res.effectiveHourlyRate, cur) }),
    },
    items: [
      { label: t("Regular pay ({hours}h)", { hours: num(regHours, 2) }), value: money(res.regularPay, cur) },
      { label: t("Overtime pay ({hours}h @ {multiplier}×)", { hours: num(otHours, 2), multiplier: otMult }), value: money(res.overtimePayAmount, cur), hint: t("{amount}/hr", { amount: money(rate * otMult, cur) }) },
      { label: t("Double-time pay ({hours}h @ {multiplier}×)", { hours: num(dtHours, 2), multiplier: dtMult }), value: money(res.doubleTimePay, cur), hint: t("{amount}/hr", { amount: money(rate * dtMult, cur) }) },
      { label: msg("Effective hourly pay"), value: t("{amount}/hr", { amount: money(res.effectiveHourlyRate, cur) }) },
    ],
    breakdown: [
      { label: msg("Regular"), value: res.regularPay, tone: "bg-violet" },
      { label: msg("Overtime"), value: res.overtimePayAmount + res.doubleTimePay, tone: "bg-mint" },
    ],
  };
}

export default function OvertimeCalculator() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} columns={2} />;
}
