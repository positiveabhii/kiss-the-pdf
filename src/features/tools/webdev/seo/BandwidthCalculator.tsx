"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { num } from "@/features/tools/kit/format";
import { estimateWebsiteBandwidth } from "./seo-core";

const FIELDS: CalcField[] = [
  { key: "views", label: "Monthly pageviews", kind: "number", default: 250000, min: 1, step: 1000 },
  { key: "pageMb", label: "Average page weight (HTML + CSS + JS + images)", kind: "number", default: 1.8, min: 0.01, step: 0.1, suffix: "MB" },
  { key: "redundancy", label: "Redundancy / bot & burst factor", kind: "number", default: 1.2, min: 1, max: 5, step: 0.1, suffix: "×", hint: "1.2× accounts for crawlers, retries and spikes." },
];

function compute(v: CalcValues): CalcResult {
  const views = v.n("views");
  const pageMb = v.n("pageMb");
  const redundancy = v.n("redundancy");
  if (!(views > 0 && pageMb > 0 && redundancy >= 1)) {
    return { error: "Enter positive monthly pageviews, page weight, and factor ≥ 1." };
  }

  const r = estimateWebsiteBandwidth(views, pageMb, redundancy);
  return {
    primary: {
      label: "Monthly bandwidth transfer",
      value: r.monthlyGb >= 1000 ? `${num(r.monthlyTb, 2)} TB / mo` : `${num(r.monthlyGb, 2)} GB / mo`,
      sub: `${num(r.dailyGb, 2)} GB/day · Peak throughput ≈ ${num(r.peakMbps, 2)} Mbps`,
    },
    items: [
      { label: "Monthly transfer (GB)", value: `${num(r.monthlyGb, 2)} GB` },
      { label: "Monthly transfer (TB)", value: `${num(r.monthlyTb, 3)} TB` },
      { label: "Daily average", value: `${num(r.dailyGb, 2)} GB/day` },
      { label: "Sustained bitrate", value: `${num(r.avgMbps, 3)} Mbps` },
      { label: "Estimated peak bitrate (2.5×)", value: `${num(r.peakMbps, 3)} Mbps` },
    ],
  };
}

export default function BandwidthCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
