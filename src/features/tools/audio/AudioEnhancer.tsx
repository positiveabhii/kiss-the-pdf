"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Ear, RotateCcw, Sparkles } from "lucide-react";
import { Checkbox, Field, Notice, PrimaryButton, RangeInput, SecondaryButton, Select } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Panel, Workbench } from "@/features/tools/kit/ui";
import { AUDIO_ACCEPT, baseName, bufferChannels, channelsToBuffer } from "./engine/decode";
import { STEP_LABELS } from "./engine/fx-chain";
import type { ClipFx } from "./engine/types";
import type { StoredAudio } from "./engine/store";
import { initialFormat } from "./AudioTrimmer";
import { ExportBlock, FileChip, MiniTransport, ProgressBar, audioDetail, toStored, useAudioFiles, useBufferPlayer, type LoadedAudio } from "./ui/kit";
import { ABSwitch, EmptyDrop, Meta, useSelectionFor, useSpaceKey, useTask } from "./ui/tools-kit";
import { dstToSrc, keepSegments, spliceSegments, srcToDst, type Segment } from "./ui/tools-logic";
import { Waveform } from "./ui/Waveform";
import { fmtTime } from "./ui/time";
import { processInWorker, silencesInWorker } from "./worker/client";

type Preset = "full" | "noise" | "silence";

interface Settings {
  nr: number;
  profile: "auto" | { start: number; end: number };
  hum: "off" | "50" | "60";
  deess: boolean;
  clarity: boolean;
  compress: boolean;
  loudness: "off" | "-14" | "-16" | "-19" | "-23";
  silence: boolean;
  thresholdDb: number;
  minSilence: number;
  keepPause: number;
}

const DEFAULTS: Record<Preset, Settings> = {
  full: { nr: 12, profile: "auto", hum: "off", deess: true, clarity: true, compress: true, loudness: "-16", silence: false, thresholdDb: -45, minSilence: 1, keepPause: 0.4 },
  noise: { nr: 14, profile: "auto", hum: "off", deess: false, clarity: false, compress: false, loudness: "off", silence: false, thresholdDb: -45, minSilence: 1, keepPause: 0.4 },
  silence: { nr: 0, profile: "auto", hum: "off", deess: false, clarity: false, compress: false, loudness: "off", silence: true, thresholdDb: -45, minSilence: 1, keepPause: 0.4 },
};

const LOUDNESS = [
  { value: "off", label: "Keep the level" },
  { value: "-14", label: "−14 LUFS · YouTube, streaming" },
  { value: "-16", label: "−16 LUFS · podcast (stereo), Apple" },
  { value: "-19", label: "−19 LUFS · podcast (mono)" },
  { value: "-23", label: "−23 LUFS · broadcast (EBU R128)" },
] as const;

/** The chain's offline effects for these settings (silence removal and loudness run after it). */
function fxFor(s: Settings): ClipFx {
  return {
    denoise: s.nr > 0 ? { reductionDb: s.nr, sensitivity: 1.5, profile: s.profile } : undefined,
    hum: s.hum !== "off" ? { frequency: Number(s.hum) as 50 | 60, harmonics: 5 } : undefined,
    eq: s.clarity
      ? [
          { type: "highpass", frequency: 80, q: 0.7, gainDb: 0 },
          { type: "peaking", frequency: 3200, q: 0.9, gainDb: 2.5 },
        ]
      : undefined,
    deess: s.deess ? { thresholdDb: -28, maxReductionDb: 6, frequency: 6500 } : undefined,
    compressor: s.compress ? { thresholdDb: -22, ratio: 3, attackMs: 8, releaseMs: 140, kneeDb: 6, makeupDb: 0 } : undefined,
  };
}

interface Enhanced {
  of: LoadedAudio;
  audio: StoredAudio;
  key: string;
  segs: Segment[] | null;
  notes: string[];
  summary: string[];
}

/** Noise reduction, hum removal, de-essing, clarity, compression, loudness and silence removal, with an A/B compare. */
export default function AudioEnhancer({ preset = "full" }: { preset?: Preset }) {
  const files = useAudioFiles();
  const audio = files.items[0];
  const [s, setS] = useState<Settings>(DEFAULTS[preset]);
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setS((p) => ({ ...p, [k]: v }));
  const [sel, setSel] = useSelectionFor(audio);
  const [enhancedFor, setEnhanced] = useState<Enhanced | null>(null);
  const enhanced = enhancedFor && enhancedFor.of === audio ? enhancedFor : null;
  const [view, setView] = useState<"a" | "b">("a");
  const player = useBufferPlayer();
  const task = useTask();
  const exportRef = useRef<HTMLDivElement>(null);

  const key = JSON.stringify(s);
  const stale = !!enhanced && enhanced.key !== key;
  const show = { noise: preset !== "silence", hum: preset !== "silence", full: preset === "full", silence: preset !== "noise" };
  const nothing = s.nr === 0 && s.hum === "off" && !s.deess && !s.clarity && !s.compress && s.loudness === "off" && !s.silence;
  const duration = audio?.buffer.duration ?? 0;

  const current = view === "b" && enhanced ? enhanced.audio.buffer : audio?.buffer;
  const togglePlay = () => {
    if (!current) return;
    if (player.playing) player.stop();
    else void player.play(view, current, 0);
  };
  useSpaceKey(togglePlay, !!audio);

  /** Switch Original/Enhanced; while playing, continue from the same moment in the other version. */
  const switchTo = (v: "a" | "b") => {
    if (v === view) return;
    setView(v);
    if (!audio || !player.playing || !enhanced) return;
    const pos = player.pos;
    const sr = audio.buffer.sampleRate;
    const t = enhanced.segs ? (v === "b" ? srcToDst(enhanced.segs, sr, pos) : dstToSrc(enhanced.segs, sr, pos)) : pos;
    const buf = v === "b" ? enhanced.audio.buffer : audio.buffer;
    void player.play(v, buf, Math.min(buf.duration - 0.01, Math.max(0, t)));
  };

  const enhance = () =>
    void task.run(async (signal, onP) => {
      if (!audio) return;
      player.stop();
      const settings = s;
      const sr = audio.buffer.sampleRate;
      const fx = fxFor(settings);
      const steps = STEP_LABELS.filter((_, i) => [fx.denoise, fx.hum, fx.eq, fx.deess, fx.compressor][i]).length + (settings.silence ? 1 : 0) + (settings.loudness !== "off" ? 1 : 0);
      let done = 0;
      const notes: string[] = [];
      const summary: string[] = [];
      let ch = bufferChannels(audio.buffer);
      if (Object.values(fx).some(Boolean)) {
        const r = await processInWorker(ch, sr, fx, {
          signal,
          onStep: (label) => onP(done++ / steps, label),
        });
        ch = r.channels;
        notes.push(...r.report.notes);
        done = steps - (settings.silence ? 1 : 0) - (settings.loudness !== "off" ? 1 : 0);
      }
      let segs: Segment[] | null = null;
      if (settings.silence) {
        onP(done / steps, "Finding silences");
        const ranges = await silencesInWorker(ch, sr, { thresholdDb: settings.thresholdDb, minSilenceSec: settings.minSilence, paddingSec: 0 }, signal);
        segs = keepSegments(ch[0].length, ranges, Math.round(settings.keepPause * sr));
        const before = ch[0].length;
        ch = spliceSegments(ch, segs, Math.round(0.01 * sr));
        const shortened = ranges.filter((r) => r.end - r.start > settings.keepPause * sr).length;
        summary.push(shortened ? `Shortened ${shortened} pause${shortened === 1 ? "" : "s"}, ${fmtTime((before - ch[0].length) / sr)} shorter.` : "No pause was long and quiet enough to shorten. Raise the threshold or lower the minimum length.");
        done++;
      }
      if (settings.loudness !== "off") {
        onP(done / steps, "Setting loudness");
        const r = await processInWorker(ch, sr, { normalize: { mode: "lufs", target: Number(settings.loudness), ceilingDb: -1 } }, { signal });
        ch = r.channels;
        notes.push(...r.report.notes);
        if (r.report.normalizeGainDb !== undefined) summary.push(`Loudness set to ${settings.loudness.replace("-", "−")} LUFS (${r.report.normalizeGainDb >= 0 ? "+" : "−"}${Math.abs(r.report.normalizeGainDb).toFixed(1)} dB), true peak ≤ −1 dBTP.`);
      }
      onP(1, "Done");
      setEnhanced({ of: audio, audio: toStored(channelsToBuffer(ch, sr)), key: JSON.stringify(settings), segs, notes, summary });
      setView("b");
      // Bring the export options into view inside the (scrolling) settings panel.
      requestAnimationFrame(() => exportRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }));
    });

  if (!audio) {
    const t =
      preset === "noise"
        ? { title: "Choose the noisy recording", sub: "Voice notes, interviews, lectures or video sound with fan, hiss, hum or room noise. MP3, WAV, M4A, FLAC, Ogg or a video." }
        : preset === "silence"
          ? { title: "Choose a recording with long pauses", sub: "Lectures, podcasts, meetings or voice-overs. MP3, WAV, M4A, FLAC, Ogg or a video." }
          : { title: "Choose a recording to enhance", sub: "Speech, podcasts, interviews or video sound. MP3, WAV, M4A, FLAC, Ogg or a video. Drop it here or click to browse." };
    return (
      <Workbench>
        <EmptyDrop accept={AUDIO_ACCEPT} onFiles={(f) => void files.add(f)} title={t.title} subtitle={t.sub} formatsLabel="Audio · processed on this device" busy={files.busy} errors={files.errors} />
      </Workbench>
    );
  }

  const selLen = sel ? sel.end - sel.start : 0;
  const canLearn = !!sel && selLen >= 0.2 && selLen < duration * 0.9;
  const profileText = s.profile === "auto" ? "Learnt automatically from the quietest parts." : `Learnt from ${fmtTime(s.profile.start)}–${fmtTime(s.profile.end)}.`;

  return (
    <Workbench>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Panel
          title="Compare"
          actions={
            <SecondaryButton onClick={() => (player.stop(), files.reset(), setView("a"))}>
              <RotateCcw size={13} /> New file
            </SecondaryButton>
          }
        >
          <div className="space-y-3">
            <FileChip name={audio.name} detail={audioDetail(audio)} />
            <div className="flex flex-wrap items-center gap-3">
              <MiniTransport playing={!!player.playing} pos={player.pos} duration={current?.duration ?? duration} onPlay={togglePlay} onStop={player.stop} />
              <div className="ml-auto">
                {enhanced ? (
                  <ABSwitch
                    label="Version to hear"
                    value={view}
                    onChange={switchTo}
                    options={[
                      { value: "a", label: "Original" },
                      { value: "b", label: "Enhanced" },
                    ]}
                  />
                ) : (
                  <span className="text-[11px] text-ink-muted">Press Enhance to compare.</span>
                )}
              </div>
            </div>
            <div className="space-y-1">
              <p className="font-display text-[10px] font-bold uppercase tracking-[0.1em] text-ink-soft">Original{show.noise && s.nr > 0 ? " · drag over a noise-only stretch to learn from it" : ""}</p>
              <Waveform
                audio={audio}
                height={enhanced ? 100 : 160}
                tone={view === "a" ? "violet" : "sky"}
                selection={show.noise ? sel : null}
                onSelection={show.noise ? setSel : undefined}
                playhead={player.playing === "a" ? player.pos : null}
                onSeek={(t) => (setView("a"), void player.play("a", audio.buffer, t))}
                label={`Original waveform of ${audio.name}`}
              />
            </div>
            {enhanced && (
              <div className="space-y-1">
                <p className="font-display text-[10px] font-bold uppercase tracking-[0.1em] text-ink-soft">
                  Enhanced · {fmtTime(enhanced.audio.buffer.duration)}
                  {stale ? " · settings changed, press Enhance again" : ""}
                </p>
                <Waveform
                  audio={enhanced.audio}
                  height={100}
                  tone={view === "b" ? "mint" : "sky"}
                  playhead={player.playing === "b" ? player.pos : null}
                  onSeek={(t) => (setView("b"), void player.play("b", enhanced.audio.buffer, t))}
                  label="Enhanced waveform"
                />
              </div>
            )}
            {enhanced && (enhanced.summary.length > 0 || enhanced.notes.length > 0) && (
              <div className="space-y-2">
                {enhanced.summary.map((t) => (
                  <Meta key={t}>{t}</Meta>
                ))}
                {enhanced.notes.map((n) => (
                  <Notice key={n} tone="warning">
                    {n}
                  </Notice>
                ))}
              </div>
            )}
            <p className="text-[11px] text-ink-muted">Space plays or stops. Switching Original/Enhanced while playing continues from the same moment{enhanced?.segs ? " (mapped across the removed pauses)" : ""}.</p>
          </div>
        </Panel>
        <Panel title={preset === "silence" ? "Remove silence" : preset === "noise" ? "Remove noise" : "Enhance"} bodyClassName="kp-scroll lg:max-h-[calc(100vh-250px)] lg:overflow-y-auto">
          <div className="space-y-4">
            {show.noise && (
              <div className="space-y-2">
                <Field label="Noise reduction" htmlFor="en-nr" hint={s.nr === 0 ? "Off." : "Lower it if the voice starts to sound watery."}>
                  <RangeInput id="en-nr" min={0} max={24} step={1} value={s.nr} onChange={(v) => set("nr", v)} format={(v) => (v === 0 ? "Off" : `${v} dB`)} />
                </Field>
                {s.nr > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="min-w-0 flex-1 text-[11px] text-ink-soft">{profileText}</p>
                    {s.profile === "auto" ? (
                      <SecondaryButton disabled={!canLearn} onClick={() => sel && set("profile", { start: sel.start, end: sel.end })} title={canLearn ? undefined : "Select 0.2 s or more of noise only on the Original waveform first"}>
                        <Ear size={13} aria-hidden="true" /> Learn from selection
                      </SecondaryButton>
                    ) : (
                      <SecondaryButton onClick={() => set("profile", "auto")}>Use automatic</SecondaryButton>
                    )}
                  </div>
                )}
              </div>
            )}
            {show.hum && (
              <SegmentedControl
                label="Remove hum"
                value={s.hum}
                onChange={(v) => set("hum", v)}
                options={[
                  { value: "off", label: "Off" },
                  { value: "50", label: "50 Hz" },
                  { value: "60", label: "60 Hz" },
                ]}
              />
            )}
            {show.full && (
              <div className="grid gap-2">
                <Checkbox id="en-deess" checked={s.deess} onChange={(v) => set("deess", v)} label="De-ess (tame sharp “s” sounds)" />
                <Checkbox id="en-clarity" checked={s.clarity} onChange={(v) => set("clarity", v)} label="Clarity (cut rumble below 80 Hz, lift presence)" />
                <Checkbox id="en-comp" checked={s.compress} onChange={(v) => set("compress", v)} label="Compression (even out loud and quiet words)" />
                <Field label="Loudness target" htmlFor="en-loud" hint={s.loudness === "off" ? undefined : "Integrated loudness, with a true-peak limiter at −1 dBTP."}>
                  <Select id="en-loud" value={s.loudness} onChange={(v) => set("loudness", v)} options={LOUDNESS.map((o) => ({ value: o.value, label: o.label }))} />
                </Field>
              </div>
            )}
            {show.silence && (
              <div className="space-y-3 rounded-xl border-2 border-ink bg-cream p-3">
                {preset === "full" ? (
                  <Checkbox id="en-sil" checked={s.silence} onChange={(v) => set("silence", v)} label="Remove long silences" />
                ) : (
                  <p className="font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">Silence rules</p>
                )}
                {s.silence && (
                  <>
                    <Field label="Silence threshold" htmlFor="en-th" hint="Quieter than this counts as silence. Raise it if background noise sits between sentences.">
                      <RangeInput id="en-th" min={-70} max={-20} step={1} value={s.thresholdDb} onChange={(v) => set("thresholdDb", v)} format={(v) => `${v} dB`} />
                    </Field>
                    <Field label="Minimum length" htmlFor="en-min" hint="Only pauses longer than this are shortened.">
                      <RangeInput id="en-min" min={0.3} max={5} step={0.1} value={s.minSilence} onChange={(v) => set("minSilence", v)} format={(v) => `${v.toFixed(1)} s`} />
                    </Field>
                    <Field label="Keep a pause of" htmlFor="en-keep" hint="Each long pause becomes this short, with a soft join.">
                      <RangeInput id="en-keep" min={0} max={Math.min(1.5, s.minSilence)} step={0.05} value={Math.min(s.keepPause, s.minSilence)} onChange={(v) => set("keepPause", v)} format={(v) => `${v.toFixed(2)} s`} />
                    </Field>
                  </>
                )}
              </div>
            )}
            {task.progress ? (
              <div className="space-y-2">
                <ProgressBar value={task.progress.f} label={task.progress.label} />
                <SecondaryButton onClick={task.cancel}>Cancel</SecondaryButton>
              </div>
            ) : (
              <PrimaryButton onClick={enhance} disabled={nothing}>
                <Sparkles size={16} aria-hidden="true" /> {enhanced && !stale ? "Enhance again" : "Enhance"}
              </PrimaryButton>
            )}
            {nothing && <p className="text-[11px] text-ink-muted">Everything is switched off: turn on at least one step.</p>}
            {task.error && <Notice tone="error">{task.error}</Notice>}
            {enhanced && !stale && (
              <div ref={exportRef}>
              <ExportBlock
                duration={enhanced.audio.buffer.duration}
                sourceRate={enhanced.audio.buffer.sampleRate}
                sourceChannels={enhanced.audio.buffer.numberOfChannels}
                baseName={baseName(audio.name)}
                suffix={preset === "silence" ? "no-silence" : preset === "noise" ? "denoised" : "enhanced"}
                actionLabel="Export"
                initial={initialFormat(audio.name)}
                run={async () => ({ channels: bufferChannels(enhanced.audio.buffer), sampleRate: enhanced.audio.buffer.sampleRate })}
              />
              </div>
            )}
            <Notice>
              {preset === "silence"
                ? "Pauses are shortened, not deleted, so speech keeps a natural rhythm. Breaths and soft room noise louder than the threshold count as sound."
                : "Removes steady noise: fans, air conditioning, hiss, hum and room tone. Sudden sounds (a door, a dog, other voices) and clipped, distorted audio can’t be repaired."}
              {preset !== "full" && (
                <>
                  {" "}
                  For de-essing, compression and loudness too, use the{" "}
                  <Link href="/audio-enhancer" className="font-bold underline">
                    Audio Enhancer
                  </Link>
                  .
                </>
              )}
            </Notice>
          </div>
        </Panel>
      </div>
    </Workbench>
  );
}
