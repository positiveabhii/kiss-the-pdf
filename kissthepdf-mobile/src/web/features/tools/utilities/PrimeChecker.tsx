// Copied from kissthepdf-web/src/features/tools/utilities/PrimeChecker.tsx by scripts/sync-from-web.mjs (source sha256 2d1060ffd0c5).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/kit/CalculatorTool";
import { divisorInfo, factorString, factorize, isPrime, nextPrime, parseBigInt, prevPrime, PRIME_LIMIT } from "./math";

const FIELDS: CalcField[] = [{ key: "n", label: "Number", kind: "text", default: "1001", placeholder: "e.g. 97 or 600851475143", hint: "Whole numbers up to 10^24 (25 digits)." }];

const group = (x: bigint) => x.toLocaleString("en-US");

function compute(v: CalcValues): CalcResult {
  const t = v.s("n");
  if (!t.trim()) return { error: "Enter a whole number." };
  const n = parseBigInt(t);
  if (n < BigInt(0)) return { error: "Primes are positive. Enter 2 or more (negative numbers are never prime)." };
  if (n > PRIME_LIMIT) return { error: "That is more than 10^24. Enter a number with at most 25 digits." };
  if (n < BigInt(2)) {
    return {
      primary: { label: `${n} is`, value: "Neither prime nor composite" },
      items: [{ label: "Next prime", value: "2" }],
      notes: ["By definition a prime has exactly two divisors, 1 and itself. 0 and 1 do not, so they are neither prime nor composite."],
    };
  }
  const prime = isPrime(n);
  const next = nextPrime(n);
  const prev = prevPrime(n);
  const f = prime ? null : factorize(n);
  const info = f ? divisorInfo(f) : { count: BigInt(2), sum: n + BigInt(1) };
  const smallest = f?.factors[0]?.[0];
  return {
    primary: {
      label: `${group(n)} is`,
      value: prime ? "Prime" : "Not prime",
      sub: prime ? "Its only divisors are 1 and itself." : smallest ? `Divisible by ${group(smallest)} (and ${group(n / smallest)}).` : undefined,
    },
    items: [
      { label: "Prime factorization", value: prime ? group(n) : factorString(f!) },
      { label: "Number of divisors", value: info ? group(info.count) : "—" },
      { label: "Previous prime", value: prev ? group(prev) : "None" },
      { label: "Next prime", value: group(next) },
      { label: "Sum of divisors", value: info ? group(info.sum) : "—" },
      { label: "Even or odd", value: n % BigInt(2) === BigInt(0) ? "Even" : "Odd" },
    ],
    notes: [
      ...(f?.unfactored ? [`A large composite part (${f.unfactored}) could not be split quickly in the browser. Its smaller factors above are correct.`] : []),
      "Primality is tested with a deterministic Miller–Rabin test (exact for every number up to 3.3 × 10^24); factors are found by trial division and Pollard's rho.",
    ],
  };
}

export default function PrimeChecker() {
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
