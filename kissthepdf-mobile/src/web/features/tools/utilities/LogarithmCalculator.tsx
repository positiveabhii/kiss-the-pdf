// Copied from kissthepdf-web/src/features/tools/utilities/LogarithmCalculator.tsx by scripts/sync-from-web.mjs (source sha256 3aaf9262fc87).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import type { CalcResult, CalcValues } from "@/kit/CalculatorTool";
import { MultiCalc, type CalcMode } from "@/kit/MultiCalc";
import { logBase } from "./math";
import { formatResult } from "./expr";

const f = (v: number) => formatResult(v, 12);

const BASES = [
  { value: "10", label: "10 (common log)" },
  { value: "e", label: "e (natural log, ln)" },
  { value: "2", label: "2 (binary log)" },
  { value: "custom", label: "Custom base" },
];

const baseOf = (v: CalcValues) => (v.s("base") === "e" ? Math.E : v.s("base") === "custom" ? v.n("custom") : Number(v.s("base")));
const baseName = (b: number) => (b === Math.E ? "e" : f(b));

function logCompute(v: CalcValues): CalcResult {
  const x = v.n("x");
  const b = baseOf(v);
  if (!Number.isFinite(x)) return { error: "Enter a number." };
  if (!Number.isFinite(b)) return { error: "Enter the custom base." };
  const r = logBase(x, b);
  return {
    primary: { label: `log${b === Math.E ? "" : "_" + baseName(b)}(${f(x)})${b === Math.E ? " = ln" : ""}`, value: f(r), sub: `${baseName(b)}^${f(r)} = ${f(x)}` },
    items: [
      { label: "ln (base e)", value: f(Math.log(x)) },
      { label: "log10", value: f(Math.log10(x)) },
      { label: "log2", value: f(Math.log2(x)) },
      { label: "Change of base", value: `ln ${f(x)} ÷ ln ${baseName(b)}` },
    ],
    notes: ["log_b(x) = y means b^y = x. Any base can be computed from natural logs: log_b(x) = ln(x) ÷ ln(b). The number must be greater than 0, and the base greater than 0 and not 1."],
  };
}

function antilogCompute(v: CalcValues): CalcResult {
  const y = v.n("y");
  const b = baseOf(v);
  if (!Number.isFinite(y)) return { error: "Enter the logarithm value." };
  if (!(b > 0) || b === 1) return { error: "The base must be greater than 0 and not 1." };
  const r = Math.pow(b, y);
  return {
    primary: { label: `antilog: ${baseName(b)}^${f(y)}`, value: Number.isFinite(r) ? f(r) : "Too large" },
    items: [{ label: "Check", value: `log_${baseName(b)}(${f(r)}) = ${f(y)}` }],
    notes: ["The antilogarithm reverses a logarithm: if log_b(x) = y then x = b^y."],
  };
}

const baseFields = [
  { key: "base", label: "Base", kind: "select" as const, default: "10", options: BASES },
  { key: "custom", label: "Custom base (if chosen)", kind: "number" as const, default: 3 },
];

const MODES: CalcMode[] = [
  { id: "log", label: "Logarithm", fields: [{ key: "x", label: "Number (x)", kind: "number", default: 1000 }, ...baseFields], compute: logCompute },
  { id: "antilog", label: "Antilog", fields: [{ key: "y", label: "Logarithm value (y)", kind: "number", default: 3 }, ...baseFields], compute: antilogCompute },
];

export default function LogarithmCalculator() {
  return <MultiCalc modes={MODES} />;
}
