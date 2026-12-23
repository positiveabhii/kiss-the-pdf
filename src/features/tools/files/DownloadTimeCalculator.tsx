"use client";

import { CalculatorTool, type CalcField, type CalcResult, type CalcValues } from "@/features/tools/kit/CalculatorTool";
import { BANDWIDTH_BITS_PER_SEC, FILE_SIZE_MULTIPLIERS, downloadSeconds } from "./archive-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import type { Translate } from "@/i18n/format";

function fmtHumanSeconds(sec: number, t: Translate): string {
  if (!Number.isFinite(sec)) return "—";
  if (sec < 1) return `${Math.round(sec * 1000)} ms`;
  if (sec < 60) return t("{count} seconds", { count: sec.toFixed(1) });
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.round(sec % 60);
  const parts: string[] = [];
  if (d) parts.push(`${d}d`);
  if (h || d) parts.push(`${h}h`);
  if (m || h || d) parts.push(`${m}m`);
  parts.push(`${s}s`);
  return parts.join(" ");
}

const FIELDS: CalcField[] = [
  { key: "size", label: msg("File size"), kind: "number", default: 4.5, min: 0.001, step: 0.5 },
  {
    key: "sizeUnit",
    label: msg("Size unit"),
    kind: "select",
    default: "GB",
    options: [
      { value: "MB", label: "MB (10⁶ B)" },
      { value: "GB", label: "GB (10⁹ B)" },
      { value: "TB", label: "TB (10¹² B)" },
      { value: "MiB", label: "MiB (1024² B)" },
      { value: "GiB", label: "GiB (1024³ B)" },
    ],
  },
  { key: "speed", label: msg("Internet speed"), kind: "number", default: 100, min: 0.1, step: 5 },
  {
    key: "speedUnit",
    label: msg("Speed unit"),
    kind: "select",
    default: "Mbps",
    options: [
      { value: "Mbps", label: msg("Mbps (megabits/s)") },
      { value: "Gbps", label: msg("Gbps (gigabits/s)") },
      { value: "kbps", label: msg("kbps (kilobits/s)") },
      { value: "MBps", label: msg("MB/s (megabytes/s)") },
    ],
  },
  { key: "overhead", label: msg("Protocol overhead"), kind: "number", default: 5, min: 0, max: 50, step: 1, suffix: "%" },
];

function compute(v: CalcValues, t: Translate): CalcResult {
  const size = v.n("size");
  const sizeUnit = v.s("sizeUnit");
  const speed = v.n("speed");
  const speedUnit = v.s("speedUnit");
  const overhead = v.n("overhead") || 0;
  if (!(size > 0 && speed > 0)) return { error: msg("File size and internet speed must be positive.") };

  const bytes = size * FILE_SIZE_MULTIPLIERS[sizeUnit];
  const bitsPerSec = speed * BANDWIDTH_BITS_PER_SEC[speedUnit];
  const sec = downloadSeconds(bytes, bitsPerSec, overhead);
  const idealSec = downloadSeconds(bytes, bitsPerSec, 0);

  return {
    primary: {
      label: msg("Estimated download time"),
      value: fmtHumanSeconds(sec, t),
      sub: t("{overhead}% overhead included · Theoretical minimum: {time}", { overhead, time: fmtHumanSeconds(idealSec, t) }),
    },
    items: [
      { label: msg("Theoretical speed (MB/s)"), value: `${(bitsPerSec / 8 / 1e6).toFixed(2)} MB/s` },
      { label: msg("Effective throughput"), value: `${((bitsPerSec * (1 - overhead / 100)) / 8 / 1e6).toFixed(2)} MB/s` },
      { label: msg("Total data (gigabits)"), value: `${((bytes * 8) / 1e9).toFixed(2)} Gb` },
    ],
    table: {
      caption: msg("Time comparison across common internet plans"),
      columns: [msg("Connection speed"), msg("Estimated time")],
      rows: [
        [t("10 Mbps (Basic DSL)"), fmtHumanSeconds(downloadSeconds(bytes, 10e6, overhead), t)],
        [t("50 Mbps (Standard broadband)"), fmtHumanSeconds(downloadSeconds(bytes, 50e6, overhead), t)],
        [t("100 Mbps (Fiber / 5G)"), fmtHumanSeconds(downloadSeconds(bytes, 100e6, overhead), t)],
        [t("300 Mbps (Fast cable)"), fmtHumanSeconds(downloadSeconds(bytes, 300e6, overhead), t)],
        [t("1 Gbps (Gigabit fiber)"), fmtHumanSeconds(downloadSeconds(bytes, 1000e6, overhead), t)],
      ],
    },
  };
}

export default function DownloadTimeCalculator() {
  const t = useT();
  return <CalculatorTool fields={FIELDS} compute={(v) => compute(v, t)} />;
}
