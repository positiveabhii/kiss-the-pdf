"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { allZones, localZone, offsetLabel, searchZones, zoneCity, zoneOffset, type ZoneOption } from "./tz-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

/** Shared pieces for the everyday utilities (clocks, timers, pickers). */

/** Current time in ms, refreshed every `interval` ms (aligned to the next tick). Starts at 0 until mounted. */
export function useNow(interval = 1000, enabled = true): number {
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      const n = Date.now();
      setNow(n);
      t = setTimeout(tick, interval - (n % interval) + 2);
    };
    tick();
    return () => clearTimeout(t);
  }, [interval, enabled]);
  return now;
}

/** Sets document.title while `title` is non-empty and restores the original afterwards. */
export function useDocumentTitle(title: string | null) {
  const original = useRef<string | null>(null);
  useEffect(() => {
    if (original.current === null) original.current = document.title;
  }, []);
  useEffect(() => {
    if (title) document.title = title;
    else if (original.current !== null) document.title = original.current;
  }, [title]);
  useEffect(
    () => () => {
      if (original.current !== null) document.title = original.current;
    },
    []
  );
}

let sharedCtx: AudioContext | null = null;

/** One AudioContext per page, created on first user gesture and resumed if suspended. */
export function audioContext(): AudioContext {
  if (!sharedCtx || sharedCtx.state === "closed") {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    sharedCtx = new Ctor();
  }
  if (sharedCtx.state === "suspended") void sharedCtx.resume();
  return sharedCtx;
}

/** A short alarm: `count` pairs of beeps. Returns a function that stops it early. */
export function playAlarm(volume = 0.6, count = 4): () => void {
  const ctx = audioContext();
  const gain = ctx.createGain();
  gain.gain.value = volume;
  gain.connect(ctx.destination);
  const start = ctx.currentTime + 0.05;
  const oscs: OscillatorNode[] = [];
  for (let i = 0; i < count; i++) {
    for (let j = 0; j < 2; j++) {
      const t = start + i * 1 + j * 0.22;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = "square";
      osc.frequency.value = 880;
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(0.35, t + 0.01);
      env.gain.setValueAtTime(0.35, t + 0.14);
      env.gain.linearRampToValueAtTime(0, t + 0.16);
      osc.connect(env).connect(gain);
      osc.start(t);
      osc.stop(t + 0.18);
      oscs.push(osc);
    }
  }
  return () => {
    for (const o of oscs) {
      try {
        o.stop();
      } catch {
        /* already stopped */
      }
    }
    gain.disconnect();
  };
}

/** Shows a system notification if the visitor allowed it (no-op otherwise). */
export function notify(title: string, body: string) {
  try {
    if (typeof Notification !== "undefined" && Notification.permission === "granted") new Notification(title, { body, silent: false });
  } catch {
    /* some mobile browsers only allow notifications from a service worker */
  }
}

/** Big chunky action button (violet by default). */
export function ActionButton({
  children,
  onClick,
  tone = "violet",
  className,
  disabled,
  ariaLabel,
}: {
  children: React.ReactNode;
  onClick: () => void;
  tone?: "violet" | "white" | "coral" | "mint" | "butter";
  className?: string;
  disabled?: boolean;
  ariaLabel?: string;
}) {
  const tones = { violet: "bg-violet text-white", white: "bg-white text-ink", coral: "bg-coral text-ink", mint: "bg-mint text-ink", butter: "bg-butter text-ink" };
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl border-2 border-ink px-4 py-2.5 font-display text-sm font-bold shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:cursor-not-allowed disabled:opacity-40",
        tones[tone],
        className
      )}
    >
      {children}
    </button>
  );
}

/** Small uppercase label used above custom controls. */
export function Label({ children, htmlFor }: { children: React.ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">
      {children}
    </label>
  );
}

/** Lazily computed list of every zone the browser knows. */
export function useZones(): string[] {
  return useMemo(() => allZones(), []);
}

/**
 * Search box for time zones: type a city, country, abbreviation (PST, IST)
 * or IANA name; pick from the list. Calls `onPick` with the IANA zone.
 */
export function ZonePicker({ onPick, placeholder = msg("Add a city or time zone…"), id, exclude = [] }: { onPick: (zone: string, label: string) => void; placeholder?: string; id: string; exclude?: string[] }) {
  const t = useT();
  const zones = useZones();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const now = useNow(60_000);
  const results = useMemo(() => searchZones(q, zones, 40).filter((o) => !exclude.includes(o.zone) || o.label !== zoneCity(o.zone)), [q, zones, exclude]);
  const pick = (o: ZoneOption) => {
    onPick(o.zone, o.label);
    setQ("");
    setOpen(false);
  };
  return (
    <div className="relative">
      <div className="flex items-center gap-2 rounded-lg border-2 border-ink bg-white px-2.5 focus-within:ring-2 focus-within:ring-violet">
        <Search size={15} className="shrink-0 text-ink-muted" aria-hidden="true" />
        <input
          id={id}
          value={q}
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          autoComplete="off"
          placeholder={t(placeholder)}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
            setActive(0);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(a + 1, results.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            } else if (e.key === "Enter" && results[active]) {
              e.preventDefault();
              pick(results[active]);
            } else if (e.key === "Escape") setOpen(false);
          }}
          className="w-full min-w-0 bg-transparent py-2 text-sm text-ink placeholder:text-ink-muted focus:outline-none"
        />
        {q && (
          <button type="button" aria-label={t("Clear search")} onClick={() => setQ("")} className="rounded p-1 text-ink-muted hover:text-ink">
            <X size={14} />
          </button>
        )}
      </div>
      {open && results.length > 0 && (
        <ul id={`${id}-list`} role="listbox" className="kp-scroll absolute left-0 right-0 z-30 mt-1 max-h-64 overflow-auto rounded-lg border-2 border-ink bg-white py-1 shadow-chunky-sm">
          {results.map((o, i) => (
            <li
              key={`${o.zone}-${o.label}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => {
                e.preventDefault();
                pick(o);
              }}
              onMouseEnter={() => setActive(i)}
              className={cn("flex cursor-pointer items-baseline gap-2 px-3 py-1.5 text-sm", i === active ? "bg-butter-soft" : "")}
            >
              <span className="font-bold text-ink">{o.label}</span>
              <span className="min-w-0 flex-1 truncate text-[11px] text-ink-muted">{o.detail}</span>
              {now > 0 && <span className="shrink-0 font-mono text-[11px] text-ink-soft">{offsetLabel(zoneOffset(now, o.zone))}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export { localZone };
