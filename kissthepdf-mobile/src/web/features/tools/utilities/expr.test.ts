// Copied from kissthepdf-web/src/features/tools/utilities/expr.test.ts by scripts/sync-from-web.mjs (source sha256 650e60ef537f).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import { evaluate, factorialNum, formatResult, gamma } from "./expr";

const ev = (s: string, o = {}) => formatResult(evaluate(s, o));

describe("scientific calculator parser", () => {
  it("respects precedence and associativity", () => {
    expect(ev("2 + 3 × 4")).toBe("14");
    expect(ev("(2 + 3) * 4")).toBe("20");
    expect(ev("-2^2")).toBe("-4");
    expect(ev("2^3^2")).toBe("512");
    expect(ev("10 ÷ 4")).toBe("2.5");
    expect(ev("0.1 + 0.2")).toBe("0.3");
    expect(ev("7 − 10")).toBe("-3");
    expect(ev("2^-1")).toBe("0.5");
  });
  it("implicit multiplication and postfix", () => {
    expect(ev("2π")).toBe(formatResult(2 * Math.PI));
    expect(ev("3(4+1)")).toBe("15");
    expect(ev("(1+1)(2+2)")).toBe("8");
    expect(ev("5!")).toBe("120");
    expect(ev("3!^2")).toBe("36");
    expect(ev("50%")).toBe("0.5");
    expect(ev("200 × 15%")).toBe("30");
    expect(ev("|-7| + 1")).toBe("8");
  });
  it("trig in degrees, radians and gradians with exact special angles", () => {
    expect(ev("sin(30)")).toBe("0.5");
    expect(ev("sin 180")).toBe("0");
    expect(ev("cos(90)")).toBe("0");
    expect(ev("tan(45)")).toBe("1");
    expect(ev("sin30")).toBe("0.5");
    expect(ev("2sin(30)")).toBe("1");
    expect(ev("sin(pi/2)", { angle: "rad" })).toBe("1");
    expect(ev("cos(pi)", { angle: "rad" })).toBe("-1");
    expect(ev("sin(100)", { angle: "grad" })).toBe("1");
    expect(ev("asin(1)")).toBe("90");
    expect(ev("atan(1)", { angle: "rad" })).toBe(formatResult(Math.PI / 4));
    expect(() => evaluate("tan(90)")).toThrow(/undefined/);
  });
  it("logs, roots and functions", () => {
    expect(ev("log(1000)")).toBe("3");
    expect(ev("ln(e)")).toBe("1");
    expect(ev("log2(8)")).toBe("3");
    expect(ev("log(8, 2)")).toBe("3");
    expect(ev("√16")).toBe("4");
    expect(ev("sqrt(2)^2")).toBe("2");
    expect(ev("root(-27, 3)")).toBe("-3");
    expect(ev("cbrt(27)")).toBe("3");
    expect(ev("nCr(5, 2)")).toBe("10");
    expect(ev("nPr(5, 2)")).toBe("20");
    expect(ev("17 mod 5")).toBe("2");
    expect(ev("-17 mod 5")).toBe("3");
    expect(ev("2e3")).toBe("2000");
    expect(ev("1.5E-3 * 2")).toBe("0.003");
    expect(ev("max(3, 9, 4)")).toBe("9");
  });
  it("Ans and memory", () => {
    expect(ev("Ans * 2", { ans: 21 })).toBe("42");
    expect(ev("M + 1", { memory: 4 })).toBe("5");
  });
  it("closes trailing brackets and reports errors", () => {
    expect(ev("(2+3")).toBe("5");
    expect(ev("sqrt(9")).toBe("3");
    expect(() => evaluate("1/0")).toThrow(/Division by zero/);
    expect(() => evaluate("2 +")).toThrow();
    expect(() => evaluate("2)")).toThrow(/closing bracket/);
    expect(() => evaluate("sqrt(-1)")).toThrow(/not a real/);
    expect(() => evaluate("foo(2)")).toThrow(/Unknown/);
    expect(() => evaluate("")).toThrow();
    expect(() => evaluate("1..2")).toThrow();
  });
  it("gamma and factorial", () => {
    expect(factorialNum(10)).toBe(3628800);
    expect(gamma(0.5)).toBeCloseTo(Math.sqrt(Math.PI), 12);
    expect(ev("0.5!")).toBe(formatResult(Math.sqrt(Math.PI) / 2));
    expect(formatResult(1e20)).toBe("1e20");
    expect(formatResult(1.23e-12)).toBe("1.23e-12");
  });
});
