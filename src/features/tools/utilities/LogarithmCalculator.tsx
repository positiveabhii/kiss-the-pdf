"use client";

import type { CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { MultiCalc, type CalcMode } from "./MultiCalc";
import { logBase } from "./math";
import { formatResult } from "./expr";
import type { Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

const f = (v: number) => formatResult(v, 12);

const BASES = [
  { value: "10", label: msg("10 (common log)") },
  { value: "e", label: msg("e (natural log, ln)") },
  { value: "2", label: msg("2 (binary log)") },
  { value: "custom", label: msg("Custom base") },
];

const baseOf = (v: CalcValues) => (v.s("base") === "e" ? Math.E : v.s("base") === "custom" ? v.n("custom") : Number(v.s("base")));
const baseName = (b: number) => (b === Math.E ? "e" : f(b));

function logCompute(v: CalcValues): CalcResult {
  const x = v.n("x");
  const b = baseOf(v);
  if (!Number.isFinite(x)) return { error: msg("Enter a number.") };
  if (!Number.isFinite(b)) return { error: msg("Enter the custom base.") };
  const r = logBase(x, b);
  return {
    primary: { label: `log${b === Math.E ? "" : "_" + baseName(b)}(${f(x)})${b === Math.E ? " = ln" : ""}`, value: f(r), sub: `${baseName(b)}^${f(r)} = ${f(x)}` },
    items: [
      { label: msg("ln (base e)"), value: f(Math.log(x)) },
      { label: msg("log10"), value: f(Math.log10(x)) },
      { label: msg("log2"), value: f(Math.log2(x)) },
      { label: msg("Change of base"), value: `ln ${f(x)} ÷ ln ${baseName(b)}` },
    ],
    notes: [msg("log_b(x) = y means b^y = x. Any base can be computed from natural logs: log_b(x) = ln(x) ÷ ln(b). The number must be greater than 0, and the base greater than 0 and not 1.")],
  };
}

function antilogCompute(v: CalcValues, t: Translate): CalcResult {
  const y = v.n("y");
  const b = baseOf(v);
  if (!Number.isFinite(y)) return { error: msg("Enter the logarithm value.") };
  if (!(b > 0) || b === 1) return { error: msg("The base must be greater than 0 and not 1.") };
  const r = Math.pow(b, y);
  return {
    primary: { label: `antilog: ${baseName(b)}^${f(y)}`, value: Number.isFinite(r) ? f(r) : t("Too large") },
    items: [{ label: msg("Check"), value: `log_${baseName(b)}(${f(r)}) = ${f(y)}` }],
    notes: [msg("The antilogarithm reverses a logarithm: if log_b(x) = y then x = b^y.")],
  };
}

const baseFields = [
  { key: "base", label: msg("Base"), kind: "select" as const, default: "10", options: BASES },
  { key: "custom", label: msg("Custom base (if chosen)"), kind: "number" as const, default: 3 },
];

const MODES: CalcMode[] = [
  { id: "log", label: msg("Logarithm"), fields: [{ key: "x", label: msg("Number (x)"), kind: "number", default: 1000 }, ...baseFields], compute: logCompute },
  { id: "antilog", label: msg("Antilog"), fields: [{ key: "y", label: msg("Logarithm value (y)"), kind: "number", default: 3 }, ...baseFields], compute: antilogCompute },
];

export default function LogarithmCalculator() {
  return <MultiCalc modes={MODES} />;
}
