"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import {
  AudioWaveform,
  Copy,
  Flag,
  FolderOpen,
  Group,
  HardDrive,
  Keyboard,
  Magnet,
  Maximize2,
  Mic,
  MoveHorizontal,
  Palette,
  Pause,
  Play,
  Plus,
  Redo2,
  Repeat,
  Scissors,
  SkipBack,
  Square,
  Trash2,
  Undo2,
  Ungroup,
  VolumeX,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Checkbox, Notice, SecondaryButton } from "@/features/tools/core/ui";
import { cn } from "@/lib/utils";
import { TranscriptPanel } from "./ai/TranscriptPanel";
import type { Transcript } from "./ai/transcript";
import { AUDIO_ACCEPT, VIDEO_ACCEPT, bufferChannels, channelsToBuffer } from "./engine/decode";
import { prepareClips } from "./engine/export";
import { renderWindow } from "./engine/graph";
import { MicRecorder } from "./engine/recorder";
import type { SourceInfo } from "./engine/types";
import { loadLibrarySound } from "./library/loader";
import { SoundLibrary } from "./library/SoundLibrary";
import { clearSaved, loadSaved, loadSource, pruneSources, saveProject, saveSource, type SavedProject } from "./editor/autosave";
import { ClipPanel, ExportPanel, LoudnessPanel, MarkersPanel, SilencePanel, TrackPanel } from "./editor/Panels";
import { Timeline } from "./editor/Timeline";
import { useEditor, type Editor } from "./editor/useEditor";
import { fmtBytes, fmtTime } from "./ui/time";

/**
 * Multitrack audio editor. Everything runs in this tab: files are decoded,
 * edited, mixed and encoded on this device and never uploaded. The only
 * optional network use is the bring-your-own-key AI transcript panel, which
 * says what it sends before sending.
 */

type Tab = "clip" | "track" | "markers" | "silence" | "loudness" | "library" | "transcript" | "export";
const TABS: { id: Tab; label: string }[] = [
  { id: "clip", label: "Clip" },
  { id: "track", label: "Track" },
  { id: "library", label: "Sounds" },
  { id: "transcript", label: "Transcript" },
  { id: "silence", label: "Silences" },
  { id: "markers", label: "Markers" },
  { id: "loudness", label: "Loudness" },
  { id: "export", label: "Export" },
];

const SHORTCUTS: [string, string][] = [
  ["Space", "Play / pause"],
  ["S", "Split at the playhead"],
  ["Delete", "Delete selection (ripple when on)"],
  ["Shift+Delete", "Delete without ripple"],
  ["Ctrl/⌘+Z", "Undo"],
  ["Ctrl/⌘+Y, Ctrl/⌘+Shift+Z", "Redo"],
  ["Ctrl/⌘+D", "Duplicate clips"],
  ["G / Shift+G", "Group / ungroup"],
  ["M", "Add a marker"],
  ["L", "Loop the selected range"],
  ["+ / −", "Zoom in / out"],
  ["0", "Fit the project"],
  ["Home", "Go to start"],
  ["Ctrl/⌘+wheel", "Zoom around the pointer"],
];

function Tool({ label, onClick, disabled, active, children, kbd }: { label: string; onClick: () => void; disabled?: boolean; active?: boolean; children: ReactNode; kbd?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={active}
      title={kbd ? `${label} (${kbd})` : label}
      className={cn(
        "inline-flex h-9 min-w-9 items-center justify-center gap-1.5 rounded-lg border-2 px-2 text-xs font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet disabled:cursor-not-allowed disabled:opacity-40",
        active ? "border-ink bg-violet text-white" : "border-transparent text-ink hover:border-ink/20 hover:bg-ink/5",
      )}
    >
      {children}
    </button>
  );
}

function Sep() {
  return <span className="mx-1 hidden h-6 w-px bg-ink/15 sm:block" aria-hidden="true" />;
}

function isTyping(e: KeyboardEvent) {
  const t = e.target as HTMLElement | null;
  if (!t) return false;
  if (t.isContentEditable) return true;
  const tag = t.tagName;
  if (tag === "TEXTAREA" || tag === "SELECT") return true;
  if (tag === "INPUT") {
    const type = (t as HTMLInputElement).type;
    return !["checkbox", "radio", "range", "button"].includes(type);
  }
  return false;
}

// ---------------------------------------------------------------- recording

function useRecording(ed: Editor) {
  const rec = useRef<MicRecorder | null>(null);
  const [state, setState] = useState<{ at: number; overdub: boolean } | null>(null);
  const [level, setLevel] = useState(0);
  const [secs, setSecs] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!state) return;
    let raf = 0;
    const tick = () => {
      const r = rec.current;
      if (r) {
        setLevel(r.level());
        setSecs(r.seconds());
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [state]);

  const start = useCallback(async () => {
    setError(null);
    const t = ed.getTransport();
    const r = new MicRecorder(t.ctx);
    try {
      await r.start({ noiseSuppression: false, echoCancellation: false, autoGainControl: false });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      return;
    }
    rec.current = r;
    const at = ed.playheadRef.current;
    // Play the other tracks along (headphones avoid recording them back in).
    const overdub = ed.project.clips.length > 0;
    if (overdub) await ed.play(at);
    setState({ at, overdub });
  }, [ed]);

  const stop = useCallback(() => {
    const r = rec.current;
    if (!r || !state) return;
    rec.current = null;
    if (state.overdub) ed.pause();
    const { channels, sampleRate } = r.stop();
    setState(null);
    setLevel(0);
    // When playing along, the take arrives late by the round-trip latency: trim it off.
    const ctx = r.ctx;
    const lat = state.overdub ? (ctx.baseLatency || 0) + ((ctx as AudioContext & { outputLatency?: number }).outputLatency || 0) : 0;
    const drop = Math.min(channels[0].length - 1, Math.round(lat * sampleRate));
    const trimmed = drop > 0 ? channels.map((c) => c.slice(drop)) : channels;
    if (trimmed[0].length < sampleRate * 0.05) {
      setError("The recording was too short to keep.");
      return;
    }
    const n = ed.project.tracks.filter((t) => t.name.startsWith("Recording")).length + 1;
    ed.addBuffer(`Recording ${n}.wav`, channelsToBuffer(trimmed, sampleRate), { at: state.at, newTrack: `Recording ${n}` });
  }, [ed, state]);

  return { recording: !!state, start, stop, level, secs, error, clearError: () => setError(null) };
}

// ---------------------------------------------------------------- autosave

function useAutosave(ed: Editor, enabled: boolean) {
  const saved = useRef(new Set<string>());
  const [status, setStatus] = useState<string | null>(null);
  const { project, store } = ed;

  useEffect(() => {
    if (!enabled || !project.clips.length || typeof indexedDB === "undefined") return;
    const id = window.setTimeout(async () => {
      try {
        const infos: SourceInfo[] = [];
        for (const sid of new Set(project.clips.map((c) => c.sourceId))) {
          const s = store.source(sid);
          if (!s) continue;
          infos.push(s.info);
          if (!saved.current.has(sid)) {
            await saveSource(s.info, bufferChannels(s.audio.buffer));
            saved.current.add(sid);
          }
        }
        await saveProject(project, infos);
        await pruneSources(new Set(infos.map((i) => i.id)));
        for (const k of [...saved.current]) if (!infos.some((i) => i.id === k)) saved.current.delete(k);
        setStatus(`Saved on this device · ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`);
      } catch (e) {
        const quota = e instanceof DOMException && e.name === "QuotaExceededError";
        setStatus(quota ? "Autosave stopped: this browser's storage is full. Export to keep your work." : "Autosave failed in this browser. Export to keep your work.");
      }
    }, 1500);
    return () => window.clearTimeout(id);
  }, [enabled, project, store]);

  return { status, markSaved: (ids: string[]) => ids.forEach((i) => saved.current.add(i)) };
}

// ---------------------------------------------------------------- editor

export default function AudioEditor() {
  const ed = useEditor();
  const { project } = ed;
  const [tab, setTab] = useState<Tab>("clip");
  const [mode, setMode] = useState<"wave" | "spectrogram">("wave");
  const [transcript, setTranscript] = useState<Transcript | null>(null);
  const [autosave, setAutosave] = useState(true);
  const [restore, setRestore] = useState<SavedProject | null>(null);
  const [showKeys, setShowKeys] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const timelineBox = useRef<HTMLDivElement>(null);
  const [boxW, setBoxW] = useState(1000);
  const recording = useRecording(ed);
  const save = useAutosave(ed, autosave);
  const empty = project.clips.length === 0;
  const compact = boxW < 640;
  const laneW = Math.max(200, boxW - (compact ? 104 : 196));

  useLayoutEffect(() => {
    const el = timelineBox.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setBoxW(Math.floor(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [empty]);

  // A saved project from an earlier visit is offered, never loaded silently.
  useEffect(() => {
    let live = true;
    void loadSaved().then((s) => live && s && setRestore(s));
    return () => {
      live = false;
    };
  }, []);

  // /audio-editor?sound=<id> from the free sound effects page.
  const soundDone = useRef(false);
  useEffect(() => {
    if (soundDone.current) return;
    soundDone.current = true;
    const id = new URLSearchParams(window.location.search).get("sound");
    if (!id) return;
    ed.setBusy("Loading the sound");
    void loadLibrarySound(id, ed.getTransport().ctx)
      .then((r) => {
        if (r) ed.addBuffer(`${r.sound.name}.mp3`, r.buffer, { newTrack: r.sound.name });
        else ed.setErrors(["That sound isn't in the library any more."]);
      })
      .catch(() => ed.setErrors(["The sound couldn't be loaded. Check the connection and reload."]))
      .finally(() => ed.setBusy(null));
  }, [ed]);

  const doRestore = useCallback(async () => {
    const s = restore;
    if (!s) return;
    setRestore(null);
    ed.setBusy("Restoring your project");
    try {
      const ids: string[] = [];
      for (const info of s.sources) {
        const v = await loadSource(info.id);
        if (!v) continue;
        ed.store.addSource(v.info, channelsToBuffer(v.channels, v.info.sampleRate));
        ids.push(info.id);
      }
      const p = { ...s.project, clips: s.project.clips.filter((c) => ids.includes(c.sourceId)) };
      save.markSaved(ids);
      ed.loadProject(p);
      if (p.clips.length < s.project.clips.length) ed.setNotice("Some audio from the saved project was missing, so those clips were left out.");
      requestAnimationFrame(() => ed.fitView(laneW));
    } catch {
      ed.setErrors(["The saved project couldn't be read in this browser."]);
    } finally {
      ed.setBusy(null);
    }
  }, [restore, ed, save, laneW]);

  const discardSaved = useCallback(() => {
    setRestore(null);
    void clearSaved();
  }, []);

  const importFiles = useCallback(
    async (files: File[]) => {
      const wasEmpty = ed.project.clips.length === 0;
      await ed.importFiles(files, wasEmpty ? {} : { at: ed.playheadRef.current });
      if (wasEmpty) requestAnimationFrame(() => ed.fitView(laneW));
    },
    [ed, laneW],
  );

  const onAddSound = useCallback(
    (sound: { name: string }, buffer: AudioBuffer) => {
      ed.addBuffer(`${sound.name}.mp3`, buffer, { at: ed.playheadRef.current, newTrack: sound.name });
      if (ed.project.clips.length === 0) requestAnimationFrame(() => ed.fitView(laneW));
    },
    [ed, laneW],
  );

  // Transcript: a mono 16 kHz render of the mix, with clip effects applied.
  const { store, bufferFor, cutRanges, addMarkers, seek } = ed;
  const projectRef = useRef(project);
  useEffect(() => {
    projectRef.current = project;
  }, [project]);
  const getAudio16k = useCallback(
    async (start: number, end: number, signal: AbortSignal) => {
      const p = projectRef.current;
      const get = await prepareClips(p, store, undefined, signal).catch(() => bufferFor);
      const out = await renderWindow(p, get, start, end, 16000, 1);
      if (signal.aborted) throw new DOMException("Cancelled", "AbortError");
      return out[0];
    },
    [store, bufferFor],
  );
  const onCut = useCallback((r: { start: number; end: number }[]) => cutRanges(r, "Cut words"), [cutRanges]);
  const onAddMarkers = useCallback((m: { time: number; label: string }[]) => addMarkers(m), [addMarkers]);

  // Keyboard shortcuts.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e) || e.altKey) return;
      const mod = e.ctrlKey || e.metaKey;
      const k = e.key.toLowerCase();
      let handled = true;
      if (k === " " && !mod) {
        if (recording.recording) recording.stop();
        else ed.togglePlay();
      } else if (mod && k === "z") (e.shiftKey ? ed.redo : ed.undo)();
      else if (mod && k === "y") ed.redo();
      else if (mod && k === "d") ed.duplicate();
      else if (mod) handled = false;
      else if (k === "s") ed.split();
      else if (k === "delete" || k === "backspace") ed.deleteSelection(e.shiftKey ? false : undefined);
      else if (k === "g") (e.shiftKey ? ed.ungroup : ed.group)();
      else if (k === "m") ed.addMarker();
      else if (k === "l") ed.setLoop(!ed.loop);
      else if (k === "+" || k === "=") ed.zoom(1.5, undefined, laneW);
      else if (k === "-" || k === "_") ed.zoom(1 / 1.5, undefined, laneW);
      else if (k === "0") ed.fitView(laneW);
      else if (k === "home") ed.seek(0);
      else if (k === "escape") {
        ed.setSelectedClips(new Set());
        ed.setRange(null);
      } else handled = false;
      if (handled) e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ed, laneW, recording]);

  const used = ed.store.usedBytes();
  const budget = ed.memoryBudget;
  const hasSel = ed.selectedClips.size > 0;
  const hasRange = !!ed.range && ed.range.end - ed.range.start > 0.001;

  const hidden = (
    <input
      ref={fileInput}
      type="file"
      accept={`${AUDIO_ACCEPT},${VIDEO_ACCEPT}`}
      multiple
      className="sr-only"
      tabIndex={-1}
      aria-hidden="true"
      onChange={(e) => {
        const f = [...(e.target.files ?? [])];
        e.target.value = "";
        if (f.length) void importFiles(f);
      }}
    />
  );

  const messages = (
    <>
      {restore && (
        <Notice>
          <span className="flex flex-wrap items-center gap-2">
            <span>
              You have a project saved in this browser: <strong>{restore.project.name}</strong> ({new Date(restore.savedAt).toLocaleString()}).
            </span>
            <SecondaryButton onClick={() => void doRestore()}>Restore it</SecondaryButton>
            <SecondaryButton onClick={discardSaved}>Discard</SecondaryButton>
          </span>
        </Notice>
      )}
      {ed.busy && <Notice>{ed.busy}…</Notice>}
      {recording.error && (
        <Notice tone="error">
          <span className="flex flex-wrap items-center gap-2">
            {recording.error}
            <button type="button" className="underline" onClick={recording.clearError}>
              Dismiss
            </button>
          </span>
        </Notice>
      )}
      {ed.errors.map((e) => (
        <Notice key={e} tone="error">
          {e}
        </Notice>
      ))}
      {ed.notice && (
        <Notice>
          <span className="flex flex-wrap items-center gap-2">
            {ed.notice}
            <button type="button" className="underline" onClick={() => ed.setNotice(null)}>
              OK
            </button>
          </span>
        </Notice>
      )}
    </>
  );

  if (empty && !ed.busy && !recording.recording) {
    return (
      <div className="space-y-4">
        {hidden}
        {messages}
        <FileDropZone
          accept={`${AUDIO_ACCEPT},${VIDEO_ACCEPT}`}
          multiple
          onFiles={(f) => void importFiles(f)}
          title="Open audio to start editing"
          subtitle="MP3, WAV, M4A, FLAC, Ogg or the sound of a video. Several files open as separate tracks."
          formatsLabel="Audio · stays on this device"
        />
        <div className="flex flex-wrap items-center justify-center gap-2">
          <SecondaryButton onClick={() => void recording.start()}>
            <Mic size={14} /> Record from the microphone
          </SecondaryButton>
          <SecondaryButton onClick={() => setTab("library")}>
            <AudioWaveform size={14} /> Start from a free sound
          </SecondaryButton>
        </div>
        {tab === "library" && (
          <div className="kp-card h-[460px] overflow-hidden p-3">
            <SoundLibrary compact onAdd={onAddSound} addLabel="Add to project" audioContext={ed.getTransport().ctx} />
          </div>
        )}
        <p className="text-center font-mono text-[11px] text-ink-muted">
          Up to about {fmtBytes(budget)} of decoded audio fits in this browser&apos;s memory (≈ {Math.round(budget / (48000 * 2 * 4 * 60))} min of 48 kHz stereo).
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {hidden}
      {messages}

      {/* Toolbar */}
      <div className="kp-card sticky top-2 z-20 flex flex-wrap items-center gap-0.5 p-1.5" role="toolbar" aria-label="Editor tools">
        <Tool label="Open audio files" onClick={() => fileInput.current?.click()}>
          <FolderOpen size={16} />
        </Tool>
        <Tool label={recording.recording ? "Stop recording" : "Record from the microphone"} onClick={() => void (recording.recording ? recording.stop() : recording.start())} active={recording.recording}>
          {recording.recording ? <Square size={14} className="fill-current" /> : <Mic size={16} />}
          {recording.recording && <span className="font-mono">{fmtTime(recording.secs)}</span>}
        </Tool>
        {recording.recording && (
          <span className="h-2 w-16 overflow-hidden rounded-full bg-ink/10" aria-label="Input level">
            <span className={cn("block h-full", recording.level > 0.95 ? "bg-coral" : "bg-aqua")} style={{ width: `${Math.min(100, recording.level * 100)}%` }} />
          </span>
        )}
        <Sep />
        <Tool label="Go to start" kbd="Home" onClick={() => ed.seek(0)}>
          <SkipBack size={16} />
        </Tool>
        <Tool label={ed.playing ? "Pause" : "Play"} kbd="Space" onClick={ed.togglePlay} active={ed.playing} disabled={recording.recording}>
          {ed.playing ? <Pause size={16} /> : <Play size={16} />}
        </Tool>
        <Tool label="Loop the selected range" kbd="L" onClick={() => ed.setLoop(!ed.loop)} active={ed.loop}>
          <Repeat size={16} />
        </Tool>
        <span className="px-1.5 font-mono text-xs font-bold tabular-nums text-ink" aria-live="off">
          {fmtTime(ed.playhead, 2)} <span className="text-ink-muted">/ {fmtTime(ed.duration)}</span>
        </span>
        <Sep />
        <Tool label="Split at the playhead" kbd="S" onClick={ed.split}>
          <Scissors size={16} />
        </Tool>
        <Tool label={ed.ripple ? "Delete and close the gap" : "Delete"} kbd="Delete" onClick={() => ed.deleteSelection()} disabled={!hasSel && !hasRange}>
          <Trash2 size={16} />
        </Tool>
        <Tool label="Duplicate" kbd="Ctrl+D" onClick={ed.duplicate} disabled={!hasSel}>
          <Copy size={16} />
        </Tool>
        <Tool label="Group clips" kbd="G" onClick={ed.group} disabled={ed.selectedClips.size < 2}>
          <Group size={16} />
        </Tool>
        <Tool label="Ungroup" kbd="Shift+G" onClick={ed.ungroup} disabled={!hasSel}>
          <Ungroup size={16} />
        </Tool>
        <Tool label="Insert 1 s of silence at the playhead" onClick={() => ed.insertSilence(1)}>
          <MoveHorizontal size={16} />
        </Tool>
        <Tool label="Mute the selected range" onClick={ed.muteRange} disabled={!hasRange}>
          <VolumeX size={16} />
        </Tool>
        <Tool label="Add a marker" kbd="M" onClick={() => ed.addMarker()}>
          <Flag size={16} />
        </Tool>
        <Tool label="Add a track" onClick={ed.addTrack}>
          <Plus size={16} />
        </Tool>
        <Sep />
        <Tool label="Undo" kbd="Ctrl+Z" onClick={ed.undo} disabled={!ed.canUndo}>
          <Undo2 size={16} />
        </Tool>
        <Tool label="Redo" kbd="Ctrl+Y" onClick={ed.redo} disabled={!ed.canRedo}>
          <Redo2 size={16} />
        </Tool>
        <Sep />
        <Tool label="Zoom out" kbd="−" onClick={() => ed.zoom(1 / 1.5, undefined, laneW)}>
          <ZoomOut size={16} />
        </Tool>
        <Tool label="Zoom in" kbd="+" onClick={() => ed.zoom(1.5, undefined, laneW)}>
          <ZoomIn size={16} />
        </Tool>
        <Tool label="Fit the project" kbd="0" onClick={() => ed.fitView(laneW)}>
          <Maximize2 size={16} />
        </Tool>
        <Tool label="Snap to clips, markers and grid" onClick={() => ed.setSnap(!ed.snap)} active={ed.snap}>
          <Magnet size={16} />
        </Tool>
        <Tool label="Ripple: close gaps when deleting" onClick={() => ed.setRipple(!ed.ripple)} active={ed.ripple}>
          <span className="font-mono text-[11px]">RIPPLE</span>
        </Tool>
        <Tool label={mode === "wave" ? "Show the spectrogram" : "Show the waveform"} onClick={() => setMode(mode === "wave" ? "spectrogram" : "wave")} active={mode === "spectrogram"}>
          {mode === "wave" ? <AudioWaveform size={16} /> : <Palette size={16} />}
        </Tool>
        <Tool label="Keyboard shortcuts" onClick={() => setShowKeys(!showKeys)} active={showKeys}>
          <Keyboard size={16} />
        </Tool>
      </div>

      {showKeys && (
        <div className="kp-card p-3">
          <dl className="grid grid-cols-1 gap-x-6 gap-y-1 text-xs sm:grid-cols-2 lg:grid-cols-3">
            {SHORTCUTS.map(([k, v]) => (
              <div key={k} className="flex gap-2">
                <dt className="min-w-28 font-mono font-bold text-ink">{k}</dt>
                <dd className="text-ink-soft">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-2" ref={timelineBox}>
          <Timeline ed={ed} mode={mode} compact={compact} />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-1 font-mono text-[11px] text-ink-muted">
            <span className="inline-flex items-center gap-1">
              <HardDrive size={12} aria-hidden="true" /> {fmtBytes(used)} of about {fmtBytes(budget)} memory used
            </span>
            {ed.range && <span>Range {fmtTime(ed.range.start, 2)} – {fmtTime(ed.range.end, 2)}</span>}
            {ed.undoLabel && ed.canUndo && <span>Last edit: {ed.undoLabel}</span>}
            <span className="ml-auto text-xs">
              <Checkbox checked={autosave} onChange={setAutosave} label="Autosave in this browser" />
            </span>
            {autosave && save.status && <span>{save.status}</span>}
          </div>
          {used > budget * 0.8 && <Notice tone="warning">This project uses most of the memory this browser allows. Export or remove clips before adding long files, or the tab may run out of memory.</Notice>}
        </div>

        <aside className="kp-card flex min-h-[420px] min-w-0 flex-col overflow-hidden lg:sticky lg:top-16 lg:max-h-[calc(100vh-5rem)]" aria-label="Editor panels">
          <div role="tablist" aria-label="Panels" className="flex shrink-0 gap-1 overflow-x-auto border-b-2 border-ink/10 p-1.5">
            {TABS.map((t) => (
              <button
                key={t.id}
                role="tab"
                type="button"
                aria-selected={tab === t.id}
                aria-controls={`panel-${t.id}`}
                id={`tab-${t.id}`}
                onClick={() => setTab(t.id)}
                className={cn(
                  "shrink-0 rounded-md px-2.5 py-1.5 text-xs font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet",
                  tab === t.id ? "bg-ink text-white" : "text-ink-soft hover:bg-ink/5 hover:text-ink",
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className={cn("min-h-0 flex-1 overflow-y-auto p-3", tab === "library" && "flex flex-col")}>
            {tab === "clip" && <ClipPanel ed={ed} />}
            {tab === "track" && <TrackPanel ed={ed} />}
            {tab === "markers" && <MarkersPanel ed={ed} />}
            {tab === "silence" && <SilencePanel ed={ed} />}
            {tab === "loudness" && <LoudnessPanel ed={ed} />}
            {tab === "export" && <ExportPanel ed={ed} />}
            {tab === "library" && (
              <div className="h-[520px] min-h-0 flex-1">
                <SoundLibrary compact onAdd={onAddSound} addLabel="Add at playhead" audioContext={ed.getTransport().ctx} />
              </div>
            )}
            {tab === "transcript" && (
              <TranscriptPanel
                duration={ed.duration}
                currentTime={ed.playhead}
                getAudio16k={getAudio16k}
                transcript={transcript}
                onTranscriptChange={setTranscript}
                onCut={onCut}
                onAddMarkers={onAddMarkers}
                onSeek={seek}
                fileBaseName={project.name || "audio"}
              />
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
