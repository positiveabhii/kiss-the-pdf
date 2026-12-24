"use client";

import { useEffect, useState } from "react";
import { Moon, Sun, X } from "lucide-react";
import { Checkbox } from "@/features/tools/core/ui";
import { CopyButton } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { Label, ZonePicker, localZone, useNow } from "./shared";
import { wallTime, zoneAbbr, zoneLabel, zoneOffset, zoneTag } from "./tz-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

type City = { zone: string; label: string };

const STORE_KEY = "kp-world-clock";
const DEFAULT: City[] = [
  { zone: "America/Los_Angeles", label: "Los Angeles" },
  { zone: "America/New_York", label: "New York" },
  { zone: "Europe/London", label: "London" },
  { zone: "Europe/Berlin", label: "Berlin" },
  { zone: "Asia/Dubai", label: "Dubai" },
  { zone: "Asia/Kolkata", label: "New Delhi" },
  { zone: "Asia/Singapore", label: "Singapore" },
  { zone: "Asia/Tokyo", label: "Tokyo" },
  { zone: "Australia/Sydney", label: "Sydney" },
];

function load(): City[] {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const v = JSON.parse(raw) as City[];
      if (Array.isArray(v)) return v.filter((c) => typeof c.zone === "string" && typeof c.label === "string");
    }
  } catch {
    /* ignore */
  }
  return DEFAULT;
}

function Face({ h, m, s, night }: { h: number; m: number; s: number; night: boolean }) {
  const hand = (deg: number, len: number, w: number, color: string) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return <line x1="50" y1="50" x2={50 + len * Math.cos(a)} y2={50 + len * Math.sin(a)} stroke={color} strokeWidth={w} strokeLinecap="round" />;
  };
  return (
    <svg viewBox="0 0 100 100" className="h-14 w-14 shrink-0" aria-hidden="true">
      <circle cx="50" cy="50" r="46" fill={night ? "var(--color-violet-night)" : "#ffffff"} stroke="var(--color-ink)" strokeWidth="4" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        return <line key={i} x1={50 + 36 * Math.sin(a)} y1={50 - 36 * Math.cos(a)} x2={50 + 41 * Math.sin(a)} y2={50 - 41 * Math.cos(a)} stroke={night ? "#ffffff" : "var(--color-ink)"} strokeWidth={i % 3 ? 2 : 4} />;
      })}
      {hand(((h % 12) + m / 60) * 30, 22, 6, night ? "#ffffff" : "var(--color-ink)")}
      {hand((m + s / 60) * 6, 32, 4, night ? "#ffffff" : "var(--color-ink)")}
      {hand(s * 6, 36, 2, "var(--color-coral)")}
      <circle cx="50" cy="50" r="4" fill="var(--color-coral)" />
    </svg>
  );
}

/** Live clocks for any cities, with offsets from your own time. Pinned cities are remembered in this browser. */
export default function WorldClock() {
  const t = useT();
  const [cities, setCities] = useState<City[]>(() => load());
  const [h12, setH12] = useState(false);
  const [seconds, setSeconds] = useState(true);
  const now = useNow(1000);
  const [home] = useState(() => localZone());

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(cities));
    } catch {
      /* ignore */
    }
  }, [cities]);

  if (!now) return null;
  const homeOff = zoneOffset(now, home);
  const all: (City & { home?: boolean })[] = [{ zone: home, label: t("{city} (you)", { city: zoneLabel(home) }), home: true }, ...cities.filter((c) => c.zone !== home || c.label !== zoneLabel(home))];
  const timeFmt = (zone: string) => new Intl.DateTimeFormat(undefined, { timeZone: zone, hour: "numeric", minute: "2-digit", second: seconds ? "2-digit" : undefined, hour12: h12 });
  const dateFmt = (zone: string) => new Intl.DateTimeFormat(undefined, { timeZone: zone, weekday: "short", day: "numeric", month: "short" });
  const summary = all.map((c) => `${c.label}: ${timeFmt(c.zone).format(new Date(now))}, ${dateFmt(c.zone).format(new Date(now))} (${zoneAbbr(now, c.zone)})`).join("\n");

  return (
    <div className="w-full space-y-4 text-left">
      <div className="flex flex-wrap items-end gap-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
        <div className="min-w-[240px] flex-1">
          <Label htmlFor="wc-add">{t("Add a city")}</Label>
          <ZonePicker id="wc-add" placeholder={msg("City, country, PST, IST, Europe/Paris…")} onPick={(zone, label) => setCities((l) => (l.some((c) => c.zone === zone && c.label === label) ? l : [...l, { zone, label }]))} />
        </div>
        <div className="flex flex-wrap items-center gap-4 pb-2">
          <Checkbox id="wc-12" label={msg("12-hour")} checked={h12} onChange={setH12} />
          <Checkbox id="wc-sec" label={msg("Seconds")} checked={seconds} onChange={setSeconds} />
          <CopyButton text={summary} label={msg("Copy times")} />
          <button type="button" onClick={() => setCities(DEFAULT)} className="text-xs font-bold text-ink-muted hover:text-ink">
            {t("Reset")}
          </button>
        </div>
      </div>

      <ul className="kp-scroll grid max-h-[calc(100dvh-280px)] gap-3 overflow-auto p-0.5 sm:grid-cols-2 xl:grid-cols-3" aria-live="off">
        {all.map((c, i) => {
          const w = wallTime(now, c.zone);
          const off = zoneOffset(now, c.zone);
          const diff = (off - homeOff) / 60;
          const night = w.hour < 6 || w.hour >= 18;
          return (
            <li key={`${c.zone}-${c.label}-${i}`} className={cn("group flex items-center gap-3 rounded-xl border-2 border-ink p-3 shadow-chunky-sm", c.home ? "bg-butter" : "bg-white")}>
              <Face h={w.hour} m={w.minute} s={w.second} night={night} />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 truncate font-bold text-ink">
                  {night ? <Moon size={13} className="shrink-0 text-ink-soft" aria-label={t("Night")} /> : <Sun size={13} className="shrink-0 text-ink-soft" aria-label={t("Day")} />}
                  <span className="truncate">{c.label}</span>
                </p>
                <p className="font-display text-2xl font-extrabold tabular-nums leading-tight text-ink">{timeFmt(c.zone).format(new Date(now))}</p>
                <p className="truncate font-mono text-[10.5px] text-ink-soft">
                  {dateFmt(c.zone).format(new Date(now))} · {zoneTag(now, c.zone)}
                </p>
                {!c.home && <p className="font-mono text-[10.5px] font-bold text-ink-muted">{diff === 0 ? t("Same time as you") : t("{diff} h from you", { diff: `${diff > 0 ? "+" : "−"}${Math.abs(diff)}` })}</p>}
              </div>
              {!c.home && (
                <button type="button" aria-label={t("Remove {name}", { name: c.label })} onClick={() => setCities((l) => l.filter((x) => x !== c))} className="self-start rounded p-1 text-ink-muted opacity-60 hover:bg-coral-soft hover:text-ink group-hover:opacity-100">
                  <X size={14} />
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
