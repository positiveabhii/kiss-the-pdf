// Copied from kissthepdf-web/src/features/tools/utilities/RatioCalculator.tsx by scripts/sync-from-web.mjs (source sha256 4e7bc08a8f7a).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import type { CalcResult, CalcValues } from "@/kit/CalculatorTool";
import { num } from "@/kit/format";
import { MultiCalc, type CalcMode } from "@/kit/MultiCalc";
import { divideInRatio, simplifyRatio } from "./math";

const n = (v: number) => num(v, 6);

function parseRatio(text: string): number[] {
  const parts = text.split(/\s*(?::|∶|\/|to)\s*/i).filter((p) => p.trim() !== "");
  if (parts.length < 2) throw new Error("Write the ratio with colons, for example 16:9 or 2:3:5.");
  return parts.map((p) => {
    const v = Number(p.trim().replace(/,/g, ""));
    if (!Number.isFinite(v) || v < 0) throw new Error(`"${p}" is not a valid ratio part. Use numbers 0 or above.`);
    return v;
  });
}

function simplifyCompute(v: CalcValues): CalcResult {
  const parts = parseRatio(v.s("ratio"));
  const s = simplifyRatio(parts);
  const min = Math.min(...s.filter((x) => x > 0));
  const sum = s.reduce((a, b) => a + b, 0);
  return {
    primary: { label: "Simplest form", value: s.join(" : ") },
    items: [
      { label: "As 1 : n", value: s.length === 2 && s[0] ? `1 : ${n(s[1] / s[0])}` : s.map((x) => n(x / min)).join(" : ") },
      { label: "As n : 1", value: s.length === 2 && s[1] ? `${n(s[0] / s[1])} : 1` : "—" },
      { label: "Shares of the whole", value: s.map((x) => `${num((x / sum) * 100, 2)}%`).join(" / ") },
      { label: "Decimal (A ÷ B)", value: s.length === 2 && s[1] ? n(s[0] / s[1]) : "—" },
    ],
    breakdown: s.map((x, i) => ({ label: `Part ${String.fromCharCode(65 + i)}`, value: x, display: String(x) })),
    notes: ["Simplified by dividing every part by their greatest common divisor (decimals are first scaled up to whole numbers)."],
  };
}

function solveCompute(v: CalcValues): CalcResult {
  const [a, b, c] = [v.n("a"), v.n("b"), v.n("c")];
  if (![a, b, c].every(Number.isFinite)) return { error: "Enter A, B and C." };
  if (a === 0) return { error: "A cannot be 0, because the answer divides by A." };
  const d = (b * c) / a;
  return {
    primary: { label: `${n(a)} : ${n(b)} = ${n(c)} : ?`, value: n(d) },
    items: [
      { label: "Scale factor (C ÷ A)", value: `× ${n(c / a)}` },
      { label: "Ratio value (B ÷ A)", value: n(b / a) },
    ],
    notes: [`Cross-multiply: A × D = B × C, so D = (B × C) ÷ A = (${n(b)} × ${n(c)}) ÷ ${n(a)} = ${n(d)}.`],
  };
}

function scaleCompute(v: CalcValues): CalcResult {
  const parts = parseRatio(v.s("ratio"));
  const f = v.n("factor");
  if (!Number.isFinite(f)) return { error: "Enter a scale factor." };
  const scaled = parts.map((p) => p * f);
  return {
    primary: { label: `${parts.map(n).join(" : ")} × ${n(f)}`, value: scaled.map(n).join(" : ") },
    items: [{ label: "Simplest form (unchanged)", value: simplifyRatio(parts).join(" : ") }],
    notes: ["Multiplying (or dividing) every part by the same number gives an equivalent ratio."],
  };
}

function divideCompute(v: CalcValues): CalcResult {
  const parts = parseRatio(v.s("ratio"));
  const total = v.n("total");
  if (!Number.isFinite(total)) return { error: "Enter the total to divide." };
  const shares = divideInRatio(total, parts);
  const sum = parts.reduce((a, b) => a + b, 0);
  return {
    primary: { label: `${n(total)} divided ${parts.map(n).join(" : ")}`, value: shares.map((s) => n(s)).join(" / ") },
    items: shares.map((s, i) => ({ label: `Share ${String.fromCharCode(65 + i)}`, value: n(s), hint: `${n(parts[i])}/${n(sum)} of the total` })),
    breakdown: shares.map((s, i) => ({ label: `Share ${String.fromCharCode(65 + i)}`, value: s })),
    notes: [`Each share = total × part ÷ sum of parts (${n(sum)}).`],
  };
}

const MODES: CalcMode[] = [
  { id: "simplify", label: "Simplify", fields: [{ key: "ratio", label: "Ratio", kind: "text", default: "1920:1080", placeholder: "e.g. 12:18 or 1.5:2.25:3", hint: "Separate parts with colons." }], compute: simplifyCompute },
  {
    id: "solve",
    label: "A : B = C : ?",
    fields: [
      { key: "a", label: "A", kind: "number", default: 3 },
      { key: "b", label: "B", kind: "number", default: 4 },
      { key: "c", label: "C", kind: "number", default: 15 },
    ],
    compute: solveCompute,
  },
  {
    id: "scale",
    label: "Scale",
    fields: [
      { key: "ratio", label: "Ratio", kind: "text", default: "2:3", placeholder: "e.g. 2:3" },
      { key: "factor", label: "Multiply every part by", kind: "number", default: 4 },
    ],
    compute: scaleCompute,
  },
  {
    id: "divide",
    label: "Divide a total",
    fields: [
      { key: "total", label: "Total", kind: "number", default: 1000 },
      { key: "ratio", label: "In the ratio", kind: "text", default: "2:3", placeholder: "e.g. 2:3:5" },
    ],
    compute: divideCompute,
  },
];

export default function RatioCalculator({ mode }: { mode?: string }) {
  return <MultiCalc modes={MODES} initial={mode} />;
}
