"use client";

import { useState } from "react";
import { CalculatorTool, type CalcField, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { stackedDiscount } from "./formulas";
import { ModeSwitch } from "./ModeSwitch";
import { currencyField, need } from "./shared";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

type Mode = "percent" | "amount" | "reverse";

const FIELDS: Record<Mode, CalcField[]> = {
  percent: [
    currencyField,
    { key: "price", label: msg("Original price"), kind: "number", default: 2499, min: 0, step: 1 },
    { key: "pct", label: msg("Discount"), kind: "number", default: 20, min: 0, max: 100, step: 1, suffix: msg("% off") },
    { key: "extra", label: msg("Extra discount"), kind: "number", default: 0, min: 0, max: 100, step: 1, suffix: msg("% off"), hint: msg("Optional. Applied after the first discount, like a coupon on a sale price.") },
    { key: "tax", label: msg("Sales tax / GST"), kind: "number", default: 0, min: 0, max: 50, step: 0.5, suffix: "%", hint: msg("Optional. Added after discounts. Leave at 0 if prices include tax.") },
  ],
  amount: [
    currencyField,
    { key: "price", label: msg("Original price"), kind: "number", default: 2499, min: 0, step: 1 },
    { key: "off", label: msg("Amount off"), kind: "number", default: 500, min: 0, step: 1 },
    { key: "tax", label: msg("Sales tax / GST"), kind: "number", default: 0, min: 0, max: 50, step: 0.5, suffix: "%" },
  ],
  reverse: [
    currencyField,
    { key: "price", label: msg("Original price"), kind: "number", default: 2499, min: 0, step: 1 },
    { key: "sale", label: msg("Sale price"), kind: "number", default: 1799, min: 0, step: 1 },
  ],
};

function compute(mode: Mode, t: Translate) {
  return (v: CalcValues) => {
    const cur = v.s("currency");
    const price = v.n("price");
    need(price > 0, msg("Enter the original price."));
    if (mode === "reverse") {
      const sale = v.n("sale");
      need(sale >= 0, msg("Enter the sale price."));
      const saved = price - sale;
      return {
        primary: { label: saved >= 0 ? msg("Discount") : msg("Price increase"), value: `${num((Math.abs(saved) / price) * 100, 2)}%`, sub: `${money(price, cur)} → ${money(sale, cur)}` },
        items: [
          { label: saved >= 0 ? msg("You save") : msg("Extra cost"), value: money(Math.abs(saved), cur) },
          { label: msg("Sale price"), value: money(sale, cur) },
        ],
      };
    }
    const tax = v.n("tax") || 0;
    need(tax >= 0, msg("Tax can't be negative."));
    let after: number;
    let label: string;
    if (mode === "amount") {
      const off = v.n("off");
      need(off >= 0 && off <= price, msg("The amount off must be between 0 and the original price."));
      after = price - off;
      label = t("{percent}% off", { percent: num((off / price) * 100, 2) });
    } else {
      const pct = v.n("pct");
      const extra = v.n("extra") || 0;
      need(pct >= 0 && pct <= 100 && extra >= 0 && extra <= 100, msg("Discounts must be between 0% and 100%."));
      after = stackedDiscount(price, pct, extra);
      label = extra
        ? t("{first}% + {second}% = {total}% off in total", { first: num(pct), second: num(extra), total: num((1 - after / price) * 100, 2) })
        : t("{percent}% off", { percent: num(pct, 2) });
    }
    const saved = price - after;
    const taxAmt = (after * tax) / 100;
    return {
      primary: { label: tax ? msg("Price to pay (with tax)") : msg("Price after discount"), value: money(after + taxAmt, cur), sub: label },
      items: [
        { label: msg("You save"), value: money(saved, cur) },
        { label: msg("Price after discount"), value: money(after, cur) },
        ...(tax ? [{ label: t("Tax ({rate}%)", { rate: num(tax, 2) }), value: money(taxAmt, cur) }] : []),
        { label: msg("Original price"), value: money(price, cur) },
      ],
      breakdown: [
        { label: msg("You pay"), value: after, tone: "bg-violet" },
        { label: msg("You save"), value: saved, tone: "bg-mint" },
      ],
      notes: mode === "percent" && (v.n("extra") || 0) > 0 ? [msg("Stacked discounts multiply, they don't add: 20% then 10% is 28% off, not 30%.")] : undefined,
    };
  };
}

export default function DiscountCalculator({ mode: initial = "percent" }: { mode?: string }) {
  const t = useT();
  const [mode, setMode] = useState<Mode>(initial === "amount" || initial === "reverse" ? initial : "percent");
  return (
    <div>
      <ModeSwitch
        label={msg("Calculate")}
        value={mode}
        onChange={setMode}
        options={[
          { value: "percent", label: msg("Percent off") },
          { value: "amount", label: msg("Amount off") },
          { value: "reverse", label: msg("Find the discount %") },
        ]}
      />
      <CalculatorTool key={mode} fields={FIELDS[mode]} compute={compute(mode, t)} />
    </div>
  );
}
