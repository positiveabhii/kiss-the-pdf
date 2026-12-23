"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { currencyField, need } from "./shared";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const FIELDS: CalcField[] = [
  currencyField,
  { key: "bill", label: msg("Bill amount"), kind: "number", default: 1800, min: 0, step: 1 },
  { key: "tip", label: msg("Tip"), kind: "segmented", default: "15", options: [...["5", "10", "15", "18", "20", "25"].map((p) => ({ value: p, label: `${p}%` })), { value: "custom", label: msg("Custom") }] },
  { key: "custom", label: msg("Custom tip"), kind: "number", default: 12.5, min: 0, max: 100, step: 0.5, suffix: "%", hint: msg("Used when Tip is set to Custom.") },
  { key: "people", label: msg("Split between"), kind: "number", default: 1, min: 1, max: 100, step: 1, suffix: msg("people") },
  { key: "round", label: msg("Round each person's share up to a whole number"), kind: "toggle", default: false },
];

function compute(v: CalcValues, t: Translate) {
  const cur = v.s("currency");
  const bill = v.n("bill");
  const custom = v.n("custom");
  const pct = v.s("tip") === "custom" ? custom : Number(v.s("tip"));
  const people = Math.round(v.n("people"));
  need(bill > 0, msg("Enter the bill amount."));
  need(pct >= 0 && pct <= 100, msg("Enter a tip between 0% and 100%."));
  need(people >= 1 && people <= 1000, msg("Split between at least 1 person."));
  const tip = (bill * pct) / 100;
  const total = bill + tip;
  let each = total / people;
  let note: string | undefined;
  if (v.b("round")) {
    const rounded = Math.ceil(each);
    note = t("Rounded up from {amount}; the extra {extra} goes to the tip.", { amount: money(each, cur), extra: money(rounded * people - total, cur) });
    each = rounded;
  }
  return {
    primary: { label: people > 1 ? msg("Each person pays") : msg("Total to pay"), value: money(people > 1 ? each : v.b("round") ? each : total, cur), sub: t("{percent}% tip on {amount}", { percent: num(pct, 2), amount: money(bill, cur) }) },
    items: [
      { label: msg("Tip"), value: money(v.b("round") ? each * people - bill : tip, cur) },
      { label: msg("Total with tip"), value: money(v.b("round") ? each * people : total, cur) },
      ...(people > 1 ? [{ label: msg("Tip per person"), value: money((v.b("round") ? each * people - bill : tip) / people, cur) }, { label: msg("Bill per person"), value: money(bill / people, cur) }] : []),
    ],
    notes: note ? [note] : undefined,
  };
}

export default function TipCalculator() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} />;
}
