// Copied from kissthepdf-web/src/features/tools/utilities/FractionCalculator.tsx by scripts/sync-from-web.mjs (source sha256 666e749c03e7).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import type { CalcResult, CalcValues } from "@/kit/CalculatorTool";
import { MultiCalc, type CalcMode } from "@/kit/MultiCalc";
import { approximate, fAdd, fDiv, fMul, fSub, fracString, fracToDecimal, mixedString, parseFrac, type Frac } from "./math";

const describe = (f: Frac, label: string): CalcResult => {
  const dec = fracToDecimal(f);
  return {
    primary: { label, value: fracString(f), sub: f.d !== BigInt(1) && (f.n < BigInt(0) ? -f.n : f.n) > f.d ? `Mixed number: ${mixedString(f)}` : undefined },
    items: [
      { label: "Mixed number", value: mixedString(f) },
      { label: "Decimal", value: dec.text, hint: dec.repeating && !dec.truncated ? "Digits in brackets repeat forever" : dec.truncated ? "Repeating; cut at 60 digits" : undefined },
      { label: "Percentage", value: `${fracToDecimal({ n: f.n * BigInt(100), d: f.d }).text.replace(/\((\d+)\)$/, "($1)")}%` },
      { label: "Reciprocal", value: f.n === BigInt(0) ? "—" : fracString({ n: f.n < BigInt(0) ? -f.d : f.d, d: f.n < BigInt(0) ? -f.n : f.n }) },
    ],
  };
};

const OPS: Record<string, { sym: string; fn: (a: Frac, b: Frac) => Frac }> = {
  add: { sym: "+", fn: fAdd },
  sub: { sym: "−", fn: fSub },
  mul: { sym: "×", fn: fMul },
  div: { sym: "÷", fn: fDiv },
};

function arithCompute(v: CalcValues): CalcResult {
  const a = parseFrac(v.s("a"));
  const b = parseFrac(v.s("b"));
  const op = OPS[v.s("op")];
  const r = op.fn(a, b);
  const res = describe(r, `${fracString(a)} ${op.sym} ${fracString(b)} =`);
  const steps: Record<string, string> = {
    add: `${a.n}/${a.d} + ${b.n}/${b.d} = (${a.n}×${b.d} + ${b.n}×${a.d}) / (${a.d}×${b.d}) = ${a.n * b.d + b.n * a.d}/${a.d * b.d}`,
    sub: `${a.n}/${a.d} − ${b.n}/${b.d} = (${a.n}×${b.d} − ${b.n}×${a.d}) / (${a.d}×${b.d}) = ${a.n * b.d - b.n * a.d}/${a.d * b.d}`,
    mul: `${a.n}/${a.d} × ${b.n}/${b.d} = (${a.n}×${b.n}) / (${a.d}×${b.d}) = ${a.n * b.n}/${a.d * b.d}`,
    div: `${a.n}/${a.d} ÷ ${b.n}/${b.d} = ${a.n}/${a.d} × ${b.d}/${b.n} = ${a.n * b.d}/${a.d * b.n}`,
  };
  res.notes = [`${steps[v.s("op")]}, which simplifies to ${fracString(r)}.`];
  return res;
}

function simplifyCompute(v: CalcValues): CalcResult {
  const t = v.s("x");
  const f = parseFrac(t);
  const res = describe(f, `${t.trim()} in lowest terms`);
  res.notes = ["Fractions are reduced by dividing the top and bottom by their greatest common divisor. Decimals are converted exactly: 0.125 = 125/1000 = 1/8, and a repeating decimal can be typed with brackets, e.g. 0.(3) for 0.333…"];
  return res;
}

function approxCompute(v: CalcValues): CalcResult {
  const x = Number(v.s("x").replace(/,/g, ""));
  const maxDen = v.n("max");
  if (!Number.isFinite(x)) return { error: "Enter a decimal number, for example 3.14159 or 0.4545." };
  if (!(maxDen >= 1) || maxDen > 1e9) return { error: "The largest denominator must be between 1 and 1,000,000,000." };
  const f = approximate(x, Math.floor(maxDen));
  const err = Number(f.n) / Number(f.d) - x;
  const res = describe(f, `Closest fraction to ${x} (denominator ≤ ${Math.floor(maxDen)})`);
  res.items = [{ label: "Error", value: err === 0 ? "0 (exact)" : err.toExponential(3) }, ...(res.items ?? [])];
  res.notes = ["Found with continued fractions, which give the best possible fraction for any denominator limit (π with a limit of 1000 gives 355/113). Use Simplify instead if you want the exact fraction of a terminating decimal."];
  return res;
}

const MODES: CalcMode[] = [
  {
    id: "arith",
    label: "Add / subtract / multiply / divide",
    fields: [
      { key: "a", label: "First fraction", kind: "text", default: "1 1/2", placeholder: "e.g. 3/4, 1 1/2, 0.25" },
      { key: "op", label: "Operation", kind: "segmented", default: "add", options: [{ value: "add", label: "+" }, { value: "sub", label: "−" }, { value: "mul", label: "×" }, { value: "div", label: "÷" }] },
      { key: "b", label: "Second fraction", kind: "text", default: "2/3", placeholder: "e.g. 2/3" },
    ],
    compute: arithCompute,
  },
  { id: "simplify", label: "Simplify / to decimal", fields: [{ key: "x", label: "Fraction or decimal", kind: "text", default: "42/56", placeholder: "e.g. 42/56, 0.375, 0.1(6)" }], compute: simplifyCompute },
  {
    id: "approx",
    label: "Decimal to fraction",
    fields: [
      { key: "x", label: "Decimal", kind: "text", default: "3.14159265", placeholder: "e.g. 0.4545" },
      { key: "max", label: "Largest denominator", kind: "number", default: 1000, min: 1, step: 1 },
    ],
    compute: approxCompute,
  },
];

export default function FractionCalculator() {
  return <MultiCalc modes={MODES} />;
}
