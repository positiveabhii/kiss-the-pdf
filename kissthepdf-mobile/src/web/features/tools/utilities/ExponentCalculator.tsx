// Copied from kissthepdf-web/src/features/tools/utilities/ExponentCalculator.tsx by scripts/sync-from-web.mjs (source sha256 98be55849b13).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import type { CalcResult, CalcValues } from "@/kit/CalculatorTool";
import { MultiCalc, type CalcMode } from "@/kit/MultiCalc";
import { nthRoot, power, scientific } from "./math";
import { formatResult } from "./expr";

const f = (v: number) => formatResult(v, 12);

function powerCompute(v: CalcValues): CalcResult {
  const x = v.n("base");
  const y = v.n("exp");
  if (![x, y].every(Number.isFinite)) return { error: "Enter a base and an exponent." };
  const r = power(x, y);
  const exact = r.exact !== undefined ? String(r.exact) : undefined;
  const long = exact && exact.length > 24;
  return {
    primary: {
      label: `${f(x)} ^ ${f(y)}`,
      value: exact && !long ? BigInt(exact).toLocaleString("en-US") : Number.isFinite(r.value) ? f(r.value) : "Too large",
      sub: long ? `≈ ${scientific(exact as string)} (${exact.length} digits)` : undefined,
    },
    items: [
      ...(long ? [{ label: `Exact value (${(exact as string).length} digits)`, value: exact as string }] : []),
      { label: "Scientific notation", value: exact ? scientific(exact, 10) : r.value.toExponential(9) },
      ...(y < 0 ? [{ label: "Same as", value: `1 ÷ ${f(x)}^${f(-y)}` }] : []),
      ...(!Number.isInteger(y) && y > 0 ? [{ label: "Same as", value: `${f(x)}^${Math.trunc(y)} × ${f(x)}^${f(y - Math.trunc(y))}` }] : []),
      { label: "Log10 of result", value: x > 0 ? f(y * Math.log10(x)) : "—" },
    ],
    notes: [...(r.note ? [r.note] : []), "x^y multiplies x by itself y times. A negative exponent means the reciprocal (2^−3 = 1/8), and a fractional exponent is a root (8^(1/3) = 2)."],
  };
}

function rootCompute(v: CalcValues): CalcResult {
  const x = v.n("x");
  const k = v.n("n");
  if (![x, k].every(Number.isFinite)) return { error: "Enter the number and the root degree." };
  const r = nthRoot(x, k);
  const exact = Number.isInteger(r);
  return {
    primary: { label: k === 2 ? `√${f(x)}` : k === 3 ? `∛${f(x)}` : `${f(k)}th root of ${f(x)}`, value: f(r), sub: exact ? "Exact: a perfect power" : "Rounded to 12 significant digits" },
    items: [
      { label: "Check", value: `${f(r)}^${f(k)} = ${f(Math.pow(r, k))}` },
      { label: "As a power", value: `${f(x)}^(1/${f(k)})` },
      ...(x < 0 ? [] : [{ label: "Negative root", value: Number.isInteger(k) && k % 2 === 0 ? `−${f(r)} also works` : "—" }]),
    ],
    notes: ["The nth root of x is the number that gives x when raised to the power n. Odd roots of negative numbers are negative (∛−27 = −3); even roots of negative numbers are not real."],
  };
}

const MODES: CalcMode[] = [
  {
    id: "power",
    label: "Power (xʸ)",
    fields: [
      { key: "base", label: "Base (x)", kind: "number", default: 2 },
      { key: "exp", label: "Exponent (y)", kind: "number", default: 64 },
    ],
    compute: powerCompute,
  },
  {
    id: "root",
    label: "Root (ⁿ√x)",
    fields: [
      { key: "x", label: "Number (x)", kind: "number", default: 729 },
      { key: "n", label: "Root (n)", kind: "number", default: 3, hint: "2 = square root, 3 = cube root" },
    ],
    compute: rootCompute,
  },
];

export default function ExponentCalculator({ mode }: { mode?: string }) {
  return <MultiCalc modes={MODES} initial={mode} />;
}
