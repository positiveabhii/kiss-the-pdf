"use client";

import type { CalcField, CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { ncr, npr } from "./math-extra";
import { MultiCalc, type CalcMode } from "./MultiCalc";

const fmtBig = (x: bigint): string => {
  const s = x.toString();
  if (s.length <= 18) return x.toLocaleString("en-US");
  return `${s[0]}.${s.slice(1, 7)} × 10^${s.length - 1} (${s.length} digits)`;
};

const FIELDS: CalcField[] = [
  { key: "n", label: msg("Total items (n)"), kind: "number", default: 10, min: 0, max: 500, step: 1 },
  { key: "r", label: msg("Chosen items (r)"), kind: "number", default: 3, min: 0, max: 500, step: 1 },
  {
    key: "rep",
    label: msg("Repetition allowed?"),
    kind: "segmented",
    default: "no",
    options: [
      { value: "no", label: msg("Without replacement") },
      { value: "yes", label: msg("With replacement") },
    ],
  },
];

function compute(kind: "npr" | "ncr", v: CalcValues): CalcResult {
  const n = Math.floor(v.n("n"));
  const r = Math.floor(v.n("r"));
  const rep = v.s("rep") === "yes";
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0) return { error: msg("Enter whole numbers ≥ 0 for n and r.") };
  if (n > 500 || r > 500) return { error: msg("Keep n and r at or below 500 for instant exact arithmetic.") };
  if (!rep && r > n) return { error: msg("Without replacement, chosen items r cannot exceed total items n.") };
  if (rep && n === 0 && r > 0) return { error: msg("Cannot pick items from an empty set (n = 0).") };

  const perm = npr(n, r, rep);
  const comb = ncr(n, r, rep);
  const primaryVal = kind === "npr" ? perm : comb;
  return {
    primary: {
      label: kind === "npr" ? `Permutations P(${n}, ${r})` : `Combinations C(${n}, ${r})`,
      value: fmtBig(primaryVal),
      sub: rep ? "With repetition allowed" : "Without repetition",
    },
    items: [
      { label: kind === "npr" ? "Combinations C(n, r)" : "Permutations P(n, r)", value: fmtBig(kind === "npr" ? comb : perm) },
      { label: msg("Exact integer"), value: primaryVal.toString().length <= 60 ? primaryVal.toString() : `${primaryVal.toString().slice(0, 30)}… (${primaryVal.toString().length} digits)` },
    ],
    notes: [
      kind === "npr"
        ? rep
          ? `Order matters, repetition allowed: nʳ = ${n}^${r}.`
          : `Order matters, no repetition: n! ÷ (n − r)!.`
        : rep
          ? `Order does not matter, repetition allowed: C(n + r − 1, r).`
          : `Order does not matter, no repetition: n! ÷ (r! × (n − r)!).`,
    ],
  };
}

const MODES: CalcMode[] = [
  { id: "npr", label: msg("Permutations (nPr)"), fields: FIELDS, compute: (v) => compute("npr", v) },
  { id: "ncr", label: msg("Combinations (nCr)"), fields: FIELDS, compute: (v) => compute("ncr", v) },
];

export default function PermutationCombinationCalculator({ mode }: { mode?: string }) {
  return <MultiCalc modes={MODES} initial={mode} />;
}
