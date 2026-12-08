// Copied from kissthepdf-web/src/features/tools/business/commerce/CpcCalculator.tsx by scripts/sync-from-web.mjs (source sha256 437694a8ecf9).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import type { CalcField, CalcResult, CalcValues } from "@/kit/CalculatorTool";
import { money, num } from "@/kit/format";
import { byCurrency } from "./defaults";
import { cpc } from "./formulas";
import { ModeCalculator, type CalcMode } from "@/kit/ModeCalculator";

const currency: CalcField = { key: "currency", label: "Currency", kind: "currency" };
const cost: CalcField = { key: "cost", label: "Ad spend", kind: "number", default: byCurrency(15000, 1500), min: 0, step: 100 };
const clicks: CalcField = { key: "clicks", label: "Clicks", kind: "number", default: 1200, min: 0, step: 1 };
const rate: CalcField = { key: "cpc", label: "Cost per click", kind: "number", default: byCurrency(12.5, 1.25), min: 0, step: 0.1 };
const conv: CalcField = { key: "conv", label: "Conversion rate (optional)", kind: "number", default: 0, min: 0, max: 100, step: 0.1, suffix: "%", hint: "Shows cost per conversion (CPA) as well." };

function result(c: number, k: number, r: number, cv: number, cur: string, solved: "cpc" | "cost" | "clicks"): CalcResult {
  const primary =
    solved === "cpc"
      ? { label: "Cost per click", value: money(r, cur), sub: `${money(c, cur)} spent for ${num(k, 0)} clicks` }
      : solved === "cost"
        ? { label: "Budget needed", value: money(c, cur), sub: `${num(k, 0)} clicks at ${money(r, cur)} each` }
        : { label: "Clicks", value: num(Math.floor(k), 0), sub: `${money(c, cur)} at ${money(r, cur)} per click` };
  const hasConv = cv > 0 && cv <= 100;
  const conversions = (k * cv) / 100;
  return {
    primary,
    items: [
      { label: "CPC", value: money(r, cur) },
      { label: "Spend", value: money(c, cur) },
      { label: "Clicks", value: num(k, 0) },
      ...(hasConv
        ? [
            { label: "Conversions", value: num(conversions, 1) },
            { label: "Cost per conversion (CPA)", value: conversions > 0 ? money(c / conversions, cur) : "—" },
          ]
        : []),
    ],
  };
}

const MODES: CalcMode[] = [
  {
    value: "cpc",
    label: "CPC",
    fields: [currency, cost, clicks, conv],
    compute: (v: CalcValues) => {
      const c = v.n("cost");
      const k = v.n("clicks");
      if (!(c >= 0)) return { error: "Enter the ad spend." };
      if (!(k > 0)) return { error: "Enter the number of clicks (above zero)." };
      return result(c, k, cpc.cpc(c, k), v.n("conv"), v.s("currency"), "cpc");
    },
  },
  {
    value: "cost",
    label: "Budget",
    fields: [currency, rate, clicks, conv],
    compute: (v: CalcValues) => {
      const r = v.n("cpc");
      const k = v.n("clicks");
      if (!(r >= 0)) return { error: "Enter the cost per click." };
      if (!(k > 0)) return { error: "Enter the clicks you want (above zero)." };
      return result(cpc.cost(r, k), k, r, v.n("conv"), v.s("currency"), "cost");
    },
  },
  {
    value: "clicks",
    label: "Clicks",
    fields: [currency, cost, rate, conv],
    compute: (v: CalcValues) => {
      const c = v.n("cost");
      const r = v.n("cpc");
      if (!(c > 0)) return { error: "Enter the budget (above zero)." };
      if (!(r > 0)) return { error: "Enter the cost per click (above zero)." };
      return result(c, cpc.clicks(c, r), r, v.n("conv"), v.s("currency"), "clicks");
    },
  },
];

export default function CpcCalculator() {
  return <ModeCalculator modes={MODES} />;
}
