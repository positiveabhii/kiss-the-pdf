"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { pregnancyTimeline } from "@/features/tools/business/finance/extra-formulas";

function fmtDate(ymd: string): string {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(y, m - 1, d))
  );
}

const FIELDS: CalcField[] = [
  {
    key: "method",
    label: "Calculation method",
    kind: "select",
    default: "lmp",
    options: [
      { value: "lmp", label: "First day of last period (LMP)" },
      { value: "conception", label: "Conception / ovulation date" },
      { value: "ivf3", label: "IVF 3-day embryo transfer" },
      { value: "ivf5", label: "IVF 5-day blastocyst transfer" },
      { value: "due", label: "Known due date (reverse timeline)" },
    ],
  },
  { key: "date", label: "Reference date", kind: "date", default: "today" },
  { key: "cycle", label: "Average cycle length (LMP only)", kind: "number", default: 28, min: 20, max: 45, step: 1, suffix: "days" },
];

function compute(v: CalcValues): CalcResult {
  const method = v.s("method") as "lmp" | "conception" | "ivf3" | "ivf5" | "due";
  const dateYmd = v.s("date");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateYmd)) return { error: "Pick a valid calendar date." };
  const cycle = Math.floor(v.n("cycle"));
  if (method === "lmp" && !(cycle >= 20 && cycle <= 45)) return { error: "Cycle length must be between 20 and 45 days." };

  const todayYmd = new Date().toISOString().slice(0, 10);
  const res = pregnancyTimeline(method, dateYmd, cycle, todayYmd);

  return {
    primary: {
      label: "Estimated due date (40 weeks)",
      value: fmtDate(res.dueDate),
      sub: res.daysRemaining >= 0 ? `${res.daysRemaining} days remaining` : `${Math.abs(res.daysRemaining)} days past estimated due date`,
    },
    items: [
      { label: "Current gestational age", value: res.gestationalDays >= 0 ? `${res.weeks} weeks, ${res.daysRemainder} days` : "Before LMP equivalent" },
      { label: "Trimester", value: `${res.trimester}${res.trimester === 1 ? "st" : res.trimester === 2 ? "nd" : "rd"} trimester` },
      { label: "Estimated conception date", value: fmtDate(res.conceptionEstimate) },
      { label: "Progress to 40 weeks", value: `${res.progressPct.toFixed(1)}%` },
    ],
    table: {
      caption: "Estimated pregnancy milestones",
      columns: ["Milestone", "Gestational week", "Date"],
      rows: res.milestones.map((m) => [m.label, m.gestationalWeek, fmtDate(m.date)]),
      csvName: "pregnancy-milestones.csv",
    },
    notes: ["Uses Naegele's clinical rule (280 days from adjusted LMP). Only ~4% of births happen on the exact due date; most fall between weeks 38 and 41."],
  };
}

export default function PregnancyDueDateCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
