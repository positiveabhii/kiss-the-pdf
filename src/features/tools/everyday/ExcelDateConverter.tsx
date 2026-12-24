"use client";

import type { CalcField, CalcResult, CalcValues } from "@/features/tools/kit/CalculatorTool";
import { MultiCalc, type CalcMode } from "@/features/tools/utilities/MultiCalc";
import { dateToExcelSerial, excelSerialToDate } from "./date-extra";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";

const SYSTEM_FIELD: CalcField = {
  key: "system",
  label: msg("Excel date system"),
  kind: "segmented",
  default: "1900",
  options: [
    { value: "1900", label: msg("1900 (Windows / default)") },
    { value: "1904", label: msg("1904 (Legacy Mac)") },
  ],
};

function serialToDateCompute(v: CalcValues, t: Translate): CalcResult {
  const serial = v.n("serial");
  const system = (v.s("system") === "1904" ? "1904" : "1900") as "1900" | "1904";
  const res = excelSerialToDate(serial, system);
  return {
    primary: {
      label: t("Excel serial {serial} ({system} system)", { serial: String(serial), system }),
      value: res.isoDate,
      sub: `${res.weekday} · ${t("Timestamp: {time}", { time: res.isoDateTime })}`,
    },
    items: [
      { label: msg("ISO Date"), value: res.isoDate },
      { label: msg("Date & Time"), value: res.isoDateTime },
      { label: msg("Day of week"), value: res.weekday },
    ],
    notes: res.is1900BugDate
      ? [msg("Serial 60 in Excel's 1900 system is the intentional non-existent date 1900-02-29 kept for Lotus 1-2-3 backward compatibility.")]
      : [msg("Decimals represent fractional time of day (e.g. .5 = 12:00 PM noon).")],
  };
}

function dateToSerialCompute(v: CalcValues, t: Translate): CalcResult {
  const dateStr = v.s("date");
  const system = (v.s("system") === "1904" ? "1904" : "1900") as "1900" | "1904";
  const serial = dateToExcelSerial(dateStr, system);
  return {
    primary: {
      label: t("Excel serial number ({system} system)", { system }),
      value: Number.isInteger(serial) ? String(serial) : serial.toFixed(6),
      sub: t("Input: {value}", { value: dateStr }),
    },
    items: [
      { label: msg("Integer day serial"), value: String(Math.floor(serial)) },
      { label: msg("Exact serial with time"), value: serial.toFixed(6) },
    ],
  };
}

const MODES: (Omit<CalcMode, "compute"> & { compute: (v: CalcValues, t: Translate) => CalcResult })[] = [
  {
    id: "to-date",
    label: msg("Serial → Date"),
    fields: [
      { key: "serial", label: msg("Excel serial number"), kind: "number", default: 46022, min: 0, max: 2958465, step: 1 },
      SYSTEM_FIELD,
    ],
    compute: serialToDateCompute,
  },
  {
    id: "to-serial",
    label: msg("Date → Serial"),
    fields: [
      { key: "date", label: msg("Date (YYYY-MM-DD or YYYY-MM-DD HH:MM:SS)"), kind: "text", default: "2026-12-11" },
      SYSTEM_FIELD,
    ],
    compute: dateToSerialCompute,
  },
];

export default function ExcelDateConverter({ mode }: { mode?: string }) {
  const t = useT();
  return <MultiCalc modes={MODES.map((m) => ({ ...m, compute: (v: CalcValues) => m.compute(v, t) }))} initial={mode} />;
}
