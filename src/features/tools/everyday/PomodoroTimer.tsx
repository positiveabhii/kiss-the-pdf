"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, SkipForward } from "lucide-react";
import { Checkbox, Field, NumberInput, TextInput } from "@/features/tools/core/ui";
import { cn } from "@/lib/utils";
import { ActionButton, audioContext, notify, playAlarm, useDocumentTitle } from "./shared";
import { countdownLabel, nextPhase, phaseMinutes, type Phase, type PomodoroSettings } from "./timer-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const PHASE_UI: Record<Phase, { label: string; tone: string }> = {
  focus: { label: msg("Focus"), tone: "bg-coral" },
  short: { label: msg("Short break"), tone: "bg-mint" },
  long: { label: msg("Long break"), tone: "bg-sky" },
};

/** Pomodoro timer: focus and break cycles, long breaks, sounds, notifications and a session log. */
export default function PomodoroTimer() {
  const t = useT();
  const [settings, setSettings] = useState<PomodoroSettings>({ focus: 25, short: 5, long: 15, longEvery: 4 });
  const [phase, setPhase] = useState<Phase>("focus");
  const [left, setLeft] = useState(25 * 60_000);
  const [endAt, setEndAt] = useState<number | null>(null);
  const [done, setDone] = useState(0);
  const [autoStart, setAutoStart] = useState(true);
  const [sound, setSound] = useState(true);
  const [notifyOn, setNotifyOn] = useState(false);
  const [task, setTask] = useState("");
  const [log, setLog] = useState<{ task: string; at: string }[]>([]);
  const state = useRef({ phase, done, settings, autoStart, sound, notifyOn, task });
  useEffect(() => {
    state.current = { phase, done, settings, autoStart, sound, notifyOn, task };
  });

  const running = endAt !== null;
  const total = phaseMinutes(phase, settings) * 60_000;

  const advance = (manual: boolean) => {
    const st = state.current;
    let completed = st.done;
    if (st.phase === "focus" && !manual) {
      completed += 1;
      setDone(completed);
      setLog((l) => [{ task: st.task.trim() || t("Focus session"), at: new Date().toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }) }, ...l]);
    }
    const next = nextPhase(st.phase, st.phase === "focus" ? Math.max(completed, manual ? st.done + 1 : completed) : completed, st.settings);
    const ms = phaseMinutes(next, st.settings) * 60_000;
    setPhase(next);
    setLeft(ms);
    if (!manual) {
      if (st.sound) playAlarm(0.5, 2);
      if (st.notifyOn) notify(next === "focus" ? t("Break's over") : t("Time for a break"), next === "focus" ? t("Start your next focus session.") : t("{phase}: {minutes} minutes.", { phase: t(PHASE_UI[next].label), minutes: phaseMinutes(next, st.settings) }));
    }
    setEndAt(!manual && st.autoStart ? Date.now() + ms : null);
  };

  const advanceRef = useRef(advance);
  useEffect(() => {
    advanceRef.current = advance;
  });

  useEffect(() => {
    if (endAt === null) return;
    const id = setInterval(() => {
      const l = endAt - Date.now();
      if (l <= 0) advanceRef.current(false);
      else setLeft(l);
    }, 200);
    return () => clearInterval(id);
  }, [endAt]);

  useDocumentTitle(running ? `${countdownLabel(left)} · ${t(PHASE_UI[phase].label)}` : null);

  const updateSetting = (k: keyof PomodoroSettings, v: number) => {
    const next = { ...settings, [k]: Math.max(1, Math.min(k === "longEvery" ? 12 : 180, Math.round(v))) };
    setSettings(next);
    if (!running) setLeft(phaseMinutes(phase, next) * 60_000);
  };

  const askNotify = async (v: boolean) => {
    if (v && typeof Notification !== "undefined" && Notification.permission !== "granted") setNotifyOn((await Notification.requestPermission()) === "granted");
    else setNotifyOn(v);
  };

  const ui = PHASE_UI[phase];
  const cycle = done % settings.longEvery;

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
      <div className={cn("relative flex min-w-0 flex-col items-center gap-4 overflow-hidden rounded-xl border-2 border-ink p-6 shadow-chunky-sm", ui.tone)}>
        <div className="kp-dot-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative flex flex-wrap justify-center gap-1.5" role="group" aria-label={t("Phase")}>
          {(Object.keys(PHASE_UI) as Phase[]).map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={phase === p}
              onClick={() => {
                setPhase(p);
                setEndAt(null);
                setLeft(phaseMinutes(p, settings) * 60_000);
              }}
              className={cn("rounded-full border-2 border-ink px-3 py-1 text-xs font-bold", phase === p ? "bg-ink text-white" : "bg-white text-ink")}
            >
              {t(PHASE_UI[p].label)}
            </button>
          ))}
        </div>
        <p className="relative font-mono text-[clamp(3.4rem,12vw,7rem)] font-bold tabular-nums leading-none text-ink" role="timer" aria-live="off">
          {countdownLabel(left)}
        </p>
        <div className="relative h-3 w-full max-w-md overflow-hidden rounded-full border-2 border-ink bg-white">
          <div className="h-full bg-ink transition-[width] duration-300" style={{ width: `${(1 - left / total) * 100}%` }} />
        </div>
        <div className="relative flex flex-wrap justify-center gap-3">
          <ActionButton
            onClick={() => {
              audioContext();
              setEndAt(running ? null : Date.now() + left);
            }}
            tone={running ? "white" : "violet"}
            className="min-w-36"
          >
            {running ? <Pause size={18} /> : <Play size={18} />} {running ? t("Pause") : left < total ? t("Resume") : t("Start")}
          </ActionButton>
          <ActionButton onClick={() => advance(true)} tone="white" ariaLabel={t("Skip to the next phase")}>
            <SkipForward size={16} />{" "}{t("Skip")}
          </ActionButton>
          <ActionButton
            onClick={() => {
              setEndAt(null);
              setLeft(total);
            }}
            tone="white"
            ariaLabel={t("Restart this phase")}
          >
            <RotateCcw size={16} />
          </ActionButton>
        </div>
        <div className="relative flex items-center gap-2" aria-label={t("{done} of {total} sessions before a long break", { done: cycle, total: settings.longEvery })}>
          {Array.from({ length: settings.longEvery }, (_, i) => (
            <span key={i} className={cn("h-3.5 w-3.5 rounded-full border-2 border-ink", i < cycle ? "bg-ink" : "bg-white")} />
          ))}
          <span className="ml-1 text-xs font-bold text-ink">{t("{count} done today", { count: done })}</span>
        </div>
        <div className="relative w-full max-w-md">
          <TextInput aria-label={t("What are you working on?")} value={task} onChange={(e) => setTask(e.target.value)} placeholder={t("What are you working on?")} className="text-center" />
        </div>
      </div>

      <div className="min-w-0 space-y-4">
        <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
          <h2 className="font-display text-[12px] font-bold uppercase tracking-[0.1em] text-ink">{t("Settings")}</h2>
          <div className="grid grid-cols-2 gap-3">
            <Field label={msg("Focus (min)")} htmlFor="pm-focus">
              <NumberInput id="pm-focus" value={settings.focus} min={1} max={180} onChange={(v) => updateSetting("focus", v)} />
            </Field>
            <Field label={msg("Short break")} htmlFor="pm-short">
              <NumberInput id="pm-short" value={settings.short} min={1} max={60} onChange={(v) => updateSetting("short", v)} />
            </Field>
            <Field label={msg("Long break")} htmlFor="pm-long">
              <NumberInput id="pm-long" value={settings.long} min={1} max={120} onChange={(v) => updateSetting("long", v)} />
            </Field>
            <Field label={msg("Long break every")} htmlFor="pm-every">
              <NumberInput id="pm-every" value={settings.longEvery} min={1} max={12} suffix={t("sessions")} onChange={(v) => updateSetting("longEvery", v)} />
            </Field>
          </div>
          <div className="flex flex-col gap-2">
            <Checkbox id="pm-auto" label={msg("Start the next phase automatically")} checked={autoStart} onChange={setAutoStart} />
            <Checkbox id="pm-sound" label={msg("Sound when a phase ends")} checked={sound} onChange={setSound} />
            <Checkbox id="pm-notify" label={msg("Desktop notifications")} checked={notifyOn} onChange={(v) => void askNotify(v)} />
          </div>
        </div>
        <div className="rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
          <h2 className="mb-2 font-display text-[12px] font-bold uppercase tracking-[0.1em] text-ink">{t("Completed sessions")}</h2>
          {log.length ? (
            <ol className="kp-scroll max-h-40 space-y-1 overflow-auto text-sm">
              {log.map((l, i) => (
                <li key={i} className="flex justify-between gap-2 text-ink">
                  <span className="truncate">{l.task}</span>
                  <span className="shrink-0 font-mono text-xs text-ink-muted">{l.at}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-ink-muted">{t("Finished focus sessions appear here. The list clears when you leave the page.")}</p>
          )}
        </div>
      </div>
    </div>
  );
}
