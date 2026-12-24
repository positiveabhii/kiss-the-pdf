"use client";

import { useMemo, useState } from "react";
import { Field, Notice, Select, TextArea, TextInput } from "@/features/tools/core/ui";
import { Chip, DataTable, Panel, ResultHero, StatGrid } from "@/features/tools/kit/ui";
import { isoDate, num } from "@/features/tools/kit/format";
import { countWorkingDays, parseDateList, parseYMD, toUTCDate, WEEKENDS, ymdToString } from "./date-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const DAY_NAMES = [msg("Sun"), msg("Mon"), msg("Tue"), msg("Wed"), msg("Thu"), msg("Fri"), msg("Sat")];
const SAMPLE_HOLIDAYS = `# One date per line; anything after the date is a label
2026-01-26 Republic Day
2026-08-15 Independence Day
2026-10-02 Gandhi Jayanti
2026-12-25 Christmas`;

const fmt = (s: string) => new Intl.DateTimeFormat(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(toUTCDate(parseYMD(s)!));

/** Working (business) days between two dates, with any weekend pattern and a pasted holiday list. */
export default function WorkingDaysCalculator() {
  const t = useT();
  const [start, setStart] = useState(() => isoDate());
  const [end, setEnd] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    return isoDate(d);
  });
  const [preset, setPreset] = useState("sat-sun");
  const [weekend, setWeekend] = useState<number[]>(WEEKENDS["sat-sun"].days);
  const [holidayText, setHolidayText] = useState("");
  const [order, setOrder] = useState<"dmy" | "mdy">("dmy");

  const choosePreset = (k: string) => {
    setPreset(k);
    setWeekend(WEEKENDS[k].days);
  };
  const toggleDay = (d: number) => {
    setPreset("custom");
    setWeekend((w) => (w.includes(d) ? w.filter((x) => x !== d) : [...w, d]));
  };

  const holidays = useMemo(() => parseDateList(holidayText, order === "dmy"), [holidayText, order]);
  const result = useMemo(() => {
    const a = parseYMD(start);
    const b = parseYMD(end);
    if (!a || !b) return { error: msg("Pick a start and an end date.") };
    if (weekend.length === 7) return { error: msg("Every day is marked as a weekend. Untick at least one day.") };
    try {
      const r = countWorkingDays(a, b, { weekend: new Set(weekend), holidays: new Set(holidays.dates.map((h) => ymdToString(h.date))), alternateSaturdays: preset === "2nd-4th-sat" }, 5000);
      return { r };
    } catch (e) {
      return { error: e instanceof Error ? e.message : String(e) };
    }
  }, [start, end, weekend, holidays, preset]);

  const labelFor = new Map(holidays.dates.map((h) => [ymdToString(h.date), h.label]));

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="kp-scroll min-w-0 space-y-4 lg:max-h-[calc(100dvh-170px)] lg:overflow-auto lg:pr-1">
        <Panel title={msg("Dates and weekends")}>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Field label={msg("Start date")} htmlFor="wd-start">
                <TextInput id="wd-start" type="date" value={start} onChange={(e) => setStart(e.target.value)} className="font-mono" />
              </Field>
              <Field label={msg("End date")} htmlFor="wd-end">
                <TextInput id="wd-end" type="date" value={end} onChange={(e) => setEnd(e.target.value)} className="font-mono" />
              </Field>
            </div>
            <div>
              <span className="mb-1.5 block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t("Weekend")}</span>
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(WEEKENDS).map(([k, w]) => (
                  <Chip key={k} active={preset === k} onClick={() => choosePreset(k)}>
                    {t(w.label)}
                  </Chip>
                ))}
              </div>
              <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label={t("Weekend days")}>
                {DAY_NAMES.map((n, i) => (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={weekend.includes(i)}
                    onClick={() => toggleDay(i)}
                    className={`w-11 rounded-md border-2 border-ink py-1 text-xs font-bold ${weekend.includes(i) ? "bg-coral-soft text-ink" : "bg-white text-ink-soft"}`}
                  >
                    {t(n)}
                  </button>
                ))}
              </div>
              <p className="mt-1 text-[11px] text-ink-muted">{t("Highlighted days are non-working. “Sun + 2nd/4th Sat” follows Indian bank holidays.")}</p>
            </div>
          </div>
        </Panel>
        <Panel
          title={msg("Holidays (optional)")}
          actions={
            <button type="button" onClick={() => setHolidayText(SAMPLE_HOLIDAYS)} className="rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
              {t("Example")}
            </button>
          }
        >
          <TextArea id="wd-holidays" aria-label={t("Holiday dates, one per line")} rows={6} value={holidayText} onChange={(e) => setHolidayText(e.target.value)} placeholder={t("Paste dates, one per line:\n2026-12-25 Christmas\n1 Jan 2027\n26/01/2027")} className="kp-scroll font-mono text-[12.5px]" />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] text-ink-muted">
              {holidays.dates.length === 1 ? t("1 holiday read.") : t("{count} holidays read.", { count: holidays.dates.length })} {t("ISO (2026-12-25) and month names (25 Dec 2026) always work.")}
            </p>
            <div className="flex items-center gap-2">
              <label htmlFor="wd-order" className="text-[11px] font-semibold text-ink-soft">
                {t("Numeric dates are")}
              </label>
              <Select
                id="wd-order"
                value={order}
                onChange={setOrder}
                options={[
                  { value: "dmy", label: msg("DD/MM/YYYY") },
                  { value: "mdy", label: msg("MM/DD/YYYY") },
                ]}
              />
            </div>
          </div>
          {holidays.invalid.length > 0 && (
            <div className="mt-2">
              <Notice tone="warning">{t("Couldn't read: {lines}", { lines: `${holidays.invalid.slice(0, 5).join("; ")}${holidays.invalid.length > 5 ? "…" : ""}` })}</Notice>
            </div>
          )}
        </Panel>
      </div>

      <div className="min-w-0 space-y-3">
        {"error" in result ? (
          <Notice tone="warning">{t(result.error ?? "")}</Notice>
        ) : (
          <>
            <ResultHero label={msg("Working days")} value={num(result.r.workingDays, 0)} sub={t("{start} → {end}, both dates included", { start: fmt(start <= end ? start : end), end: fmt(start <= end ? end : start) })} />
            <StatGrid
              items={[
                { label: msg("Calendar days"), value: num(result.r.totalDays, 0) },
                { label: msg("Weekend days"), value: num(result.r.weekendDays, 0) },
                { label: msg("Holidays on working days"), value: num(result.r.holidaysOnWorkdays.length, 0) },
                { label: msg("Working weeks"), value: num(result.r.workingDays / Math.max(1, 7 - weekend.length), 1) },
              ]}
            />
            {result.r.list.length > 0 && (
              <DataTable
                caption={result.r.list.length < result.r.workingDays ? t("Working days (first {count})", { count: result.r.list.length }) : msg("Working days")}
                columns={["#", msg("Date"), msg("Day")]}
                rows={result.r.list.map((d, i) => [i + 1, ymdToString(d), t(DAY_NAMES[toUTCDate(d).getUTCDay()])])}
                csvName="working-days.csv"
                maxHeight="30vh"
              />
            )}
            {result.r.holidaysOnWorkdays.length > 0 && (
              <Notice>
                {t("Holidays skipped: {list}. Holidays that fall on a weekend are not counted twice.", { list: result.r.holidaysOnWorkdays.map((h) => `${fmt(h)}${labelFor.get(h) ? ` (${labelFor.get(h)})` : ""}`).join(", ") })}
              </Notice>
            )}
          </>
        )}
      </div>
    </div>
  );
}
