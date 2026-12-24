"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowUp, Clock, X } from "lucide-react";
import { Notice, TextInput } from "@/features/tools/core/ui";
import { CopyButton, Panel } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { parseYMD, ymdToString } from "./date-core";
import { Label, ZonePicker, localZone } from "./shared";
import { wallTime, zoneAbbr, zoneLabel, zonedToEpoch, zoneOffset, zoneTag } from "./tz-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

type Row = { zone: string; label: string };

const STORE_KEY = "kp-tz-converter-zones";
const DEFAULTS = ["UTC", "America/New_York", "Europe/London", "Asia/Kolkata", "Asia/Tokyo"];

function loadRows(home: string): Row[] {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const list = JSON.parse(raw) as Row[];
      if (Array.isArray(list) && list.every((r) => typeof r.zone === "string")) return list;
    }
  } catch {
    /* ignore */
  }
  return DEFAULTS.filter((z) => z !== home).map((z) => ({ zone: z, label: zoneLabel(z) }));
}

const p2 = (n: number) => String(n).padStart(2, "0");

/** Next offset change (DST start/end) within a year, to the minute. */
export function nextTransition(fromMs: number, zone: string): { at: number; from: number; to: number } | null {
  const start = zoneOffset(fromMs, zone);
  let lo = fromMs;
  let hi = 0;
  for (let d = 1; d <= 370; d++) {
    const t = fromMs + d * 86_400_000;
    if (zoneOffset(t, zone) !== start) {
      hi = t;
      lo = t - 86_400_000;
      break;
    }
  }
  if (!hi) return null;
  while (hi - lo > 60_000) {
    const mid = Math.floor((lo + hi) / 2);
    if (zoneOffset(mid, zone) === start) lo = mid;
    else hi = mid;
  }
  return { at: hi, from: start, to: zoneOffset(hi, zone) };
}

function hourTone(h: number): string {
  if (h >= 9 && h < 17) return "bg-mint";
  if ((h >= 7 && h < 9) || (h >= 17 && h < 22)) return "bg-butter-soft";
  return "bg-stone-soft";
}

/** Convert a time between any IANA time zones, DST-correct, with a meeting planner. */
export default function TimeZoneConverter() {
  const t = useT();
  const [home] = useState(() => localZone());
  const [source, setSource] = useState<Row>(() => ({ zone: home, label: zoneLabel(home) }));
  const [date, setDate] = useState(() => {
    const w = wallTime(Date.now(), home);
    return `${w.year}-${p2(w.month)}-${p2(w.day)}`;
  });
  const [time, setTime] = useState(() => {
    const w = wallTime(Date.now(), home);
    return `${p2(w.hour)}:${p2(w.minute)}`;
  });
  const [rows, setRows] = useState<Row[]>(() => loadRows(home));
  const [h12, setH12] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(rows));
    } catch {
      /* ignore */
    }
  }, [rows]);

  const ymd = parseYMD(date);
  const [hh, mm] = time.split(":").map(Number);
  const resolved = useMemo(() => (ymd && Number.isFinite(hh) && Number.isFinite(mm) ? zonedToEpoch(ymd.y, ymd.m, ymd.d, hh, mm, source.zone) : null), [ymd, hh, mm, source.zone]);
  const epoch = resolved?.epochMs ?? null;

  const fmtTime = (ms: number, zone: string) =>
    new Intl.DateTimeFormat(undefined, { timeZone: zone, hour: "numeric", minute: "2-digit", hour12: h12 }).format(new Date(ms));
  const fmtDate = (ms: number, zone: string) => new Intl.DateTimeFormat(undefined, { timeZone: zone, weekday: "short", day: "numeric", month: "short" }).format(new Date(ms));

  const setNow = () => {
    const w = wallTime(Date.now(), source.zone);
    setDate(`${w.year}-${p2(w.month)}-${p2(w.day)}`);
    setTime(`${p2(w.hour)}:${p2(w.minute)}`);
  };

  const makeSource = (r: Row) => {
    if (epoch === null) return;
    const w = wallTime(epoch, r.zone);
    setRows((list) => [source, ...list.filter((x) => x.zone !== r.zone || x.label !== r.label)]);
    setSource(r);
    setDate(`${w.year}-${p2(w.month)}-${p2(w.day)}`);
    setTime(`${p2(w.hour)}:${p2(w.minute)}`);
  };

  const sourceOffset = epoch !== null ? zoneOffset(epoch, source.zone) : 0;
  const all = [source, ...rows];

  const summary =
    epoch === null
      ? ""
      : all.map((r) => `${r.label}: ${fmtDate(epoch, r.zone)}, ${fmtTime(epoch, r.zone)} ${zoneAbbr(epoch, r.zone)}`).join("\n");

  // Meeting planner: 24 one-hour slots starting at local midnight of the chosen source date.
  const slots = useMemo(() => {
    if (!ymd) return [];
    const base = zonedToEpoch(ymd.y, ymd.m, ymd.d, 0, 0, source.zone).epochMs;
    return Array.from({ length: 24 }, (_, i) => base + i * 3_600_000);
  }, [ymd, source.zone]);
  const selectedSlot = epoch === null ? -1 : slots.findIndex((s) => epoch >= s && epoch < s + 3_600_000);

  const pickSlot = (ms: number) => {
    const w = wallTime(ms, source.zone);
    setDate(`${w.year}-${p2(w.month)}-${p2(w.day)}`);
    setTime(`${p2(w.hour)}:${p2(w.minute)}`);
  };

  return (
    <div className="w-full space-y-4 text-left">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <Panel title={msg("Convert from")}>
          <div className="space-y-3">
            <div className="rounded-lg border-2 border-ink bg-butter-soft px-3 py-2">
              <p className="font-display text-lg font-extrabold text-ink">{source.label}</p>
              <p className="font-mono text-[11px] text-ink-soft">
                {source.zone}
                {epoch !== null && ` · ${zoneTag(epoch, source.zone)}`}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label htmlFor="tz-date">{t("Date")}</Label>
                <TextInput id="tz-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="font-mono" />
              </div>
              <div>
                <Label htmlFor="tz-time">{t("Time")}</Label>
                <TextInput id="tz-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} className="font-mono" />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={setNow} className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-white px-3 py-1.5 text-xs font-bold text-ink shadow-chunky-sm hover:bg-butter-soft">
                <Clock size={13} />{" "}{t("Now")}
              </button>
              <button type="button" onClick={() => setH12((v) => !v)} aria-pressed={h12} className="rounded-lg border-2 border-ink bg-white px-3 py-1.5 text-xs font-bold text-ink shadow-chunky-sm hover:bg-butter-soft">
                {h12 ? t("12-hour clock") : t("24-hour clock")}
              </button>
            </div>
            <div>
              <Label htmlFor="tz-source">{t("Change source zone")}</Label>
              <ZonePicker id="tz-source" placeholder={msg("City, country, PST, IST…")} onPick={(zone, label) => setSource({ zone, label })} />
            </div>
            {resolved?.gap && <Notice tone="warning">{t("That time doesn't exist in {zone}: clocks jump forward for daylight saving. Showing the moment just after the change.", { zone: source.label })}</Notice>}
            {resolved?.ambiguous && <Notice tone="warning">{t("That time happens twice in {zone} because clocks go back. Showing the first occurrence.", { zone: source.label })}</Notice>}
          </div>
        </Panel>

        <Panel title={t("Converted · {count} zones", { count: rows.length })} bodyClassName="p-0" actions={<CopyButton text={summary} label={msg("Copy all")} />}>
          <ul className="kp-scroll max-h-[min(46vh,420px)] divide-y-2 divide-ink/10 overflow-auto">
            {epoch !== null &&
              rows.map((r) => {
                const off = zoneOffset(epoch, r.zone);
                const diff = (off - sourceOffset) / 60;
                const change = nextTransition(epoch, r.zone);
                const wt = wallTime(epoch, r.zone);
                const ws = wallTime(epoch, source.zone);
                const dayShift = Math.round((Date.UTC(wt.year, wt.month - 1, wt.day) - Date.UTC(ws.year, ws.month - 1, ws.day)) / 86_400_000);
                return (
                  <li key={`${r.zone}-${r.label}`} className="group flex items-center gap-3 px-3 py-2">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold text-ink">{r.label}</p>
                      <p className="truncate font-mono text-[10.5px] text-ink-muted">
                        {zoneTag(epoch, r.zone)}
                        {change ? ` · ${change.to > change.from ? t("clocks forward") : t("clocks back")} ${new Intl.DateTimeFormat(undefined, { timeZone: r.zone, day: "numeric", month: "short" }).format(new Date(change.at))}` : ""}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-display text-xl font-extrabold leading-tight text-ink">
                        {fmtTime(epoch, r.zone)}
                        {dayShift !== 0 && <sup className="ml-0.5 rounded bg-coral-soft px-1 font-mono text-[10px] text-ink">{dayShift > 0 ? `+${dayShift}` : dayShift}d</sup>}
                      </p>
                      <p className="font-mono text-[10.5px] text-ink-soft">
                        {fmtDate(epoch, r.zone)} · {diff === 0 ? t("same time") : `${diff > 0 ? "+" : "−"}${Math.abs(diff)}h`}
                      </p>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <button type="button" aria-label={t("Use {name} as the source", { name: r.label })} title={t("Convert from here")} onClick={() => makeSource(r)} className="rounded p-1 text-ink-muted hover:bg-butter-soft hover:text-ink">
                        <ArrowUp size={14} />
                      </button>
                      <button type="button" aria-label={t("Remove {name}", { name: r.label })} onClick={() => setRows((l) => l.filter((x) => x !== r))} className="rounded p-1 text-ink-muted hover:bg-coral-soft hover:text-ink">
                        <X size={14} />
                      </button>
                    </div>
                  </li>
                );
              })}
            {epoch === null && <li className="p-3 text-sm text-ink-muted">{t("Pick a date and time.")}</li>}
          </ul>
          <div className="border-t-2 border-ink p-2">
            <ZonePicker id="tz-add" onPick={(zone, label) => setRows((l) => (l.some((x) => x.zone === zone && x.label === label) ? l : [...l, { zone, label }]))} />
          </div>
        </Panel>
      </div>

      {slots.length > 0 && (
        <Panel title={t("Meeting planner · {date}", { date: ymd ? ymdToString(ymd) : "" })} bodyClassName="p-0">
          <div className="kp-scroll overflow-x-auto p-2">
            <table className="w-full min-w-[760px] border-separate border-spacing-0 text-center font-mono text-[10.5px]">
              <tbody>
                {all.map((r, ri) => (
                  <tr key={`${r.zone}-${r.label}-${ri}`}>
                    <th scope="row" className="sticky left-0 z-10 w-28 bg-white pr-2 text-left font-display text-[11px] font-bold text-ink">
                      <span className="block max-w-28 truncate">{r.label}</span>
                    </th>
                    {slots.map((s, i) => {
                      const w = wallTime(s, r.zone);
                      const label = w.minute ? `${w.hour}:${p2(w.minute)}` : String(w.hour);
                      const newDay = w.hour === 0 && w.minute < 60;
                      return (
                        <td key={s} className="p-[1px]">
                          <button
                            type="button"
                            onClick={() => pickSlot(s)}
                            aria-label={`${r.label} ${label}:00`}
                            className={cn(
                              "h-7 w-full min-w-[26px] rounded-sm border border-ink/20 text-ink hover:border-ink",
                              hourTone(w.hour),
                              i === selectedSlot && "outline outline-2 outline-violet",
                              newDay && "font-bold"
                            )}
                          >
                            {newDay ? new Intl.DateTimeFormat(undefined, { timeZone: r.zone, month: "short", day: "numeric" }).format(new Date(s)).replace(" ", " ") : label}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 flex flex-wrap items-center gap-3 px-1 text-[11px] text-ink-soft">
              <span className="inline-flex items-center gap-1"><span className="h-3 w-3 rounded-sm border border-ink bg-mint" />{" "}{t("9:00–17:00 working hours")}</span>
              <span className="inline-flex items-center gap-1"><span className="h-3 w-3 rounded-sm border border-ink bg-butter-soft" />{" "}{t("early / evening")}</span>
              <span className="inline-flex items-center gap-1"><span className="h-3 w-3 rounded-sm border border-ink bg-stone-soft" />{" "}{t("night")}</span>
              <span>{t("Click any hour to convert it.")}</span>
            </p>
          </div>
        </Panel>
      )}
    </div>
  );
}
