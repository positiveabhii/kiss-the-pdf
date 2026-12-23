"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { euclidSteps, factorString, factorize, gcd, gcdAll, lcmAll } from "./math";
import type { Translate } from "@/i18n/format";
import { useCompute } from "./use-compute";
import { msg } from "@/i18n/msg";
import { UserError } from "./user-error";

const FIELDS: CalcField[] = [
  { key: "nums", label: msg("Numbers"), kind: "text", default: "252, 105", placeholder: "e.g. 12, 18, 30", hint: msg("Two or more whole numbers, separated by commas or spaces.") },
];

const group = (x: bigint) => x.toLocaleString("en-US");

function compute(v: CalcValues, t: Translate): CalcResult {
  const tokens = v.s("nums").split(/[\s,;]+/).filter(Boolean);
  if (tokens.length < 2) return { error: msg("Enter at least two whole numbers.") };
  if (tokens.length > 50) return { error: msg("Enter up to 50 numbers.") };
  const xs = tokens.map((token) => {
    if (!/^-?\d+$/.test(token)) throw new UserError(msg('"{input}" is not a whole number. GCD and LCM work on integers.'), { input: token });
    return BigInt(token);
  });
  if (xs.every((x) => x === BigInt(0))) return { error: msg("At least one number must be non-zero.") };
  if (xs.some((x) => x > BigInt(10) ** BigInt(30) || x < -(BigInt(10) ** BigInt(30)))) return { error: msg("Each number can have at most 30 digits.") };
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
    primary: { label: msg("Greatest common divisor (GCD / HCF)"), value: group(g), sub: `LCM = ${group(l)}` },
    items: [
      { label: msg("LCM"), value: group(l) },
      { label: msg("Coprime?"), value: g === BigInt(1) ? t("Yes (GCD is 1)") : t("No") },
      ...(xs.length === 2 ? [{ label: msg("Check: GCD × LCM"), value: `${group(g * l)} = |a × b|` }] : []),
      ...(small ? xs.slice(0, 6).filter((x) => x > BigInt(1)).map((x) => ({ label: `${x} =`, value: factorString(factorize(x)) })) : []),
    ],
    table: { caption: msg("Euclid's algorithm, step by step"), columns: [msg("Step"), msg("Division")], rows: steps.map((s, i) => [i + 1, s]), csvName: "gcd-steps.csv" },
    notes: [msg("Euclid's algorithm: divide the larger number by the smaller, then repeat with the divisor and the remainder. The last non-zero remainder is the GCD. LCM(a, b) = |a × b| ÷ GCD(a, b).")],
  };
}

export default function GcdLcmCalculator() {
  const translated = useCompute(compute);
  return <CalculatorTool fields={FIELDS} compute={translated} />;
}
