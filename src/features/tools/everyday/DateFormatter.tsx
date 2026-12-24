"use client";

import { useMemo, useState } from "react";
import { Clock } from "lucide-react";
import { Field, Notice, Select, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Chip, CopyButton, Panel } from "@/features/tools/kit/ui";
import { Label, ZonePicker, localZone, useNow } from "./shared";
import { formatTokens, iso8601, rfc2822, strftime } from "./time-core";
import { zonedParts, zonedToEpoch, zoneCity } from "./tz-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const LOCALES = [
  ["en-US", msg("English (US)")],
  ["en-GB", msg("English (UK)")],
  ["en-IN", msg("English (India)")],
  ["hi-IN", msg("Hindi")],
  ["de-DE", msg("German")],
  ["fr-FR", msg("French")],
  ["es-ES", msg("Spanish")],
  ["pt-BR", msg("Portuguese (Brazil)")],
  ["it-IT", msg("Italian")],
  ["nl-NL", msg("Dutch")],
  ["ja-JP", msg("Japanese")],
  ["zh-CN", msg("Chinese (Simplified)")],
  ["ko-KR", msg("Korean")],
  ["ar-EG", msg("Arabic")],
  ["ru-RU", msg("Russian")],
  ["tr-TR", msg("Turkish")],
] as const;

const STRF_PRESETS = ["%Y-%m-%d %H:%M:%S", "%d/%m/%Y", "%m/%d/%Y", "%A, %B %-d, %Y", "%d %b %Y, %I:%M %p", "%Y%m%dT%H%M%S", "%G-W%V-%u", "%a, %d %b %Y %H:%M:%S %z"];
const TOKEN_PRESETS = ["YYYY-MM-DD HH:mm:ss", "DD/MM/YYYY", "MM/DD/YYYY", "dddd, MMMM Do YYYY", "D MMM YYYY, h:mm A", "YYYY-MM-DD[T]HH:mm:ssZ", "[Q]Q YYYY", "x"];

const p2 = (n: number) => String(n).padStart(2, "0");

/** Reads "now", Unix seconds/ms, ISO 8601, RFC 2822 or a zone-less local date-time (read in `zone`). */
export function parseInstant(raw: string, zone: string, now: number): number | null {
  const s = raw.trim();
  if (!s || /^now$/i.test(s)) return now;
  if (/^-?\d{1,11}(\.\d+)?$/.test(s)) return Math.round(Number(s) * 1000);
  if (/^-?\d{12,16}$/.test(s)) return Number(s);
  const local = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?)?$/.exec(s);
  if (local) {
    const [, y, mo, d, h = "0", mi = "0", sec = "0", ms = "0"] = local;
    return zonedToEpoch(+y, +mo, +d, +h, +mi, zone, +sec).epochMs + Number(ms.padEnd(3, "0"));
  }
  const t = Date.parse(s);
  return Number.isNaN(t) ? null : t;
}

/** Format any date in ISO 8601, RFC 2822, Unix time, locale styles, or a custom strftime / token pattern. */
export default function DateFormatter() {
  const t = useT();
  const [input, setInput] = useState("now");
  const [zone, setZone] = useState(() => ({ zone: localZone(), label: zoneCity(localZone()) }));
  const [locale, setLocale] = useState<string>(() => {
    const l = typeof navigator !== "undefined" ? navigator.language : "en-US";
    return LOCALES.some(([c]) => c === l) ? l : "en-US";
  });
  const [style, setStyle] = useState<"strftime" | "tokens">("tokens");
  const [pattern, setPattern] = useState("dddd, MMMM Do YYYY [at] h:mm A");
  const live = /^\s*(now)?\s*$/i.test(input);
  const now = useNow(1000, live);

  const epoch = useMemo(() => (live ? (now ? now : null) : parseInstant(input, zone.zone, 0)), [live, input, zone.zone, now]);

  const rows = useMemo(() => {
    if (epoch === null || !Number.isFinite(epoch) || Math.abs(epoch) > 8.64e15) return null;
    const p = zonedParts(epoch, zone.zone, locale);
    const d = new Date(epoch);
    const intl = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...o, timeZone: zone.zone }).format(d);
    return [
      ["ISO 8601", iso8601(p)],
      ["ISO 8601 (UTC)", d.toISOString()],
      ["RFC 3339", iso8601(p, true).replace("T", " ")],
      [msg("RFC 2822 (email)"), rfc2822(p)],
      [msg("HTTP date (RFC 7231)"), d.toUTCString()],
      [msg("Unix seconds"), String(Math.floor(epoch / 1000))],
      [msg("Unix milliseconds"), String(epoch)],
      [msg("Locale: full"), intl({ dateStyle: "full", timeStyle: "long" })],
      [msg("Locale: long"), intl({ dateStyle: "long", timeStyle: "short" })],
      [msg("Locale: medium"), intl({ dateStyle: "medium", timeStyle: "medium" })],
      [msg("Locale: short"), intl({ dateStyle: "short", timeStyle: "short" })],
      [msg("SQL datetime"), `${p.year}-${p2(p.month)}-${p2(p.day)} ${p2(p.hour)}:${p2(p.minute)}:${p2(p.second)}`],
      [msg("Excel serial (local)"), String(Math.round(((epoch + p.offset * 60000) / 86400000 + 25569) * 1e6) / 1e6)],
    ] as [string, string][];
  }, [epoch, zone.zone, locale]);

  const custom = useMemo(() => {
    if (epoch === null || !rows) return "";
    const p = zonedParts(epoch, zone.zone, locale);
    return style === "strftime" ? strftime(p, pattern) : formatTokens(p, pattern);
  }, [epoch, rows, zone.zone, locale, style, pattern]);

  const pickLocal = (v: string) => setInput(v.length === 16 ? `${v}:00` : v);
  const nowLocal = () => {
    const p = zonedParts(Date.now(), zone.zone);
    setInput(`${p.year}-${p2(p.month)}-${p2(p.day)}T${p2(p.hour)}:${p2(p.minute)}:${p2(p.second)}`);
  };

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <div className="min-w-0 space-y-4 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
        <Field label={msg("Date and time")} htmlFor="df-in" hint={msg("“now”, a Unix timestamp, ISO 8601 (2026-12-02T09:30:00Z), RFC 2822, or a local date-time.")}>
          <div className="flex gap-2">
            <TextInput id="df-in" value={input} onChange={(e) => setInput(e.target.value)} className="font-mono" spellCheck={false} />
            <button type="button" onClick={() => setInput("now")} className="inline-flex shrink-0 items-center gap-1 rounded-lg border-2 border-ink bg-white px-2.5 text-xs font-bold text-ink shadow-chunky-sm hover:bg-butter-soft" aria-label={t("Use the current time, live")}>
              <Clock size={13} />{" "}{t("Live")}
            </button>
          </div>
        </Field>
        <div className="grid grid-cols-[1fr_auto] items-end gap-2">
          <Field label={msg("Or pick")} htmlFor="df-pick">
            <TextInput id="df-pick" type="datetime-local" step={1} onChange={(e) => pickLocal(e.target.value)} className="font-mono" />
          </Field>
          <button type="button" onClick={nowLocal} className="mb-0.5 rounded-lg border-2 border-ink bg-white px-2.5 py-2 text-xs font-bold text-ink hover:bg-butter-soft">
            {t("Freeze now")}
          </button>
        </div>
        <div>
          <Label htmlFor="df-zone">{t("Time zone · {zone}", { zone: zone.label })}</Label>
          <ZonePicker id="df-zone" placeholder={msg("Change zone: city, PST, UTC…")} onPick={(z, label) => setZone({ zone: z, label })} />
          <p className="mt-1 text-[11px] text-ink-muted">{t("Inputs without an offset are read in this zone; outputs are shown in it.")}</p>
        </div>
        <Field label={msg("Language for names")} htmlFor="df-locale">
          <Select id="df-locale" value={locale} onChange={setLocale} options={LOCALES.map(([value, label]) => ({ value, label }))} />
        </Field>
        <div className="space-y-2 border-t-2 border-ink/10 pt-3">
          <SegmentedControl
            size="sm"
            label={msg("Custom pattern")}
            value={style}
            onChange={(v) => {
              setStyle(v);
              setPattern(v === "strftime" ? "%A, %B %-d, %Y %I:%M %p" : "dddd, MMMM Do YYYY [at] h:mm A");
            }}
            options={[
              { value: "tokens", label: msg("Moment / Day.js tokens") },
              { value: "strftime", label: msg("strftime (%Y-%m-%d)") },
            ]}
          />
          <TextInput aria-label={t("Pattern")} value={pattern} onChange={(e) => setPattern(e.target.value)} className="font-mono" spellCheck={false} />
          <div className="flex flex-wrap gap-1">
            {(style === "strftime" ? STRF_PRESETS : TOKEN_PRESETS).map((p) => (
              <Chip key={p} active={pattern === p} onClick={() => setPattern(p)}>
                <span className="font-mono text-[10.5px]">{p}</span>
              </Chip>
            ))}
          </div>
        </div>
      </div>

      <div className="min-w-0 space-y-3">
        {rows ? (
          <>
            <div className="flex items-center gap-3 rounded-xl border-2 border-ink bg-butter p-3 shadow-chunky-sm">
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-ink">{t("Custom")} {live ? t("· live") : ""}</p>
                <p className="break-words font-display text-xl font-extrabold text-ink">{custom || "—"}</p>
              </div>
              <CopyButton text={custom} />
            </div>
            <Panel title={msg("Standard formats")} bodyClassName="p-0">
              <ul className="kp-scroll max-h-[calc(100dvh-330px)] divide-y divide-ink/10 overflow-auto">
                {rows.map(([k, v]) => (
                  <li key={k} className="group flex items-center gap-3 px-3 py-1.5">
                    <span className="w-36 shrink-0 font-mono text-[10.5px] font-bold uppercase tracking-wide text-ink-muted">{t(k)}</span>
                    <span className="min-w-0 flex-1 select-all break-all font-mono text-[12.5px] text-ink">{v}</span>
                    <CopyButton text={v} size="icon" label={t("Copy {label}", { label: t(k) })} />
                  </li>
                ))}
              </ul>
            </Panel>
          </>
        ) : (
          <Notice tone="warning">{t("Couldn't read that date. Try 2026-12-02 14:30, 1796202307 or Wed, 02 Dec 2026 09:05:07 GMT.")}</Notice>
        )}
      </div>
    </div>
  );
}
