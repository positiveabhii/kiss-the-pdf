"use client";

import type { CalcField, CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { byCurrency } from "./defaults";
import { cpm } from "./formulas";
import { ModeCalculator, type CalcMode } from "./ModeCalculator";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const currency: CalcField = { key: "currency", label: msg("Currency"), kind: "currency" };
const cost: CalcField = { key: "cost", label: msg("Campaign cost"), kind: "number", default: byCurrency(25000, 2500), min: 0, step: 100 };
const imp: CalcField = { key: "impressions", label: msg("Impressions"), kind: "number", default: 500000, min: 0, step: 1000 };
const rate: CalcField = { key: "cpm", label: msg("CPM (cost per 1,000 impressions)"), kind: "number", default: byCurrency(50, 5), min: 0, step: 0.5 };

function result(c: number, i: number, m: number, cur: string, solved: "cpm" | "cost" | "impressions", t: Translate): CalcResult {
  const primary =
    solved === "cpm"
      ? { label: "CPM", value: money(m, cur), sub: t("per 1,000 impressions ({amount} for {impressions})", { amount: money(c, cur), impressions: num(i, 0) }) }
      : solved === "cost"
        ? { label: msg("Campaign cost"), value: money(c, cur), sub: t("{impressions} impressions at {rate} CPM", { impressions: num(i, 0), rate: money(m, cur) }) }
        : { label: msg("Impressions"), value: num(i, 0), sub: t("{amount} at {rate} CPM", { amount: money(c, cur), rate: money(m, cur) }) };
  return {
    primary,
    items: [
      { label: "CPM", value: money(m, cur) },
      { label: msg("Cost"), value: money(c, cur) },
      { label: msg("Impressions"), value: num(i, 0) },
      { label: msg("Cost per impression"), value: money(c / i, cur, 4) },
    ],
  };
}

const modes = (t: Translate): CalcMode[] => [
  {
    value: "cpm",
    label: "CPM",
    fields: [currency, cost, imp],
    compute: (v: CalcValues) => {
      const c = v.n("cost");
      const i = v.n("impressions");
      if (!(c >= 0)) return { error: msg("Enter the campaign cost.") };
      if (!(i > 0)) return { error: msg("Enter the impressions (above zero).") };
      return result(c, i, cpm.cpm(c, i), v.s("currency"), "cpm", t);
    },
  },
  {
    value: "cost",
    label: msg("Cost"),
    fields: [currency, rate, imp],
    compute: (v: CalcValues) => {
      const m = v.n("cpm");
      const i = v.n("impressions");
      if (!(m >= 0)) return { error: msg("Enter the CPM.") };
      if (!(i > 0)) return { error: msg("Enter the impressions (above zero).") };
      return result(cpm.cost(m, i), i, m, v.s("currency"), "cost", t);
    },
  },
  {
    value: "impressions",
    label: msg("Impressions"),
    fields: [currency, cost, rate],
    compute: (v: CalcValues) => {
      const c = v.n("cost");
      const m = v.n("cpm");
      if (!(c > 0)) return { error: msg("Enter the budget (above zero).") };
      if (!(m > 0)) return { error: msg("Enter the CPM (above zero).") };
      return result(c, cpm.impressions(c, m), m, v.s("currency"), "impressions", t);
    },
  },
];

export default function CpmCalculator() {
  const t = useT();
  return <ModeCalculator modes={modes(t)} />;
}
