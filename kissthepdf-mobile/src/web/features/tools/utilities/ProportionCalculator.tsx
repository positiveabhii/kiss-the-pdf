// Copied from kissthepdf-web/src/features/tools/utilities/ProportionCalculator.tsx by scripts/sync-from-web.mjs (source sha256 7b961fd41884).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import type { CalcResult, CalcValues } from "@/kit/CalculatorTool";
import { num } from "@/kit/format";
import { MultiCalc, type CalcMode } from "@/kit/MultiCalc";

const n = (v: number) => num(v, 6);

/** A/B = C/D with one unknown: the three known values are read in A, B, C, D order skipping the unknown. */
function makeCompute(unknown: "a" | "b" | "c" | "d") {
  return (v: CalcValues): CalcResult => {
    const known = (["a", "b", "c", "d"] as const).filter((k) => k !== unknown);
    const vals = Object.fromEntries(known.map((k) => [k, v.n(k)])) as Record<string, number>;
    if (known.some((k) => !Number.isFinite(vals[k]))) return { error: "Enter the three known values." };
    const { a, b, c, d } = vals;
    let x: number;
    let formula: string;
    if (unknown === "d") {
      if (a === 0) return { error: "A cannot be 0." };
      x = (b * c) / a;
      formula = `D = B × C ÷ A = ${n(b)} × ${n(c)} ÷ ${n(a)}`;
    } else if (unknown === "c") {
      if (b === 0) return { error: "B cannot be 0." };
      x = (a * d) / b;
      formula = `C = A × D ÷ B = ${n(a)} × ${n(d)} ÷ ${n(b)}`;
    } else if (unknown === "b") {
      if (c === 0) return { error: "C cannot be 0." };
      x = (a * d) / c;
      formula = `B = A × D ÷ C = ${n(a)} × ${n(d)} ÷ ${n(c)}`;
    } else {
      if (d === 0) return { error: "D cannot be 0." };
      x = (b * c) / d;
      formula = `A = B × C ÷ D = ${n(b)} × ${n(c)} ÷ ${n(d)}`;
    }
    const full = { a, b, c, d, [unknown]: x } as Record<string, number>;
    return {
      primary: { label: `${unknown.toUpperCase()} =`, value: n(x), sub: `${n(full.a)}/${n(full.b)} = ${n(full.c)}/${n(full.d)}` },
      items: [
        { label: "Each side equals", value: full.b ? n(full.a / full.b) : "—" },
        { label: "Check: A × D = B × C", value: `${n(full.a * full.d)} = ${n(full.b * full.c)}` },
      ],
      notes: [`Cross-multiplication: A × D = B × C, so ${formula} = ${n(x)}.`],
    };
  };
}

const field = (key: string, label: string, def: number) => ({ key, label, kind: "number" as const, default: def });

const MODES: CalcMode[] = [
  { id: "d", label: "Find D", fields: [field("a", "A", 4), field("b", "B", 10), field("c", "C", 6)], compute: makeCompute("d") },
  { id: "c", label: "Find C", fields: [field("a", "A", 4), field("b", "B", 10), field("d", "D", 15)], compute: makeCompute("c") },
  { id: "b", label: "Find B", fields: [field("a", "A", 4), field("c", "C", 6), field("d", "D", 15)], compute: makeCompute("b") },
  { id: "a", label: "Find A", fields: [field("b", "B", 10), field("c", "C", 6), field("d", "D", 15)], compute: makeCompute("a") },
];

export default function ProportionCalculator() {
  return <MultiCalc modes={MODES} label="Solve A / B = C / D for" />;
}
