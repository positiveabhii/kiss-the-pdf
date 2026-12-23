"use client";

import type { CalcField, CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { divisorInfo, factorString, factorize, isPrime, nextPrime, parseBigInt, prevPrime, PRIME_LIMIT } from "./math";
import { primeSieveRange } from "./math-extra";
import { MultiCalc, type CalcMode } from "./MultiCalc";
import type { Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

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

function checkCompute(v: CalcValues, t: Translate): CalcResult {
  const text = v.s("n");
  if (!text.trim()) return { error: msg("Enter a whole number.") };
  const n = parseBigInt(text);
  if (n < BigInt(0)) return { error: msg("Primes are positive. Enter 2 or more (negative numbers are never prime).") };
  if (n > PRIME_LIMIT) return { error: msg("That is more than 10^24. Enter a number with at most 25 digits.") };
  if (n < BigInt(2)) {
    return {
      primary: { label: t("{number} is", { number: String(n) }), value: t("Neither prime nor composite") },
      items: [{ label: msg("Next prime"), value: "2" }],
      notes: [msg("By definition a prime has exactly two divisors, 1 and itself. 0 and 1 do not, so they are neither prime nor composite.")],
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
      label: t("{number} is", { number: group(n) }),
      value: prime ? t("Prime") : t("Not prime"),
      sub: prime ? msg("Its only divisors are 1 and itself.") : smallest ? t("Divisible by {a} (and {b}).", { a: group(smallest), b: group(n / smallest) }) : undefined,
    },
    items: [
      { label: msg("Prime factorization"), value: prime ? group(n) : factorString(f!).replace("(composite)", `(${t("composite")})`) },
      { label: msg("Number of divisors"), value: info ? group(info.count) : "—" },
      { label: msg("Previous prime"), value: prev ? group(prev) : t("None") },
      { label: msg("Next prime"), value: group(next) },
      { label: msg("Sum of divisors"), value: info ? group(info.sum) : "—" },
      { label: msg("Even or odd"), value: n % BigInt(2) === BigInt(0) ? t("Even") : t("Odd") },
      ...(allDivs ? [{ label: msg("All factors (divisors)"), value: allDivs }] : []),
    ],
    notes: [
      ...(f?.unfactored ? [t("A large composite part ({part}) could not be split quickly in the browser. Its smaller factors above are correct.", { part: String(f.unfactored) })] : []),
      msg("Primality is tested with a deterministic Miller–Rabin test (exact for every number up to 3.3 × 10^24); factors are found by trial division and Pollard's rho."),
    ],
  };
}

function sieveCompute(v: CalcValues, t: Translate): CalcResult {
  const start = Math.floor(v.n("start"));
  const end = Math.floor(v.n("end"));
  if (!Number.isFinite(start) || !Number.isFinite(end)) return { error: msg("Enter valid start and end integers.") };
  const primes = primeSieveRange(start, end);
  return {
    primary: {
      label: t("Primes from {start} to {end}", { start: String(Math.min(start, end)), end: String(Math.max(start, end)) }),
      value: t("{count} primes", { count: primes.length.toLocaleString("en-US") }),
      sub: primes.length ? t("First: {first} · Last: {last}", { first: String(primes[0]), last: String(primes[primes.length - 1]) }) : msg("No primes in this range."),
    },
    items: [
      { label: msg("List"), value: primes.slice(0, 60).join(", ") + (primes.length > 60 ? ` … ${t("(+{count} more)", { count: String(primes.length - 60) })}` : "") || "—" },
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
    notes: [msg("Generated using the Sieve of Eratosthenes locally in your browser.")],
  };
}

const MODES: CalcMode[] = [
  { id: "check", label: msg("Check & factorize"), fields: CHECK_FIELDS, compute: checkCompute },
  { id: "sieve", label: msg("Generate primes in range"), fields: SIEVE_FIELDS, compute: sieveCompute },
];

export default function PrimeChecker({ mode }: { mode?: string }) {
  return <MultiCalc modes={MODES} initial={mode} />;
}
