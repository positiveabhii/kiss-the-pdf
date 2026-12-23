"use client";

import type { CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { MultiCalc, type CalcMode } from "./MultiCalc";
import { approximate, fAdd, fDiv, fMul, fSub, fracString, fracToDecimal, mixedString, parseFrac, type Frac } from "./math";
import type { Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

const describe = (f: Frac, label: string, t: Translate): CalcResult => {
  const dec = fracToDecimal(f);
  return {
    primary: { label, value: fracString(f), sub: f.d !== BigInt(1) && (f.n < BigInt(0) ? -f.n : f.n) > f.d ? t("Mixed number: {value}", { value: mixedString(f) }) : undefined },
    items: [
      { label: msg("Mixed number"), value: mixedString(f) },
      { label: msg("Decimal"), value: dec.text, hint: dec.repeating && !dec.truncated ? msg("Digits in brackets repeat forever") : dec.truncated ? msg("Repeating; cut at 60 digits") : undefined },
      { label: msg("Percentage"), value: `${fracToDecimal({ n: f.n * BigInt(100), d: f.d }).text.replace(/\((\d+)\)$/, "($1)")}%` },
      { label: msg("Reciprocal"), value: f.n === BigInt(0) ? "—" : fracString({ n: f.n < BigInt(0) ? -f.d : f.d, d: f.n < BigInt(0) ? -f.n : f.n }) },
    ],
  };
};

const OPS: Record<string, { sym: string; fn: (a: Frac, b: Frac) => Frac }> = {
  add: { sym: "+", fn: fAdd },
  sub: { sym: "−", fn: fSub },
  mul: { sym: "×", fn: fMul },
  div: { sym: "÷", fn: fDiv },
};

function arithCompute(v: CalcValues, t: Translate): CalcResult {
  const a = parseFrac(v.s("a"));
  const b = parseFrac(v.s("b"));
  const op = OPS[v.s("op")];
  const r = op.fn(a, b);
  const res = describe(r, `${fracString(a)} ${op.sym} ${fracString(b)} =`, t);
  const steps: Record<string, string> = {
    add: `${a.n}/${a.d} + ${b.n}/${b.d} = (${a.n}×${b.d} + ${b.n}×${a.d}) / (${a.d}×${b.d}) = ${a.n * b.d + b.n * a.d}/${a.d * b.d}`,
    sub: `${a.n}/${a.d} − ${b.n}/${b.d} = (${a.n}×${b.d} − ${b.n}×${a.d}) / (${a.d}×${b.d}) = ${a.n * b.d - b.n * a.d}/${a.d * b.d}`,
    mul: `${a.n}/${a.d} × ${b.n}/${b.d} = (${a.n}×${b.n}) / (${a.d}×${b.d}) = ${a.n * b.n}/${a.d * b.d}`,
    div: `${a.n}/${a.d} ÷ ${b.n}/${b.d} = ${a.n}/${a.d} × ${b.d}/${b.n} = ${a.n * b.d}/${a.d * b.n}`,
  };
  res.notes = [t("{steps}, which simplifies to {result}.", { steps: steps[v.s("op")], result: fracString(r) })];
  return res;
}

function simplifyCompute(v: CalcValues, t: Translate): CalcResult {
  const text = v.s("x");
  const f = parseFrac(text);
  const res = describe(f, t("{value} in lowest terms", { value: text.trim() }), t);
  res.notes = [msg("Fractions are reduced by dividing the top and bottom by their greatest common divisor. Decimals are converted exactly: 0.125 = 125/1000 = 1/8, and a repeating decimal can be typed with brackets, e.g. 0.(3) for 0.333…")];
  return res;
}

function approxCompute(v: CalcValues, t: Translate): CalcResult {
  const x = Number(v.s("x").replace(/,/g, ""));
  const maxDen = v.n("max");
  if (!Number.isFinite(x)) return { error: msg("Enter a decimal number, for example 3.14159 or 0.4545.") };
  if (!(maxDen >= 1) || maxDen > 1e9) return { error: msg("The largest denominator must be between 1 and 1,000,000,000.") };
  const f = approximate(x, Math.floor(maxDen));
  const err = Number(f.n) / Number(f.d) - x;
  const res = describe(f, t("Closest fraction to {value} (denominator ≤ {max})", { value: String(x), max: String(Math.floor(maxDen)) }), t);
  res.items = [{ label: msg("Error"), value: err === 0 ? t("0 (exact)") : err.toExponential(3) }, ...(res.items ?? [])];
  res.notes = [msg("Found with continued fractions, which give the best possible fraction for any denominator limit (π with a limit of 1000 gives 355/113). Use Simplify instead if you want the exact fraction of a terminating decimal.")];
  return res;
}

const MODES: CalcMode[] = [
  {
    id: "arith",
    label: msg("Add / subtract / multiply / divide"),
    fields: [
      { key: "a", label: msg("First fraction"), kind: "text", default: "1 1/2", placeholder: "e.g. 3/4, 1 1/2, 0.25" },
      { key: "op", label: msg("Operation"), kind: "segmented", default: "add", options: [{ value: "add", label: "+" }, { value: "sub", label: "−" }, { value: "mul", label: "×" }, { value: "div", label: "÷" }] },
      { key: "b", label: msg("Second fraction"), kind: "text", default: "2/3", placeholder: "e.g. 2/3" },
    ],
    compute: arithCompute,
  },
  { id: "simplify", label: msg("Simplify / to decimal"), fields: [{ key: "x", label: msg("Fraction or decimal"), kind: "text", default: "42/56", placeholder: "e.g. 42/56, 0.375, 0.1(6)" }], compute: simplifyCompute },
  {
    id: "approx",
    label: msg("Decimal to fraction"),
    fields: [
      { key: "x", label: msg("Decimal"), kind: "text", default: "3.14159265", placeholder: "e.g. 0.4545" },
      { key: "max", label: msg("Largest denominator"), kind: "number", default: 1000, min: 1, step: 1 },
    ],
    compute: approxCompute,
  },
];

export default function FractionCalculator({ mode }: { mode?: string }) {
  return <MultiCalc modes={MODES} initial={mode} />;
}
