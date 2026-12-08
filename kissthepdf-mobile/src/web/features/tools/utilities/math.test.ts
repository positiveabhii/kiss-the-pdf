// Copied from kissthepdf-web/src/features/tools/utilities/math.test.ts by scripts/sync-from-web.mjs (source sha256 d95eb931b3c1).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import {
  approximate,
  divideInRatio,
  divisorInfo,
  euclidSteps,
  factorString,
  factorial,
  factorialTrailingZeros,
  factorize,
  fAdd,
  fDiv,
  fMul,
  fSub,
  fracString,
  fracToDecimal,
  gcdAll,
  isPrime,
  lcmAll,
  logBase,
  mixedString,
  modulo,
  nextPrime,
  nthRoot,
  parseFrac,
  percentChange,
  percentDifference,
  percentOf,
  power,
  prevPrime,
  scientific,
  simplifyRatio,
  simplifySqrt,
  solveQuadratic,
  stats,
  weightedAverage,
  whatPercent,
} from "./math";

describe("percentages", () => {
  it("basic forms", () => {
    expect(percentOf(15, 200)).toBe(30);
    expect(whatPercent(30, 200)).toBe(15);
    expect(percentChange(80, 100)).toBe(25);
    expect(percentChange(100, 80)).toBe(-20);
    expect(percentChange(-50, -25)).toBe(50);
    expect(percentDifference(80, 100)).toBeCloseTo(22.2222222, 6);
  });
});

describe("ratios", () => {
  it("simplifies integers and decimals", () => {
    expect(simplifyRatio([12, 18])).toEqual([2, 3]);
    expect(simplifyRatio([1.5, 2.25])).toEqual([2, 3]);
    expect(simplifyRatio([10, 20, 30])).toEqual([1, 2, 3]);
    expect(() => simplifyRatio([0, 0])).toThrow();
  });
  it("divides a total", () => {
    expect(divideInRatio(1000, [2, 3])).toEqual([400, 600]);
  });
});

describe("statistics", () => {
  it("mean, median, mode, sd", () => {
    const s = stats([2, 4, 4, 4, 5, 5, 7, 9]);
    expect(s.mean).toBe(5);
    expect(s.median).toBe(4.5);
    expect(s.modes).toEqual([4]);
    expect(s.popSd).toBe(2);
    expect(s.sampleSd).toBeCloseTo(2.138089935, 8);
    expect(s.range).toBe(7);
  });
  it("no mode when all unique; geometric and harmonic means", () => {
    const s = stats([1, 2, 4]);
    expect(s.modes).toEqual([]);
    expect(s.geometric).toBeCloseTo(2, 12);
    expect(s.harmonic).toBeCloseTo(12 / 7, 12);
  });
  it("weighted average", () => {
    expect(weightedAverage([{ value: 90, weight: 3 }, { value: 80, weight: 1 }]).avg).toBe(87.5);
    expect(() => weightedAverage([{ value: 1, weight: 0 }])).toThrow();
  });
});

describe("primes", () => {
  it("checks primality including large values", () => {
    expect(isPrime(BigInt(1))).toBe(false);
    expect(isPrime(BigInt(2))).toBe(true);
    expect(isPrime(BigInt(97))).toBe(true);
    expect(isPrime(BigInt(561))).toBe(false); // Carmichael number
    expect(isPrime(BigInt(2147483647))).toBe(true); // 2^31 − 1
    expect(isPrime(BigInt("2305843009213693951"))).toBe(true); // 2^61 − 1
    expect(isPrime(BigInt("3825123056546413051"))).toBe(false); // strong pseudoprime to bases 2..23
  });
  it("next and previous prime", () => {
    expect(nextPrime(BigInt(100))).toBe(BigInt(101));
    expect(nextPrime(BigInt(1))).toBe(BigInt(2));
    expect(prevPrime(BigInt(100))).toBe(BigInt(97));
    expect(prevPrime(BigInt(2))).toBe(null);
    expect(prevPrime(BigInt(3))).toBe(BigInt(2));
  });
  it("factorises", () => {
    expect(factorString(factorize(BigInt(360)))).toBe("2³ × 3² × 5");
    expect(factorString(factorize(BigInt(600851475143)))).toBe("71 × 839 × 1471 × 6857");
    const big = factorize(BigInt("1000000016000000063")); // 1000000007 × 1000000009
    expect(big.factors).toEqual([
      [BigInt(1000000007), 1],
      [BigInt(1000000009), 1],
    ]);
    expect(divisorInfo(factorize(BigInt(28)))).toEqual({ count: BigInt(6), sum: BigInt(56) });
  });
});

describe("gcd / lcm", () => {
  it("computes with steps", () => {
    expect(gcdAll([BigInt(252), BigInt(105)])).toBe(BigInt(21));
    expect(lcmAll([BigInt(4), BigInt(6), BigInt(10)])).toBe(BigInt(60));
    expect(euclidSteps(BigInt(252), BigInt(105))).toEqual(["252 = 2 × 105 + 42", "105 = 2 × 42 + 21", "42 = 2 × 21 + 0"]);
  });
});

describe("factorial", () => {
  it("exact values", () => {
    expect(factorial(0)).toBe(BigInt(1));
    expect(factorial(20)).toBe(BigInt("2432902008176640000"));
    expect(String(factorial(100)).length).toBe(158);
    expect(factorialTrailingZeros(100)).toBe(24);
    expect(String(factorial(1000)).length).toBe(2568);
    expect(scientific(factorial(1000))).toBe("4.0238726 × 10^2567");
    expect(() => factorial(-1)).toThrow();
  });
});

describe("powers, roots, logs", () => {
  it("powers", () => {
    expect(power(2, 10).exact).toBe(BigInt(1024));
    expect(power(2, 100).exact).toBe(BigInt("1267650600228229401496703205376"));
    expect(power(2, -2).value).toBe(0.25);
    expect(() => power(-8, 0.5)).toThrow();
  });
  it("roots", () => {
    expect(nthRoot(27, 3)).toBe(3);
    expect(nthRoot(-27, 3)).toBe(-3);
    expect(nthRoot(2, 2)).toBeCloseTo(Math.SQRT2, 15);
    expect(() => nthRoot(-16, 2)).toThrow();
  });
  it("logs", () => {
    expect(logBase(1000, 10)).toBe(3);
    expect(logBase(8, 2)).toBe(3);
    expect(logBase(81, 3)).toBe(4);
    expect(logBase(Math.E, Math.E)).toBe(1);
    expect(() => logBase(-1, 10)).toThrow();
    expect(() => logBase(5, 1)).toThrow();
  });
});

describe("modulo", () => {
  it("handles signs per convention", () => {
    expect(modulo("17", "5")).toMatchObject({ truncated: "2", floored: "2", euclidean: "2" });
    expect(modulo("-17", "5")).toMatchObject({ truncated: "-2", floored: "3", euclidean: "3", quotientT: "-3", quotientF: "-4" });
    expect(modulo("17", "-5")).toMatchObject({ truncated: "2", floored: "-3", euclidean: "2" });
    expect(modulo("-17", "-5")).toMatchObject({ truncated: "-2", floored: "-2", euclidean: "3" });
    expect(modulo("5.5", "2")).toMatchObject({ truncated: "1.5", floored: "1.5" });
    expect(modulo("123456789012345678901234567890", "97").truncated).toBe(String(BigInt("123456789012345678901234567890") % BigInt(97)));
    expect(() => modulo("5", "0")).toThrow();
  });
});

describe("quadratic", () => {
  it("two real roots", () => {
    const q = solveQuadratic(1, -3, 2);
    expect(q.discriminant).toBe(1);
    expect(q.roots).toEqual(["2", "1"]);
    expect(q.vertex).toEqual([1.5, -0.25]);
  });
  it("irrational roots in exact form", () => {
    const q = solveQuadratic(1, -2, -1);
    expect(q.exact).toBe("x = 1 ± √2");
    expect(solveQuadratic(2, 4, -4).exact).toBe("x = -1 ± √3");
    expect(solveQuadratic(3, -2, -1).exact).toBe("x = 1 or x = -1/3");
  });
  it("complex roots", () => {
    const q = solveQuadratic(1, 2, 5);
    expect(q.kind).toBe("complex");
    expect(q.roots).toEqual(["-1 + 2i", "-1 − 2i"]);
    expect(q.exact).toBe("x = -1 ± 2i");
  });
  it("repeated root and a = 0", () => {
    expect(solveQuadratic(1, -4, 4).roots).toEqual(["2"]);
    expect(() => solveQuadratic(0, 1, 1)).toThrow();
    expect(simplifySqrt(72)).toEqual([6, 2]);
  });
});

describe("fractions", () => {
  it("parses all forms", () => {
    expect(fracString(parseFrac("6/8"))).toBe("3/4");
    expect(fracString(parseFrac("1 1/2"))).toBe("3/2");
    expect(fracString(parseFrac("-1 1/2"))).toBe("-3/2");
    expect(fracString(parseFrac("0.125"))).toBe("1/8");
    expect(fracString(parseFrac("0.(3)"))).toBe("1/3");
    expect(fracString(parseFrac("0.1(6)"))).toBe("1/6");
    expect(fracString(parseFrac("2.(142857)"))).toBe("15/7");
    expect(fracString(parseFrac("3/-4"))).toBe("-3/4");
    expect(() => parseFrac("1/0")).toThrow();
    expect(() => parseFrac("abc")).toThrow();
  });
  it("arithmetic", () => {
    const a = parseFrac("1/2");
    const b = parseFrac("1/3");
    expect(fracString(fAdd(a, b))).toBe("5/6");
    expect(fracString(fSub(a, b))).toBe("1/6");
    expect(fracString(fMul(a, b))).toBe("1/6");
    expect(fracString(fDiv(a, b))).toBe("3/2");
    expect(mixedString(parseFrac("7/4"))).toBe("1 3/4");
    expect(mixedString(parseFrac("-7/4"))).toBe("-1 3/4");
  });
  it("decimal expansions", () => {
    expect(fracToDecimal(parseFrac("1/6")).text).toBe("0.1(6)");
    expect(fracToDecimal(parseFrac("1/7")).text).toBe("0.(142857)");
    expect(fracToDecimal(parseFrac("3/8")).text).toBe("0.375");
    expect(fracToDecimal(parseFrac("-5/2")).text).toBe("-2.5");
  });
  it("approximates", () => {
    expect(fracString(approximate(Math.PI, 1000))).toBe("355/113");
    expect(fracString(approximate(Math.PI, 100))).toBe("311/99");
    expect(fracString(approximate(0.75, 100))).toBe("3/4");
    expect(fracString(approximate(-0.333333, 10))).toBe("-1/3");
  });
});
