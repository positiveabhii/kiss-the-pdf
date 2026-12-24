"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { estimateWebsiteBandwidth } from "./seo-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import type { Translate } from "@/i18n/format";

const FIELDS: CalcField[] = [
  { key: "views", label: msg("Monthly pageviews"), kind: "number", default: 250000, min: 1, step: 1000 },
  { key: "pageMb", label: msg("Average page weight (HTML + CSS + JS + images)"), kind: "number", default: 1.8, min: 0.01, step: 0.1, suffix: "MB" },
  { key: "redundancy", label: msg("Redundancy / bot & burst factor"), kind: "number", default: 1.2, min: 1, max: 5, step: 0.1, suffix: "×", hint: msg("1.2× accounts for crawlers, retries and spikes.") },
];

function compute(v: CalcValues, t: Translate): CalcResult {
  const views = v.n("views");
  const pageMb = v.n("pageMb");
  const redundancy = v.n("redundancy");
  if (!(views > 0 && pageMb > 0 && redundancy >= 1)) {
    return { error: msg("Enter positive monthly pageviews, page weight, and factor ≥ 1.") };
  }

  const r = estimateWebsiteBandwidth(views, pageMb, redundancy);
  return {
    primary: {
      label: msg("Monthly bandwidth transfer"),
      value: r.monthlyGb >= 1000 ? t("{value} TB / mo", { value: num(r.monthlyTb, 2) }) : t("{value} GB / mo", { value: num(r.monthlyGb, 2) }),
      sub: t("{daily} GB/day · Peak throughput ≈ {peak} Mbps", { daily: num(r.dailyGb, 2), peak: num(r.peakMbps, 2) }),
    },
    items: [
      { label: msg("Monthly transfer (GB)"), value: `${num(r.monthlyGb, 2)} GB` },
      { label: msg("Monthly transfer (TB)"), value: `${num(r.monthlyTb, 3)} TB` },
      { label: msg("Daily average"), value: t("{value} GB/day", { value: num(r.dailyGb, 2) }) },
      { label: msg("Sustained bitrate"), value: `${num(r.avgMbps, 3)} Mbps` },
      { label: msg("Estimated peak bitrate (2.5×)"), value: `${num(r.peakMbps, 3)} Mbps` },
    ],
  };
}

export default function BandwidthCalculator() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} />;
}
