"use client";

import { useEffect, useRef, useState } from "react";
import { BellRing, Pause, Play, Plus, RotateCcw } from "lucide-react";
import { Checkbox, Notice, RangeInput } from "@/features/tools/core/ui";
import { Chip } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { ActionButton, audioContext, notify, playAlarm, useDocumentTitle } from "./shared";
import { countdownLabel, hmsToMs } from "./timer-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const PRESETS = [1, 2, 3, 5, 10, 15, 20, 25, 30, 45, 60];

function Ring({ fraction, children }: { fraction: number; children: React.ReactNode }) {
  const r = 46;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[min(340px,46dvh)]">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="50" cy="50" r={r} fill="var(--color-cream)" stroke="var(--color-ink)" strokeWidth="2" />
        <circle cx="50" cy="50" r={r - 3} fill="none" stroke="var(--color-violet)" strokeWidth="5" strokeDasharray={c} strokeDashoffset={c * (1 - fraction)} strokeLinecap="round" style={{ transition: "stroke-dashoffset 0.25s linear" }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  );
}

/** Countdown timer with presets, a Web Audio alarm, optional notification and a live tab-title countdown. */
export default function CountdownTimer() {
  const t = useT();
  const [h, setH] = useState(0);
  const [m, setM] = useState(5);
  const [s, setS] = useState(0);
  const [total, setTotal] = useState(5 * 60_000);
  const [left, setLeft] = useState(5 * 60_000);
  const [endAt, setEndAt] = useState<number | null>(null);
  const [ringing, setRinging] = useState(false);
  const [volume, setVolume] = useState(70);
  const [notifyOn, setNotifyOn] = useState(false);
  const [inTitle, setInTitle] = useState(true);
  const stopAlarm = useRef<(() => void) | null>(null);
  const repeat = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  const running = endAt !== null;

  useEffect(() => {
    if (endAt === null) return;
    const id = setInterval(() => {
      const l = endAt - Date.now();
      if (l <= 0) {
        setLeft(0);
        setEndAt(null);
        setRinging(true);
      } else setLeft(l);
    }, 100);
    return () => clearInterval(id);
  }, [endAt]);

  useEffect(() => {
    if (!ringing) return;
    stopAlarm.current = playAlarm(volume / 100);
    repeat.current = setInterval(() => {
      stopAlarm.current?.();
      stopAlarm.current = playAlarm(volume / 100);
    }, 4500);
    if (notifyOn) notify(t("Time's up"), t("Your KissThePDF timer has finished."));
    const auto = setTimeout(() => setRinging(false), 60_000);
    return () => {
      clearInterval(repeat.current);
      clearTimeout(auto);
      stopAlarm.current?.();
    };
  }, [ringing, volume, notifyOn, t]);

  useDocumentTitle(inTitle && (running || ringing) ? (ringing ? t("Time's up!") : t("{time} · Timer", { time: countdownLabel(left) })) : null);

  const setDuration = (ms: number) => {
    setTotal(ms);
    setLeft(ms);
    setEndAt(null);
    setRinging(false);
    const sec = Math.round(ms / 1000);
    setH(Math.floor(sec / 3600));
    setM(Math.floor((sec % 3600) / 60));
    setS(sec % 60);
  };

  const start = () => {
    audioContext(); // unlock audio on this user gesture so the alarm can play later
    setRinging(false);
    const ms = left > 0 && left < total ? left : hmsToMs(h, m, s);
    if (ms <= 0) return;
    if (!(left > 0 && left < total)) {
      setTotal(ms);
      setLeft(ms);
    }
    setEndAt(Date.now() + ms);
  };
  const pause = () => {
    if (endAt) setLeft(Math.max(0, endAt - Date.now()));
    setEndAt(null);
  };
  const reset = () => {
    setEndAt(null);
    setRinging(false);
    setLeft(total);
  };
  const addMinute = () => {
    if (running) {
      setEndAt((e) => (e ? e + 60_000 : e));
      setTotal((ms) => ms + 60_000);
    } else setDuration(Math.max(left, 0) + 60_000);
  };

  const askNotify = async (v: boolean) => {
    if (v && typeof Notification !== "undefined" && Notification.permission !== "granted") {
      const p = await Notification.requestPermission();
      setNotifyOn(p === "granted");
    } else setNotifyOn(v);
  };

  const field = (label: string, value: number, set: (n: number) => void, max: number) => (
    <label className="flex flex-col items-center gap-1">
      <input
        type="number"
        inputMode="numeric"
        min={0}
        max={max}
        value={value}
        disabled={running}
        aria-label={t(label)}
        onChange={(e) => {
          const v = Math.max(0, Math.min(max, Math.trunc(Number(e.target.value) || 0)));
          set(v);
          const ms = hmsToMs(label === "Hours" ? v : h, label === "Minutes" ? v : m, label === "Seconds" ? v : s);
          setTotal(ms);
          setLeft(ms);
        }}
        className="w-20 rounded-lg border-2 border-ink bg-white px-2 py-2 text-center font-mono text-2xl font-bold text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet disabled:opacity-50"
      />
      <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-ink-muted">{t(label)}</span>
    </label>
  );

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
      <div className={cn("min-w-0 space-y-4 rounded-xl border-2 border-ink p-5 shadow-chunky-sm", ringing ? "animate-pulse bg-coral-soft" : "bg-white")}>
        <Ring fraction={total ? left / total : 0}>
          <p className="font-mono text-[clamp(2.4rem,8vw,4.2rem)] font-bold tabular-nums leading-none text-ink" role="timer" aria-live="off">
            {countdownLabel(left)}
          </p>
          <p className="mt-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-ink-muted" aria-live="assertive">
            {ringing ? t("Time's up") : running ? t("Running") : left < total && left > 0 ? t("Paused") : t("Ready")}
          </p>
        </Ring>
        <div className="flex flex-wrap justify-center gap-3">
          {ringing ? (
            <ActionButton onClick={() => setRinging(false)} tone="coral" className="min-w-40">
              <BellRing size={18} />{" "}{t("Stop alarm")}
            </ActionButton>
          ) : (
            <ActionButton onClick={running ? pause : start} tone={running ? "butter" : "violet"} className="min-w-36" disabled={!running && hmsToMs(h, m, s) === 0 && !(left > 0)}>
              {running ? <Pause size={18} /> : <Play size={18} />} {running ? t("Pause") : left > 0 && left < total ? t("Resume") : t("Start")}
            </ActionButton>
          )}
          <ActionButton onClick={addMinute} tone="white">
            <Plus size={16} />{" "}{t("1 min")}
          </ActionButton>
          <ActionButton onClick={reset} tone="white">
            <RotateCcw size={16} />{" "}{t("Reset")}
          </ActionButton>
        </div>
      </div>

      <div className="min-w-0 space-y-4 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
        <h2 className="font-display text-[12px] font-bold uppercase tracking-[0.1em] text-ink">{t("Set the time")}</h2>
        <div className="flex justify-center gap-3">
          {field(msg("Hours"), h, setH, 99)}
          {field(msg("Minutes"), m, setM, 59)}
          {field(msg("Seconds"), s, setS, 59)}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <Chip key={p} active={!running && total === p * 60_000} onClick={() => setDuration(p * 60_000)}>
              {p < 60 ? t("{count} min", { count: p }) : t("1 hour")}
            </Chip>
          ))}
        </div>
        <div className="space-y-3 border-t-2 border-ink/10 pt-3">
          <div>
            <label htmlFor="ct-vol" className="mb-1 block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">
              {t("Alarm volume")}
            </label>
            <RangeInput id="ct-vol" min={0} max={100} value={volume} onChange={setVolume} format={(v) => `${v}%`} />
          </div>
          <button type="button" onClick={() => playAlarm(volume / 100, 1)} className="text-xs font-bold text-violet underline">
            {t("Test the alarm sound")}
          </button>
          <div className="flex flex-col gap-2">
            <Checkbox id="ct-title" label={msg("Show the countdown in the tab title")} checked={inTitle} onChange={setInTitle} />
            <Checkbox id="ct-notify" label={msg("Desktop notification when done")} checked={notifyOn} onChange={(v) => void askNotify(v)} />
          </div>
          <Notice>{t("The timer keeps time in background tabs. Some phones pause web pages when the screen locks, so keep it on screen for alarms that matter.")}</Notice>
        </div>
      </div>
    </div>
  );
}
