"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { FILE_SIZE_MULTIPLIERS, compressionStats } from "./archive-core";

const UNITS = [
  { value: "B", label: "Bytes" },
  { value: "KB", label: "KB" },
  { value: "MB", label: "MB" },
  { value: "GB", label: "GB" },
];

const FIELDS: CalcField[] = [
  { key: "orig", label: "Original size", kind: "number", default: 100, min: 0.001 },
  { key: "origUnit", label: "Original unit", kind: "select", default: "MB", options: UNITS },
  { key: "comp", label: "Compressed size", kind: "number", default: 28, min: 0.001 },
  { key: "compUnit", label: "Compressed unit", kind: "select", default: "MB", options: UNITS },
];

function compute(v: CalcValues): CalcResult {
  const orig = v.n("orig");
  const comp = v.n("comp");
  if (!(orig > 0 && comp > 0)) return { error: "Both original and compressed sizes must be positive." };
  const origBytes = orig * FILE_SIZE_MULTIPLIERS[v.s("origUnit")];
  const compBytes = comp * FILE_SIZE_MULTIPLIERS[v.s("compUnit")];
  const stats = compressionStats(origBytes, compBytes);

  return {
    primary: {
      label: "Space saved",
      value: `${stats.spaceSavedPct.toFixed(2)}%`,
      sub: `Compression ratio ${stats.factorText} · Compressed is ${stats.pctOfOriginal.toFixed(2)}% of original`,
    },
    items: [
      { label: "Compression ratio", value: stats.factorText },
      { label: "Compressed % of original", value: `${stats.pctOfOriginal.toFixed(2)}%` },
      { label: "Bytes saved", value: `${Math.round(stats.spaceSavedBytes).toLocaleString("en-US")} B` },
    ],
  };
}

export default function CompressionRatioCalculator() {
  return <CalculatorTool fields={FIELDS} compute={compute} />;
}
