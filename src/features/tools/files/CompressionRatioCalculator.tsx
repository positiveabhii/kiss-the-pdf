"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { FILE_SIZE_MULTIPLIERS, compressionStats } from "./archive-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import type { Translate } from "@/i18n/format";

const UNITS = [
  { value: "B", label: msg("Bytes") },
  { value: "KB", label: "KB" },
  { value: "MB", label: "MB" },
  { value: "GB", label: "GB" },
];

const FIELDS: CalcField[] = [
  { key: "orig", label: msg("Original size"), kind: "number", default: 100, min: 0.001 },
  { key: "origUnit", label: msg("Original unit"), kind: "select", default: "MB", options: UNITS },
  { key: "comp", label: msg("Compressed size"), kind: "number", default: 28, min: 0.001 },
  { key: "compUnit", label: msg("Compressed unit"), kind: "select", default: "MB", options: UNITS },
];

function compute(v: CalcValues, t: Translate): CalcResult {
  const orig = v.n("orig");
  const comp = v.n("comp");
  if (!(orig > 0 && comp > 0)) return { error: msg("Both original and compressed sizes must be positive.") };
  const origBytes = orig * FILE_SIZE_MULTIPLIERS[v.s("origUnit")];
  const compBytes = comp * FILE_SIZE_MULTIPLIERS[v.s("compUnit")];
  const stats = compressionStats(origBytes, compBytes);

  return {
    primary: {
      label: msg("Space saved"),
      value: `${stats.spaceSavedPct.toFixed(2)}%`,
      sub: t("Compression ratio {ratio} · Compressed is {pct}% of original", { ratio: stats.factorText, pct: stats.pctOfOriginal.toFixed(2) }),
    },
    items: [
      { label: msg("Compression ratio"), value: stats.factorText },
      { label: msg("Compressed % of original"), value: `${stats.pctOfOriginal.toFixed(2)}%` },
      { label: msg("Bytes saved"), value: `${Math.round(stats.spaceSavedBytes).toLocaleString("en-US")} B` },
    ],
  };
}

export default function CompressionRatioCalculator() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} />;
}
