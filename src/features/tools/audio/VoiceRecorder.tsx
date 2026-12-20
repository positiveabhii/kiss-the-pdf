"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Circle, Mic, Pause, Play, Sparkles, Square, Trash2 } from "lucide-react";
import { Checkbox, Field, Notice, SecondaryButton, Select, TextInput } from "@/features/tools/core/ui";
import { Panel, Workbench } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { channelsToBuffer, toAudioBuffer } from "./engine/decode";
import { voiceCleanupFx } from "./engine/fx-chain";
import { MicRecorder } from "./engine/recorder";
import type { StoredAudio } from "./engine/store";
import { processInWorker } from "./worker/client";
import { TranscriptPanel } from "./ai/TranscriptPanel";
import { rippleTranscript, type Transcript } from "./ai/transcript";
import { ExportBlock, PlayToggle, ProgressBar, getPreviewContext, toStored, useBufferPlayer } from "./ui/kit";
import { ABSwitch, Meta, TimeField, useSpaceKey, useTask } from "./ui/tools-kit";
import { keepSegments, spliceSegments } from "./ui/tools-logic";
import { Waveform } from "./ui/Waveform";
import { fmtTime } from "./ui/time";

interface Take {
  id: string;
  name: string;
  original: StoredAudio;
  cleaned: StoredAudio | null;
  transcript: Transcript | null;
}

type Phase = "idle" | "starting" | "recording" | "paused";
type Version = "original" | "cleaned";

const fileSafe = (s: string) => s.trim().replace(/[\\/:*?"<>|]+/g, "-").replace(/\s+/g, "-").toLowerCase() || "recording";
const bufferChannels = (b: AudioBuffer) => Array.from({ length: b.numberOfChannels }, (_, i) => b.getChannelData(i));

/** Records from a microphone into memory, then trims, cleans up, transcribes and saves. */
export default function VoiceRecorder() {
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [deviceId, setDeviceId] = useState("");
  const [ns, setNs] = useState(true);
  const [ec, setEc] = useState(true);
  const [agc, setAgc] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [level, setLevel] = useState(0);
  const [peakHold, setPeakHold] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [blocked, setBlocked] = useState(false);
  const [takes, setTakes] = useState<Take[]>([]);
  const [selId, setSelId] = useState<string | null>(null);
  const [version, setVersion] = useState<Version>("original");
  const [sel, setSel] = useState<{ start: number; end: number } | null>(null);
  const [strength, setStrength] = useState<"gentle" | "standard" | "strong">("standard");
  const [notes, setNotes] = useState<string[]>([]);
  const rec = useRef<MicRecorder | null>(null);
  const raf = useRef(0);
  const count = useRef(0);
  const player = useBufferPlayer();
  const clean = useTask();

  const take = takes.find((t) => t.id === selId) ?? null;
  const shown: StoredAudio | null = take ? (version === "cleaned" && take.cleaned ? take.cleaned : take.original) : null;
  const duration = shown?.buffer.duration ?? 0;

  const refreshDevices = useCallback(async () => {
    try {
      setDevices(await MicRecorder.devices());
    } catch {
      /* listing is optional */
    }
  }, []);

  // Inputs (labels appear only after permission), and whether the microphone is blocked.
  useEffect(() => {
    void MicRecorder.devices()
      .then(setDevices)
      .catch(() => {});
    navigator.mediaDevices?.addEventListener?.("devicechange", refreshDevices);
    let status: PermissionStatus | null = null;
    const onPerm = () => setBlocked(status?.state === "denied");
    void navigator.permissions
      ?.query({ name: "microphone" as PermissionName })
      .then((s) => {
        status = s;
        onPerm();
        s.addEventListener("change", onPerm);
      })
      .catch(() => {});
    return () => {
      navigator.mediaDevices?.removeEventListener?.("devicechange", refreshDevices);
      status?.removeEventListener("change", onPerm);
    };
  }, [refreshDevices]);

  // Recordings live only in this tab: warn before leaving.
  const unsaved = takes.length > 0 || phase !== "idle";
  useEffect(() => {
    if (!unsaved) return;
    const on = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", on);
    return () => window.removeEventListener("beforeunload", on);
  }, [unsaved]);

  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      if (rec.current) rec.current.stop();
    },
    [],
  );

  // Picking another recording resets the trim and the A/B choice.
  const [selFor, setSelFor] = useState<string | null>(null);
  if (selFor !== selId) {
    setSelFor(selId);
    setSel(take ? { start: 0, end: take.original.buffer.duration } : null);
    setVersion("original");
    setNotes([]);
  }

  const meterLoop = () => {
    const r = rec.current;
    if (!r) return;
    setElapsed(r.seconds());
    const l = r.isPaused() ? 0 : r.level();
    // meter ballistics: instant rise, smooth fall (about 40 dB per second at 60 fps)
    setLevel((p) => Math.max(l, p * 0.93));
    setPeakHold((p) => Math.max(l, p * 0.985));
    raf.current = requestAnimationFrame(meterLoop);
  };

  const start = async () => {
    setError(null);
    player.stop();
    setPhase("starting");
    const r = new MicRecorder(getPreviewContext());
    try {
      await r.start({ deviceId: deviceId || undefined, noiseSuppression: ns, echoCancellation: ec, autoGainControl: agc });
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setError(msg);
      if (/blocked/i.test(msg)) setBlocked(true);
      setPhase("idle");
      return;
    }
    setBlocked(false);
    rec.current = r;
    setElapsed(0);
    setPhase("recording");
    void refreshDevices();
    raf.current = requestAnimationFrame(meterLoop);
  };

  const togglePause = () => {
    const r = rec.current;
    if (!r) return;
    const p = !r.isPaused();
    r.pause(p);
    setPhase(p ? "paused" : "recording");
  };

  const stop = () => {
    const r = rec.current;
    if (!r) return;
    cancelAnimationFrame(raf.current);
    rec.current = null;
    const out = r.stop();
    setPhase("idle");
    setLevel(0);
    setPeakHold(0);
    if (!out.channels[0]?.length) {
      setError("Nothing was recorded. Check that the right microphone is chosen and try again.");
      return;
    }
    count.current += 1;
    const t: Take = { id: `take-${Date.now()}`, name: `Recording ${count.current}`, original: toStored(channelsToBuffer(out.channels, out.sampleRate)), cleaned: null, transcript: null };
    setTakes((prev) => [...prev, t]);
    setSelId(t.id);
  };

  const updateTake = (id: string, f: (t: Take) => Take) => setTakes((prev) => prev.map((t) => (t.id === id ? f(t) : t)));

  const remove = (id: string) => {
    player.stop();
    setTakes((prev) => {
      const next = prev.filter((t) => t.id !== id);
      if (selId === id) setSelId(next[next.length - 1]?.id ?? null);
      return next;
    });
  };

  const cleanUp = async () => {
    if (!take) return;
    const id = take.id;
    const src = take.original.buffer;
    const res = await clean.run(async (signal, onP) => {
      const steps = 4;
      let n = 0;
      return processInWorker(bufferChannels(src), src.sampleRate, voiceCleanupFx(strength), {
        signal,
        onStep: (label) => onP(Math.min(0.95, ++n / (steps + 1)), label),
      });
    });
    if (!res) return;
    const stored = toStored(channelsToBuffer(res.channels, src.sampleRate));
    updateTake(id, (t) => ({ ...t, cleaned: stored }));
    setNotes(res.report.notes);
    switchVersion("cleaned", stored);
  };

  /** A/B: switch versions at the same playback position. */
  const switchVersion = (v: Version, cleanedOverride?: StoredAudio) => {
    if (!take) return;
    const target = v === "cleaned" ? (cleanedOverride ?? take.cleaned) : take.original;
    setVersion(v);
    if (target && player.playing === "take") void player.play("take", target.buffer, Math.min(player.pos, target.buffer.duration - 0.01));
  };

  const playToggle = () => {
    if (!shown || !sel) return;
    if (player.playing === "take") player.stop();
    else void player.play("take", shown.buffer, sel.start, sel.end);
  };
  useSpaceKey(playToggle, !!shown && phase === "idle");

  /** Mono 16 kHz audio of the shown version for transcription. */
  const getAudio16k = useCallback(
    async (a: number, b: number, signal: AbortSignal) => {
      if (!shown) throw new Error("No recording selected.");
      const buf = shown.buffer;
      const s0 = Math.max(0, Math.floor(a * buf.sampleRate));
      const s1 = Math.min(buf.length, Math.ceil(b * buf.sampleRate));
      const mono = new Float32Array(Math.max(1, s1 - s0));
      for (let c = 0; c < buf.numberOfChannels; c++) {
        const d = buf.getChannelData(c);
        for (let i = 0; i < mono.length && s0 + i < s1; i++) mono[i] += d[s0 + i] / buf.numberOfChannels;
      }
      if (signal.aborted) throw Object.assign(new Error("Cancelled"), { name: "AbortError" });
      return (await toAudioBuffer([mono], buf.sampleRate, 16000)).getChannelData(0);
    },
    [shown],
  );

  /** Cuts time ranges out of the selected recording (both versions), with a short crossfade at each join. */
  const onCut = useCallback(
    (ranges: { start: number; end: number }[]) => {
      if (!take) return;
      player.stop();
      const cut = (s: StoredAudio): StoredAudio => {
        const b = s.buffer;
        const segs = keepSegments(b.length, ranges.map((r) => ({ start: r.start * b.sampleRate, end: r.end * b.sampleRate })), 0);
        return toStored(channelsToBuffer(spliceSegments(bufferChannels(b), segs, Math.round(0.004 * b.sampleRate)), b.sampleRate));
      };
      const original = cut(take.original);
      const cleaned = take.cleaned ? cut(take.cleaned) : null;
      const transcript = take.transcript ? rippleTranscript(take.transcript, ranges) : null;
      setTakes((prev) => prev.map((t) => (t.id === take.id ? { ...t, original, cleaned, transcript } : t)));
      setSel({ start: 0, end: original.buffer.duration });
    },
    [take, player],
  );

  const onAddMarkers = useCallback(() => {}, []);
  const onTranscriptChange = useCallback((t: Transcript | null) => selId && updateTake(selId, (x) => ({ ...x, transcript: t })), [selId]);
  const onSeek = useCallback((t: number) => shown && void player.play("take", shown.buffer, t), [shown, player]);

  const build = useMemo(
    () => async () => {
      if (!shown || !sel) throw new Error("Choose a recording first.");
      const b = shown.buffer;
      const a = Math.round(sel.start * b.sampleRate);
      const z = Math.round(sel.end * b.sampleRate);
      return { channels: bufferChannels(b).map((c) => c.slice(a, z)), sampleRate: b.sampleRate };
    },
    [shown, sel],
  );

  const recording = phase === "recording" || phase === "paused";
  const levelDb = level > 0 ? 20 * Math.log10(level) : -Infinity;
  const pct = (g: number) => (g > 0 ? Math.max(0, Math.min(100, ((20 * Math.log10(g) + 60) / 60) * 100)) : 0);

  return (
    <Workbench>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Panel title="Record">
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
              <Field label="Microphone" htmlFor="rec-mic" hint={devices.some((d) => d.label) ? undefined : "Names appear after you allow the microphone."}>
                <Select
                  id="rec-mic"
                  value={deviceId}
                  onChange={setDeviceId}
                  options={[{ value: "", label: "Default microphone" }, ...devices.filter((d) => d.deviceId && d.deviceId !== "default").map((d, i) => ({ value: d.deviceId, label: d.label || `Microphone ${i + 1}` }))]}
                />
              </Field>
              <div className="flex flex-wrap gap-x-4 gap-y-1 pb-1">
                <Checkbox id="rec-ns" checked={ns} onChange={setNs} label="Noise suppression" />
                <Checkbox id="rec-ec" checked={ec} onChange={setEc} label="Echo cancellation" />
                <Checkbox id="rec-agc" checked={agc} onChange={setAgc} label="Auto gain" />
              </div>
            </div>
            {recording && <p className="text-[11px] text-ink-muted">Microphone and processing changes apply to the next recording.</p>}

            <div className="flex flex-wrap items-center gap-4 rounded-xl border-2 border-ink bg-cream p-3">
              {!recording ? (
                <button
                  type="button"
                  onClick={() => void start()}
                  disabled={phase === "starting"}
                  className="inline-flex h-14 items-center gap-2 rounded-full border-2 border-ink bg-coral px-6 font-display text-base font-bold text-ink shadow-chunky-sm transition-transform hover:-translate-y-px active:translate-y-0.5 active:shadow-none focus:outline-none focus-visible:ring-2 focus-visible:ring-violet disabled:opacity-60"
                >
                  <Circle size={18} fill="currentColor" aria-hidden="true" /> {phase === "starting" ? "Starting…" : "Record"}
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={togglePause}
                    className="inline-flex h-14 items-center gap-2 rounded-full border-2 border-ink bg-butter px-5 font-display text-base font-bold text-ink shadow-chunky-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
                  >
                    {phase === "paused" ? <Play size={18} fill="currentColor" aria-hidden="true" /> : <Pause size={18} fill="currentColor" aria-hidden="true" />}
                    {phase === "paused" ? "Resume" : "Pause"}
                  </button>
                  <button
                    type="button"
                    onClick={stop}
                    className="inline-flex h-14 items-center gap-2 rounded-full border-2 border-ink bg-ink px-5 font-display text-base font-bold text-white shadow-chunky-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
                  >
                    <Square size={16} fill="currentColor" aria-hidden="true" /> Stop
                  </button>
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 font-mono text-[28px] font-bold leading-8 tabular-nums text-ink" role="timer" aria-live="off">
                  {recording && <span aria-hidden="true" className={cn("h-3 w-3 rounded-full border-2 border-ink", phase === "recording" ? "animate-pulse bg-coral" : "bg-butter")} />}
                  {fmtTime(elapsed)}
                </p>
                <p className="font-mono text-[11px] text-ink-soft">{phase === "recording" ? "Recording" : phase === "paused" ? "Paused" : "Ready"}</p>
              </div>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">
                <span>Input level</span>
                <span className="font-mono normal-case tracking-normal">{Number.isFinite(levelDb) ? `${levelDb.toFixed(0)} dBFS` : "—"}</span>
              </div>
              <div
                className="relative h-4 overflow-hidden rounded-full border-2 border-ink bg-white"
                role="meter"
                aria-label="Input level"
                aria-valuemin={-60}
                aria-valuemax={0}
                aria-valuenow={Number.isFinite(levelDb) ? Math.round(levelDb) : -60}
              >
                <div className={cn("h-full", levelDb > -3 ? "bg-coral" : levelDb > -12 ? "bg-butter" : "bg-mint")} style={{ width: `${pct(level)}%` }} />
                <div className="absolute inset-y-0 w-0.5 bg-ink" style={{ left: `${pct(peakHold)}%` }} aria-hidden="true" />
              </div>
              <div className="relative mt-0.5 h-3 font-mono text-[10px] leading-3 text-ink-muted" aria-hidden="true">
                <span className="absolute left-0">−60</span>
                {[-36, -24, -12, -6].map((db) => (
                  <span key={db} className="absolute -translate-x-1/2" style={{ left: `${((db + 60) / 60) * 100}%` }}>
                    −{Math.abs(db)}
                  </span>
                ))}
                <span className="absolute right-0">0 dB</span>
              </div>
              <p className="mt-1 text-[11px] text-ink-muted">Aim for peaks around −12 to −6 dB; red means it may clip.</p>
            </div>

            {blocked && (
              <Notice tone="warning">
                The microphone is blocked for this site. Click the icon next to the address bar (or open the site settings), set Microphone to Allow, then reload the page and press Record.
              </Notice>
            )}
            {error && !(blocked && /blocked/i.test(error)) && <Notice tone="error">{error}</Notice>}
          </div>
        </Panel>

        <Panel title="Recordings">
          {takes.length === 0 ? (
            <div className="flex h-full min-h-[140px] flex-col items-center justify-center gap-2 text-center">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-ink bg-lilac-soft">
                <Mic size={18} aria-hidden="true" />
              </span>
              <p className="text-sm font-bold text-ink">No recordings yet</p>
              <p className="max-w-[240px] text-xs text-ink-muted">Press Record. Recordings stay in this tab until you download them.</p>
            </div>
          ) : (
            <ul className="kp-scroll max-h-[260px] space-y-1.5 overflow-y-auto pr-1">
              {takes.map((t) => (
                <li key={t.id} className={cn("flex items-center gap-2 rounded-xl border-2 border-ink px-2 py-1.5", t.id === selId ? "bg-lilac-soft" : "bg-white")}>
                  <PlayToggle size="sm" playing={player.playing === `list-${t.id}`} onPlay={() => void player.play(`list-${t.id}`, t.original.buffer)} onStop={player.stop} label={t.name} />
                  <div className="min-w-0 flex-1">
                    <TextInput
                      aria-label={`Name of ${t.name}`}
                      defaultValue={t.name}
                      key={t.name}
                      onBlur={(e) => {
                        const v = e.target.value.trim();
                        if (v && v !== t.name) updateTake(t.id, (x) => ({ ...x, name: v }));
                        else e.target.value = t.name;
                      }}
                      onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
                      className="!border-0 !bg-transparent !px-1 !py-0.5 font-bold"
                    />
                    <p className="px-1 font-mono text-[11px] text-ink-muted">
                      {fmtTime(t.original.buffer.duration)}
                      {t.cleaned ? " · cleaned" : ""}
                      {t.transcript ? " · transcript" : ""}
                    </p>
                  </div>
                  {t.id !== selId && (
                    <SecondaryButton onClick={() => setSelId(t.id)} aria-label={`Edit ${t.name}`}>
                      Edit
                    </SecondaryButton>
                  )}
                  <button type="button" onClick={() => remove(t.id)} aria-label={`Delete ${t.name}`} className="rounded-md p-1.5 text-ink-muted hover:bg-coral-soft hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet">
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      {take && shown && sel && (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
          <Panel title={take.name} actions={take.cleaned ? <ABSwitch label="Version to hear and save" value={version} onChange={(v) => switchVersion(v)} options={[{ value: "original", label: "Original" }, { value: "cleaned", label: "Cleaned" }]} /> : null}>
            <div className="space-y-3">
              <Waveform
                key={`${take.id}-${version}`}
                audio={shown}
                height={140}
                tone={version === "cleaned" ? "mint" : "violet"}
                selection={sel}
                onSelection={setSel}
                playhead={player.playing === "take" ? player.pos : null}
                onSeek={(t) => void player.play("take", shown.buffer, t)}
                label={`Waveform of ${take.name} (${version})`}
              />
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-[1fr_1fr_auto]">
                <TimeField label="Start" id="rec-start" value={sel.start} max={duration} onChange={(t) => setSel({ start: Math.min(t, sel.end - 0.05), end: sel.end })} />
                <TimeField label="End" id="rec-end" value={sel.end} max={duration} onChange={(t) => setSel({ start: sel.start, end: Math.max(t, sel.start + 0.05) })} />
                <div className="col-span-2 flex items-end gap-2 sm:col-span-1">
                  <SecondaryButton onClick={playToggle}>
                    {player.playing === "take" ? <Square size={12} fill="currentColor" aria-hidden="true" /> : <Play size={12} fill="currentColor" aria-hidden="true" />}
                    {player.playing === "take" ? "Stop" : "Play selection"}
                  </SecondaryButton>
                </div>
              </div>
              <Meta>
                Keeps <strong>{fmtTime(sel.end - sel.start)}</strong> of {fmtTime(duration)} · drag on the waveform to trim · Space plays
              </Meta>
              <div className="flex flex-wrap items-end gap-3 rounded-xl border-2 border-ink bg-cream p-3">
                <Field label="Clean-up strength" htmlFor="rec-strength">
                  <Select id="rec-strength" value={strength} onChange={setStrength} options={[{ value: "gentle", label: "Gentle" }, { value: "standard", label: "Standard" }, { value: "strong", label: "Strong" }]} />
                </Field>
                <SecondaryButton onClick={() => void cleanUp()} disabled={clean.busy} className="!py-2">
                  <Sparkles size={13} aria-hidden="true" /> {take.cleaned ? "Clean up again" : "Clean up voice"}
                </SecondaryButton>
                <p className="min-w-[180px] flex-1 text-[11px] leading-snug text-ink-muted">Noise reduction, a low cut, presence, de-essing, gentle compression and −16 LUFS. Compare Original and Cleaned while it plays.</p>
                {clean.progress && (
                  <div className="w-full space-y-2">
                    <ProgressBar value={clean.progress.f} label={clean.progress.label} />
                    <SecondaryButton onClick={clean.cancel}>Cancel</SecondaryButton>
                  </div>
                )}
              </div>
              {clean.error && <Notice tone="error">{clean.error}</Notice>}
              {notes.map((n) => (
                <Notice key={n} tone="warning">
                  {n}
                </Notice>
              ))}
            </div>
          </Panel>
          <Panel title="Save">
            <ExportBlock
              key={`${take.id}-${version}`}
              duration={sel.end - sel.start}
              sourceRate={shown.buffer.sampleRate}
              sourceChannels={shown.buffer.numberOfChannels}
              baseName={fileSafe(take.name)}
              suffix={version === "cleaned" ? "cleaned" : "voice"}
              actionLabel="Save recording"
              run={build}
            />
          </Panel>
        </div>
      )}

      {take && shown && (
        <TranscriptPanel
          compact
          duration={duration}
          currentTime={player.playing === "take" ? player.pos : 0}
          getAudio16k={getAudio16k}
          transcript={take.transcript}
          onTranscriptChange={onTranscriptChange}
          onCut={onCut}
          onAddMarkers={onAddMarkers}
          onSeek={onSeek}
          fileBaseName={fileSafe(take.name)}
        />
      )}
    </Workbench>
  );
}
