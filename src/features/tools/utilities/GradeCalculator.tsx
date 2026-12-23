"use client";

import type { CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { MultiCalc, type CalcMode } from "./MultiCalc";
import { letterGrade, neededOnFinal } from "./grades";
import type { Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

function finalCompute(v: CalcValues, t: Translate): CalcResult {
  const cur = v.n("current");
  const target = v.n("target");
  const w = v.n("weight");
  if (![cur, target, w].every(Number.isFinite)) return { error: msg("Enter your current grade, the grade you want and the final's weight.") };
  const need = neededOnFinal(cur, target, w);
  const verdict = need > 100 ? msg("Not reachable with 100% on the final") : need <= 0 ? msg("Already secured, even with 0% on the final") : msg("Reachable");
  const rows = [100, 90, 80, 70, 60, 50].map((score) => {
    const overall = cur * (1 - w / 100) + score * (w / 100);
    return [`${score}%`, `${num(overall, 2)}%`, letterGrade(overall)];
  });
  return {
    primary: { label: msg("You need on the final"), value: `${num(Math.max(need, 0), 2)}%`, sub: verdict },
    items: [
      { label: msg("Grade you want"), value: `${num(target, 2)}% (${letterGrade(target)})` },
      { label: msg("If you score 0% on the final"), value: `${num(cur * (1 - w / 100), 2)}%` },
      { label: msg("If you score 100% on the final"), value: `${num(cur * (1 - w / 100) + w, 2)}%` },
    ],
    table: { caption: msg("Overall grade for different final scores"), columns: [msg("Final score"), msg("Overall"), msg("Letter")], rows },
    notes: [t("Needed = (target − current × (1 − weight)) ÷ weight = {expression}. Letter grades use a common US scale (A 93+, A− 90+, B+ 87+ …); your school's scale may differ.", { expression: `(${num(target, 2)} − ${num(cur, 2)} × ${num(1 - w / 100, 2)}) ÷ ${num(w / 100, 2)}` })],
  };
}

function pointsCompute(v: CalcValues, t: Translate): CalcResult {
  const got = v.n("got");
  const total = v.n("total");
  if (!(total > 0) || !Number.isFinite(got)) return { error: msg("Enter the points you earned and the points possible.") };
  const pct = (got / total) * 100;
  return {
    primary: { label: msg("Score"), value: `${num(pct, 2)}%`, sub: t("Letter grade {grade} · {score}", { grade: letterGrade(pct), score: `${num(got, 2)} / ${num(total, 2)}` }) },
    items: [
      { label: msg("Points missed"), value: num(total - got, 2) },
      { label: msg("Points for 90%"), value: num(total * 0.9, 2) },
    ],
    table: {
      caption: msg("Grade scale for this test"),
      columns: [msg("Letter"), msg("From"), msg("Points needed")],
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
    label: msg("Final exam grade needed"),
    fields: [
      { key: "current", label: msg("Current grade"), kind: "number", default: 84, min: 0, step: 0.1, suffix: "%" },
      { key: "target", label: msg("Grade you want overall"), kind: "number", default: 90, min: 0, step: 0.1, suffix: "%" },
      { key: "weight", label: msg("Final exam weight"), kind: "number", default: 25, min: 0, max: 100, step: 1, suffix: "% of grade" },
    ],
    compute: finalCompute,
  },
  {
    id: "points",
    label: msg("Test score"),
    fields: [
      { key: "got", label: msg("Points earned"), kind: "number", default: 43, min: 0, step: 0.5 },
      { key: "total", label: msg("Points possible"), kind: "number", default: 50, min: 1, step: 0.5 },
    ],
    compute: pointsCompute,
  },
];

export default function GradeCalculator() {
  return <MultiCalc modes={MODES} />;
}
