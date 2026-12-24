"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Minus, Pause, Play, Plus } from "lucide-react";
import { Field, RangeInput, Select } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { cn } from "@/lib/utils";
import { defaultAccents, tapTempo, tempoName, type BeatAccent } from "./audio-core";
import { ActionButton, audioContext } from "./shared";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

type Sound = "click" | "beep" | "wood";
type Sub = 1 | 2 | 3 | 4;

const SIGS = ["2/4", "3/4", "4/4", "5/4", "6/8", "7/8", "9/8", "12/8"];

function scheduleClick(ctx: AudioContext, out: AudioNode, time: number, level: "accent" | "beat" | "sub", sound: Sound) {
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  const freq = { click: { accent: 1800, beat: 1200, sub: 800 }, beep: { accent: 1320, beat: 880, sub: 660 }, wood: { accent: 1050, beat: 780, sub: 560 } }[sound][level];
  osc.type = sound === "beep" ? "sine" : sound === "wood" ? "triangle" : "square";
  osc.frequency.setValueAtTime(freq, time);
  if (sound === "wood") osc.frequency.exponentialRampToValueAtTime(freq * 0.6, time + 0.05);
  const peak = level === "accent" ? 1 : level === "beat" ? 0.6 : 0.3;
  const dur = sound === "beep" ? 0.08 : 0.035;
  env.gain.setValueAtTime(0.0001, time);
  env.gain.exponentialRampToValueAtTime(peak, time + 0.002);
  env.gain.exponentialRampToValueAtTime(0.0001, time + dur);
  osc.connect(env).connect(out);
  osc.start(time);
  osc.stop(time + dur + 0.01);
}

/** Metronome with sample-accurate Web Audio scheduling, tap tempo, accents, subdivisions and time signatures. */
export default function Metronome() {
  const t = useT();
  const [bpm, setBpm] = useState(100);
  const [sig, setSig] = useState("4/4");
  const [accents, setAccents] = useState<BeatAccent[]>(defaultAccents(4, 4));
  const [sub, setSub] = useState<Sub>(1);
  const [sound, setSound] = useState<Sound>("click");
  const [volume, setVolume] = useState(80);
  const [running, setRunning] = useState(false);
  const [beat, setBeat] = useState(-1);
  const taps = useRef<number[]>([]);
  const cfg = useRef({ bpm, sig, accents, sub, sound });
  useEffect(() => {
    cfg.current = { bpm, sig, accents, sub, sound };
  });
  const engine = useRef<{ timer?: ReturnType<typeof setInterval>; raf?: number; gain?: GainNode; next: number; step: number; queue: { t: number; beat: number }[] }>({ next: 0, step: 0, queue: [] });

  const [beats, noteValue] = sig.split("/").map(Number);

  const chooseSig = (s: string) => {
    const [b, n] = s.split("/").map(Number);
    setSig(s);
    setAccents(defaultAccents(b, n));
  };

  const stop = useCallback(() => {
    const e = engine.current;
    clearInterval(e.timer);
    if (e.raf) cancelAnimationFrame(e.raf);
    e.gain?.disconnect();
    e.queue = [];
    setRunning(false);
    setBeat(-1);
  }, []);

  const start = useCallback(() => {
    const ctx = audioContext();
    const e = engine.current;
    const gain = ctx.createGain();
    gain.gain.value = volume / 100;
    gain.connect(ctx.destination);
    e.gain = gain;
    e.next = ctx.currentTime + 0.06;
    e.step = 0;
    e.queue = [];
    // Look-ahead scheduler: every 25 ms, schedule every click due in the next 120 ms on the audio clock.
    e.timer = setInterval(() => {
      const c = cfg.current;
      const b = Number(c.sig.split("/")[0]);
      // BPM counts the note in the bottom number (quarters in 4/4, eighths in 6/8).
      const stepDur = 60 / c.bpm / c.sub;
      while (e.next < ctx.currentTime + 0.12) {
        const beatIdx = Math.floor(e.step / c.sub) % b;
        const isBeat = e.step % c.sub === 0;
        const acc = c.accents[beatIdx] ?? 1;
        if (isBeat && acc > 0) scheduleClick(ctx, gain, e.next, acc === 2 ? "accent" : "beat", c.sound);
        else if (!isBeat && acc > 0) scheduleClick(ctx, gain, e.next, "sub", c.sound);
        if (isBeat) e.queue.push({ t: e.next, beat: beatIdx });
        e.next += stepDur;
        e.step = (e.step + 1) % (b * c.sub);
      }
    }, 25);
    const draw = () => {
      while (e.queue.length && e.queue[0].t <= ctx.currentTime) setBeat(e.queue.shift()!.beat);
      e.raf = requestAnimationFrame(draw);
    };
    e.raf = requestAnimationFrame(draw);
    setRunning(true);
  }, [volume]);

  useEffect(() => {
    if (engine.current.gain) engine.current.gain.gain.value = volume / 100;
  }, [volume]);
  useEffect(() => stop, [stop]);

  const toggle = useCallback(() => (running ? stop() : start()), [running, start, stop]);

  const tap = useCallback(() => {
    const now = performance.now();
    taps.current = [...taps.current.filter((at) => now - at < 8000), now];
    const tempo = tapTempo(taps.current);
    if (tempo) setBpm(Math.max(20, Math.min(300, tempo)));
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea, select")) return;
      if (e.code === "Space") {
        e.preventDefault();
        toggle();
      } else if (e.key === "t" || e.key === "T") tap();
      else if (e.key === "ArrowUp" || e.key === "ArrowRight") setBpm((b) => Math.min(300, b + 1));
      else if (e.key === "ArrowDown" || e.key === "ArrowLeft") setBpm((b) => Math.max(20, b - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle, tap]);

  const cycleAccent = (i: number) => setAccents((a) => a.map((v, j) => (j === i ? (((v + 2) % 3) as BeatAccent) : v)));

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
      <div className="flex min-w-0 flex-col items-center gap-5 rounded-xl border-2 border-ink bg-white p-6 shadow-chunky-sm">
        <div className="flex items-center gap-4">
          <button type="button" aria-label={t("Slower")} onClick={() => setBpm((b) => Math.max(20, b - 1))} className="rounded-full border-2 border-ink bg-white p-2 shadow-chunky-sm hover:bg-butter-soft">
            <Minus size={20} />
          </button>
          <div className="text-center">
            <p className="font-display text-[clamp(3.5rem,10vw,6rem)] font-extrabold tabular-nums leading-none text-ink" aria-live="polite">
              {bpm}
            </p>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-ink-muted">BPM · {tempoName(bpm)}</p>
          </div>
          <button type="button" aria-label={t("Faster")} onClick={() => setBpm((b) => Math.min(300, b + 1))} className="rounded-full border-2 border-ink bg-white p-2 shadow-chunky-sm hover:bg-butter-soft">
            <Plus size={20} />
          </button>
        </div>
        <input type="range" min={20} max={300} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} aria-label={t("Tempo in BPM")} className="w-full max-w-md accent-violet" />
        <div className="flex flex-wrap justify-center gap-2" aria-label={t("Beats; click to change accent")}>
          {accents.map((a, i) => (
            <button
              key={i}
              type="button"
              onClick={() => cycleAccent(i)}
              aria-label={t("Beat {number}: {accent}", { number: i + 1, accent: a === 2 ? t("accent") : a === 1 ? t("normal") : t("muted") })}
              className={cn(
                "flex h-12 w-12 items-end justify-center rounded-lg border-2 border-ink pb-1 font-mono text-xs font-bold transition-transform",
                a === 0 ? "bg-white text-ink-muted" : a === 2 ? "bg-violet text-white" : "bg-lilac-soft text-ink",
                beat === i && running && "scale-110 ring-4 ring-butter"
              )}
            >
              <span className="flex flex-col items-center">
                <span className="w-full rounded-sm bg-current" style={{ height: a === 2 ? 18 : a === 1 ? 10 : 2, width: 8, opacity: 0.8 }} />
                {i + 1}
              </span>
            </button>
          ))}
        </div>
        <p className="text-[11px] text-ink-muted">{t("Click a beat to cycle accent, normal and muted.")}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <ActionButton onClick={toggle} tone={running ? "coral" : "violet"} className="min-w-36">
            {running ? <Pause size={18} /> : <Play size={18} />} {running ? t("Stop") : t("Start")}
          </ActionButton>
          <ActionButton onClick={tap} tone="butter" className="min-w-28">
            {t("Tap tempo")}
          </ActionButton>
        </div>
        <p className="text-xs text-ink-muted">{t("Keys: Space start/stop · T tap · arrows ±1 BPM")}</p>
      </div>

      <div className="min-w-0 space-y-4 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
        <Field label={msg("Time signature")} htmlFor="mt-sig">
          <Select id="mt-sig" value={sig} onChange={chooseSig} options={SIGS.map((s) => ({ value: s, label: s }))} />
        </Field>
        <SegmentedControl
          size="sm"
          label={msg("Subdivision")}
          value={sub}
          onChange={setSub}
          options={[
            { value: 1, label: msg("None") },
            { value: 2, label: msg("2 per beat") },
            { value: 3, label: msg("Triplets") },
            { value: 4, label: msg("4 per beat") },
          ]}
        />
        <SegmentedControl
          size="sm"
          label={msg("Sound")}
          value={sound}
          onChange={setSound}
          options={[
            { value: "click", label: msg("Click") },
            { value: "wood", label: msg("Wood") },
            { value: "beep", label: msg("Beep") },
          ]}
        />
        <Field label={msg("Volume")} htmlFor="mt-vol">
          <RangeInput id="mt-vol" min={0} max={100} value={volume} onChange={setVolume} format={(v) => `${v}%`} />
        </Field>
        <p className="text-[11px] leading-relaxed text-ink-muted">
          {noteValue === 8
            ? t("Tempo is in beats of the bottom number ({beats} × eighth notes per bar). Clicks are scheduled on the audio clock ahead of time, so the beat stays steady even if the page is busy.", { beats })
            : t("Tempo is in beats of the bottom number ({beats} × quarter notes per bar). Clicks are scheduled on the audio clock ahead of time, so the beat stays steady even if the page is busy.", { beats })}
        </p>
      </div>
    </div>
  );
}
