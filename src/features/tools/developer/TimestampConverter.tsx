"use client";

import { useEffect, useMemo, useState } from "react";
import { Clock } from "lucide-react";
import { Field, Notice, Select, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, Panel, StatGrid } from "@/features/tools/kit/ui";
import { relative } from "./jwt-core";
import { dayOfYear, formatOffset, humanInZone, isLeap, isoInZone, isoWeek, parseTime, rfc2822, timeZones, wallClock, zonedToUtc, type EpochUnit } from "./time-core";
import { useLocale, useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";
import { LOCALE_INFO } from "@/i18n/locales";
import { msg } from "@/i18n/msg";
import { errorText } from "./ui-error";

const pad = (n: number) => String(n).padStart(2, "0");

function useClock() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 250);
    return () => clearInterval(timer);
  }, []);
  return now;
}

function LiveEpoch({ now }: { now: number | null }) {
  const t = useT();
  const s = now === null ? "" : String(Math.floor(now / 1000));
  const ms = now === null ? "" : String(now);
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border-2 border-ink bg-butter px-4 py-3 shadow-chunky-sm">
      <span className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-ink">
        <Clock size={14} aria-hidden="true" /> {t("Current Unix time")}
      </span>
      <span className="flex items-center gap-1.5">
        <span className="font-display text-[clamp(1.3rem,3vw,1.9rem)] font-extrabold tabular-nums leading-none text-ink">{s || "…"}</span>
        <span className="text-xs font-bold text-ink-soft">s</span>
        <CopyButton text={() => String(Math.floor(Date.now() / 1000))} size="icon" label={msg("Copy current seconds")} />
      </span>
      <span className="flex items-center gap-1.5">
        <span className="font-mono text-[15px] font-bold tabular-nums text-ink">{ms || "…"}</span>
        <span className="text-xs font-bold text-ink-soft">ms</span>
        <CopyButton text={() => String(Date.now())} size="icon" label={msg("Copy current milliseconds")} />
      </span>
    </div>
  );
}

/** "Unix time in seconds (detected from length), before 1970", translated piece by piece. */
function detectedText([first, ...rest]: string[], t: Translate): string {
  const note = rest.find((p) => p === "detected from length");
  return `${t(first)}${note ? ` (${t(note)})` : ""}${rest.filter((p) => p !== note).map((p) => `, ${t(p)}`).join("")}`;
}

/** Unix epoch ⇄ ISO 8601 / RFC 2822 / local time in any IANA zone. */
export default function TimestampConverter() {
  const t = useT();
  const locale = useLocale();
  const localeTag = LOCALE_INFO[locale].tag;
  const now = useClock();
  const [zones, setZones] = useState<string[]>(["UTC"]);
  const [zone, setZone] = useState("UTC");
  const [input, setInput] = useState("");
  const [unit, setUnit] = useState<EpochUnit>("auto");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [zone2, setZone2] = useState("UTC");

  // Zone list and the visitor's zone are only known in the browser.
  useEffect(() => {
    const local = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    const all = timeZones();
    const started = Date.now();
    const w = wallClock(started, local);
    /* eslint-disable react-hooks/set-state-in-effect -- browser-only values, set once after hydration */
    setZones(all.includes(local) ? all : [local, ...all]);
    setZone(local);
    setZone2(local);
    setInput(String(Math.floor(started / 1000)));
    setDate(`${w.y}-${pad(w.mo)}-${pad(w.d)}`);
    setTime(`${pad(w.h)}:${pad(w.mi)}:${pad(w.s)}`);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const zoneOptions = useMemo(() => zones.map((z) => ({ value: z, label: z.replace(/_/g, " ") })), [zones]);

  const result = useMemo(() => {
    if (!input.trim()) return null;
    try {
      const p = parseTime(input, unit);
      return { p };
    } catch (e) {
      return { error: errorText(e, t) };
    }
  }, [input, unit, t]);

  const reverse = useMemo(() => {
    const dm = /^(-?\d{1,6})-(\d{2})-(\d{2})$/.exec(date);
    const tm = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(time || "00:00");
    if (!dm || !tm) return null;
    return zonedToUtc(+dm[1], +dm[2], +dm[3], +tm[1], +tm[2], +(tm[3] ?? 0), zone2);
  }, [date, time, zone2]);

  const ms = result && "p" in result && result.p ? result.p.ms : null;
  const items = (() => {
    if (ms === null) return [];
    const w = wallClock(ms, zone);
    const wk = isoWeek(w.y, w.mo, w.d);
    return [
      { label: msg("Unix seconds"), value: String(Math.floor(ms / 1000)) },
      { label: msg("Unix milliseconds"), value: String(Math.floor(ms)) },
      { label: msg("ISO 8601 (UTC)"), value: isoInZone(ms, "UTC") },
      { label: t("ISO 8601 ({zone})", { zone: zone.replace(/_/g, " ") }), value: isoInZone(ms, zone) },
      { label: "RFC 2822", value: rfc2822(ms, zone) },
      { label: msg("Readable"), value: humanInZone(ms, zone, locale === "en" ? "en-GB" : localeTag) },
      { label: msg("Relative"), value: now === null ? "…" : relative(ms, now, localeTag), copy: false },
      {
        label: msg("Calendar"),
        value:
          wk.year !== w.y
            ? t("Day {day} · Week {week} of {year}", { day: String(dayOfYear(w.y, w.mo, w.d)), week: String(wk.week), year: String(wk.year) })
            : t("Day {day} · Week {week}", { day: String(dayOfYear(w.y, w.mo, w.d)), week: String(wk.week) }),
        hint: isLeap(w.y) ? t("UTC{offset} · leap year", { offset: formatOffset(w.off) }) : `UTC${formatOffset(w.off)}`,
        copy: false,
      },
    ];
  })();

  return (
    <div className="w-full space-y-4 text-left">
      <LiveEpoch now={now} />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <Panel title={msg("Timestamp to date")}>
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
              <Field label={msg("Unix timestamp or date")} htmlFor="ts-input" hint={result && "p" in result && result.p ? t("Read as: {kind}", { kind: detectedText(result.p.parts, t) }) : msg("Seconds, ms, µs or ns since 1970, ISO 8601 or RFC 2822. Type now for the current time.")}>
                <div className="flex gap-2">
                  <TextInput id="ts-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="1700000000" className="font-mono" spellCheck={false} />
                  <button type="button" onClick={() => setInput(String(Math.floor(Date.now() / 1000)))} className="shrink-0 rounded-lg border-2 border-ink bg-white px-3 text-xs font-bold text-ink shadow-chunky-sm hover:bg-butter-soft">
                    {t("Now")}
                  </button>
                </div>
              </Field>
              <Field label={msg("Time zone")} htmlFor="ts-zone">
                <Select id="ts-zone" value={zone} onChange={setZone} options={zoneOptions} />
              </Field>
            </div>
            <SegmentedControl
              label={msg("Unit")}
              size="sm"
              value={unit}
              onChange={setUnit}
              options={[
                { value: "auto", label: msg("Auto") },
                { value: "s", label: msg("Seconds") },
                { value: "ms", label: msg("Milliseconds") },
                { value: "us", label: msg("Microseconds") },
                { value: "ns", label: msg("Nanoseconds") },
              ]}
            />
            {result && "error" in result && result.error && <Notice tone="error">{result.error}</Notice>}
            {items.length > 0 && (
              <div className="kp-scroll max-h-[calc(100dvh-420px)] min-h-[200px] overflow-auto pr-1">
                <StatGrid columns={2} items={items} />
              </div>
            )}
          </div>
        </Panel>

        <Panel title={msg("Date to timestamp")}>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Field label={msg("Date")} htmlFor="ts-date">
                <TextInput id="ts-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </Field>
              <Field label={msg("Time")} htmlFor="ts-time">
                <TextInput id="ts-time" type="time" step={1} value={time} onChange={(e) => setTime(e.target.value)} />
              </Field>
            </div>
            <Field label={msg("In time zone")} htmlFor="ts-zone2">
              <Select id="ts-zone2" value={zone2} onChange={setZone2} options={zoneOptions} />
            </Field>
            {reverse ? (
              <>
                <ul className="divide-y-2 divide-ink/10 rounded-lg border-2 border-ink">
                  {[
                    [msg("Unix seconds"), String(Math.floor(reverse.ms / 1000))],
                    [msg("Milliseconds"), String(reverse.ms)],
                    [msg("ISO 8601 (UTC)"), isoInZone(reverse.ms, "UTC", false)],
                  ].map(([label, value]) => (
                    <li key={label} className="flex items-center gap-2 px-3 py-2">
                      <div className="min-w-0 flex-1">
                        <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-ink-muted">{t(label)}</p>
                        <p className="break-all font-mono text-[15px] font-bold text-ink">{value}</p>
                      </div>
                      <CopyButton text={value} size="icon" label={t("Copy {label}", { label: t(label) })} />
                    </li>
                  ))}
                </ul>
                {reverse.gap && <Notice tone="warning">{t("This time does not exist in {zone}: clocks jump forward here for daylight saving. It was moved forward to {time}.", { zone: zone2, time: isoInZone(reverse.ms, zone2, false) })}</Notice>}
                {reverse.ambiguous && <Notice tone="warning">{t("This time happens twice in {zone} because clocks go back. The earlier of the two moments is shown.", { zone: zone2 })}</Notice>}
              </>
            ) : (
              <p className="text-sm text-ink-muted">{t("Pick a date and time.")}</p>
            )}
          </div>
        </Panel>
      </div>
    </div>
  );
}
