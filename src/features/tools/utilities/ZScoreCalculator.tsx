"use client";

import type { CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { normalCdf, normalInv, normalPdf } from "./math-extra";
import { MultiCalc, type CalcMode } from "./MultiCalc";
import type { Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

const n = (v: number, d = 6) => num(v, d);

function fromRawCompute(v: CalcValues, t: Translate): CalcResult {
  const x = v.n("x");
  const mean = v.n("mean");
  const sd = v.n("sd");
  if (!Number.isFinite(x) || !Number.isFinite(mean) || !Number.isFinite(sd)) return { error: msg("Enter valid numbers.") };
  if (!(sd > 0)) return { error: msg("Standard deviation (σ) must be greater than 0.") };
  const z = (x - mean) / sd;
  const pLeft = normalCdf(z);
  const pRight = 1 - pLeft;
  const pBetween = 2 * Math.abs(pLeft - 0.5);
  const pTwoTail = 1 - pBetween;
  return {
    primary: { label: msg("Z-score"), value: n(z, 4), sub: `(${n(x)} − ${n(mean)}) ÷ ${n(sd)}` },
    items: [
      { label: msg("Percentile P(X < x)"), value: `${n(pLeft * 100, 4)}%`, hint: `p = ${n(pLeft, 6)}` },
      { label: msg("Right tail P(X > x)"), value: `${n(pRight * 100, 4)}%`, hint: `p = ${n(pRight, 6)}` },
      { label: msg("Within ±|z| of mean"), value: `${n(pBetween * 100, 4)}%` },
      { label: msg("Two-tailed p-value"), value: n(pTwoTail, 6) },
      { label: msg("Normal PDF φ(z)"), value: n(normalPdf(z), 6) },
    ],
    notes: [msg("Standard normal cumulative probabilities use an accurate rational/error-function approximation (precision < 10⁻⁷).")],
  };
}

function fromZCompute(v: CalcValues, t: Translate): CalcResult {
  const z = v.n("z");
  if (!Number.isFinite(z)) return { error: msg("Enter a finite Z-score.") };
  const pLeft = normalCdf(z);
  const pRight = 1 - pLeft;
  const pBetween = 2 * Math.abs(pLeft - 0.5);
  return {
    primary: { label: "P(Z ≤ z)", value: n(pLeft, 6), sub: t("{value}th percentile", { value: n(pLeft * 100, 4) }) },
    items: [
      { label: msg("Right tail P(Z ≥ z)"), value: n(pRight, 6) },
      { label: msg("Central area P(−|z| ≤ Z ≤ |z|)"), value: `${n(pBetween * 100, 4)}%` },
      { label: msg("Two-tailed p-value"), value: n(1 - pBetween, 6) },
    ],
  };
}

function fromProbCompute(v: CalcValues, t: Translate): CalcResult {
  const p = v.n("p");
  if (!(p > 0 && p < 1)) return { error: msg("Cumulative probability must be strictly between 0 and 1.") };
  const z = normalInv(p);
  return {
    primary: { label: msg("Z-score for p"), value: n(z, 5), sub: t("{percent}% cumulative area to the left", { percent: n(p * 100, 2) }) },
    items: [
      { label: msg("Upper tail P(Z > z)"), value: n(1 - p, 6) },
      { label: msg("Corresponding −z"), value: n(-z, 5) },
    ],
  };
}

const MODES: CalcMode[] = [
  {
    id: "raw",
    label: msg("From x, mean & SD"),
    fields: [
      { key: "x", label: msg("Raw value (x)"), kind: "number", default: 85 },
      { key: "mean", label: msg("Mean (μ)"), kind: "number", default: 75 },
      { key: "sd", label: msg("Standard deviation (σ)"), kind: "number", default: 8, min: 0.000001 },
    ],
    compute: fromRawCompute,
  },
  {
    id: "z",
    label: msg("Z-score to p-value"),
    fields: [{ key: "z", label: msg("Z-score"), kind: "number", default: 1.96, step: 0.01 }],
    compute: fromZCompute,
  },
  {
    id: "p",
    label: msg("Probability to Z-score"),
    fields: [{ key: "p", label: msg("Left-tail probability (0–1)"), kind: "number", default: 0.975, min: 0.0001, max: 0.9999, step: 0.005 }],
    compute: fromProbCompute,
  },
];

export default function ZScoreCalculator({ mode }: { mode?: string }) {
  return <MultiCalc modes={MODES} initial={mode} />;
}
