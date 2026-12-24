"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Square } from "lucide-react";
import { Field, Notice, RangeInput, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Chip } from "@/features/tools/kit/ui";
import { nearestNote, noteFrequency } from "./audio-core";
import { ActionButton, audioContext } from "./shared";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

type Wave = "sine" | "square" | "sawtooth" | "triangle";
type Channel = "both" | "left" | "right" | "alternate";

const toSlider = (f: number) => Math.round((Math.log(f / 20) / Math.log(1000)) * 1000);
const fromSlider = (v: number) => Math.round(20 * Math.pow(1000, v / 1000) * 100) / 100;
const PRESETS = [50, 100, 250, 440, 1000, 4000, 10000, 15000];

/** Tone generator: sine, square, sawtooth and triangle waves, frequency sweeps and left/right channel tests. */
export default function ToneGenerator() {
  const t = useT();
  const [wave, setWave] = useState<Wave>("sine");
  const [freq, setFreq] = useState(440);
  const [freqText, setFreqText] = useState("440");
  const [volume, setVolume] = useState(25);
  const [channel, setChannel] = useState<Channel>("both");
  const [mode, setMode] = useState<"steady" | "sweep">("steady");
  const [sweepFrom, setSweepFrom] = useState(20);
  const [sweepTo, setSweepTo] = useState(20000);
  const [sweepSecs, setSweepSecs] = useState(20);
  const [playing, setPlaying] = useState(false);
  const [sweepNow, setSweepNow] = useState<number | null>(null);
  const nodes = useRef<{ osc?: OscillatorNode; gain?: GainNode; pan?: StereoPannerNode; raf?: number }>({});

  const stop = () => {
    const n = nodes.current;
    if (n.gain && n.osc) {
      const ctx = n.gain.context;
      n.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.015);
      n.osc.stop(ctx.currentTime + 0.1);
    }
    if (n.raf) cancelAnimationFrame(n.raf);
    nodes.current = {};
    setPlaying(false);
    setSweepNow(null);
  };

  const start = () => {
    stop();
    const ctx = audioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const pan = ctx.createStereoPanner();
    osc.type = wave;
    const at = ctx.currentTime;
    gain.gain.setValueAtTime(0, at);
    gain.gain.setTargetAtTime(volume / 100, at, 0.02);
    pan.pan.setValueAtTime(channel === "left" ? -1 : channel === "right" ? 1 : 0, at);
    if (channel === "alternate") for (let i = 0; i < 600; i++) pan.pan.setValueAtTime(i % 2 ? 1 : -1, at + i);
    if (mode === "sweep") {
      const a = Math.max(1, sweepFrom);
      const b = Math.max(1, sweepTo);
      osc.frequency.setValueAtTime(a, at);
      osc.frequency.exponentialRampToValueAtTime(b, at + sweepSecs);
      gain.gain.setTargetAtTime(0, at + sweepSecs, 0.02);
      osc.stop(at + sweepSecs + 0.2);
      const tick = () => {
        const p = Math.min(1, (ctx.currentTime - at) / sweepSecs);
        setSweepNow(a * Math.pow(b / a, p));
        if (p < 1) nodes.current.raf = requestAnimationFrame(tick);
        else stop();
      };
      nodes.current.raf = requestAnimationFrame(tick);
    } else osc.frequency.setValueAtTime(freq, at);
    osc.connect(gain).connect(pan).connect(ctx.destination);
    osc.start(at);
    nodes.current = { ...nodes.current, osc, gain, pan };
    setPlaying(true);
  };

  // Live updates while a steady tone plays.
  useEffect(() => {
    const n = nodes.current;
    if (!n.osc || mode !== "steady") return;
    n.osc.frequency.setTargetAtTime(freq, n.osc.context.currentTime, 0.01);
  }, [freq, mode]);
  useEffect(() => {
    const n = nodes.current;
    if (n.osc) n.osc.type = wave;
  }, [wave]);
  useEffect(() => {
    const n = nodes.current;
    if (n.gain) n.gain.gain.setTargetAtTime(volume / 100, n.gain.context.currentTime, 0.02);
  }, [volume]);
  useEffect(() => () => stop(), []);

  const setF = (f: number) => {
    const v = Math.max(1, Math.min(24000, f));
    setFreq(v);
    setFreqText(String(v));
  };

  const note = nearestNote(sweepNow ?? freq);

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
      <div className="flex min-w-0 flex-col items-center gap-5 rounded-xl border-2 border-ink bg-white p-6 shadow-chunky-sm">
        <p className="font-display text-[clamp(3rem,9vw,5.5rem)] font-extrabold tabular-nums leading-none text-ink" aria-live="polite">
          {Math.round(sweepNow ?? freq).toLocaleString()} <span className="text-2xl text-ink-muted">Hz</span>
        </p>
        <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-ink-muted">
          {t("Nearest note {note}", { note: note.name })} {note.cents ? t("({cents} cents)", { cents: `${note.cents > 0 ? "+" : ""}${note.cents}` }) : ""}
        </p>
        {mode === "steady" && (
          <>
            <input type="range" min={0} max={1000} value={toSlider(freq)} onChange={(e) => setF(fromSlider(Number(e.target.value)))} aria-label={t("Frequency (logarithmic)")} className="w-full max-w-lg accent-violet" />
            <div className="flex flex-wrap justify-center gap-1.5">
              {PRESETS.map((p) => (
                <Chip key={p} active={freq === p} onClick={() => setF(p)}>
                  {p >= 1000 ? `${p / 1000} kHz` : `${p} Hz`}
                </Chip>
              ))}
            </div>
          </>
        )}
        <ActionButton onClick={playing ? stop : start} tone={playing ? "coral" : "violet"} className="min-w-40">
          {playing ? <Square size={16} /> : <Play size={18} />} {playing ? t("Stop") : mode === "sweep" ? t("Start sweep") : t("Play")}
        </ActionButton>
        <Notice tone="warning">{t("Start with low volume, especially on headphones. High frequencies can be hard to hear but still loud, and some speakers can be damaged by long loud tones.")}</Notice>
      </div>

      <div className="min-w-0 space-y-4 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
        <SegmentedControl
          size="sm"
          label={msg("Mode")}
          value={mode}
          onChange={(v) => {
            stop();
            setMode(v);
          }}
          options={[
            { value: "steady", label: msg("Steady tone") },
            { value: "sweep", label: msg("Frequency sweep") },
          ]}
        />
        <SegmentedControl
          size="sm"
          label={msg("Waveform")}
          value={wave}
          onChange={setWave}
          options={[
            { value: "sine", label: msg("Sine") },
            { value: "square", label: msg("Square") },
            { value: "sawtooth", label: msg("Sawtooth") },
            { value: "triangle", label: msg("Triangle") },
          ]}
        />
        {mode === "steady" ? (
          <Field label={msg("Frequency (Hz) or note")} htmlFor="tg-f" hint={msg("Type a number (1–24000) or a note such as A4, C#5, Eb3.")}>
            <TextInput
              id="tg-f"
              value={freqText}
              onChange={(e) => {
                setFreqText(e.target.value);
                const n = Number(e.target.value);
                const fromNote = noteFrequency(e.target.value);
                if (Number.isFinite(n) && n > 0) setFreq(Math.min(24000, n));
                else if (fromNote) setFreq(Math.round(fromNote * 100) / 100);
              }}
              className="font-mono"
            />
          </Field>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            <Field label={msg("From Hz")} htmlFor="tg-sf">
              <TextInput id="tg-sf" inputMode="decimal" value={sweepFrom} onChange={(e) => setSweepFrom(Number(e.target.value) || 1)} className="font-mono" />
            </Field>
            <Field label={msg("To Hz")} htmlFor="tg-st">
              <TextInput id="tg-st" inputMode="decimal" value={sweepTo} onChange={(e) => setSweepTo(Number(e.target.value) || 1)} className="font-mono" />
            </Field>
            <Field label={msg("Seconds")} htmlFor="tg-ss">
              <TextInput id="tg-ss" inputMode="numeric" value={sweepSecs} onChange={(e) => setSweepSecs(Math.max(1, Math.min(600, Number(e.target.value) || 1)))} className="font-mono" />
            </Field>
          </div>
        )}
        <SegmentedControl
          size="sm"
          label={msg("Speaker / channel")}
          value={channel}
          onChange={(v) => {
            setChannel(v);
            if (playing) stop();
          }}
          options={[
            { value: "both", label: msg("Both") },
            { value: "left", label: msg("Left only") },
            { value: "right", label: msg("Right only") },
            { value: "alternate", label: msg("Alternate L/R") },
          ]}
        />
        <Field label={msg("Volume")} htmlFor="tg-vol">
          <RangeInput id="tg-vol" min={0} max={100} value={volume} onChange={setVolume} format={(v) => `${v}%`} />
        </Field>
        <p className="text-[11px] leading-relaxed text-ink-muted">
          {t("Uses Web Audio in your browser. A sweep runs exponentially, spending equal time per octave, which is how speakers and hearing tests are usually checked. What you can hear at the extremes depends on your speakers and your ears.")}
        </p>
      </div>
    </div>
  );
}
