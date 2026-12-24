"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Field, RangeInput } from "@/features/tools/core/ui";
import { Chip } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { fillNoise, newNoiseState, type NoiseColor } from "./audio-core";
import { ActionButton, audioContext, useDocumentTitle } from "./shared";
import { countdownLabel } from "./timer-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const INFO: Record<NoiseColor, { label: string; noise: string; tone: string; text: string }> = {
  white: { label: msg("White"), noise: msg("White noise"), tone: "bg-white", text: msg("Equal energy at every frequency: a bright hiss, like a detuned radio. Best at masking speech and sudden sounds.") },
  pink: { label: msg("Pink"), noise: msg("Pink noise"), tone: "bg-pink", text: msg("Energy falls 3 dB per octave: softer and more balanced, like steady rain. A popular choice for sleep and focus.") },
  brown: { label: msg("Brown"), noise: msg("Brown noise"), tone: "bg-sand", text: msg("Energy falls 6 dB per octave: a deep rumble, like a waterfall or a plane cabin. Easy on the ears for long sessions.") },
};

const TIMERS = [0, 15, 30, 45, 60, 90, 120];

/** Wall-clock time; only ever called from event handlers and timers. */
const clockNow = () => Date.now();

/** Builds a seamless looping stereo noise buffer (the tail is cross-faded into the head). */
function noiseBuffer(ctx: AudioContext, color: NoiseColor, seconds = 12): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const fade = Math.floor(ctx.sampleRate * 0.5);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const raw = new Float32Array(len + fade);
    fillNoise(color, raw, newNoiseState());
    const out = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) out[i] = raw[i];
    for (let i = 0; i < fade; i++) {
      const w = i / fade;
      out[i] = raw[i] * w + raw[len + i] * (1 - w);
    }
  }
  return buf;
}

/** White, pink and brown noise with proper filters, volume, fade-in and a sleep timer. */
export default function NoiseGenerator({ color: initial = "white" }: { color?: string }) {
  const t = useT();
  const [color, setColor] = useState<NoiseColor>(initial === "pink" || initial === "brown" ? initial : "white");
  const [volume, setVolume] = useState(40);
  const [timer, setTimer] = useState(0);
  const [endAt, setEndAt] = useState<number | null>(null);
  const [left, setLeft] = useState(0);
  const [playing, setPlaying] = useState(false);
  const nodes = useRef<{ src?: AudioBufferSourceNode; gain?: GainNode }>({});
  const buffers = useRef<Partial<Record<NoiseColor, AudioBuffer>>>({});

  const stop = (fadeSecs = 0.4) => {
    const n = nodes.current;
    if (n.src && n.gain) {
      const at = n.gain.context.currentTime;
      n.gain.gain.cancelScheduledValues(at);
      n.gain.gain.setValueAtTime(n.gain.gain.value, at);
      n.gain.gain.linearRampToValueAtTime(0, at + fadeSecs);
      n.src.stop(at + fadeSecs + 0.05);
    }
    nodes.current = {};
    setPlaying(false);
    setEndAt(null);
  };

  const start = (c: NoiseColor = color) => {
    stop(0.15);
    const ctx = audioContext();
    const buf = (buffers.current[c] ??= noiseBuffer(ctx, c));
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const gain = ctx.createGain();
    const at = ctx.currentTime;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(volume / 100, at + 1.5);
    src.connect(gain).connect(ctx.destination);
    src.start(at);
    nodes.current = { src, gain };
    setPlaying(true);
    if (timer) {
      setEndAt(clockNow() + timer * 60_000);
      setLeft(timer * 60_000);
    }
  };

  useEffect(() => {
    const g = nodes.current.gain;
    if (g) g.gain.setTargetAtTime(volume / 100, g.context.currentTime, 0.05);
  }, [volume]);

  const stopRef = useRef(stop);
  useEffect(() => {
    stopRef.current = stop;
  });

  // Sleep timer: fade out over the last 30 seconds.
  useEffect(() => {
    if (endAt === null) return;
    let fading = false;
    const id = setInterval(() => {
      const l = endAt - Date.now();
      setLeft(Math.max(0, l));
      if (l <= 30_000 && !fading) {
        fading = true;
        stopRef.current(Math.max(0.5, l / 1000));
      }
    }, 500);
    return () => clearInterval(id);
  }, [endAt]);

  useEffect(() => () => stopRef.current(0.05), []);
  useDocumentTitle(playing ? `${t(INFO[color].noise)}${endAt ? ` · ${countdownLabel(left)}` : ""}` : null);

  const chooseColor = (c: NoiseColor) => {
    setColor(c);
    if (playing) start(c);
  };

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
      <div className={cn("relative flex min-w-0 flex-col items-center justify-center gap-5 overflow-hidden rounded-xl border-2 border-ink p-6 shadow-chunky-sm", INFO[color].tone)}>
        <div className="kp-dot-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative flex h-24 items-end gap-1.5" aria-hidden="true">
          {Array.from({ length: 16 }, (_, i) => {
            const slope = color === "white" ? 1 : color === "pink" ? 1 - i / 22 : 1 - i / 17;
            return (
              <span
                key={i}
                className={cn("w-3 rounded-t-sm border-2 border-ink bg-ink/80", playing && "motion-safe:animate-pulse")}
                style={{ height: `${Math.max(8, slope * 100)}%`, animationDelay: `${(i * 137) % 900}ms`, animationDuration: `${700 + ((i * 53) % 500)}ms` }}
              />
            );
          })}
        </div>
        <p className="relative font-display text-3xl font-extrabold text-ink">{t(INFO[color].noise)}</p>
        <ActionButton onClick={() => (playing ? stop() : start())} tone={playing ? "white" : "violet"} className="relative min-w-40">
          {playing ? <Pause size={18} /> : <Play size={18} />} {playing ? t("Pause") : t("Play")}
        </ActionButton>
        {endAt && <p className="relative font-mono text-sm font-bold text-ink">{t("Stops in {time}", { time: countdownLabel(left) })}</p>}
      </div>

      <div className="min-w-0 space-y-4 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
        <div>
          <span className="mb-1.5 block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t("Colour")}</span>
          <div className="flex gap-1.5">
            {(Object.keys(INFO) as NoiseColor[]).map((c) => (
              <Chip key={c} active={color === c} onClick={() => chooseColor(c)}>
                {t(INFO[c].label)}
              </Chip>
            ))}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-ink-soft">{t(INFO[color].text)}</p>
        </div>
        <Field label={msg("Volume")} htmlFor="ng-vol">
          <RangeInput id="ng-vol" min={0} max={100} value={volume} onChange={setVolume} format={(v) => `${v}%`} />
        </Field>
        <div>
          <span className="mb-1.5 block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t("Sleep timer")}</span>
          <div className="flex flex-wrap gap-1.5">
            {TIMERS.map((m) => (
              <Chip
                key={m}
                active={timer === m}
                onClick={() => {
                  setTimer(m);
                  if (playing) {
                    setEndAt(m ? clockNow() + m * 60_000 : null);
                    setLeft(m * 60_000);
                  }
                }}
              >
                {m ? t("{count} min", { count: m }) : t("Off")}
              </Chip>
            ))}
          </div>
          <p className="mt-1.5 text-[11px] text-ink-muted">{t("The sound fades out gently over the last 30 seconds.")}</p>
        </div>
        <p className="text-[11px] leading-relaxed text-ink-muted">
          {t("Generated live in your browser: pink noise uses Paul Kellet's filter (accurate to within 0.05 dB), brown noise a leaky integrator. Each stereo channel is independent for a wider sound. Keep the volume moderate, especially for babies (below about 50 dB, well away from the cot).")}
        </p>
      </div>
    </div>
  );
}
