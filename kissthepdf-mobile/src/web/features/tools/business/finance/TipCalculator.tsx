// Copied from kissthepdf-web/src/features/tools/business/finance/TipCalculator.tsx by scripts/sync-from-web.mjs (source sha256 95a45de60a50).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import { CalculatorTool, type CalcField, type CalcValues } from "@/kit/CalculatorTool";
import { money, num } from "@/kit/format";
import { currencyField, need } from "./shared";

const FIELDS: CalcField[] = [
  currencyField,
  { key: "bill", label: "Bill amount", kind: "number", default: 1800, min: 0, step: 1 },
  { key: "tip", label: "Tip", kind: "segmented", default: "15", options: [...["5", "10", "15", "18", "20", "25"].map((t) => ({ value: t, label: `${t}%` })), { value: "custom", label: "Custom" }] },
  { key: "custom", label: "Custom tip", kind: "number", default: 12.5, min: 0, max: 100, step: 0.5, suffix: "%", hint: "Used when Tip is set to Custom." },
  { key: "people", label: "Split between", kind: "number", default: 1, min: 1, max: 100, step: 1, suffix: "people" },
  { key: "round", label: "Round each person's share up to a whole number", kind: "toggle", default: false },
];

function compute(v: CalcValues) {
  const cur = v.s("currency");
  const bill = v.n("bill");
  const custom = v.n("custom");
  const pct = v.s("tip") === "custom" ? custom : Number(v.s("tip"));
  const people = Math.round(v.n("people"));
  need(bill > 0, "Enter the bill amount.");
  need(pct >= 0 && pct <= 100, "Enter a tip between 0% and 100%.");
  need(people >= 1 && people <= 1000, "Split between at least 1 person.");
  const tip = (bill * pct) / 100;
  const total = bill + tip;
  let each = total / people;
  let note: string | undefined;
  if (v.b("round")) {
    const rounded = Math.ceil(each);
    note = `Rounded up from ${money(each, cur)}; the extra ${money(rounded * people - total, cur)} goes to the tip.`;
    each = rounded;
  }
  return {
    primary: { label: people > 1 ? "Each person pays" : "Total to pay", value: money(people > 1 ? each : v.b("round") ? each : total, cur), sub: `${num(pct, 2)}% tip on ${money(bill, cur)}` },
    items: [
      { label: "Tip", value: money(v.b("round") ? each * people - bill : tip, cur) },
      { label: "Total with tip", value: money(v.b("round") ? each * people : total, cur) },
      ...(people > 1 ? [{ label: "Tip per person", value: money((v.b("round") ? each * people - bill : tip) / people, cur) }, { label: "Bill per person", value: money(bill / people, cur) }] : []),
    ],
    notes: note ? [note] : undefined,
  };
}

export default function TipCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
