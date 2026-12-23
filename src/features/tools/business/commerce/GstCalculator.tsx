"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { addTax, gstSplit, removeTax, VAT_RATES } from "./formulas";
import { GST_DEFAULT_RATE, GST_OTHER_RATE_USE, GST_OTHER_RATES, GST_SLAB_USE, GST_SLABS, gstRateNote } from "./gst-rates";
import { GstRatesSource } from "./GstRatesSource";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

type Mode = "gst" | "vat" | "sales";

const DIRECTION_LABELS = {
  GST: [msg("Before GST (add GST)"), msg("Including GST (remove GST)")],
  VAT: [msg("Before VAT (add VAT)"), msg("Including VAT (remove VAT)")],
  tax: [msg("Before tax (add tax)"), msg("Including tax (remove tax)")],
};

const DIRECTION = (tax: keyof typeof DIRECTION_LABELS): CalcField => ({
  key: "direction",
  label: msg("Amount is"),
  kind: "segmented",
  default: "add",
  options: [
    { value: "add", label: DIRECTION_LABELS[tax][0] },
    { value: "remove", label: DIRECTION_LABELS[tax][1] },
  ],
});

const gstFields = (t: Translate): CalcField[] => [
  { key: "currency", label: msg("Currency"), kind: "currency" },
  { key: "amount", label: msg("Amount"), kind: "number", default: 10000, min: 0, step: 100 },
  DIRECTION("GST"),
  {
    key: "slab",
    label: msg("GST rate"),
    kind: "select",
    default: String(GST_DEFAULT_RATE),
    options: [
      ...GST_SLABS.map((r) => ({ value: String(r), label: `${r}% (${t(GST_SLAB_USE[r])})` })),
      ...GST_OTHER_RATES.map((r) => ({ value: String(r), label: `${r}% (${t(GST_OTHER_RATE_USE[r])})` })),
      { value: "custom", label: msg("Custom rate") },
    ],
  },
  { key: "custom", label: msg("Custom GST rate"), kind: "number", default: 18, min: 0, max: 100, step: 0.25, suffix: "%", hint: msg("Used only when GST rate is set to Custom rate.") },
  {
    key: "supply",
    label: msg("Supply type"),
    kind: "segmented",
    default: "intra",
    options: [
      { value: "intra", label: msg("Same state (CGST + SGST)") },
      { value: "inter", label: msg("Other state (IGST)") },
    ],
  },
];

const VAT_FIELDS: CalcField[] = [
  { key: "currency", label: msg("Currency"), kind: "currency" },
  { key: "amount", label: msg("Amount"), kind: "number", default: 100, min: 0, step: 1 },
  DIRECTION("VAT"),
  {
    key: "slab",
    label: msg("VAT rate"),
    kind: "select",
    default: `${VAT_RATES[0].code}:${VAT_RATES[0].rate}`,
    options: [
      ...VAT_RATES.map((r) => ({ value: `${r.code}:${r.rate}`, label: r.label })),
      { value: "custom", label: msg("Custom rate") },
    ],
  },
  { key: "custom", label: msg("Custom VAT rate"), kind: "number", default: 10, min: 0, max: 100, step: 0.1, suffix: "%", hint: msg("Used only when VAT rate is set to Custom rate (reduced rates such as 5% or 9%).") },
];

const SALES_FIELDS: CalcField[] = [
  { key: "currency", label: msg("Currency"), kind: "currency" },
  { key: "amount", label: msg("Amount"), kind: "number", default: 100, min: 0, step: 1 },
  DIRECTION("tax"),
  { key: "state", label: msg("State sales tax rate"), kind: "number", default: 6.25, min: 0, max: 30, step: 0.01, suffix: "%" },
  { key: "local", label: msg("Local rate (county, city, district)"), kind: "number", default: 2, min: 0, max: 30, step: 0.01, suffix: "%", hint: msg("Enter 0 if there is no local tax.") },
];

function rateFrom(v: CalcValues): number {
  const slab = v.s("slab");
  if (slab === "custom") return v.n("custom");
  return Number(slab.includes(":") ? slab.split(":")[1] : slab);
}

function base(v: CalcValues, rate: number, rateError: string) {
  const cur = v.s("currency");
  const amount = v.n("amount");
  if (!(amount >= 0)) return { error: msg("Enter an amount (0 or more).") } as const;
  if (!(rate >= 0) || rate > 100) return { error: rateError } as const;
  const add = v.s("direction") === "add";
  const r = add ? addTax(amount, rate) : removeTax(amount, rate);
  return { cur, amount, add, r };
}

function computeGst(v: CalcValues, t: Translate): CalcResult {
  const rate = rateFrom(v);
  const b = base(v, rate, msg("Enter a GST rate between 0% and 100%."));
  if ("error" in b) return b;
  const { cur, add, r } = b;
  const supply = v.s("supply") === "inter" ? "inter" : "intra";
  const s = gstSplit(r.tax, rate, supply);
  const splitItems =
    supply === "intra"
      ? [
          { label: t("CGST @ {rate}%", { rate: num(s.halfRate, 3) }), value: money(s.cgst, cur) },
          { label: t("SGST / UTGST @ {rate}%", { rate: num(s.halfRate, 3) }), value: money(s.sgst, cur) },
        ]
      : [{ label: t("IGST @ {rate}%", { rate: num(rate, 3) }), value: money(s.igst, cur) }];

  return {
    primary: add
      ? { label: msg("Total including GST"), value: money(r.total, cur), sub: t("{base} + {tax} GST at {rate}%", { base: money(r.base, cur), tax: money(r.tax, cur), total: money(r.total, cur), rate: num(rate, 3) }) }
      : { label: msg("Amount before GST"), value: money(r.base, cur), sub: t("{total} includes {tax} GST at {rate}%", { base: money(r.base, cur), tax: money(r.tax, cur), total: money(r.total, cur), rate: num(rate, 3) }) },
    items: [
      { label: msg("Taxable value"), value: money(r.base, cur) },
      { label: t("Total GST ({rate}%)", { rate: num(rate, 3) }), value: money(r.tax, cur) },
      ...splitItems,
      { label: msg("Total amount"), value: money(r.total, cur) },
    ],
    breakdown: [
      { label: msg("Taxable value"), value: r.base, tone: "bg-violet" },
      { label: msg("GST"), value: r.tax, tone: "bg-butter" },
    ],
    table: {
      caption: add ? t("GST on {amount} at every slab", { amount: money(r.base, cur) }) : t("GST inside {amount} at every slab", { amount: money(r.total, cur) }),
      columns: [msg("Slab"), msg("Taxable value"), supply === msg("intra") ? msg("CGST + SGST") : "IGST", msg("Total GST"), msg("Total")],
      rows: GST_SLABS.map((slab) => {
        const x = add ? addTax(r.base, slab) : removeTax(r.total, slab);
        const sp = gstSplit(x.tax, slab, supply);
        return [
          `${slab}%`,
          money(x.base, cur),
          supply === "intra" ? `${money(sp.cgst, cur)} + ${money(sp.sgst, cur)}` : money(sp.igst, cur),
          money(x.tax, cur),
          money(x.total, cur),
        ];
      }),
      csvName: "gst-slabs.csv",
    },
    notes: [
      ...[gstRateNote(rate)].filter((n): n is string => !!n),
      supply === "intra"
        ? msg("Within one state or union territory, GST is split equally: half as CGST (central) and half as SGST, or UTGST in a union territory.")
        : msg("Between two states, or on imports and exports, the whole GST is charged as IGST."),
    ],
  };
}

function computeVat(v: CalcValues, t: Translate): CalcResult {
  const rate = rateFrom(v);
  const b = base(v, rate, msg("Enter a VAT rate between 0% and 100%."));
  if ("error" in b) return b;
  const { cur, add, r } = b;
  return {
    primary: add
      ? { label: msg("Price including VAT"), value: money(r.total, cur), sub: t("{base} net + {tax} VAT at {rate}%", { base: money(r.base, cur), tax: money(r.tax, cur), total: money(r.total, cur), rate: num(rate, 2) }) }
      : { label: msg("Net price (excluding VAT)"), value: money(r.base, cur), sub: t("{total} gross includes {tax} VAT at {rate}%", { base: money(r.base, cur), tax: money(r.tax, cur), total: money(r.total, cur), rate: num(rate, 2) }) },
    items: [
      { label: msg("Net (ex VAT)"), value: money(r.base, cur) },
      { label: t("VAT ({rate}%)", { rate: num(rate, 2) }), value: money(r.tax, cur) },
      { label: msg("Gross (inc VAT)"), value: money(r.total, cur) },
      { label: msg("VAT fraction of gross"), value: `${num(rate, 2)}/${num(100 + rate, 2)} = ${num(r.total ? (r.tax / r.total) * 100 : 0, 2)}%` },
    ],
    breakdown: [
      { label: msg("Net"), value: r.base, tone: "bg-violet" },
      { label: msg("VAT"), value: r.tax, tone: "bg-butter" },
    ],
    notes: [msg("Standard rates change from time to time and many countries have reduced rates for food, books or energy. Check the rate for your goods, then pick Custom rate if it is not listed.")],
  };
}

function computeSales(v: CalcValues, t: Translate): CalcResult {
  const state = v.n("state");
  const local = Number.isFinite(v.n("local")) ? v.n("local") : 0;
  if (!(state >= 0) || !(local >= 0)) return { error: msg("Enter the state and local rates (0 or more).") };
  const rate = state + local;
  const b = base(v, rate, msg("Enter a sales tax rate between 0% and 100%."));
  if ("error" in b) return b;
  const { cur, add, r } = b;
  const stateTax = rate ? (r.tax * state) / rate : 0;
  return {
    primary: add
      ? { label: msg("Total with sales tax"), value: money(r.total, cur), sub: t("{base} + {tax} tax at {rate}%", { base: money(r.base, cur), tax: money(r.tax, cur), total: money(r.total, cur), rate: num(rate, 3) }) }
      : { label: msg("Price before tax"), value: money(r.base, cur), sub: t("{total} includes {tax} tax at {rate}%", { base: money(r.base, cur), tax: money(r.tax, cur), total: money(r.total, cur), rate: num(rate, 3) }) },
    items: [
      { label: msg("Combined rate"), value: `${num(rate, 3)}%` },
      { label: msg("Total sales tax"), value: money(r.tax, cur) },
      { label: t("State tax ({rate}%)", { rate: num(state, 3) }), value: money(stateTax, cur) },
      { label: t("Local tax ({rate}%)", { rate: num(local, 3) }), value: money(r.tax - stateTax, cur) },
      { label: msg("Price before tax"), value: money(r.base, cur) },
      { label: msg("Total"), value: money(r.total, cur) },
    ],
    breakdown: [
      { label: msg("Price"), value: r.base, tone: "bg-violet" },
      { label: msg("State tax"), value: stateTax, tone: "bg-butter" },
      { label: msg("Local tax"), value: r.tax - stateTax, tone: "bg-mint" },
    ],
    notes: [msg("In the US, sales tax is set by the state plus any county, city or special district. Use the combined rate for the delivery address.")],
  };
}

/** GST calculator; `mode` "vat" or "sales" turns it into the VAT or US sales tax calculator. */
export default function GstCalculator({ mode = "gst", direction = "add" }: { mode?: string; direction?: "add" | "remove" }) {
  const t = useT();
  const m: Mode = mode === "vat" || mode === "sales" ? mode : "gst";
  const applyDir = (fields: CalcField[]): CalcField[] =>
    fields.map((f) => (f.key === "direction" && f.kind === "segmented" ? { ...f, default: direction } : f));
  if (m === "vat") return <CalculatorTool fields={applyDir(VAT_FIELDS)} compute={(v) => computeVat(v, t)} />;
  if (m === "sales") return <CalculatorTool fields={applyDir(SALES_FIELDS)} compute={(v) => computeSales(v, t)} />;
  return <CalculatorTool fields={applyDir(gstFields(t))} compute={(v) => computeGst(v, t)} footer={<GstRatesSource />} />;
}
