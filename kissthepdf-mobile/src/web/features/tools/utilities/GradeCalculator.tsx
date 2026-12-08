// Copied from kissthepdf-web/src/features/tools/utilities/GradeCalculator.tsx by scripts/sync-from-web.mjs (source sha256 41fa908f0acf).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
"use client";

import type { CalcResult, CalcValues } from "@/kit/CalculatorTool";
import { num } from "@/kit/format";
import { MultiCalc, type CalcMode } from "@/kit/MultiCalc";
import { letterGrade, neededOnFinal } from "./grades";

function finalCompute(v: CalcValues): CalcResult {
  const cur = v.n("current");
  const target = v.n("target");
  const w = v.n("weight");
  if (![cur, target, w].every(Number.isFinite)) return { error: "Enter your current grade, the grade you want and the final's weight." };
  const need = neededOnFinal(cur, target, w);
  const verdict = need > 100 ? "Not reachable with 100% on the final" : need <= 0 ? "Already secured, even with 0% on the final" : "Reachable";
  const rows = [100, 90, 80, 70, 60, 50].map((score) => {
    const overall = cur * (1 - w / 100) + score * (w / 100);
    return [`${score}%`, `${num(overall, 2)}%`, letterGrade(overall)];
  });
  return {
    primary: { label: "You need on the final", value: `${num(Math.max(need, 0), 2)}%`, sub: verdict },
    items: [
      { label: "Grade you want", value: `${num(target, 2)}% (${letterGrade(target)})` },
      { label: "If you score 0% on the final", value: `${num(cur * (1 - w / 100), 2)}%` },
      { label: "If you score 100% on the final", value: `${num(cur * (1 - w / 100) + w, 2)}%` },
    ],
    table: { caption: "Overall grade for different final scores", columns: ["Final score", "Overall", "Letter"], rows },
    notes: [`Needed = (target − current × (1 − weight)) ÷ weight = (${num(target, 2)} − ${num(cur, 2)} × ${num(1 - w / 100, 2)}) ÷ ${num(w / 100, 2)}. Letter grades use a common US scale (A 93+, A− 90+, B+ 87+ …); your school's scale may differ.`],
  };
}

function pointsCompute(v: CalcValues): CalcResult {
  const got = v.n("got");
  const total = v.n("total");
  if (!(total > 0) || !Number.isFinite(got)) return { error: "Enter the points you earned and the points possible." };
  const pct = (got / total) * 100;
  return {
    primary: { label: "Score", value: `${num(pct, 2)}%`, sub: `Letter grade ${letterGrade(pct)} · ${num(got, 2)} / ${num(total, 2)}` },
    items: [
      { label: "Points missed", value: num(total - got, 2) },
      { label: "Points for 90%", value: num(total * 0.9, 2) },
    ],
    table: {
      caption: "Grade scale for this test",
      columns: ["Letter", "From", "Points needed"],
      rows: [
        ["A", "93%", num(total * 0.93, 2)],
        ["A−", "90%", num(total * 0.9, 2)],
        ["B", "83%", num(total * 0.83, 2)],
        ["C", "73%", num(total * 0.73, 2)],
        ["D", "63%", num(total * 0.63, 2)],
      ],
    },
  };
}

const MODES: CalcMode[] = [
  {
    id: "final",
    label: "Final exam grade needed",
    fields: [
      { key: "current", label: "Current grade", kind: "number", default: 84, min: 0, step: 0.1, suffix: "%" },
      { key: "target", label: "Grade you want overall", kind: "number", default: 90, min: 0, step: 0.1, suffix: "%" },
      { key: "weight", label: "Final exam weight", kind: "number", default: 25, min: 0, max: 100, step: 1, suffix: "% of grade" },
    ],
    compute: finalCompute,
  },
  {
    id: "points",
    label: "Test score",
    fields: [
      { key: "got", label: "Points earned", kind: "number", default: 43, min: 0, step: 0.5 },
      { key: "total", label: "Points possible", kind: "number", default: 50, min: 1, step: 0.5 },
    ],
    compute: pointsCompute,
  },
];

export default function GradeCalculator() {
  return <MultiCalc modes={MODES} />;
}
