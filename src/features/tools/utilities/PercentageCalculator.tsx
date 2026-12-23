"use client";

import type { CalcField, CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { MultiCalc, type CalcMode } from "./MultiCalc";
import { percentChange, percentDifference, percentOf, whatPercent } from "./math";
import type { Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

const n = (v: number) => num(v, 6);
const need = (...xs: number[]) => xs.every(Number.isFinite);

function ofCompute(v: CalcValues, t: Translate): CalcResult {
  const p = v.n("p");
  const y = v.n("y");
  if (!need(p, y)) return { error: msg("Enter both numbers.") };
  const r = percentOf(p, y);
  return {
    primary: { label: t("{percent}% of {number}", { percent: n(p), number: n(y) }), value: n(r) },
    items: [
      { label: msg("Remaining"), value: n(y - r), hint: t("{percent}% of {number}", { percent: n(100 - p), number: n(y) }) },
      { label: msg("As a fraction"), value: `${n(p)}/100 × ${n(y)}` },
      { label: `${n(y)} + ${n(p)}%`, value: n(y + r) },
      { label: `${n(y)} − ${n(p)}%`, value: n(y - r) },
    ],
    notes: [t("Formula: {expression}", { expression: `${n(p)} ÷ 100 × ${n(y)} = ${n(r)}` })],
  };
}

function whatCompute(v: CalcValues, t: Translate): CalcResult {
  const x = v.n("x");
  const y = v.n("y");
  if (!need(x, y)) return { error: msg("Enter both numbers.") };
  if (y === 0) return { error: msg("The total (Y) cannot be 0 — a percentage of nothing is undefined.") };
  const r = whatPercent(x, y);
  return {
    primary: { label: t("{x} is what percent of {y}", { x: n(x), y: n(y) }), value: `${n(r)}%` },
    items: [
      { label: msg("Decimal"), value: n(x / y) },
      { label: msg("Difference"), value: n(y - x) },
    ],
    breakdown: x >= 0 && x <= y ? [
      { label: msg("Part"), value: x, display: `${num(r, 2)}%` },
      { label: msg("Rest"), value: y - x, display: `${num(100 - r, 2)}%` },
    ] : undefined,
    notes: [t("Formula: {expression}", { expression: `${n(x)} ÷ ${n(y)} × 100 = ${n(r)}%` })],
  };
}

function changeCompute(v: CalcValues, t: Translate): CalcResult {
  const a = v.n("from");
  const b = v.n("to");
  if (!need(a, b)) return { error: msg("Enter the starting and the new value.") };
  if (a === 0) return { error: msg("The starting value cannot be 0: any change from 0 is an infinite percentage. Use the absolute difference instead.") };
  const c = percentChange(a, b);
  return {
    primary: { label: msg("Percentage change"), value: `${c > 0 ? "+" : ""}${n(c)}%`, sub: c === 0 ? msg("No change") : c > 0 ? t("A {percent}% increase", { percent: n(Math.abs(c)) }) : t("A {percent}% decrease", { percent: n(Math.abs(c)) }) },
    items: [
      { label: msg("Absolute change"), value: `${b - a > 0 ? "+" : ""}${n(b - a)}` },
      { label: msg("Multiplier"), value: `× ${n(b / a)}` },
      { label: msg("Percentage difference"), value: a + b === 0 ? "—" : `${n(percentDifference(a, b))}%`, hint: msg("Symmetric: |a − b| ÷ average") },
      { label: msg("Reverse change"), value: b === 0 ? "—" : `${n(percentChange(b, a))}%`, hint: t("From {from} back to {to}", { from: n(b), to: n(a) }) },
    ],
    notes: [t("Formula: {expression}", { expression: `(${n(b)} − ${n(a)}) ÷ |${n(a)}| × 100 = ${n(c)}%` }), msg("Percentage change is not symmetric: going from 100 to 50 is −50%, but from 50 back to 100 is +100%.")],
  };
}

function diffCompute(v: CalcValues, t: Translate): CalcResult {
  const a = v.n("a");
  const b = v.n("b");
  if (!need(a, b)) return { error: msg("Enter both values A and B.") };
  const avg = (a + b) / 2;
  if (avg === 0) return { error: msg("Average of A and B is 0 — symmetric percentage difference is undefined when A = −B.") };
  const pct = percentDifference(a, b);
  return {
    primary: { label: msg("Percentage difference"), value: `${n(pct)}%`, sub: t("Absolute difference = {value}", { value: n(Math.abs(a - b)) }) },
    items: [
      { label: msg("Average of A and B"), value: n(avg) },
      { label: msg("Absolute difference"), value: n(Math.abs(a - b)) },
      { label: msg("% change (A → B)"), value: a === 0 ? "—" : `${percentChange(a, b) > 0 ? "+" : ""}${n(percentChange(a, b))}%` },
      { label: msg("% change (B → A)"), value: b === 0 ? "—" : `${percentChange(b, a) > 0 ? "+" : ""}${n(percentChange(b, a))}%` },
    ],
    notes: [msg("Percentage difference is symmetric: |A − B| ÷ ((A + B) ÷ 2) × 100. Use it when comparing two values equally with no fixed baseline.")],
  };
}

function adjustCompute(v: CalcValues, t: Translate): CalcResult {
  const y = v.n("y");
  const p = v.n("p");
  const dir = v.s("dir");
  if (!need(y, p)) return { error: msg("Enter the number and the percentage.") };
  const delta = percentOf(p, y);
  const r = dir === "up" ? y + delta : y - delta;
  return {
    primary: { label: dir === "up" ? t("{number} increased by {percent}%", { number: n(y), percent: n(p) }) : t("{number} decreased by {percent}%", { number: n(y), percent: n(p) }), value: n(r) },
    items: [
      { label: dir === "up" ? msg("Amount added") : msg("Amount taken off"), value: n(delta) },
      { label: msg("Multiplier"), value: `× ${n(dir === "up" ? 1 + p / 100 : 1 - p / 100)}` },
    ],
    notes: [
      t("Formula: {expression}", { expression: `${n(y)} × (1 ${dir === "up" ? "+" : "−"} ${n(p)} ÷ 100) = ${n(r)}` }),
      dir === "up"
        ? t("To undo it, divide by {factor} — not subtract {percent}% of the new value.", { factor: n(1 + p / 100), percent: n(p) })
        : t("To undo it, divide by {factor} — not add {percent}% of the new value.", { factor: n(1 - p / 100), percent: n(p) }),
    ],
  };
}

function reverseCompute(v: CalcValues, t: Translate): CalcResult {
  const x = v.n("x");
  const p = v.n("p");
  if (!need(x, p)) return { error: msg("Enter both numbers.") };
  if (p === 0) return { error: msg("The percentage cannot be 0.") };
  const whole = x / (p / 100);
  return {
    primary: { label: t("{x} is {percent}% of", { x: n(x), percent: n(p) }), value: n(whole) },
    items: [{ label: msg("Remaining"), value: n(whole - x), hint: `${n(100 - p)}%` }],
    notes: [t("Formula: {expression}. Use it to find an original price from a discount or the total from a share.", { expression: `${n(x)} ÷ (${n(p)} ÷ 100) = ${n(whole)}` })],
  };
}

const MODES: CalcMode[] = [
  {
    id: "of",
    label: msg("X% of Y"),
    fields: [
      { key: "p", label: msg("Percentage (X)"), kind: "number", default: 15, suffix: "%" },
      { key: "y", label: msg("Of (Y)"), kind: "number", default: 2400 },
    ],
    compute: ofCompute,
  },
  {
    id: "what",
    label: msg("X is what % of Y"),
    fields: [
      { key: "x", label: msg("Part (X)"), kind: "number", default: 45 },
      { key: "y", label: msg("Total (Y)"), kind: "number", default: 60 },
    ],
    compute: whatCompute,
  },
  {
    id: "change",
    label: msg("% change"),
    fields: [
      { key: "from", label: msg("From (old value)"), kind: "number", default: 80 },
      { key: "to", label: msg("To (new value)"), kind: "number", default: 100 },
    ],
    compute: changeCompute,
  },
  {
    id: "adjust",
    label: msg("Increase / decrease by %"),
    fields: [
      { key: "y", label: msg("Number"), kind: "number", default: 1500 },
      { key: "p", label: msg("Percentage"), kind: "number", default: 18, suffix: "%" },
      { key: "dir", label: msg("Direction"), kind: "segmented", default: "up", options: [{ value: "up", label: msg("Increase") }, { value: "down", label: msg("Decrease") }] },
    ],
    compute: adjustCompute,
  },
  {
    id: "reverse",
    label: msg("X is P% of what"),
    fields: [
      { key: "x", label: msg("Part (X)"), kind: "number", default: 30 },
      { key: "p", label: msg("Percentage (P)"), kind: "number", default: 20, suffix: "%" },
    ],
    compute: reverseCompute,
  },
  {
    id: "diff",
    label: msg("% difference"),
    fields: [
      { key: "a", label: msg("First value (A)"), kind: "number", default: 120 },
      { key: "b", label: msg("Second value (B)"), kind: "number", default: 150 },
    ],
    compute: diffCompute,
  },
];

export default function PercentageCalculator({ mode, dir }: { mode?: string; dir?: "up" | "down" }) {
  const modes: CalcMode[] = dir
    ? MODES.map((m) =>
        m.id === "adjust"
          ? {
              ...m,
              fields: m.fields.map((f): CalcField => (f.key === "dir" && f.kind === "segmented" ? { ...f, default: dir } : f)),
            }
          : m
      )
    : MODES;
  return <MultiCalc modes={modes} initial={mode} />;
}
