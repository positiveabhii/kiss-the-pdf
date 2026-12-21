"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Sparkles, Trash2, Wand2 } from "lucide-react";
import { Checkbox, Field, Notice, PrimaryButton, RangeInput, SecondaryButton, Select } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { eqMagnitudeDb, type EqBand } from "../dsp/biquad";
import { createLoudnessMeter } from "../dsp/loudness";
import { REVERB_PRESETS } from "../dsp/reverb";
import { FADE_CURVES } from "../engine/fades";
import { voiceCleanupFx } from "../engine/fx-chain";
import { exportProject, downloadBlob, prepareClips, type ExportSettings } from "../engine/export";
import { renderWindow, reverbTail } from "../engine/graph";
import * as ops from "../engine/project";
import type { ClipFx, FadeCurve, TrackFx } from "../engine/types";
import { silencesInWorker } from "../worker/client";
import { fileExtension } from "../formats/encode";
import { OutputOptions, ProgressBar, defaultOutput, useChanged, type OutputChoice } from "../ui/kit";
import { fmtBytes, fmtDb, fmtTime } from "../ui/time";
import { themeColor, useThemeVersion } from "../ui/Waveform";
import type { Editor } from "./useEditor";
import { cn } from "@/lib/utils";

const label = "block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft";

function Section({ title, children, aside }: { title: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <section className="space-y-2.5 border-b-2 border-ink/10 pb-3 last:border-0">
      <div className="flex items-center gap-2">
        <h3 className="font-display text-[12px] font-extrabold uppercase tracking-[0.08em] text-ink">{title}</h3>
        <div className="ml-auto">{aside}</div>
      </div>
      {children}
    </section>
  );
}

function Toggle({ on, onChange, label: l }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={l}
      onClick={() => onChange(!on)}
      className={cn("relative h-5 w-9 shrink-0 rounded-full border-2 border-ink transition-colors", on ? "bg-violet" : "bg-white")}
    >
      <span className={cn("absolute top-0.5 h-3 w-3 rounded-full border-2 border-ink bg-white transition-[left]", on ? "left-[18px]" : "left-0.5")} />
    </button>
  );
}

// ---------------------------------------------------------------- Clip

export function ClipPanel({ ed }: { ed: Editor }) {
  const ids = [...ed.selectedClips];
  const clip = ed.project.clips.find((c) => c.id === ids[0]);
  const [busyNote, setBusyNote] = useState<string | null>(null);
  if (!clip) return <Notice>Select a clip on the timeline to change its volume, fades, speed, pitch and effects. Shift+click selects several.</Notice>;
  const srcDur = ed.sourceDuration(clip.sourceId);
  const state = ed.store.processState(clip.sourceId, clip.fx);
  const set = (patch: Partial<typeof clip>, lbl: string, key?: string) => ed.commit(ops.updateClips(ed.project, ids, () => patch), lbl, key);
  const setFx = (fx: ClipFx, lbl: string) => {
    let p = ed.project;
    for (const id of ids) {
      const c = p.clips.find((x) => x.id === id);
      if (c) p = ops.setClipFx(p, id, fx, ed.sourceDuration(c.sourceId));
    }
    ed.commit(p, lbl);
  };
  const fx = clip.fx;
  const speed = fx.speed ?? { tempo: 1, semitones: 0, keepPitch: true };
  const learnFromRange = () => {
    if (!ed.range) return setBusyNote("Select a stretch of noise only on the timeline first (drag on empty space or Alt+drag over the clip).");
    const a = clip.offset + (ed.range.start - clip.start);
    const b = clip.offset + (ed.range.end - clip.start);
    if (fx.speed || fx.reverse) return setBusyNote("Learning noise from a selection works on clips without speed or reverse.");
    if (a < 0 || b > srcDur || b - a < 0.2) return setBusyNote("The selection must be inside this clip and at least 0.2 s long.");
    setBusyNote(null);
    setFx({ ...fx, denoise: { reductionDb: fx.denoise?.reductionDb ?? 12, sensitivity: fx.denoise?.sensitivity ?? 1.5, profile: { start: a, end: b } } }, "Learn noise");
  };
  return (
    <div className="space-y-3">
      <Section title={ids.length > 1 ? `${ids.length} clips` : clip.name}>
        <p className="font-mono text-[11px] text-ink-muted">
          {fmtTime(clip.start, 2)} → {fmtTime(clip.start + clip.duration, 2)} · {fmtTime(clip.duration, 2)}
        </p>
        {state?.status === "working" && (
          <p className="flex items-center gap-1.5 text-xs font-bold text-ink">
            <Loader2 size={13} className="animate-spin" /> Applying effects: {state.step}… (plays the original until ready)
          </p>
        )}
        {state?.status === "error" && <Notice tone="error">{state.error}</Notice>}
        {state?.status === "ready" && state.report.notes.map((n) => <Notice key={n} tone="warning">{n}</Notice>)}
        <PrimaryButton
          className="!py-2 !text-sm"
          onClick={() => setFx({ ...voiceCleanupFx("standard", -16), speed: fx.speed, reverse: fx.reverse }, "Clean up voice")}
        >
          <Wand2 size={15} /> Clean up voice
        </PrimaryButton>
        <p className="text-[11px] leading-snug text-ink-muted">Noise reduction (learnt from quiet parts), rumble cut, clarity EQ, de-esser, gentle compression and −16 LUFS. Every step is editable below; the original is kept.</p>
      </Section>
      <Section title="Level & fades">
        <Field label="Clip gain" htmlFor="clip-gain">
          <RangeInput id="clip-gain" min={-24} max={24} step={0.5} value={clip.gainDb} onChange={(v) => set({ gainDb: v }, "Clip gain", `gain-${clip.id}`)} format={(v) => `${fmtDb(v)} dB`} />
        </Field>
        <div className="grid grid-cols-1 gap-2.5">
          <Field label="Fade in" htmlFor="fade-in">
            <RangeInput id="fade-in" min={0} max={Math.min(30, clip.duration)} step={0.05} value={clip.fadeIn.duration} onChange={(v) => set({ fadeIn: { ...clip.fadeIn, duration: v } }, "Fade in", `fi-${clip.id}`)} format={(v) => `${v.toFixed(1)}s`} />
          </Field>
          <Field label="Fade out" htmlFor="fade-out">
            <RangeInput id="fade-out" min={0} max={Math.min(30, clip.duration)} step={0.05} value={clip.fadeOut.duration} onChange={(v) => set({ fadeOut: { ...clip.fadeOut, duration: v } }, "Fade out", `fo-${clip.id}`)} format={(v) => `${v.toFixed(1)}s`} />
          </Field>
        </div>
        <Field label="Fade curve" htmlFor="fade-curve">
          <Select<FadeCurve> id="fade-curve" value={clip.fadeIn.curve} onChange={(v) => set({ fadeIn: { ...clip.fadeIn, curve: v }, fadeOut: { ...clip.fadeOut, curve: v } }, "Fade curve")} options={FADE_CURVES} />
        </Field>
        <div className="flex flex-wrap gap-1.5">
          <SecondaryButton onClick={() => set({ muted: !clip.muted }, clip.muted ? "Unmute clip" : "Mute clip")}>{clip.muted ? "Unmute clip" : "Mute clip"}</SecondaryButton>
          <SecondaryButton onClick={() => setFx({ ...fx, reverse: !fx.reverse }, "Reverse")}>{fx.reverse ? "Un-reverse" : "Reverse"}</SecondaryButton>
          <SecondaryButton onClick={() => ed.commit(ops.autoCrossfade(ed.project), "Crossfade overlaps")}>Crossfade overlaps</SecondaryButton>
        </div>
      </Section>
      <Section title="Speed & pitch">
        <Field label={`Speed ${speed.tempo.toFixed(2)}×`} htmlFor="clip-speed">
          <RangeInput id="clip-speed" min={0.5} max={2} step={0.05} value={speed.tempo} onChange={(v) => setFx({ ...fx, speed: { ...speed, tempo: v } }, "Speed")} format={(v) => `${v.toFixed(2)}×`} />
        </Field>
        <Field label="Pitch" htmlFor="clip-pitch">
          <RangeInput id="clip-pitch" min={-12} max={12} step={1} value={speed.keepPitch ? speed.semitones : 0} onChange={(v) => setFx({ ...fx, speed: { ...speed, semitones: v, keepPitch: true } }, "Pitch")} format={(v) => `${v > 0 ? "+" : ""}${v} st`} />
        </Field>
        <Checkbox id="keep-pitch" checked={speed.keepPitch} onChange={(v) => setFx({ ...fx, speed: { ...speed, keepPitch: v, semitones: v ? speed.semitones : 0 } }, "Keep pitch")} label="Keep pitch when changing speed" />
        {fx.speed && <SecondaryButton onClick={() => setFx({ ...fx, speed: undefined }, "Reset speed")}>Reset speed & pitch</SecondaryButton>}
      </Section>
      <Section title="Noise reduction" aside={<Toggle on={!!fx.denoise} onChange={(on) => setFx({ ...fx, denoise: on ? { reductionDb: 12, sensitivity: 1.5, profile: "auto" } : undefined }, "Noise reduction")} label="Noise reduction" />}>
        {fx.denoise && (
          <>
            <Field label="Reduction" htmlFor="nr-amt">
              <RangeInput id="nr-amt" min={3} max={30} step={1} value={fx.denoise.reductionDb} onChange={(v) => setFx({ ...fx, denoise: { ...fx.denoise!, reductionDb: v } }, "Noise reduction")} format={(v) => `${v} dB`} />
            </Field>
            <p className="text-[11px] text-ink-muted">Noise learnt from: {fx.denoise.profile === "auto" ? "the quietest parts (automatic)" : `selection ${fmtTime(fx.denoise.profile.start)}–${fmtTime(fx.denoise.profile.end)}`}</p>
            <div className="flex flex-wrap gap-1.5">
              <SecondaryButton onClick={learnFromRange}>Learn from selection</SecondaryButton>
              {fx.denoise.profile !== "auto" && <SecondaryButton onClick={() => setFx({ ...fx, denoise: { ...fx.denoise!, profile: "auto" } }, "Auto noise profile")}>Automatic</SecondaryButton>}
            </div>
            {busyNote && <Notice tone="warning">{busyNote}</Notice>}
          </>
        )}
      </Section>
      <Section title="Hum removal" aside={<Toggle on={!!fx.hum} onChange={(on) => setFx({ ...fx, hum: on ? { frequency: 50, harmonics: 4 } : undefined }, "Hum removal")} label="Hum removal" />}>
        {fx.hum && <SegmentedControl size="sm" value={fx.hum.frequency} onChange={(f) => setFx({ ...fx, hum: { ...fx.hum!, frequency: f } }, "Hum frequency")} options={[{ value: 50, label: "50 Hz" }, { value: 60, label: "60 Hz" }]} />}
      </Section>
      <Section title="EQ" aside={<Toggle on={!!fx.eq} onChange={(on) => setFx({ ...fx, eq: on ? defaultEq() : undefined }, "EQ")} label="Clip EQ" />}>
        {fx.eq && <EqEditor bands={fx.eq} onChange={(eq) => setFx({ ...fx, eq }, "EQ")} sampleRate={ed.project.sampleRate} />}
      </Section>
      <Section title="De-esser" aside={<Toggle on={!!fx.deess} onChange={(on) => setFx({ ...fx, deess: on ? { thresholdDb: -28, maxReductionDb: 6, frequency: 6500 } : undefined }, "De-esser")} label="De-esser" />}>
        {fx.deess && (
          <Field label="Threshold" htmlFor="ds-th">
            <RangeInput id="ds-th" min={-50} max={-10} step={1} value={fx.deess.thresholdDb} onChange={(v) => setFx({ ...fx, deess: { ...fx.deess!, thresholdDb: v } }, "De-esser")} format={(v) => `${v} dB`} />
          </Field>
        )}
      </Section>
      <Section title="Compressor" aside={<Toggle on={!!fx.compressor} onChange={(on) => setFx({ ...fx, compressor: on ? { thresholdDb: -22, ratio: 3, attackMs: 8, releaseMs: 140, kneeDb: 6, makeupDb: 0 } : undefined }, "Compressor")} label="Clip compressor" />}>
        {fx.compressor && <CompressorEditor c={fx.compressor} onChange={(c) => setFx({ ...fx, compressor: c }, "Compressor")} />}
      </Section>
      <Section title="Normalize" aside={<Toggle on={!!fx.normalize} onChange={(on) => setFx({ ...fx, normalize: on ? { mode: "lufs", target: -16, ceilingDb: -1 } : undefined }, "Normalize")} label="Normalize" />}>
        {fx.normalize && (
          <div className="grid grid-cols-2 gap-2">
            <Field label="Mode" htmlFor="nm-mode">
              <Select id="nm-mode" value={fx.normalize.mode} onChange={(m) => setFx({ ...fx, normalize: { ...fx.normalize!, mode: m, target: m === "peak" ? -1 : -16 } }, "Normalize")} options={[{ value: "lufs", label: "Loudness" }, { value: "peak", label: "Peak" }]} />
            </Field>
            <Field label="Target" htmlFor="nm-t">
              <Select
                id="nm-t"
                value={String(fx.normalize.target)}
                onChange={(v) => setFx({ ...fx, normalize: { ...fx.normalize!, target: Number(v) } }, "Normalize")}
                options={(fx.normalize.mode === "lufs" ? [-14, -16, -19, -23] : [-0.1, -1, -3, -6]).map((v) => ({ value: String(v), label: `${v} ${fx.normalize!.mode === "lufs" ? "LUFS" : "dBFS"}` }))}
              />
            </Field>
          </div>
        )}
      </Section>
      {Object.keys(fx).length > 0 && (
        <SecondaryButton onClick={() => setFx({}, "Remove all clip effects")}>
          <Trash2 size={13} /> Remove all effects
        </SecondaryButton>
      )}
    </div>
  );
}

function defaultEq(): EqBand[] {
  return [
    { type: "highpass", frequency: 80, q: 0.7, gainDb: 0 },
    { type: "lowshelf", frequency: 200, q: 0.7, gainDb: 0 },
    { type: "peaking", frequency: 1000, q: 1, gainDb: 0 },
    { type: "peaking", frequency: 3500, q: 1, gainDb: 0 },
    { type: "highshelf", frequency: 9000, q: 0.7, gainDb: 0 },
  ];
}

/** A 5-band EQ with a response curve (the same formulas as playback). */
function EqEditor({ bands, onChange, sampleRate }: { bands: EqBand[]; onChange: (b: EqBand[]) => void; sampleRate: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const theme = useThemeVersion();
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const w = c.clientWidth || 280;
    const h = 90;
    const dpr = window.devicePixelRatio || 1;
    c.width = w * dpr;
    c.height = h * dpr;
    const g = c.getContext("2d")!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    const ink = themeColor(c, "--color-ink", "#15112e");
    g.fillStyle = ink;
    g.globalAlpha = 0.15;
    g.fillRect(0, h / 2, w, 1);
    for (const f of [100, 1000, 10000]) g.fillRect((Math.log10(f / 20) / 3) * w, 0, 1, h);
    g.globalAlpha = 1;
    g.strokeStyle = themeColor(c, "--color-violet", "#5b3df5");
    g.lineWidth = 2;
    g.beginPath();
    for (let x = 0; x <= w; x += 2) {
      const f = 20 * Math.pow(1000, x / w);
      const db = Math.max(-18, Math.min(18, eqMagnitudeDb(bands, f, sampleRate)));
      const y = h / 2 - (db / 18) * (h / 2 - 4);
      if (x === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
  }, [bands, sampleRate, theme]);
  const names = ["Low cut", "Bass", "Mid", "Presence", "Air"];
  return (
    <div className="space-y-2">
      <canvas ref={ref} className="h-[90px] w-full rounded-lg border-2 border-ink bg-cream" aria-label="EQ response from 20 Hz to 20 kHz" role="img" />
      {bands.map((b, i) => (
        <div key={i} className="grid grid-cols-[64px_1fr] items-center gap-2">
          <span className="font-mono text-[10.5px] font-bold uppercase text-ink-soft">{names[i] ?? b.type}</span>
          {b.type === "highpass" ? (
            <RangeInput min={20} max={300} step={5} value={b.frequency} onChange={(v) => onChange(bands.map((x, j) => (j === i ? { ...x, frequency: v } : x)))} format={(v) => `${v} Hz`} />
          ) : (
            <RangeInput min={-12} max={12} step={0.5} value={b.gainDb} onChange={(v) => onChange(bands.map((x, j) => (j === i ? { ...x, gainDb: v } : x)))} format={(v) => `${fmtDb(v)}`} />
          )}
        </div>
      ))}
    </div>
  );
}

function CompressorEditor({ c, onChange }: { c: NonNullable<ClipFx["compressor"]>; onChange: (c: NonNullable<ClipFx["compressor"]>) => void }) {
  return (
    <div className="grid grid-cols-1 gap-2.5">
      <Field label="Threshold" htmlFor="cp-th">
        <RangeInput id="cp-th" min={-50} max={0} step={1} value={c.thresholdDb} onChange={(v) => onChange({ ...c, thresholdDb: v })} format={(v) => `${v}`} />
      </Field>
      <Field label="Ratio" htmlFor="cp-r">
        <RangeInput id="cp-r" min={1} max={20} step={0.5} value={c.ratio} onChange={(v) => onChange({ ...c, ratio: v })} format={(v) => `${v}:1`} />
      </Field>
      <Field label="Attack" htmlFor="cp-a">
        <RangeInput id="cp-a" min={1} max={100} step={1} value={c.attackMs} onChange={(v) => onChange({ ...c, attackMs: v })} format={(v) => `${v}ms`} />
      </Field>
      <Field label="Makeup" htmlFor="cp-m">
        <RangeInput id="cp-m" min={0} max={18} step={0.5} value={c.makeupDb} onChange={(v) => onChange({ ...c, makeupDb: v })} format={(v) => `${v}dB`} />
      </Field>
    </div>
  );
}

// ---------------------------------------------------------------- Track

export function TrackPanel({ ed }: { ed: Editor }) {
  const t = ed.project.tracks.find((x) => x.id === ed.selectedTrack) ?? ed.project.tracks[0];
  if (!t) return <Notice>Add a track or import audio first.</Notice>;
  const set = (fx: TrackFx, lbl: string, key?: string) => ed.commit(ops.updateTrack(ed.project, t.id, { fx }), lbl, key);
  return (
    <div className="space-y-3">
      <Section title={t.name}>
        <p className="text-[11px] text-ink-muted">Track effects run live while you play and are rendered the same way on export.</p>
        <Field label="Volume" htmlFor="tr-vol">
          <RangeInput id="tr-vol" min={-36} max={12} step={0.5} value={t.gainDb} onChange={(v) => ed.commit(ops.updateTrack(ed.project, t.id, { gainDb: v }), "Track volume", `tv-${t.id}`)} format={(v) => `${fmtDb(v)} dB`} />
        </Field>
        <Field label="Pan" htmlFor="tr-pan">
          <RangeInput id="tr-pan" min={-1} max={1} step={0.05} value={t.pan} onChange={(v) => ed.commit(ops.updateTrack(ed.project, t.id, { pan: v }), "Pan", `tp-${t.id}`)} format={(v) => (v === 0 ? "C" : v < 0 ? `L${Math.round(-v * 100)}` : `R${Math.round(v * 100)}`)} />
        </Field>
        <div className="flex gap-1.5">
          <SecondaryButton onClick={() => ed.commit(ops.moveTrack(ed.project, t.id, -1), "Move track up")}>Move up</SecondaryButton>
          <SecondaryButton onClick={() => ed.commit(ops.moveTrack(ed.project, t.id, 1), "Move track down")}>Move down</SecondaryButton>
        </div>
      </Section>
      <Section title="EQ" aside={<Toggle on={!!t.fx.eq} onChange={(on) => set({ ...t.fx, eq: on ? defaultEq() : undefined }, "Track EQ")} label="Track EQ" />}>
        {t.fx.eq && <EqEditor bands={t.fx.eq} onChange={(eq) => set({ ...t.fx, eq }, "Track EQ", `teq-${t.id}`)} sampleRate={ed.project.sampleRate} />}
      </Section>
      <Section title="Compressor" aside={<Toggle on={!!t.fx.compressor} onChange={(on) => set({ ...t.fx, compressor: on ? { thresholdDb: -20, ratio: 3, attackMs: 10, releaseMs: 150, kneeDb: 6, makeupDb: 3 } : undefined }, "Track compressor")} label="Track compressor" />}>
        {t.fx.compressor && <CompressorEditor c={t.fx.compressor} onChange={(c) => set({ ...t.fx, compressor: c }, "Track compressor", `tc-${t.id}`)} />}
      </Section>
      <Section title="Reverb" aside={<Toggle on={!!t.fx.reverb} onChange={(on) => set({ ...t.fx, reverb: on ? { preset: "room", mix: 0.2 } : undefined }, "Reverb")} label="Reverb" />}>
        {t.fx.reverb && (
          <>
            <Field label="Space" htmlFor="rv-p">
              <Select id="rv-p" value={t.fx.reverb.preset} onChange={(p) => set({ ...t.fx, reverb: { ...t.fx.reverb!, preset: p } }, "Reverb")} options={REVERB_PRESETS.map((r) => ({ value: r.id, label: r.name }))} />
            </Field>
            <Field label="Mix" htmlFor="rv-m">
              <RangeInput id="rv-m" min={0} max={1} step={0.05} value={t.fx.reverb.mix} onChange={(v) => set({ ...t.fx, reverb: { ...t.fx.reverb!, mix: v } }, "Reverb mix", `rm-${t.id}`)} format={(v) => `${Math.round(v * 100)}%`} />
            </Field>
          </>
        )}
      </Section>
    </div>
  );
}

// ---------------------------------------------------------------- Markers

export function MarkersPanel({ ed }: { ed: Editor }) {
  return (
    <div className="space-y-2">
      <div className="flex gap-1.5">
        <SecondaryButton onClick={() => ed.addMarker()}>Add marker at {fmtTime(ed.playhead)}</SecondaryButton>
        {ed.project.markers.length > 0 && (
          <SecondaryButton
            onClick={() => {
              const text = ed.project.markers.map((m) => `${fmtTime(m.time, 0).padStart(4, "0")} ${m.label}`).join("\n");
              void navigator.clipboard?.writeText(text);
              ed.setNotice("Chapters copied (YouTube / podcast format).");
            }}
          >
            Copy as chapters
          </SecondaryButton>
        )}
      </div>
      {ed.project.markers.length === 0 && <p className="text-xs text-ink-muted">Press M to drop a marker at the playhead. Markers move with ripple edits.</p>}
      <ul className="space-y-1.5">
        {ed.project.markers.map((m) => (
          <li key={m.id} className="flex items-center gap-2 rounded-lg border-2 border-ink bg-white px-2 py-1">
            <button type="button" onClick={() => ed.seek(m.time)} className="font-mono text-[11px] font-bold text-violet underline-offset-2 hover:underline">
              {fmtTime(m.time)}
            </button>
            <input
              value={m.label}
              onChange={(e) => ed.commit(ops.updateMarker(ed.project, m.id, { label: e.target.value }), "Rename marker", `mk-${m.id}`)}
              onBlur={ed.sealHistory}
              aria-label="Marker name"
              className="min-w-0 flex-1 rounded bg-transparent px-1 text-sm text-ink focus:bg-cream focus:outline-none"
            />
            <button type="button" onClick={() => ed.commit(ops.updateMarker(ed.project, m.id, { time: ed.playheadRef.current }), "Move marker")} className="rounded px-1 text-[10.5px] font-bold text-ink-soft hover:bg-butter-soft" title="Move to playhead">
              Here
            </button>
            <button type="button" onClick={() => ed.commit(ops.removeMarker(ed.project, m.id), "Remove marker")} aria-label={`Remove marker ${m.label}`} className="rounded p-0.5 text-ink-muted hover:bg-coral-soft hover:text-ink">
              <Trash2 size={13} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---------------------------------------------------------------- Silences

export function SilencePanel({ ed }: { ed: Editor }) {
  const [threshold, setThreshold] = useState(-45);
  const [minLen, setMinLen] = useState(1);
  const [keep, setKeep] = useState(0.3);
  const [found, setFound] = useState<{ start: number; end: number }[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const find = async () => {
    setBusy(true);
    setErr(null);
    setFound(null);
    try {
      const sr = 16000;
      const bufferFor = await prepareClips(ed.project, ed.store);
      const ch = await renderWindow(ed.project, bufferFor, 0, ed.duration, sr, 1);
      const ranges = await silencesInWorker(ch, sr, { thresholdDb: threshold, minSilenceSec: minLen, paddingSec: keep / 2 });
      setFound(ranges.map((r) => ({ start: r.start / sr, end: r.end / sr })).filter((r) => r.end - r.start > 0.05));
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };
  const total = (found ?? []).reduce((s, r) => s + r.end - r.start, 0);
  return (
    <div className="space-y-3">
      <p className="text-[11px] leading-snug text-ink-muted">Finds pauses in the whole mix (all tracks) and shortens each one to the pause you keep. Cuts are ripple edits on every track, in one undo step.</p>
      <Field label="Silence below" htmlFor="sl-th">
        <RangeInput id="sl-th" min={-70} max={-20} step={1} value={threshold} onChange={setThreshold} format={(v) => `${v} dB`} />
      </Field>
      <Field label="Longer than" htmlFor="sl-min">
        <RangeInput id="sl-min" min={0.3} max={5} step={0.1} value={minLen} onChange={setMinLen} format={(v) => `${v.toFixed(1)} s`} />
      </Field>
      <Field label="Keep a pause of" htmlFor="sl-keep">
        <RangeInput id="sl-keep" min={0} max={1.5} step={0.05} value={keep} onChange={setKeep} format={(v) => `${v.toFixed(2)} s`} />
      </Field>
      <SecondaryButton onClick={() => void find()} disabled={busy || ed.duration === 0}>
        {busy ? <Loader2 size={13} className="animate-spin" /> : null} Find silences
      </SecondaryButton>
      {err && <Notice tone="error">{err}</Notice>}
      {found && (
        <div className="space-y-2">
          <p className="text-sm text-ink">
            {found.length ? (
              <>
                Found <strong>{found.length}</strong> long pauses; removing them saves <strong>{fmtTime(total)}</strong>.
              </>
            ) : (
              "No pauses that long and that quiet. Try a higher threshold or a shorter length."
            )}
          </p>
          {found.length > 0 && (
            <PrimaryButton
              className="!py-2 !text-sm"
              onClick={() => {
                ed.cutRanges(found, `Remove ${found.length} silences`);
                setFound(null);
              }}
            >
              Remove silences
            </PrimaryButton>
          )}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Loudness + export

const TARGETS = [
  { label: "Streaming (Spotify, YouTube)", lufs: -14 },
  { label: "Podcast, Apple", lufs: -16 },
  { label: "Broadcast EBU R128", lufs: -23 },
];

export function LoudnessPanel({ ed }: { ed: Editor }) {
  const [res, setRes] = useState<{ integrated: number; truePeak: number; lra: number; shortMax: number } | null>(null);
  const [busy, setBusy] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const meterRef = useRef<HTMLDivElement>(null);
  const live = useLiveMeter(ed);
  const analyze = async () => {
    setErr(null);
    setBusy(0);
    try {
      const sr = ed.project.sampleRate;
      const bufferFor = await prepareClips(ed.project, ed.store);
      const meter = createLoudnessMeter(sr, 2);
      const chunk = 30;
      const pre = reverbTail(ed.project) + 0.5;
      for (let a = 0; a < ed.duration; a += chunk) {
        meter.push(await renderWindow(ed.project, bufferFor, a, Math.min(ed.duration, a + chunk), sr, 2, pre));
        setBusy(Math.min(1, (a + chunk) / ed.duration));
      }
      setRes({ integrated: meter.integrated(), truePeak: meter.truePeakDb(), lra: meter.lra(), shortMax: meter.shortTermMax() });
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  };
  if (useChanged([ed.project]) && res) setRes(null);
  return (
    <div className="space-y-3">
      <div ref={meterRef} className="space-y-1.5" aria-label="Output level" role="group">
        <span className={label}>Output level (live)</span>
        {(["L", "R"] as const).map((ch, i) => (
          <div key={ch} className="flex items-center gap-2">
            <span className="w-3 font-mono text-[10px] font-bold text-ink-soft">{ch}</span>
            <div className="relative h-3 flex-1 overflow-hidden rounded-full border-2 border-ink bg-white">
              <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-mint via-butter to-coral" style={{ width: `${Math.max(0, Math.min(100, ((live[i] + 60) / 60) * 100))}%` }} />
            </div>
            <span className="w-12 text-right font-mono text-[10px] font-bold text-ink">{Number.isFinite(live[i]) && live[i] > -90 ? live[i].toFixed(1) : "−∞"}</span>
          </div>
        ))}
      </div>
      <SecondaryButton onClick={() => void analyze()} disabled={busy !== null || ed.duration === 0}>
        {busy !== null ? `Measuring… ${Math.round(busy * 100)}%` : "Measure the whole mix"}
      </SecondaryButton>
      {err && <Notice tone="error">{err}</Notice>}
      {res && (
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            {[
              ["Integrated", `${fmtDb(res.integrated)} LUFS`],
              ["True peak", `${fmtDb(res.truePeak)} dBTP`],
              ["Short-term max", `${fmtDb(res.shortMax)} LUFS`],
              ["Loudness range", `${res.lra.toFixed(1)} LU`],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg border-2 border-ink bg-white px-2 py-1.5">
                <p className="font-mono text-[9.5px] font-bold uppercase tracking-wider text-ink-muted">{k}</p>
                <p className="font-display text-[15px] font-extrabold text-ink">{v}</p>
              </div>
            ))}
          </div>
          <ul className="space-y-1 text-[12px] text-ink">
            {TARGETS.map((t) => (
              <li key={t.lufs} className="flex justify-between gap-2">
                <span>{t.label}</span>
                <span className="font-mono font-bold">
                  {t.lufs} LUFS · {Number.isFinite(res.integrated) ? `${fmtDb(t.lufs - res.integrated)} dB` : "—"}
                </span>
              </li>
            ))}
          </ul>
          <p className="text-[11px] text-ink-muted">Set a loudness target in Export to hit it exactly, with a true-peak limiter (ITU-R BS.1770-4).</p>
        </div>
      )}
    </div>
  );
}

function useLiveMeter(ed: Editor): [number, number] {
  const [lv, setLv] = useState<[number, number]>([-Infinity, -Infinity]);
  useEffect(() => {
    if (!ed.playing) return;
    let raf = 0;
    let last = 0;
    const step = (now: number) => {
      if (now - last > 60) {
        last = now;
        const [a, b] = ed.getTransport().levels();
        setLv([20 * Math.log10(a || 1e-9), 20 * Math.log10(b || 1e-9)]);
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [ed.playing, ed]);
  return ed.playing ? lv : [-Infinity, -Infinity];
}

export function ExportPanel({ ed }: { ed: Editor }) {
  const [choice, setChoice] = useState<OutputChoice>(() => defaultOutput(ed.project.sampleRate, 2));
  const [what, setWhat] = useState<"all" | "range">("all");
  const [norm, setNorm] = useState<"off" | "-14" | "-16" | "-19" | "-23" | "peak">("off");
  const [limiter, setLimiter] = useState(true);
  const [progress, setProgress] = useState<{ f: number; l: string } | null>(null);
  const [result, setResult] = useState<{ blob: Blob; name: string; gainDb: number; tp: number } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const ctl = useRef<AbortController | null>(null);
  const range = what === "range" && ed.range ? ed.range : null;
  const dur = range ? range.end - range.start : ed.duration;
  if (useChanged([ed.project, choice, what, norm, limiter]) && result) setResult(null);
  const go = async () => {
    setErr(null);
    setResult(null);
    const c = new AbortController();
    ctl.current = c;
    try {
      const s: ExportSettings = {
        format: choice.format,
        bitrateKbps: choice.bitrateKbps,
        bitDepth: choice.bitDepth,
        sampleRate: choice.sampleRate,
        channels: choice.channels,
        normalize: norm === "off" ? undefined : norm === "peak" ? { mode: "peak", target: -1 } : { mode: "lufs", target: Number(norm) },
        ceilingDb: limiter || norm !== "off" ? -1 : null,
      };
      const r = await exportProject(ed.project, ed.store, s, range, (f, l) => setProgress({ f, l }), c.signal);
      const name = `${(ed.project.name || "mix").replace(/[^\w\- ]+/g, "").trim() || "mix"}${range ? "-selection" : ""}.${fileExtension(choice.format)}`;
      setResult({ blob: r.blob, name, gainDb: r.gainDb, tp: r.truePeakDb });
    } catch (e) {
      if (!(e instanceof Error && e.name === "AbortError")) setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setProgress(null);
    }
  };
  return (
    <div className="space-y-3">
      <SegmentedControl
        size="sm"
        label="Export"
        value={what}
        onChange={setWhat}
        options={[
          { value: "all", label: "Whole mix" },
          { value: "range", label: "Selection" },
        ]}
      />
      {what === "range" && !ed.range && <Notice tone="warning">Drag on empty timeline space to select a time range first.</Notice>}
      <OutputOptions value={choice} onChange={setChoice} duration={dur} sourceRate={ed.project.sampleRate} sourceChannels={2} />
      <Field label="Loudness" htmlFor="ex-norm">
        <Select
          id="ex-norm"
          value={norm}
          onChange={setNorm}
          options={[
            { value: "off", label: "Keep as mixed" },
            { value: "-14", label: "−14 LUFS · streaming" },
            { value: "-16", label: "−16 LUFS · podcast" },
            { value: "-19", label: "−19 LUFS · mono podcast" },
            { value: "-23", label: "−23 LUFS · broadcast" },
            { value: "peak", label: "Peak −1 dBFS" },
          ]}
        />
      </Field>
      <Checkbox id="ex-lim" checked={limiter || norm !== "off"} onChange={setLimiter} label="True-peak limiter at −1 dBTP (prevents clipping)" />
      {progress ? (
        <div className="space-y-2">
          <ProgressBar value={progress.f} label={progress.l} />
          <SecondaryButton onClick={() => ctl.current?.abort()}>Cancel</SecondaryButton>
        </div>
      ) : (
        <PrimaryButton onClick={() => void go()} disabled={dur <= 0}>
          <Sparkles size={16} /> Export {fmtTime(dur)}
        </PrimaryButton>
      )}
      {err && <Notice tone="error">{err}</Notice>}
      {result && (
        <div className="space-y-2 rounded-xl border-2 border-ink bg-mint-soft p-3">
          <p className="truncate text-sm font-bold text-ink">{result.name}</p>
          <p className="font-mono text-[11px] text-ink-soft">
            {fmtBytes(result.blob.size)} · true peak {fmtDb(result.tp)} dBTP{result.gainDb ? ` · gain ${fmtDb(result.gainDb)} dB` : ""}
          </p>
          <button type="button" onClick={() => downloadBlob(result.blob, result.name)} className="inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-ink bg-violet px-4 py-2 font-display text-sm font-bold text-white shadow-chunky-sm">
            Download
          </button>
        </div>
      )}
    </div>
  );
}
