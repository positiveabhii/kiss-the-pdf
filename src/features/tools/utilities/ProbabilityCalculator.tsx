"use client";

import type { CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { independentEvents } from "./math-extra";
import { MultiCalc, type CalcMode } from "./MultiCalc";
import type { Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

const n = (v: number) => num(v, 6);

function singleCompute(v: CalcValues, t: Translate): CalcResult {
  const outcomes = v.n("outcomes");
  const favorable = v.n("favorable");
  if (!Number.isFinite(outcomes) || !Number.isFinite(favorable) || outcomes <= 0) {
    return { error: msg("Total possible outcomes must be greater than 0.") };
  }
  if (favorable < 0 || favorable > outcomes) {
    return { error: msg("Favorable outcomes must be between 0 and total outcomes.") };
  }
  const p = favorable / outcomes;
  return {
    primary: { label: msg("Probability P(A)"), value: `${n(p * 100)}%`, sub: t("Decimal: {decimal} · Fraction: {fraction}", { decimal: n(p), fraction: `${favorable}/${outcomes}` }) },
    items: [
      { label: msg("Complement P(not A)"), value: `${n((1 - p) * 100)}%`, hint: n(1 - p) },
      { label: msg("Odds in favor"), value: `${favorable} : ${outcomes - favorable}` },
      { label: msg("Odds against"), value: `${outcomes - favorable} : ${favorable}` },
    ],
  };
}

function twoEventsCompute(v: CalcValues, t: Translate): CalcResult {
  const pA = v.n("pa");
  const pB = v.n("pb");
  if (!(pA >= 0 && pA <= 1) || !(pB >= 0 && pB <= 1)) {
    return { error: msg("Enter probabilities between 0 and 1 (e.g. 0.25 for 25%).") };
  }
  const res = independentEvents(pA, pB);
  return {
    primary: { label: msg("Both happen P(A ∩ B)"), value: n(res.both), sub: `${n(res.both * 100)}%` },
    items: [
      { label: msg("At least one P(A ∪ B)"), value: n(res.either), hint: `${n(res.either * 100)}%` },
      { label: msg("Exactly one P(A ⊕ B)"), value: n(res.exactlyOne), hint: `${n(res.exactlyOne * 100)}%` },
      { label: msg("Neither happens"), value: n(res.neither), hint: `${n(res.neither * 100)}%` },
      { label: msg("P(A only, not B)"), value: n(pA * res.notB) },
      { label: msg("P(B only, not A)"), value: n(pB * res.notA) },
    ],
    notes: [msg("Assumes events A and B are statistically independent.")],
  };
}

function repeatCompute(v: CalcValues, t: Translate): CalcResult {
  const p = v.n("p");
  const k = Math.floor(v.n("trials"));
  if (!(p >= 0 && p <= 1)) return { error: msg("Probability p must be between 0 and 1.") };
  if (!(k >= 1 && k <= 1000)) return { error: msg("Number of trials must be between 1 and 1,000.") };
  const allSuccess = Math.pow(p, k);
  const noneSuccess = Math.pow(1 - p, k);
  const atLeastOne = 1 - noneSuccess;
  return {
    primary: { label: t("At least once in {count} trials", { count: String(k) }), value: `${n(atLeastOne * 100)}%`, sub: t("Decimal: {decimal}", { decimal: n(atLeastOne) }) },
    items: [
      { label: t("Every time ({fraction})", { fraction: `${k}/${k}` }), value: `${n(allSuccess * 100)}%`, hint: n(allSuccess) },
      { label: msg("Never (0 successes)"), value: `${n(noneSuccess * 100)}%`, hint: n(noneSuccess) },
      { label: msg("Expected count (n × p)"), value: n(k * p) },
    ],
  };
}

const MODES: CalcMode[] = [
  {
    id: "two",
    label: msg("Two independent events"),
    fields: [
      { key: "pa", label: msg("Probability of A (0–1)"), kind: "number", default: 0.4, min: 0, max: 1, step: 0.05 },
      { key: "pb", label: msg("Probability of B (0–1)"), kind: "number", default: 0.5, min: 0, max: 1, step: 0.05 },
    ],
    compute: twoEventsCompute,
  },
  {
    id: "single",
    label: msg("Single event (outcomes)"),
    fields: [
      { key: "favorable", label: msg("Favorable outcomes"), kind: "number", default: 3, min: 0 },
      { key: "outcomes", label: msg("Total possible outcomes"), kind: "number", default: 12, min: 1 },
    ],
    compute: singleCompute,
  },
  {
    id: "repeat",
    label: msg("Repeated trials"),
    fields: [
      { key: "p", label: msg("Success probability per trial (0–1)"), kind: "number", default: 0.25, min: 0, max: 1, step: 0.05 },
      { key: "trials", label: msg("Number of trials (n)"), kind: "number", default: 5, min: 1, max: 1000, step: 1 },
    ],
    compute: repeatCompute,
  },
];

export default function ProbabilityCalculator({ mode }: { mode?: string }) {
  return <MultiCalc modes={MODES} initial={mode} />;
}
