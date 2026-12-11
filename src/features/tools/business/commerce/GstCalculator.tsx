"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { money, num } from "@/features/tools/kit/format";
import { addTax, gstSplit, removeTax, VAT_RATES } from "./formulas";
import { GST_DEFAULT_RATE, GST_OTHER_RATE_USE, GST_OTHER_RATES, GST_SLAB_USE, GST_SLABS, gstRateNote } from "./gst-rates";
import { GstRatesSource } from "./GstRatesSource";

type Mode = "gst" | "vat" | "sales";

const DIRECTION = (tax: string): CalcField => ({
  key: "direction",
  label: "Amount is",
  kind: "segmented",
  default: "add",
  options: [
    { value: "add", label: `Before ${tax} (add ${tax})` },
    { value: "remove", label: `Including ${tax} (remove ${tax})` },
  ],
});

const GST_FIELDS: CalcField[] = [
  { key: "currency", label: "Currency", kind: "currency" },
  { key: "amount", label: "Amount", kind: "number", default: 10000, min: 0, step: 100 },
  DIRECTION("GST"),
  {
    key: "slab",
    label: "GST rate",
    kind: "select",
    default: String(GST_DEFAULT_RATE),
    options: [
      ...GST_SLABS.map((r) => ({ value: String(r), label: `${r}% (${GST_SLAB_USE[r]})` })),
      ...GST_OTHER_RATES.map((r) => ({ value: String(r), label: `${r}% (${GST_OTHER_RATE_USE[r]})` })),
      { value: "custom", label: "Custom rate" },
    ],
  },
  { key: "custom", label: "Custom GST rate", kind: "number", default: 18, min: 0, max: 100, step: 0.25, suffix: "%", hint: "Used only when GST rate is set to Custom rate." },
  {
    key: "supply",
    label: "Supply type",
    kind: "segmented",
    default: "intra",
    options: [
      { value: "intra", label: "Same state (CGST + SGST)" },
      { value: "inter", label: "Other state (IGST)" },
    ],
  },
];

const VAT_FIELDS: CalcField[] = [
  { key: "currency", label: "Currency", kind: "currency" },
  { key: "amount", label: "Amount", kind: "number", default: 100, min: 0, step: 1 },
  DIRECTION("VAT"),
  {
    key: "slab",
    label: "VAT rate",
    kind: "select",
    default: `${VAT_RATES[0].code}:${VAT_RATES[0].rate}`,
    options: [
      ...VAT_RATES.map((r) => ({ value: `${r.code}:${r.rate}`, label: r.label })),
      { value: "custom", label: "Custom rate" },
    ],
  },
  { key: "custom", label: "Custom VAT rate", kind: "number", default: 10, min: 0, max: 100, step: 0.1, suffix: "%", hint: "Used only when VAT rate is set to Custom rate (reduced rates such as 5% or 9%)." },
];

const SALES_FIELDS: CalcField[] = [
  { key: "currency", label: "Currency", kind: "currency" },
  { key: "amount", label: "Amount", kind: "number", default: 100, min: 0, step: 1 },
  DIRECTION("tax"),
  { key: "state", label: "State sales tax rate", kind: "number", default: 6.25, min: 0, max: 30, step: 0.01, suffix: "%" },
  { key: "local", label: "Local rate (county, city, district)", kind: "number", default: 2, min: 0, max: 30, step: 0.01, suffix: "%", hint: "Enter 0 if there is no local tax." },
];

function rateFrom(v: CalcValues): number {
  const slab = v.s("slab");
  if (slab === "custom") return v.n("custom");
  return Number(slab.includes(":") ? slab.split(":")[1] : slab);
}

function base(v: CalcValues, rate: number, taxName: string) {
  const cur = v.s("currency");
  const amount = v.n("amount");
  if (!(amount >= 0)) return { error: "Enter an amount (0 or more)." } as const;
  if (!(rate >= 0) || rate > 100) return { error: `Enter a ${taxName} rate between 0% and 100%.` } as const;
  const add = v.s("direction") === "add";
  const r = add ? addTax(amount, rate) : removeTax(amount, rate);
  return { cur, amount, add, r };
}

function computeGst(v: CalcValues): CalcResult {
  const rate = rateFrom(v);
  const b = base(v, rate, "GST");
  if ("error" in b) return b;
  const { cur, add, r } = b;
  const supply = v.s("supply") === "inter" ? "inter" : "intra";
  const s = gstSplit(r.tax, rate, supply);
  const splitItems =
    supply === "intra"
      ? [
          { label: `CGST @ ${num(s.halfRate, 3)}%`, value: money(s.cgst, cur) },
          { label: `SGST / UTGST @ ${num(s.halfRate, 3)}%`, value: money(s.sgst, cur) },
        ]
      : [{ label: `IGST @ ${num(rate, 3)}%`, value: money(s.igst, cur) }];

  return {
    primary: add
      ? { label: "Total including GST", value: money(r.total, cur), sub: `${money(r.base, cur)} + ${money(r.tax, cur)} GST at ${num(rate, 3)}%` }
      : { label: "Amount before GST", value: money(r.base, cur), sub: `${money(r.total, cur)} includes ${money(r.tax, cur)} GST at ${num(rate, 3)}%` },
    items: [
      { label: "Taxable value", value: money(r.base, cur) },
      { label: `Total GST (${num(rate, 3)}%)`, value: money(r.tax, cur) },
      ...splitItems,
      { label: "Total amount", value: money(r.total, cur) },
    ],
    breakdown: [
      { label: "Taxable value", value: r.base, tone: "bg-violet" },
      { label: "GST", value: r.tax, tone: "bg-butter" },
    ],
    table: {
      caption: add ? `GST on ${money(r.base, cur)} at every slab` : `GST inside ${money(r.total, cur)} at every slab`,
      columns: ["Slab", "Taxable value", supply === "intra" ? "CGST + SGST" : "IGST", "Total GST", "Total"],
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
        ? "Within one state or union territory, GST is split equally: half as CGST (central) and half as SGST, or UTGST in a union territory."
        : "Between two states, or on imports and exports, the whole GST is charged as IGST.",
    ],
  };
}

function computeVat(v: CalcValues): CalcResult {
  const rate = rateFrom(v);
  const b = base(v, rate, "VAT");
  if ("error" in b) return b;
  const { cur, add, r } = b;
  return {
    primary: add
      ? { label: "Price including VAT", value: money(r.total, cur), sub: `${money(r.base, cur)} net + ${money(r.tax, cur)} VAT at ${num(rate, 2)}%` }
      : { label: "Net price (excluding VAT)", value: money(r.base, cur), sub: `${money(r.total, cur)} gross includes ${money(r.tax, cur)} VAT at ${num(rate, 2)}%` },
    items: [
      { label: "Net (ex VAT)", value: money(r.base, cur) },
      { label: `VAT (${num(rate, 2)}%)`, value: money(r.tax, cur) },
      { label: "Gross (inc VAT)", value: money(r.total, cur) },
      { label: "VAT fraction of gross", value: `${num(rate, 2)}/${num(100 + rate, 2)} = ${num(r.total ? (r.tax / r.total) * 100 : 0, 2)}%` },
    ],
    breakdown: [
      { label: "Net", value: r.base, tone: "bg-violet" },
      { label: "VAT", value: r.tax, tone: "bg-butter" },
    ],
    notes: ["Standard rates change from time to time and many countries have reduced rates for food, books or energy. Check the rate for your goods, then pick Custom rate if it is not listed."],
  };
}

function computeSales(v: CalcValues): CalcResult {
  const state = v.n("state");
  const local = Number.isFinite(v.n("local")) ? v.n("local") : 0;
  if (!(state >= 0) || !(local >= 0)) return { error: "Enter the state and local rates (0 or more)." };
  const rate = state + local;
  const b = base(v, rate, "sales tax");
  if ("error" in b) return b;
  const { cur, add, r } = b;
  const stateTax = rate ? (r.tax * state) / rate : 0;
  return {
    primary: add
      ? { label: "Total with sales tax", value: money(r.total, cur), sub: `${money(r.base, cur)} + ${money(r.tax, cur)} tax at ${num(rate, 3)}%` }
      : { label: "Price before tax", value: money(r.base, cur), sub: `${money(r.total, cur)} includes ${money(r.tax, cur)} tax at ${num(rate, 3)}%` },
    items: [
      { label: "Combined rate", value: `${num(rate, 3)}%` },
      { label: "Total sales tax", value: money(r.tax, cur) },
      { label: `State tax (${num(state, 3)}%)`, value: money(stateTax, cur) },
      { label: `Local tax (${num(local, 3)}%)`, value: money(r.tax - stateTax, cur) },
      { label: "Price before tax", value: money(r.base, cur) },
      { label: "Total", value: money(r.total, cur) },
    ],
    breakdown: [
      { label: "Price", value: r.base, tone: "bg-violet" },
      { label: "State tax", value: stateTax, tone: "bg-butter" },
      { label: "Local tax", value: r.tax - stateTax, tone: "bg-mint" },
    ],
    notes: ["In the US, sales tax is set by the state plus any county, city or special district. Use the combined rate for the delivery address."],
  };
}

/** GST calculator; `mode` "vat" or "sales" turns it into the VAT or US sales tax calculator. */
export default function GstCalculator({ mode = "gst", direction = "add" }: { mode?: string; direction?: "add" | "remove" }) {
  const m: Mode = mode === "vat" || mode === "sales" ? mode : "gst";
  const applyDir = (fields: CalcField[]): CalcField[] =>
    fields.map((f) => (f.key === "direction" && f.kind === "segmented" ? { ...f, default: direction } : f));
  if (m === "vat") return <CalculatorTool fields={applyDir(VAT_FIELDS)} compute={computeVat} />;
  if (m === "sales") return <CalculatorTool fields={applyDir(SALES_FIELDS)} compute={computeSales} />;
  return <CalculatorTool fields={applyDir(GST_FIELDS)} compute={computeGst} footer={<GstRatesSource />} />;
}
