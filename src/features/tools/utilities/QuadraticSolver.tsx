"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { solveQuadratic } from "./math";
import type { Translate } from "@/i18n/format";
import { useCompute } from "./use-compute";
import { msg } from "@/i18n/msg";

const FIELDS: CalcField[] = [
  { key: "a", label: msg("a (x² coefficient)"), kind: "number", default: 2 },
  { key: "b", label: msg("b (x coefficient)"), kind: "number", default: -4 },
  { key: "c", label: msg("c (constant)"), kind: "number", default: -6 },
];

const f = (v: number) => String(Number(v.toPrecision(10)));
const term = (c: number, s: string, first: boolean) => {
  if (c === 0) return "";
  const sign = c < 0 ? (first ? "−" : " − ") : first ? "" : " + ";
  const mag = Math.abs(c) === 1 && s ? "" : f(Math.abs(c));
  return `${sign}${mag}${s}`;
};

function compute(v: CalcValues, t: Translate): CalcResult {
  const [a, b, c] = [v.n("a"), v.n("b"), v.n("c")];
  const q = solveQuadratic(a, b, c);
  const eq = `${term(a, "x²", true)}${term(b, "x", false)}${term(c, "", false)} = 0`;
  const [vx, vy] = q.vertex;
  const factored =
    q.kind !== "complex" ? `${f(a)}(x ${q.rootValues[0].re < 0 ? "+" : "−"} ${f(Math.abs(q.rootValues[0].re))})(x ${(q.rootValues[1] ?? q.rootValues[0]).re < 0 ? "+" : "−"} ${f(Math.abs((q.rootValues[1] ?? q.rootValues[0]).re))})` : t("Not factorable over the reals");
  return {
    primary: {
      label: q.kind === "two-real" ? msg("Two real roots") : q.kind === "one-real" ? msg("One repeated root") : msg("Complex roots"),
      value: q.roots.map((r, i) => `x${q.roots.length > 1 ? (i ? "₂" : "₁") : ""} = ${r}`).join(",  "),
      sub: q.exact ? t("Exact: {value}", { value: q.exact.replace(" or ", ` ${t("or")} `) }) : eq,
    },
    items: [
      { label: msg("Discriminant (b² − 4ac)"), value: f(q.discriminant) },
      { label: msg("Vertex"), value: `(${f(vx)}, ${f(vy)})`, hint: a > 0 ? msg("Minimum point (opens upward)") : msg("Maximum point (opens downward)") },
      { label: msg("Axis of symmetry"), value: `x = ${f(vx)}` },
      { label: msg("y-intercept"), value: `(0, ${f(c)})` },
      { label: msg("Sum of roots (−b/a)"), value: f(-b / a) },
      { label: msg("Product of roots (c/a)"), value: f(c / a) },
      { label: msg("Factored form"), value: factored.replace(/^1\(/, "(") },
      { label: msg("Vertex form"), value: `${f(a)}(x ${vx < 0 ? "+" : "−"} ${f(Math.abs(vx))})² ${vy < 0 ? "−" : "+"} ${f(Math.abs(vy))}` },
    ],
    table: { caption: msg("Steps"), columns: ["#", msg("Working")], rows: [...q.steps.map((s) => t(s).replace(/^Discriminant/, t("Discriminant"))), t("Roots: {roots}", { roots: q.roots.join(", ") })].map((s, i) => [i + 1, s]) },
  };
}

export default function QuadraticSolver() {
  const translated = useCompute(compute);
  return <CalculatorTool fields={FIELDS} compute={translated} />;
}
