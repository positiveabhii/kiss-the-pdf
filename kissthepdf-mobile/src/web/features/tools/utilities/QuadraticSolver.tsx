// Copied from kissthepdf-web/src/features/tools/utilities/QuadraticSolver.tsx by scripts/sync-from-web.mjs (source sha256 e06b1f06d091).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/kit/CalculatorTool";
import { solveQuadratic } from "./math";

const FIELDS: CalcField[] = [
  { key: "a", label: "a (x² coefficient)", kind: "number", default: 2 },
  { key: "b", label: "b (x coefficient)", kind: "number", default: -4 },
  { key: "c", label: "c (constant)", kind: "number", default: -6 },
];

const f = (v: number) => String(Number(v.toPrecision(10)));
const term = (c: number, s: string, first: boolean) => {
  if (c === 0) return "";
  const sign = c < 0 ? (first ? "−" : " − ") : first ? "" : " + ";
  const mag = Math.abs(c) === 1 && s ? "" : f(Math.abs(c));
  return `${sign}${mag}${s}`;
};

function compute(v: CalcValues): CalcResult {
  const [a, b, c] = [v.n("a"), v.n("b"), v.n("c")];
  const q = solveQuadratic(a, b, c);
  const eq = `${term(a, "x²", true)}${term(b, "x", false)}${term(c, "", false)} = 0`;
  const [vx, vy] = q.vertex;
  const factored =
    q.kind !== "complex" ? `${f(a)}(x ${q.rootValues[0].re < 0 ? "+" : "−"} ${f(Math.abs(q.rootValues[0].re))})(x ${(q.rootValues[1] ?? q.rootValues[0]).re < 0 ? "+" : "−"} ${f(Math.abs((q.rootValues[1] ?? q.rootValues[0]).re))})` : "Not factorable over the reals";
  return {
    primary: {
      label: q.kind === "two-real" ? "Two real roots" : q.kind === "one-real" ? "One repeated root" : "Complex roots",
      value: q.roots.map((r, i) => `x${q.roots.length > 1 ? (i ? "₂" : "₁") : ""} = ${r}`).join(",  "),
      sub: q.exact ? `Exact: ${q.exact}` : eq,
    },
    items: [
      { label: "Discriminant (b² − 4ac)", value: f(q.discriminant) },
      { label: "Vertex", value: `(${f(vx)}, ${f(vy)})`, hint: a > 0 ? "Minimum point (opens upward)" : "Maximum point (opens downward)" },
      { label: "Axis of symmetry", value: `x = ${f(vx)}` },
      { label: "y-intercept", value: `(0, ${f(c)})` },
      { label: "Sum of roots (−b/a)", value: f(-b / a) },
      { label: "Product of roots (c/a)", value: f(c / a) },
      { label: "Factored form", value: factored.replace(/^1\(/, "(") },
      { label: "Vertex form", value: `${f(a)}(x ${vx < 0 ? "+" : "−"} ${f(Math.abs(vx))})² ${vy < 0 ? "−" : "+"} ${f(Math.abs(vy))}` },
    ],
    table: { caption: "Steps", columns: ["#", "Working"], rows: [...q.steps, `Roots: ${q.roots.join(", ")}`].map((s, i) => [i + 1, s]) },
  };
}

export default function QuadraticSolver() {
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
