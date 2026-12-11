import { describe, expect, it } from "vitest";
import {
  circleFromRadius,
  countSignificantFigures,
  fibonacciSequence,
  independentEvents,
  matrixAdd,
  matrixEliminate,
  matrixMultiply,
  matrixTranspose,
  ncr,
  normalCdf,
  normalInv,
  npr,
  parseMatrix,
  percentError,
  primeSieveRange,
  pythagoreanSolve,
  rectangleMetrics,
  roundToSigFigs,
  roundWithMode,
  simplifyNthRoot,
  solidMetrics,
  solveLinear2x2,
  solveLinear3x3,
  toScientificNotation,
  triangleFromSides,
} from "./math-extra";

describe("math-extra", () => {
  it("computes normal CDF and inverse CDF accurately", () => {
    expect(normalCdf(0)).toBeCloseTo(0.5, 6);
    expect(normalCdf(1.96)).toBeCloseTo(0.975, 3);
    expect(normalInv(0.975)).toBeCloseTo(1.96, 2);
    expect(normalInv(0.5)).toBeCloseTo(0, 6);
  });

  it("computes independent event probabilities", () => {
    const r = independentEvents(0.5, 0.25);
    expect(r.both).toBeCloseTo(0.125);
    expect(r.either).toBeCloseTo(0.625);
    expect(r.neither).toBeCloseTo(0.375);
  });

  it("computes exact BigInt permutations and combinations", () => {
    expect(npr(5, 3)).toBe(BigInt(60));
    expect(ncr(52, 5)).toBe(BigInt(2598960));
    expect(ncr(5, 3, true)).toBe(BigInt(35));
  });

  it("handles matrix arithmetic, determinant, transpose and inverse", () => {
    const a = parseMatrix("1 2\n3 4");
    const b = parseMatrix("5 6\n7 8");
    expect(matrixTranspose(a)).toEqual([[1, 3], [2, 4]]);
    expect(matrixAdd(a, b, 1)).toEqual([[6, 8], [10, 12]]);
    expect(matrixMultiply(a, b)).toEqual([[19, 22], [43, 50]]);
    const e = matrixEliminate(a);
    expect(e.determinant).toBeCloseTo(-2);
    expect(e.inverse?.[0][0]).toBeCloseTo(-2);
    expect(e.inverse?.[1][1]).toBeCloseTo(-0.5);
  });

  it("solves 2x2 and 3x3 linear systems", () => {
    const r2 = solveLinear2x2(2, 1, 5, 1, -1, 1);
    expect(r2.status).toBe("unique");
    if (r2.status === "unique") {
      expect(r2.x).toBeCloseTo(2);
      expect(r2.y).toBeCloseTo(1);
    }
    const r3 = solveLinear3x3([
      [1, 1, 1, 6],
      [0, 2, 5, -4],
      [2, 5, -1, 27],
    ]);
    expect(r3.status).toBe("unique");
    if (r3.status === "unique") {
      expect(r3.x).toBeCloseTo(5);
      expect(r3.y).toBeCloseTo(3);
      expect(r3.z).toBeCloseTo(-2);
    }
  });

  it("computes 2D and 3D geometry accurately", () => {
    expect(circleFromRadius(5).area).toBeCloseTo(25 * Math.PI);
    const tri = triangleFromSides(3, 4, 5);
    expect(tri.area).toBeCloseTo(6);
    expect(tri.angleKind).toBe("Right");
    expect(rectangleMetrics(3, 4).diagonal).toBe(5);
    expect(pythagoreanSolve("c", 5, 12).c).toBe(13);
    expect(solidMetrics("sphere", { a: 3 }).volume).toBeCloseTo(36 * Math.PI);
  });

  it("handles scientific notation, sig figs, rounding, Fibonacci, percent error, primes, radicals", () => {
    expect(toScientificNotation(4500).exponent).toBe(3);
    expect(countSignificantFigures("0.00450").count).toBe(3);
    expect(countSignificantFigures("1200").count).toBe(2);
    expect(roundToSigFigs(123.456, 4)).toBe("123.5");
    expect(roundWithMode(2.5, 0, "half-even")).toBe(2);
    expect(roundWithMode(3.5, 0, "half-even")).toBe(4);
    expect(fibonacciSequence(7).map(Number)).toEqual([0, 1, 1, 2, 3, 5, 8]);
    expect(percentError(9.8, 10).pctError).toBeCloseTo(2);
    expect(primeSieveRange(10, 20)).toEqual([11, 13, 17, 19]);
    expect(simplifyNthRoot(72, 2)).toMatchObject({ outside: 6, inside: 2 });
  });
});
