"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Headphones, Loader2, RotateCcw } from "lucide-react";
import { Checkbox, Field, Notice, NumberInput, RangeInput, SecondaryButton } from "@/features/tools/core/ui";
import { Panel, Workbench, Chip } from "@/features/tools/kit/ui";
import { AUDIO_ACCEPT, bufferChannels, baseName, channelsToBuffer } from "./engine/decode";
import { initialFormat } from "./AudioTrimmer";
import { ExportBlock, FileChip, audioDetail, getPreviewContext, useAudioFiles, type LoadedAudio } from "./ui/kit";
import { EmptyDrop, Meta, useSpaceKey } from "./ui/tools-kit";
import { tapeSemitones } from "./ui/tools-logic";
import { Waveform } from "./ui/Waveform";
import { fmtTime } from "./ui/time";
import { processInWorker } from "./worker/client";

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const PITCHES = [-12, -2, -1, 0, 1, 2, 12];
/** Seconds of output the keep-pitch preview renders at a time. */
const EXCERPT = 8;

const clamp = (v: number, lo: number, hi: number, dflt: number) => (Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : dflt);
const fmtSemis = (s: number) => `${s > 0 ? "+" : s < 0 ? "−" : ""}${Math.abs(s) % 1 ? Math.abs(s).toFixed(1) : Math.abs(s)} st`;

/**
 * Plays a buffer at a playback rate and reports a position in *source*
 * seconds: pos = origin + elapsed · scale. Tape previews play the original
 * at rate = tempo; keep-pitch previews play a processed excerpt at rate 1
 * with scale = tempo, so the playhead still follows the original.
 */
function useRatePlayer() {
  const [playing, setPlaying] = useState<string | null>(null);
  const [pos, setPos] = useState(0);
  const node = useRef<AudioBufferSourceNode | null>(null);
  const anchor = useRef({ ctxTime: 0, origin: 0, scale: 1 });
  const raf = useRef(0);

  const now = () => getPreviewContext().currentTime;
  const current = useCallback(() => anchor.current.origin + (now() - anchor.current.ctxTime) * anchor.current.scale, []);

  const stop = useCallback(() => {
    cancelAnimationFrame(raf.current);
    const n = node.current;
    node.current = null;
    if (n) {
      n.onended = null;
      try {
        n.stop();
      } catch {
        /* not started */
      }
      n.disconnect();
    }
    setPlaying(null);
  }, []);

  const play = useCallback(
    async (key: string, buffer: AudioBuffer, o: { offset?: number; rate?: number; origin?: number; scale?: number } = {}) => {
      stop();
      const ctx = getPreviewContext();
      if (ctx.state !== "running") await ctx.resume();
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.playbackRate.value = o.rate ?? 1;
      src.connect(ctx.destination);
      src.start(0, Math.max(0, Math.min(buffer.duration, o.offset ?? 0)));
      anchor.current = { ctxTime: ctx.currentTime, origin: o.origin ?? o.offset ?? 0, scale: o.scale ?? o.rate ?? 1 };
      node.current = src;
      setPlaying(key);
      src.onended = () => {
        if (node.current === src) stop();
      };
      const step = () => {
        setPos(current());
        raf.current = requestAnimationFrame(step);
      };
      raf.current = requestAnimationFrame(step);
    },
    [stop, current],
  );

  /** Changes the rate of a playing tape preview without a restart. */
  const setRate = useCallback(
    (rate: number) => {
      const n = node.current;
      if (!n) return;
      anchor.current = { ctxTime: now(), origin: current(), scale: rate };
      n.playbackRate.setTargetAtTime(rate, now(), 0.01);
    },
    [current],
  );

  useEffect(() => stop, [stop]);
  return { playing, pos, play, stop, setRate, current };
}

/** Speed up or slow down audio with or without changing its pitch, or change the pitch alone. */
export default function ChangeAudioSpeed({ mode = "speed" }: { mode?: "speed" | "pitch" }) {
  const files = useAudioFiles();
  const audio = files.items[0];
  const [tempoIn, setTempoIn] = useState(1);
  const [semisIn, setSemisIn] = useState(0);
  const [keepPitch, setKeepPitch] = useState(true);
  const tempo = clamp(tempoIn, 0.5, 2, 1);
  const semis = keepPitch ? clamp(semisIn, -12, 12, 0) : tapeSemitones(tempo);
  const player = useRatePlayer();
  const [rendering, setRendering] = useState(false);
  const [appliedFor, setApplied] = useState<{ audio: LoadedAudio; key: string } | null>(null);
  const applied = appliedFor && appliedFor.audio === audio ? appliedFor.key : null;
  const renderCtl = useRef<AbortController | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const settingsKey = `${tempo.toFixed(4)}|${semis.toFixed(3)}|${keepPitch}`;
  const unchanged = Math.abs(tempo - 1) < 1e-4 && Math.abs(semis) < 1e-3;
  const duration = audio?.buffer.duration ?? 0;
  const outDuration = duration / tempo;


  /** Renders EXCERPT seconds (of output) from source time `from` and plays them. */
  const playExcerpt = async (from: number) => {
      if (!audio) return;
      renderCtl.current?.abort();
      const c = new AbortController();
      renderCtl.current = c;
      const sr = audio.buffer.sampleRate;
      const a = Math.round(Math.max(0, Math.min(duration - 0.05, from)) * sr);
      const b = Math.min(audio.buffer.length, a + Math.round(EXCERPT * tempo * sr));
      setRendering(true);
      try {
        const chans = bufferChannels(audio.buffer).map((ch) => ch.subarray(a, b));
        const { channels } = await processInWorker(chans, sr, { speed: { tempo, semitones: semis, keepPitch: true } }, { signal: c.signal });
        if (renderCtl.current !== c) return;
        await player.play("preview", channelsToBuffer(channels, sr), { offset: 0, rate: 1, origin: a / sr, scale: tempo });
      } catch (e) {
        if (!(e instanceof Error && e.name === "AbortError")) setNotice(e instanceof Error ? e.message : String(e));
      } finally {
        if (renderCtl.current === c) {
          renderCtl.current = null;
          setRendering(false);
        }
      }
  };

  const startPreview = (from = player.playing === "preview" ? player.current() : 0) => {
    if (!audio) return;
    setNotice(null);
    if (keepPitch) void playExcerpt(from);
    else void player.play("preview", audio.buffer, { offset: from, rate: tempo });
  };

  // Live preview: tape mode follows the slider instantly; keep-pitch re-renders the excerpt after a short pause.
  const live = useRef({ tempo, semis, keepPitch });
  useEffect(() => {
    const prev = live.current;
    live.current = { tempo, semis, keepPitch };
    if (player.playing !== "preview" || !audio) return;
    if (!keepPitch && !prev.keepPitch) {
      player.setRate(tempo);
      return;
    }
    const t = window.setTimeout(() => {
      const from = player.current();
      if (keepPitch) void playExcerpt(from);
      else void player.play("preview", audio.buffer, { offset: from, rate: tempo });
    }, 220);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reacts to the settings only
  }, [tempo, semis, keepPitch]);

  const togglePreview = () => {
    if (player.playing || rendering) {
      renderCtl.current?.abort();
      setRendering(false);
      player.stop();
    } else startPreview(0);
  };
  useSpaceKey(togglePreview, !!audio);

  const speedPresets = SPEEDS.map((s) => (
    <Chip key={s} active={Math.abs(tempo - s) < 1e-4} onClick={() => setTempoIn(s)}>
      {s}×
    </Chip>
  ));

  if (!audio) {
    return (
      <Workbench>
        <EmptyDrop
          accept={AUDIO_ACCEPT}
          onFiles={(f) => void files.add(f)}
          title={mode === "pitch" ? "Choose a song or recording to repitch" : "Choose an audio file to speed up or slow down"}
          subtitle="MP3, WAV, M4A, FLAC, Ogg or the sound of a video. Drop it here or click to browse."
          formatsLabel="Audio · processed on this device"
          busy={files.busy}
          errors={files.errors}
        />
      </Workbench>
    );
  }

  const speedField = (
    <div className="space-y-2" key="speed">
      <Field label="Speed" htmlFor="sp-speed-range">
        <RangeInput id="sp-speed-range" min={0.5} max={2} step={0.01} value={tempo} onChange={setTempoIn} format={(v) => `${v.toFixed(2)}×`} />
      </Field>
      <div className="flex flex-wrap items-center gap-1.5">
        {speedPresets}
        <label htmlFor="sp-speed" className="sr-only">
          Speed (0.5 to 2)
        </label>
        <div className="ml-auto w-[104px]">
          <NumberInput id="sp-speed" min={0.5} max={2} step={0.05} value={tempoIn} onChange={setTempoIn} suffix="×" />
        </div>
      </div>
    </div>
  );

  const pitchField = (
    <div className="space-y-2" key="pitch">
      <Field label="Pitch" htmlFor="sp-pitch-range" hint={keepPitch ? "Semitones; 12 is one octave. The length stays the same." : `Linked to the speed in tape mode: ${fmtSemis(Math.round(semis * 10) / 10)}.`}>
        <div className={keepPitch ? "" : "pointer-events-none opacity-50"}>
          <RangeInput id="sp-pitch-range" min={-12} max={12} step={1} value={Math.round(semis * 10) / 10} onChange={(v) => keepPitch && setSemisIn(v)} format={(v) => fmtSemis(v)} />
        </div>
      </Field>
      <div className="flex flex-wrap items-center gap-1.5">
        {PITCHES.map((p) => (
          <button
            key={p}
            type="button"
            disabled={!keepPitch}
            onClick={() => setSemisIn(p)}
            aria-pressed={keepPitch && Math.abs(semis - p) < 1e-3}
            className={`rounded-full border-2 border-ink px-2.5 py-1 font-mono text-[11px] font-bold disabled:cursor-not-allowed disabled:opacity-40 ${keepPitch && Math.abs(semis - p) < 1e-3 ? "bg-ink text-white" : "bg-white text-ink hover:bg-butter-soft"}`}
          >
            {p === 0 ? "0" : fmtSemis(p)}
          </button>
        ))}
        <label htmlFor="sp-pitch" className="sr-only">
          Pitch in semitones (−12 to 12)
        </label>
        <div className="ml-auto w-[104px]">
          <NumberInput id="sp-pitch" min={-12} max={12} step={0.5} value={keepPitch ? semisIn : Math.round(semis * 10) / 10} onChange={setSemisIn} disabled={!keepPitch} suffix="st" />
        </div>
      </div>
    </div>
  );

  const previewing = player.playing === "preview" || rendering;
  const playhead = player.playing === "preview" || player.playing === "orig" ? player.pos : null;

  return (
    <Workbench>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Panel
          title="Listen"
          actions={
            <SecondaryButton onClick={() => (player.stop(), files.reset())}>
              <RotateCcw size={13} /> New file
            </SecondaryButton>
          }
        >
          <div className="space-y-3">
            <FileChip name={audio.name} detail={audioDetail(audio)} />
            <Waveform
              audio={audio}
              height={140}
              playhead={playhead}
              onSeek={(t) => startPreview(t)}
              label={`Waveform of ${audio.name}. Click to preview from that point`}
            />
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={togglePreview}
                aria-pressed={previewing}
                className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-violet px-4 py-2 font-display text-sm font-bold text-white shadow-chunky-sm transition-transform hover:-translate-y-px active:translate-y-0.5 active:shadow-none focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac"
              >
                {rendering ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : <Headphones size={15} aria-hidden="true" />}
                {previewing ? "Stop preview" : "Preview"}
              </button>
              <SecondaryButton onClick={() => (player.playing === "orig" ? player.stop() : void player.play("orig", audio.buffer, { offset: 0 }))}>
                {player.playing === "orig" ? "Stop original" : "Play original"}
              </SecondaryButton>
              <span className="font-mono text-[12px] font-bold text-ink">
                {fmtTime(playhead ?? 0)} <span className="text-ink-muted">/ {fmtTime(duration)}</span>
              </span>
            </div>
            <p className="text-[11px] leading-snug text-ink-muted">
              {keepPitch
                ? `Keep pitch: the preview plays ${EXCERPT} s at a time, processed with the same time-stretch as Apply, and re-renders a moment after you move a slider. Click the waveform to preview from there.`
                : "Tape mode: the preview follows the slider instantly, exactly as Apply will sound. Click the waveform to preview from there."}{" "}
              Space starts and stops it.
            </p>
            {notice && <Notice tone="error">{notice}</Notice>}
          </div>
        </Panel>
        <Panel title={mode === "pitch" ? "Pitch and speed" : "Speed and pitch"}>
          <div className="space-y-4">
            {mode === "pitch" ? [pitchField, speedField] : [speedField, pitchField]}
            <div className="space-y-1">
              <Checkbox id="sp-keep" checked={keepPitch} onChange={setKeepPitch} label="Keep pitch" />
              <p className="text-[11px] leading-snug text-ink-muted">
                {keepPitch ? "Time-stretch (WSOLA): the speed changes and the pitch only moves if you set it." : "Tape-style: pitch follows speed (2× is an octave up), with no stretch artefacts."}
              </p>
            </div>
            <Meta>
              Length: <strong>{fmtTime(duration)}</strong> → <strong>{fmtTime(outDuration)}</strong>
            </Meta>
            {unchanged && <p className="text-[11px] text-ink-muted">Move Speed or Pitch first: at 1× and 0 semitones there is nothing to change.</p>}
            <ExportBlock
              duration={outDuration}
              sourceRate={audio.sampleRate}
              sourceChannels={audio.buffer.numberOfChannels}
              baseName={baseName(audio.name)}
              suffix={Math.abs(tempo - 1) > 1e-4 ? `${Number(tempo.toFixed(2))}x` : `${semis > 0 ? "+" : ""}${Number(semis.toFixed(1))}st`}
              actionLabel="Apply"
              disabled={unchanged}
              initial={initialFormat(audio.name)}
              extra={applied && applied !== settingsKey ? <Notice tone="warning">The settings changed after the last Apply. Press Apply again to save them.</Notice> : null}
              run={async (_choice, onP, signal) => {
                player.stop();
                const key = settingsKey;
                onP(0.05, keepPitch ? "Time-stretching" : "Changing speed");
                const { channels } = await processInWorker(bufferChannels(audio.buffer), audio.buffer.sampleRate, { speed: { tempo, semitones: keepPitch ? semis : 0, keepPitch } }, { signal });
                setApplied({ audio, key });
                return { channels, sampleRate: audio.buffer.sampleRate };
              }}
            />
          </div>
        </Panel>
      </div>
    </Workbench>
  );
}
