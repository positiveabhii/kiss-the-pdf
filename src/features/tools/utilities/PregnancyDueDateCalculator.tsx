"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { pregnancyTimeline } from "@/features/tools/business/finance/extra-formulas";
import type { Translate } from "@/i18n/format";
import { useCompute } from "./use-compute";
import { msg } from "@/i18n/msg";

function fmtDate(ymd: string): string {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(y, m - 1, d))
  );
}

/** Milestone names returned by pregnancyTimeline, listed here so they are translated. */
export const MILESTONE_LABELS = [
  msg("Estimated conception"),
  msg("First ultrasound / heartbeat check"),
  msg("End of 1st trimester"),
  msg("Anatomy ultrasound scan"),
  msg("Start of 3rd trimester"),
  msg("Full term begins"),
  msg("Estimated due date"),
];

const FIELDS: CalcField[] = [
  {
    key: "method",
    label: msg("Calculation method"),
    kind: "select",
    default: "lmp",
    options: [
      { value: "lmp", label: msg("First day of last period (LMP)") },
      { value: "conception", label: msg("Conception / ovulation date") },
      { value: "ivf3", label: msg("IVF 3-day embryo transfer") },
      { value: "ivf5", label: msg("IVF 5-day blastocyst transfer") },
      { value: "due", label: msg("Known due date (reverse timeline)") },
    ],
  },
  { key: "date", label: msg("Reference date"), kind: "date", default: "today" },
  { key: "cycle", label: msg("Average cycle length (LMP only)"), kind: "number", default: 28, min: 20, max: 45, step: 1, suffix: "days" },
];

function compute(v: CalcValues, t: Translate): CalcResult {
  const method = v.s("method") as "lmp" | "conception" | "ivf3" | "ivf5" | "due";
  const dateYmd = v.s("date");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateYmd)) return { error: msg("Pick a valid calendar date.") };
  const cycle = Math.floor(v.n("cycle"));
  if (method === "lmp" && !(cycle >= 20 && cycle <= 45)) return { error: msg("Cycle length must be between 20 and 45 days.") };

  const todayYmd = new Date().toISOString().slice(0, 10);
  const res = pregnancyTimeline(method, dateYmd, cycle, todayYmd);

  return {
    primary: {
      label: msg("Estimated due date (40 weeks)"),
      value: fmtDate(res.dueDate),
      sub: res.daysRemaining >= 0 ? t("{count} days remaining", { count: String(res.daysRemaining) }) : t("{count} days past estimated due date", { count: String(Math.abs(res.daysRemaining)) }),
    },
    items: [
      { label: msg("Current gestational age"), value: res.gestationalDays >= 0 ? t("{weeks} weeks, {days} days", { weeks: String(res.weeks), days: String(res.daysRemainder) }) : t("Before LMP equivalent") },
      { label: msg("Trimester"), value: res.trimester === 1 ? t("1st trimester") : res.trimester === 2 ? t("2nd trimester") : t("3rd trimester") },
      { label: msg("Estimated conception date"), value: fmtDate(res.conceptionEstimate) },
      { label: msg("Progress to 40 weeks"), value: `${res.progressPct.toFixed(1)}%` },
    ],
    table: {
      caption: msg("Estimated pregnancy milestones"),
      columns: [msg("Milestone"), msg("Gestational week"), msg("Date")],
      rows: res.milestones.map((m) => [t(m.label), t("Week {number}", { number: m.gestationalWeek.replace("Week ", "") }), fmtDate(m.date)]),
      csvName: "pregnancy-milestones.csv",
    },
    notes: [msg("Uses Naegele's clinical rule (280 days from adjusted LMP). Only ~4% of births happen on the exact due date; most fall between weeks 38 and 41.")],
  };
}

export default function PregnancyDueDateCalculator() {
  const translated = useCompute(compute);
  return <CalculatorTool fields={FIELDS} compute={translated} />;
}
