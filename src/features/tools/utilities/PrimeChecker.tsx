"use client";

import type { CalcField, CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { divisorInfo, factorString, factorize, isPrime, nextPrime, parseBigInt, prevPrime, PRIME_LIMIT } from "./math";
import { primeSieveRange } from "./math-extra";
import { MultiCalc, type CalcMode } from "./MultiCalc";

const CHECK_FIELDS: CalcField[] = [
  { key: "n", label: msg("Number"), kind: "text", default: "1001", placeholder: msg("e.g. 97 or 600851475143"), hint: msg("Whole numbers up to 10^24 (25 digits).") },
];

const SIEVE_FIELDS: CalcField[] = [
  { key: "start", label: msg("From"), kind: "number", default: 1, min: 0, max: 1000000, step: 1 },
  { key: "end", label: msg("To"), kind: "number", default: 100, min: 2, max: 1000000, step: 1, hint: msg("Span up to 100,000 values.") },
];

const group = (x: bigint) => x.toLocaleString("en-US");

function listSmallDivisors(factors: [bigint, number][], limit = 256): string | null {
  let divs = [BigInt(1)];
  for (const [p, e] of factors) {
    const next: bigint[] = [];
    let mul = BigInt(1);
    for (let i = 0; i <= e; i++) {
      for (const d of divs) {
        next.push(d * mul);
        if (next.length > limit) return null;
      }
      mul *= p;
    }
    divs = next;
  }
  return divs.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)).map(group).join(", ");
}

function checkCompute(v: CalcValues): CalcResult {
  const t = v.s("n");
  if (!t.trim()) return { error: msg("Enter a whole number.") };
  const n = parseBigInt(t);
  if (n < BigInt(0)) return { error: msg("Primes are positive. Enter 2 or more (negative numbers are never prime).") };
  if (n > PRIME_LIMIT) return { error: msg("That is more than 10^24. Enter a number with at most 25 digits.") };
  if (n < BigInt(2)) {
    return {
      primary: { label: `${n} is`, value: "Neither prime nor composite" },
      items: [{ label: msg("Next prime"), value: "2" }],
      notes: ["By definition a prime has exactly two divisors, 1 and itself. 0 and 1 do not, so they are neither prime nor composite."],
    };
  }
  const prime = isPrime(n);
  const next = nextPrime(n);
  const prev = prevPrime(n);
  const f = prime ? null : factorize(n);
  const info = f ? divisorInfo(f) : { count: BigInt(2), sum: n + BigInt(1) };
  const smallest = f?.factors[0]?.[0];
  const allDivs = prime ? `1, ${group(n)}` : f && !f.unfactored ? listSmallDivisors(f.factors) : null;
  return {
    primary: {
      label: `${group(n)} is`,
      value: prime ? "Prime" : "Not prime",
      sub: prime ? "Its only divisors are 1 and itself." : smallest ? `Divisible by ${group(smallest)} (and ${group(n / smallest)}).` : undefined,
    },
    items: [
      { label: msg("Prime factorization"), value: prime ? group(n) : factorString(f!) },
      { label: msg("Number of divisors"), value: info ? group(info.count) : "—" },
      { label: msg("Previous prime"), value: prev ? group(prev) : "None" },
      { label: msg("Next prime"), value: group(next) },
      { label: msg("Sum of divisors"), value: info ? group(info.sum) : "—" },
      { label: msg("Even or odd"), value: n % BigInt(2) === BigInt(0) ? "Even" : "Odd" },
      ...(allDivs ? [{ label: msg("All factors (divisors)"), value: allDivs }] : []),
    ],
    notes: [
      ...(f?.unfactored ? [`A large composite part (${f.unfactored}) could not be split quickly in the browser. Its smaller factors above are correct.`] : []),
      "Primality is tested with a deterministic Miller–Rabin test (exact for every number up to 3.3 × 10^24); factors are found by trial division and Pollard's rho.",
    ],
  };
}

function sieveCompute(v: CalcValues): CalcResult {
  const start = Math.floor(v.n("start"));
  const end = Math.floor(v.n("end"));
  if (!Number.isFinite(start) || !Number.isFinite(end)) return { error: msg("Enter valid start and end integers.") };
  const primes = primeSieveRange(start, end);
  return {
    primary: {
      label: `Primes from ${Math.min(start, end)} to ${Math.max(start, end)}`,
      value: `${primes.length.toLocaleString("en-US")} primes`,
      sub: primes.length ? `First: ${primes[0]} · Last: ${primes[primes.length - 1]}` : "No primes in this range.",
    },
    items: [
      { label: msg("List"), value: primes.slice(0, 60).join(", ") + (primes.length > 60 ? ` … (+${primes.length - 60} more)` : "") || "—" },
      { label: msg("Density"), value: `${((primes.length / Math.max(1, Math.abs(end - start) + 1)) * 100).toFixed(2)}%` },
    ],
    table: primes.length
      ? {
          caption: msg("Generated prime numbers"),
          columns: ["#", msg("Prime")],
          rows: primes.slice(0, 500).map((p, i) => [i + 1, p]),
          csvName: "prime-numbers.csv",
        }
      : undefined,
    notes: ["Generated using the Sieve of Eratosthenes locally in your browser."],
  };
}

const MODES: CalcMode[] = [
  { id: "check", label: msg("Check & factorize"), fields: CHECK_FIELDS, compute: checkCompute },
  { id: "sieve", label: msg("Generate primes in range"), fields: SIEVE_FIELDS, compute: sieveCompute },
];

export default function PrimeChecker({ mode }: { mode?: string }) {
  return <MultiCalc modes={MODES} initial={mode} />;
}
