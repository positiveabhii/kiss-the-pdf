"use client";

import type { CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { MultiCalc, type CalcMode } from "./MultiCalc";
import { nthRoot, power, scientific } from "./math";
import { formatResult } from "./expr";
import type { Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

const f = (v: number) => formatResult(v, 12);

function powerCompute(v: CalcValues, t: Translate): CalcResult {
  const x = v.n("base");
  const y = v.n("exp");
  if (![x, y].every(Number.isFinite)) return { error: msg("Enter a base and an exponent.") };
  const r = power(x, y);
  const exact = r.exact !== undefined ? String(r.exact) : undefined;
  const long = exact && exact.length > 24;
  return {
    primary: {
      label: `${f(x)} ^ ${f(y)}`,
      value: exact && !long ? BigInt(exact).toLocaleString("en-US") : Number.isFinite(r.value) ? f(r.value) : t("Too large"),
      sub: long ? `≈ ${scientific(exact as string)} (${t("{count} digits", { count: String(exact.length) })})` : undefined,
    },
    items: [
      ...(long ? [{ label: t("Exact value ({count} digits)", { count: String((exact as string).length) }), value: exact as string }] : []),
      { label: msg("Scientific notation"), value: exact ? scientific(exact, 10) : r.value.toExponential(9) },
      ...(y < 0 ? [{ label: msg("Same as"), value: `1 ÷ ${f(x)}^${f(-y)}` }] : []),
      ...(!Number.isInteger(y) && y > 0 ? [{ label: msg("Same as"), value: `${f(x)}^${Math.trunc(y)} × ${f(x)}^${f(y - Math.trunc(y))}` }] : []),
      { label: msg("Log10 of result"), value: x > 0 ? f(y * Math.log10(x)) : "—" },
    ],
    notes: [...(r.note ? [r.note] : []), msg("x^y multiplies x by itself y times. A negative exponent means the reciprocal (2^−3 = 1/8), and a fractional exponent is a root (8^(1/3) = 2).")],
  };
}

function rootCompute(v: CalcValues, t: Translate): CalcResult {
  const x = v.n("x");
  const k = v.n("n");
  if (![x, k].every(Number.isFinite)) return { error: msg("Enter the number and the root degree.") };
  const r = nthRoot(x, k);
  const exact = Number.isInteger(r);
  return {
    primary: { label: k === 2 ? `√${f(x)}` : k === 3 ? `∛${f(x)}` : t("{degree}th root of {number}", { degree: f(k), number: f(x) }), value: f(r), sub: exact ? msg("Exact: a perfect power") : msg("Rounded to 12 significant digits") },
    items: [
      { label: msg("Check"), value: `${f(r)}^${f(k)} = ${f(Math.pow(r, k))}` },
      { label: msg("As a power"), value: `${f(x)}^(1/${f(k)})` },
      ...(x < 0 ? [] : [{ label: msg("Negative root"), value: Number.isInteger(k) && k % 2 === 0 ? t("{value} also works", { value: `−${f(r)}` }) : "—" }]),
    ],
    notes: [msg("The nth root of x is the number that gives x when raised to the power n. Odd roots of negative numbers are negative (∛−27 = −3); even roots of negative numbers are not real.")],
  };
}

const MODES: CalcMode[] = [
  {
    id: "power",
    label: msg("Power (xʸ)"),
    fields: [
      { key: "base", label: msg("Base (x)"), kind: "number", default: 2 },
      { key: "exp", label: msg("Exponent (y)"), kind: "number", default: 64 },
    ],
    compute: powerCompute,
  },
  {
    id: "root",
    label: msg("Root (ⁿ√x)"),
    fields: [
      { key: "x", label: msg("Number (x)"), kind: "number", default: 729 },
      { key: "n", label: msg("Root (n)"), kind: "number", default: 3, hint: msg("2 = square root, 3 = cube root") },
    ],
    compute: rootCompute,
  },
];

export default function ExponentCalculator({ mode }: { mode?: string }) {
  return <MultiCalc modes={MODES} initial={mode} />;
}
