"use client";

import type { CalcField, CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { byCurrency } from "./defaults";
import { cpc } from "./formulas";
import { ModeCalculator, type CalcMode } from "./ModeCalculator";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const currency: CalcField = { key: "currency", label: msg("Currency"), kind: "currency" };
const cost: CalcField = { key: "cost", label: msg("Ad spend"), kind: "number", default: byCurrency(15000, 1500), min: 0, step: 100 };
const clicks: CalcField = { key: "clicks", label: msg("Clicks"), kind: "number", default: 1200, min: 0, step: 1 };
const rate: CalcField = { key: "cpc", label: msg("Cost per click"), kind: "number", default: byCurrency(12.5, 1.25), min: 0, step: 0.1 };
const conv: CalcField = { key: "conv", label: msg("Conversion rate (optional)"), kind: "number", default: 0, min: 0, max: 100, step: 0.1, suffix: "%", hint: msg("Shows cost per conversion (CPA) as well.") };

function result(c: number, k: number, r: number, cv: number, cur: string, solved: "cpc" | "cost" | "clicks", t: Translate): CalcResult {
  const primary =
    solved === "cpc"
      ? { label: msg("Cost per click"), value: money(r, cur), sub: t("{amount} spent for {clicks} clicks", { amount: money(c, cur), clicks: num(k, 0) }) }
      : solved === "cost"
        ? { label: msg("Budget needed"), value: money(c, cur), sub: t("{clicks} clicks at {amount} each", { clicks: num(k, 0), amount: money(r, cur) }) }
        : { label: msg("Clicks"), value: num(Math.floor(k), 0), sub: t("{amount} at {rate} per click", { amount: money(c, cur), rate: money(r, cur) }) };
  const hasConv = cv > 0 && cv <= 100;
  const conversions = (k * cv) / 100;
  return {
    primary,
    items: [
      { label: "CPC", value: money(r, cur) },
      { label: msg("Spend"), value: money(c, cur) },
      { label: msg("Clicks"), value: num(k, 0) },
      ...(hasConv
        ? [
            { label: msg("Conversions"), value: num(conversions, 1) },
            { label: msg("Cost per conversion (CPA)"), value: conversions > 0 ? money(c / conversions, cur) : "—" },
          ]
        : []),
    ],
  };
}

const modes = (t: Translate): CalcMode[] => [
  {
    value: "cpc",
    label: "CPC",
    fields: [currency, cost, clicks, conv],
    compute: (v: CalcValues) => {
      const c = v.n("cost");
      const k = v.n("clicks");
      if (!(c >= 0)) return { error: msg("Enter the ad spend.") };
      if (!(k > 0)) return { error: msg("Enter the number of clicks (above zero).") };
      return result(c, k, cpc.cpc(c, k), v.n("conv"), v.s("currency"), "cpc", t);
    },
  },
  {
    value: "cost",
    label: msg("Budget"),
    fields: [currency, rate, clicks, conv],
    compute: (v: CalcValues) => {
      const r = v.n("cpc");
      const k = v.n("clicks");
      if (!(r >= 0)) return { error: msg("Enter the cost per click.") };
      if (!(k > 0)) return { error: msg("Enter the clicks you want (above zero).") };
      return result(cpc.cost(r, k), k, r, v.n("conv"), v.s("currency"), "cost", t);
    },
  },
  {
    value: "clicks",
    label: msg("Clicks"),
    fields: [currency, cost, rate, conv],
    compute: (v: CalcValues) => {
      const c = v.n("cost");
      const r = v.n("cpc");
      if (!(c > 0)) return { error: msg("Enter the budget (above zero).") };
      if (!(r > 0)) return { error: msg("Enter the cost per click (above zero).") };
      return result(c, cpc.clicks(c, r), r, v.n("conv"), v.s("currency"), "clicks", t);
    },
  },
];

export default function CpcCalculator() {
  const t = useT();
  return <ModeCalculator modes={modes(t)} />;
}
