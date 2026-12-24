"use client";

import { useMemo, useState } from "react";
import { Field, Notice, TextArea, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { ResultHero, StatGrid } from "@/features/tools/kit/ui";
import { num } from "@/features/tools/kit/format";
import { formatHMS, parseDuration, sumDurations } from "./time-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = `1:45:00
2h 15m
0:50
-0:20 (break)
3.5h`;

type Mode = "list" | "clock";

/** Add and subtract times (h:mm:ss), sum a list of durations, or add a duration to a time of day. */
export default function TimeCalculator({ mode: initialMode = "list" }: { mode?: Mode }) {
  const t = useT();
  const [mode, setMode] = useState<Mode>(initialMode === "clock" ? "clock" : "list");
  const [text, setText] = useState(SAMPLE);
  const [bare, setBare] = useState<"m" | "h">("m");
  const [clock, setClock] = useState("09:00:00");
  const [op, setOp] = useState<"add" | "sub">("add");
  const [dur, setDur] = useState("7:45");

  const list = useMemo(() => {
    // Allow trailing notes in brackets or after #.
    const cleaned = text
      .split(/\r?\n/)
      .map((l) => l.replace(/\(.*?\)|#.*$/g, "").trim())
      .join("\n");
    return sumDurations(cleaned, bare);
  }, [text, bare]);

  const clockResult = useMemo(() => {
    const m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(clock.trim());
    if (!m) return { error: msg("Pick a start time.") };
    const d = parseDuration(dur, bare);
    if (d === null) return { error: msg("Type a duration like 7:45, 2h 30m or 90 (minutes).") };
    const start = Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3] ?? 0);
    const total = start + (op === "add" ? d : -d);
    const dayShift = Math.floor(total / 86400);
    const rest = ((total % 86400) + 86400) % 86400;
    const p = (n: number) => String(n).padStart(2, "0");
    const h = Math.floor(rest / 3600);
    const label = `${p(h)}:${p(Math.floor((rest % 3600) / 60))}:${p(Math.round(rest % 60))}`;
    const twelve = `${h % 12 || 12}:${p(Math.floor((rest % 3600) / 60))} ${h < 12 ? "AM" : "PM"}`;
    return { label, twelve, dayShift, d };
  }, [clock, dur, op, bare]);

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="min-w-0 space-y-4 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
        <SegmentedControl
          size="sm"
          label={msg("Calculate")}
          value={mode}
          onChange={setMode}
          options={[
            { value: "list", label: msg("Add / subtract durations") },
            { value: "clock", label: msg("Time of day ± duration") },
          ]}
        />
        {mode === "list" ? (
          <Field label={msg("Durations, one per line (start a line with - to subtract)")} htmlFor="tc-list" hint={msg("Formats: 1:30:15, 1:30, 1h 30m, 2d 4h, 1.5h, 45 (bare numbers use the unit below). Notes in (brackets) are ignored.")}>
            <TextArea id="tc-list" rows={10} value={text} onChange={(e) => setText(e.target.value)} className="kp-scroll font-mono text-[13px]" />
          </Field>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={msg("Start time")} htmlFor="tc-clock">
              <TextInput id="tc-clock" type="time" step={1} value={clock} onChange={(e) => setClock(e.target.value)} className="font-mono" />
            </Field>
            <SegmentedControl
              size="sm"
              label={msg("Operation")}
              value={op}
              onChange={setOp}
              options={[
                { value: "add", label: msg("+ Add") },
                { value: "sub", label: msg("− Subtract") },
              ]}
            />
            <div className="sm:col-span-2">
              <Field label={msg("Duration")} htmlFor="tc-dur" hint={msg("e.g. 7:45, 8h 30m, 90 (minutes)")}>
                <TextInput id="tc-dur" value={dur} onChange={(e) => setDur(e.target.value)} className="font-mono" />
              </Field>
            </div>
          </div>
        )}
        <SegmentedControl
          size="sm"
          label={msg("Bare numbers mean")}
          value={bare}
          onChange={setBare}
          options={[
            { value: "m", label: msg("Minutes") },
            { value: "h", label: msg("Hours") },
          ]}
        />
      </div>

      <div className="min-w-0 space-y-3">
        {mode === "list" ? (
          <>
            <ResultHero label={list.count === 1 ? t("Total of 1 entry") : t("Total of {count} entries", { count: list.count })} value={formatHMS(list.total)} sub={`${formatHMS(list.total, { days: true })} · h:mm:ss`} />
            <StatGrid
              items={[
                { label: msg("Decimal hours"), value: num(list.total / 3600, 4) },
                { label: msg("Total minutes"), value: num(list.total / 60, 2) },
                { label: msg("Total seconds"), value: num(list.total, 0) },
                { label: msg("Average"), value: list.count ? formatHMS(list.total / list.count) : "—" },
              ]}
            />
            {list.invalid.length > 0 && <Notice tone="warning">{t("Skipped lines that aren\'t durations: {lines}", { lines: list.invalid.slice(0, 6).join("; ") })}</Notice>}
            <Notice>{t("Decimal hours are what most payroll and invoicing tools expect: 7:45 is 7.75 hours.")}</Notice>
          </>
        ) : "error" in clockResult ? (
          <Notice tone="warning">{t(clockResult.error ?? "")}</Notice>
        ) : (
          <>
            <ResultHero
              label={msg("Resulting time")}
              value={clockResult.label}
              sub={`${clockResult.twelve} · ${clockResult.dayShift ? (Math.abs(clockResult.dayShift) === 1 ? t("{days} day", { days: `${clockResult.dayShift > 0 ? "+" : ""}${clockResult.dayShift}` }) : t("{days} days", { days: `${clockResult.dayShift > 0 ? "+" : ""}${clockResult.dayShift}` })) : t("same day")}`}
            />
            <StatGrid
              items={[
                { label: msg("Duration"), value: formatHMS(clockResult.d) },
                { label: msg("Duration in hours"), value: num(clockResult.d / 3600, 4) },
              ]}
            />
          </>
        )}
      </div>
    </div>
  );
}
