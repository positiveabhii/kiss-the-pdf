// Copied from kissthepdf-web/src/features/tools/utilities/GcdLcmCalculator.tsx by scripts/sync-from-web.mjs (source sha256 531760d27c34).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/kit/CalculatorTool";
import { euclidSteps, factorString, factorize, gcd, gcdAll, lcmAll } from "./math";

const FIELDS: CalcField[] = [
  { key: "nums", label: "Numbers", kind: "text", default: "252, 105", placeholder: "e.g. 12, 18, 30", hint: "Two or more whole numbers, separated by commas or spaces." },
];

const group = (x: bigint) => x.toLocaleString("en-US");

function compute(v: CalcValues): CalcResult {
  const tokens = v.s("nums").split(/[\s,;]+/).filter(Boolean);
  if (tokens.length < 2) return { error: "Enter at least two whole numbers." };
  if (tokens.length > 50) return { error: "Enter up to 50 numbers." };
  const xs = tokens.map((t) => {
    if (!/^-?\d+$/.test(t)) throw new Error(`"${t}" is not a whole number. GCD and LCM work on integers.`);
    return BigInt(t);
  });
  if (xs.every((x) => x === BigInt(0))) return { error: "At least one number must be non-zero." };
  if (xs.some((x) => x > BigInt(10) ** BigInt(30) || x < -(BigInt(10) ** BigInt(30)))) return { error: "Each number can have at most 30 digits." };
  const g = gcdAll(xs);
  const l = lcmAll(xs);
  const steps: string[] = [];
  let acc = xs[0];
  for (let i = 1; i < xs.length; i++) {
    if (xs.length > 2) steps.push(`gcd(${acc}, ${xs[i]}):`);
    steps.push(...euclidSteps(acc, xs[i]));
    acc = gcd(acc, xs[i]);
  }
  const small = xs.every((x) => x < BigInt(10) ** BigInt(15) && x > -(BigInt(10) ** BigInt(15)));
  return {
    primary: { label: "Greatest common divisor (GCD / HCF)", value: group(g), sub: `LCM = ${group(l)}` },
    items: [
      { label: "LCM", value: group(l) },
      { label: "Coprime?", value: g === BigInt(1) ? "Yes (GCD is 1)" : "No" },
      ...(xs.length === 2 ? [{ label: "Check: GCD × LCM", value: `${group(g * l)} = |a × b|` }] : []),
      ...(small ? xs.slice(0, 6).filter((x) => x > BigInt(1)).map((x) => ({ label: `${x} =`, value: factorString(factorize(x)) })) : []),
    ],
    table: { caption: "Euclid's algorithm, step by step", columns: ["Step", "Division"], rows: steps.map((s, i) => [i + 1, s]), csvName: "gcd-steps.csv" },
    notes: ["Euclid's algorithm: divide the larger number by the smaller, then repeat with the divisor and the remainder. The last non-zero remainder is the GCD. LCM(a, b) = |a × b| ÷ GCD(a, b)."],
  };
}

export default function GcdLcmCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
