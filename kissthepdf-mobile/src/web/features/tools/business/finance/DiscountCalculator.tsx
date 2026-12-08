// Copied from kissthepdf-web/src/features/tools/business/finance/DiscountCalculator.tsx by scripts/sync-from-web.mjs (source sha256 f8b140a9b509).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import { useState } from "react";
import { CalculatorTool, type CalcField, type CalcValues } from "@/kit/CalculatorTool";
import { money, num } from "@/kit/format";
import { stackedDiscount } from "./formulas";
import { ModeSwitch } from "@/kit/MultiCalc";
import { currencyField, need } from "./shared";

type Mode = "percent" | "amount" | "reverse";

const FIELDS: Record<Mode, CalcField[]> = {
  percent: [
    currencyField,
    { key: "price", label: "Original price", kind: "number", default: 2499, min: 0, step: 1 },
    { key: "pct", label: "Discount", kind: "number", default: 20, min: 0, max: 100, step: 1, suffix: "% off" },
    { key: "extra", label: "Extra discount", kind: "number", default: 0, min: 0, max: 100, step: 1, suffix: "% off", hint: "Optional. Applied after the first discount, like a coupon on a sale price." },
    { key: "tax", label: "Sales tax / GST", kind: "number", default: 0, min: 0, max: 50, step: 0.5, suffix: "%", hint: "Optional. Added after discounts. Leave at 0 if prices include tax." },
  ],
  amount: [
    currencyField,
    { key: "price", label: "Original price", kind: "number", default: 2499, min: 0, step: 1 },
    { key: "off", label: "Amount off", kind: "number", default: 500, min: 0, step: 1 },
    { key: "tax", label: "Sales tax / GST", kind: "number", default: 0, min: 0, max: 50, step: 0.5, suffix: "%" },
  ],
  reverse: [
    currencyField,
    { key: "price", label: "Original price", kind: "number", default: 2499, min: 0, step: 1 },
    { key: "sale", label: "Sale price", kind: "number", default: 1799, min: 0, step: 1 },
  ],
};

function compute(mode: Mode) {
  return (v: CalcValues) => {
    const cur = v.s("currency");
    const price = v.n("price");
    need(price > 0, "Enter the original price.");
    if (mode === "reverse") {
      const sale = v.n("sale");
      need(sale >= 0, "Enter the sale price.");
      const saved = price - sale;
      return {
        primary: { label: saved >= 0 ? "Discount" : "Price increase", value: `${num((Math.abs(saved) / price) * 100, 2)}%`, sub: `${money(price, cur)} → ${money(sale, cur)}` },
        items: [
          { label: saved >= 0 ? "You save" : "Extra cost", value: money(Math.abs(saved), cur) },
          { label: "Sale price", value: money(sale, cur) },
        ],
      };
    }
    const tax = v.n("tax") || 0;
    need(tax >= 0, "Tax can't be negative.");
    let after: number;
    let label: string;
    if (mode === "amount") {
      const off = v.n("off");
      need(off >= 0 && off <= price, "The amount off must be between 0 and the original price.");
      after = price - off;
      label = `${num((off / price) * 100, 2)}% off`;
    } else {
      const pct = v.n("pct");
      const extra = v.n("extra") || 0;
      need(pct >= 0 && pct <= 100 && extra >= 0 && extra <= 100, "Discounts must be between 0% and 100%.");
      after = stackedDiscount(price, pct, extra);
      label = extra ? `${num(pct)}% + ${num(extra)}% = ${num((1 - after / price) * 100, 2)}% off in total` : `${num(pct, 2)}% off`;
    }
    const saved = price - after;
    const taxAmt = (after * tax) / 100;
    return {
      primary: { label: tax ? "Price to pay (with tax)" : "Price after discount", value: money(after + taxAmt, cur), sub: label },
      items: [
        { label: "You save", value: money(saved, cur) },
        { label: "Price after discount", value: money(after, cur) },
        ...(tax ? [{ label: `Tax (${num(tax, 2)}%)`, value: money(taxAmt, cur) }] : []),
        { label: "Original price", value: money(price, cur) },
      ],
      breakdown: [
        { label: "You pay", value: after, tone: "bg-violet" },
        { label: "You save", value: saved, tone: "bg-mint" },
      ],
      notes: mode === "percent" && (v.n("extra") || 0) > 0 ? ["Stacked discounts multiply, they don't add: 20% then 10% is 28% off, not 30%."] : undefined,
    };
  };
}

const COMPUTE = { percent: compute("percent"), amount: compute("amount"), reverse: compute("reverse") };

export default function DiscountCalculator({ mode: initial = "percent" }: { mode?: string }) {
  const [mode, setMode] = useState<Mode>(initial === "amount" || initial === "reverse" ? initial : "percent");
  return (
    <div>
      <ModeSwitch
        label="Calculate"
        value={mode}
        onChange={setMode}
        options={[
          { value: "percent", label: "Percent off" },
          { value: "amount", label: "Amount off" },
          { value: "reverse", label: "Find the discount %" },
        ]}
      />
      <CalculatorTool key={mode} fields={FIELDS[mode]} compute={COMPUTE[mode]} />
    </div>
  );
}
