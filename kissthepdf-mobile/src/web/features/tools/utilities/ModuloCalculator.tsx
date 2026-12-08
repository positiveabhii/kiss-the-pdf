// Copied from kissthepdf-web/src/features/tools/utilities/ModuloCalculator.tsx by scripts/sync-from-web.mjs (source sha256 ef298e7afdae).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/kit/CalculatorTool";
import { modulo } from "./math";

const FIELDS: CalcField[] = [
  { key: "a", label: "Dividend (a)", kind: "text", default: "-17", placeholder: "e.g. 17 or -17 or 5.5" },
  { key: "n", label: "Divisor (n)", kind: "text", default: "5", placeholder: "e.g. 5" },
];

function compute(v: CalcValues): CalcResult {
  const a = v.s("a").trim();
  const n = v.s("n").trim();
  if (!a || !n) return { error: "Enter the dividend (a) and the divisor (n)." };
  const r = modulo(a, n);
  const same = r.truncated === r.floored && r.floored === r.euclidean;
  return {
    primary: { label: `${a} mod ${n}`, value: r.floored, sub: same ? "Every convention agrees for these signs." : "Signs differ, so languages disagree — see below." },
    items: [
      { label: "Floored (Python, Excel MOD, Ruby)", value: r.floored, hint: `Quotient ${r.quotientF}; result has the sign of n` },
      { label: "Truncated (C, C++, Java, JavaScript %)", value: r.truncated, hint: `Quotient ${r.quotientT}; result has the sign of a` },
      { label: "Euclidean (always ≥ 0)", value: r.euclidean, hint: "Used in number theory" },
      { label: "Check", value: `${a} = ${n} × ${r.quotientF} + ${r.floored}` },
    ],
    notes: [
      "a mod n is the remainder r in a = n × q + r. With positive numbers there is only one answer. With a negative number, it depends on how the quotient q is rounded: floored division rounds down (so −17 mod 5 = 3), truncated division rounds toward zero (so −17 % 5 = −2).",
    ],
  };
}

export default function ModuloCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
