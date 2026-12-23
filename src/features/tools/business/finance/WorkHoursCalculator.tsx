"use client";

import { useMemo, useState } from "react";
import { NumberInput, SecondaryButton, Select, TextInput } from "@/features/tools/core/ui";
import { CopyButton, Panel, ResultHero, StatGrid } from "@/features/tools/kit/ui";
import { CURRENCIES, money } from "@/features/tools/kit/format";
import { workWeekSummary, type WorkDayEntry } from "./extra-formulas";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";

const DEFAULT_DAYS: WorkDayEntry[] = [
  { label: msg("Mon"), start: "09:00", end: "17:30", breakMinutes: 30 },
  { label: msg("Tue"), start: "09:00", end: "17:30", breakMinutes: 30 },
  { label: msg("Wed"), start: "09:00", end: "17:30", breakMinutes: 30 },
  { label: msg("Thu"), start: "09:00", end: "17:30", breakMinutes: 30 },
  { label: msg("Fri"), start: "09:00", end: "17:30", breakMinutes: 30 },
  { label: msg("Sat"), start: "00:00", end: "00:00", breakMinutes: 0 },
  { label: msg("Sun"), start: "00:00", end: "00:00", breakMinutes: 0 },
];

function fmtHM(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return `${h}h ${String(m).padStart(2, "0")}m`;
}

export default function WorkHoursCalculator() {
  const t = useT();
  const [days, setDays] = useState<WorkDayEntry[]>(DEFAULT_DAYS);
  const [currency, setCurrency] = useState("USD");
  const [hourlyRate, setHourlyRate] = useState(25);
  const [otThreshold, setOtThreshold] = useState(40);
  const [otMultiplier, setOtMultiplier] = useState(1.5);

  const summary = useMemo(
    () => workWeekSummary(days, Math.max(0, hourlyRate), Math.max(0, otThreshold), Math.max(1, otMultiplier)),
    [days, hourlyRate, otThreshold, otMultiplier]
  );

  const updateDay = (idx: number, patch: Partial<WorkDayEntry>) => {
    setDays((prev) => prev.map((d, i) => (i === idx ? { ...d, ...patch } : d)));
  };

  const tsvReport = days
    .map((d, i) => `${t(d.label)}\t${d.start}-${d.end}\t${t("{minutes}m break", { minutes: d.breakMinutes })}\t${fmtHM(summary.perDayMinutes[i])}`)
    .concat([`${t("Total")}\t${fmtHM(summary.totalMinutes)} (${t("{hours} hrs", { hours: summary.totalHours.toFixed(2) })})\t${money(summary.grossPay, currency)}`])
    .join("\n");

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
      <Panel
        title={msg("Weekly timesheet")}
        actions={
          <div className="flex gap-2">
            <SecondaryButton onClick={() => setDays(DEFAULT_DAYS)}>{t("Reset 9–5")}</SecondaryButton>
            <SecondaryButton
              onClick={() =>
                setDays((prev) => prev.map((d) => ({ ...d, start: "00:00", end: "00:00", breakMinutes: 0 })))
              }
            >
              {t("Clear")}
            </SecondaryButton>
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b-2 border-ink font-mono text-[11px] uppercase text-ink-muted">
                <th className="py-2 pr-2">{t("Day")}</th>
                <th className="py-2 pr-2">{t("Start")}</th>
                <th className="py-2 pr-2">{t("End")}</th>
                <th className="py-2 pr-2">{t("Break (min)")}</th>
                <th className="py-2 text-right">{t("Net hours")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {days.map((d, idx) => (
                <tr key={d.label}>
                  <td className="py-2 pr-2 font-display font-bold text-ink">{t(d.label)}</td>
                  <td className="py-2 pr-2">
                    <TextInput
                      type="time"
                      value={d.start}
                      onChange={(e) => updateDay(idx, { start: e.target.value })}
                      className="w-32"
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <TextInput
                      type="time"
                      value={d.end}
                      onChange={(e) => updateDay(idx, { end: e.target.value })}
                      className="w-32"
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <NumberInput
                      min={0}
                      max={300}
                      value={d.breakMinutes}
                      onChange={(val) => updateDay(idx, { breakMinutes: Math.max(0, val || 0) })}
                    />
                  </td>
                  <td className="py-2 text-right font-mono font-bold tabular-nums text-ink">
                    {fmtHM(summary.perDayMinutes[idx])}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 grid gap-3 border-t-2 border-ink/10 pt-4 sm:grid-cols-4">
          <label className="text-xs font-bold text-ink-soft">
            {t("Currency")}
            <Select
              value={currency}
              onChange={setCurrency}
              options={Object.entries(CURRENCIES).map(([k, sym]) => ({ value: k, label: `${sym} (${k})` }))}
            />
          </label>
          <label className="text-xs font-bold text-ink-soft">
            {t("Hourly rate")}
            <NumberInput min={0} step={0.5} value={hourlyRate} onChange={(val) => setHourlyRate(Math.max(0, val || 0))} />
          </label>
          <label className="text-xs font-bold text-ink-soft">
            {t("OT after (hrs/wk)")}
            <NumberInput min={0} step={1} value={otThreshold} onChange={(val) => setOtThreshold(Math.max(0, val || 0))} />
          </label>
          <label className="text-xs font-bold text-ink-soft">
            {t("OT multiplier")}
            <NumberInput min={1} step={0.1} value={otMultiplier} onChange={(val) => setOtMultiplier(Math.max(1, val || 1))} />
          </label>
        </div>
      </Panel>

      <div className="space-y-3">
        <ResultHero
          label={msg("Total weekly hours")}
          value={fmtHM(summary.totalMinutes)}
          sub={t("{hours} decimal hours", { hours: summary.totalHours.toFixed(2) })}
        />
        <div className="flex justify-end">
          <CopyButton text={tsvReport} label={msg("Copy timesheet")} />
        </div>
        <StatGrid
          columns={2}
          items={[
            { label: msg("Estimated gross pay"), value: money(summary.grossPay, currency) },
            { label: msg("Regular hours"), value: t("{hours} hrs", { hours: summary.regularHours.toFixed(2) }) },
            { label: msg("Overtime hours"), value: t("{hours} hrs", { hours: summary.overtimeHours.toFixed(2) }) },
            { label: msg("Overtime pay"), value: money(summary.overtimeHours * hourlyRate * otMultiplier, currency) },
          ]}
        />
      </div>
    </div>
  );
}
