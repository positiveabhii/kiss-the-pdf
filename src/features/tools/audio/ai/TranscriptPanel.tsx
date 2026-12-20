"use client";

import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { AudioLines, Download, FileUp, ListChecks, Loader2, MousePointerClick, Play, Scissors, Settings2, Square, Trash2, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { AiAssist } from "@/features/tools/ai-kit/AiAssist";
import { formatCost, type AnyAiAction } from "@/features/tools/ai-kit/core";
import { Markdown } from "@/features/tools/ai-kit/Markdown";
import { providerConfig } from "@/features/tools/ai-kit/models-store";
import { AiError } from "@/features/tools/ai-kit/providers";
import { openAiSettings, useAiSettings } from "@/features/tools/ai-kit/settings";
import { Checkbox, Field, Notice, PrimaryButton, SecondaryButton, Select, TextInput } from "@/features/tools/core/ui";
import { Chip, downloadFile, Panel } from "@/features/tools/kit/ui";
import { chaptersAction, fillerReviewAction, translateAction, translatedTranscript, translationDone, type ChaptersResult, type Translation } from "./audio-ai";
import { estimatePieces, transcribe, transcriptionSupport, type TranscribeProgress } from "./transcribe";
import {
  chaptersToMarkers,
  DEFAULT_FILLERS,
  findFillers,
  importTranscript,
  LOOSE_FILLERS,
  mergeRanges,
  rangesForWords,
  rippleTranscript,
  shortTime,
  toJson,
  toSrt,
  toTxt,
  toVtt,
  wordAt,
  type Candidate,
  type TimeRange,
  type Transcript,
} from "./transcript";

export interface TranscriptPanelProps {
  /** Timeline length, seconds. */
  duration: number;
  /** Playhead, seconds (the current word is highlighted). */
  currentTime: number;
  /** Mono 16 kHz mix of the timeline. */
  getAudio16k: (startSec: number, endSec: number, signal: AbortSignal) => Promise<Float32Array>;
  transcript: Transcript | null;
  /** State is lifted so it survives panel close and undo. */
  onTranscriptChange: (t: Transcript | null) => void;
  /** Timeline seconds; the host ripple-deletes them as one undo step. */
  onCut: (ranges: { start: number; end: number }[]) => void;
  onAddMarkers: (markers: { time: number; label: string }[]) => void;
  onSeek: (t: number) => void;
  /** For downloads, e.g. "interview". */
  fileBaseName: string;
  /** Voice recorder: hide text editing, keep transcribe / export / summary / translate. */
  compact?: boolean;
}

const LANGUAGES: { value: string; label: string }[] = [
  { value: "", label: "Detect automatically" },
  ...(
    [
      ["en", "English"],
      ["hi", "Hindi"],
      ["bn", "Bengali"],
      ["ta", "Tamil"],
      ["te", "Telugu"],
      ["mr", "Marathi"],
      ["ur", "Urdu"],
      ["es", "Spanish"],
      ["fr", "French"],
      ["de", "German"],
      ["pt", "Portuguese"],
      ["it", "Italian"],
      ["ru", "Russian"],
      ["ar", "Arabic"],
      ["ja", "Japanese"],
      ["ko", "Korean"],
      ["zh", "Chinese"],
    ] as const
  ).map(([value, label]) => ({ value, label })),
];

const PAUSE_OPTIONS = [
  { value: "0.8", label: "Pauses over 0.8 s" },
  { value: "1.2", label: "Pauses over 1.2 s" },
  { value: "2", label: "Pauses over 2 s" },
  { value: "0", label: "Keep all pauses" },
];

type Phase =
  | { kind: "idle" }
  | { kind: "confirm" }
  | { kind: "running"; progress: TranscribeProgress | null }
  | { kind: "error"; message: string; settings: boolean };

const minutes = (sec: number) => {
  const m = sec / 60;
  return m < 1 ? `${Math.max(1, Math.round(sec))} seconds` : `${m < 10 ? m.toFixed(1).replace(/\.0$/, "") : Math.round(m)} minute${m >= 1 && m < 1.05 ? "" : "s"}`;
};

// ---------------------------------------------------------------------------
// The words
// ---------------------------------------------------------------------------

const WordView = memo(function WordView({
  transcript,
  selection,
  flagged,
}: {
  transcript: Transcript;
  selection: [number, number] | null;
  flagged: ReadonlySet<number>;
}) {
  let i = 0;
  return (
    <>
      {transcript.segments.map((seg, si) => (
        <p key={si} className="mb-2 leading-7">
          {!transcript.untimed && (
            <button
              type="button"
              data-seek={seg.start}
              className="mr-1.5 rounded border border-ink/30 px-1 align-baseline font-mono text-[10.5px] text-ink-muted hover:border-ink hover:text-ink"
              aria-label={`Play from ${shortTime(seg.start)}`}
            >
              {shortTime(seg.start)}
            </button>
          )}
          {seg.words.map((w) => {
            const idx = i++;
            const selected = selection !== null && idx >= selection[0] && idx <= selection[1];
            return (
              <span key={idx}>
                <span
                  data-i={idx}
                  className={cn(
                    "rounded px-[1px] py-0.5 data-[current=true]:bg-butter data-[current=true]:text-ink",
                    !transcript.untimed && "cursor-pointer hover:bg-cream",
                    selected && "bg-lilac text-ink",
                    flagged.has(idx) && "bg-coral-soft line-through decoration-coral decoration-2"
                  )}
                >
                  {w.text}
                </span>{" "}
              </span>
            );
          })}
        </p>
      ))}
    </>
  );
});

// ---------------------------------------------------------------------------
// AI result views
// ---------------------------------------------------------------------------

function ChaptersView({ r }: { r: ChaptersResult }) {
  return (
    <div className="space-y-2.5 text-sm text-ink">
      {r.title && <p className="font-display text-base font-bold">{r.title}</p>}
      {r.summary && <p className="leading-relaxed">{r.summary}</p>}
      {r.chapters.length > 0 && (
        <ol className="space-y-0.5">
          {r.chapters.map((c, i) => (
            <li key={i} className="flex gap-2">
              <span className="w-12 shrink-0 font-mono text-xs text-ink-muted">{shortTime(c.time)}</span>
              <span>{c.title}</span>
            </li>
          ))}
        </ol>
      )}
      {r.showNotes && (
        <details className="rounded-md border-2 border-ink/20 p-2">
          <summary className="cursor-pointer text-xs font-bold">Show notes (Markdown)</summary>
          <div className="mt-2">
            <Markdown text={r.showNotes} />
          </div>
        </details>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// The panel
// ---------------------------------------------------------------------------

/**
 * Transcript tools for the audio editor and the voice recorder: transcribe
 * with the user's own key (OpenAI, Groq or Gemini), or import SRT / VTT /
 * TXT / JSON; click words to seek, select words and cut them from the audio,
 * review fillers and pauses, export subtitles, and run text AI actions
 * (chapters, summary, translation) with any provider. Nothing is sent until
 * the user confirms.
 */
export function TranscriptPanel({
  duration,
  currentTime,
  getAudio16k,
  transcript,
  onTranscriptChange,
  onCut,
  onAddMarkers,
  onSeek,
  fileBaseName,
  compact = false,
}: TranscriptPanelProps) {
  const settings = useAiSettings();
  const cfg = providerConfig(settings);
  const [customModel, setCustomModel] = useState("");
  const support = transcriptionSupport(cfg, { chatModel: settings.models[settings.provider], model: customModel });
  const [language, setLanguage] = useState("");
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const abortRef = useRef<AbortController | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const timed = Boolean(transcript && !transcript.untimed);
  const editable = timed && !compact;

  // Selection (word indexes, inclusive) and the review list.
  const [selection, setSelection] = useState<[number, number] | null>(null);
  const anchorRef = useRef<number | null>(null);
  const dragRef = useRef<{ start: number; moved: boolean; pointer: string } | null>(null);
  const [selectMode, setSelectMode] = useState(false);
  const [review, setReview] = useState<Candidate[] | null>(null);
  const [looseFillers, setLooseFillers] = useState(false);
  const [pauseOver, setPauseOver] = useState("1.2");
  const [translation, setTranslation] = useState<{ source: Transcript; tr: Translation } | null>(null);
  const tr = translation && translation.source === transcript ? translation.tr : null;

  useEffect(() => () => abortRef.current?.abort(), []);

  // A new transcript (cut, undo, import) invalidates the selection and review times.
  const [seen, setSeen] = useState(transcript);
  if (seen !== transcript) {
    setSeen(transcript);
    setSelection(null);
    setReview(null);
  }

  // --- Transcribe ------------------------------------------------------------

  async function runTranscription() {
    if (!cfg || !support.ok) return;
    const controller = new AbortController();
    abortRef.current = controller;
    setPhase({ kind: "running", progress: null });
    try {
      const t = await transcribe({
        cfg,
        chatModel: settings.models[settings.provider],
        model: customModel || undefined,
        getAudio16k,
        duration,
        signal: controller.signal,
        language: language || undefined,
        onProgress: (progress) => setPhase((p) => (p.kind === "running" ? { kind: "running", progress } : p)),
      });
      if (controller.signal.aborted) return;
      onTranscriptChange(t);
      setPhase({ kind: "idle" });
    } catch (e) {
      if (controller.signal.aborted) {
        setPhase({ kind: "idle" });
        return;
      }
      const kind = e instanceof AiError ? e.kind : "other";
      setPhase({ kind: "error", message: e instanceof Error ? e.message : String(e), settings: kind === "auth" || kind === "no-key" || kind === "model" });
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
    }
  }

  function cancel() {
    abortRef.current?.abort();
    setPhase({ kind: "idle" });
  }

  async function onImport(file: File | undefined) {
    if (!file) return;
    setImportError(null);
    try {
      const t = importTranscript(await file.text(), file.name);
      onTranscriptChange(t);
    } catch (e) {
      setImportError(`Couldn't read “${file.name}”: ${e instanceof Error ? e.message : "unknown format"}. Use SRT, VTT, TXT or JSON.`);
    }
  }

  // --- Cutting ---------------------------------------------------------------

  const cutRanges = useCallback(
    (ranges: TimeRange[]) => {
      if (!transcript) return;
      const merged = mergeRanges(ranges.map((r) => ({ start: Math.max(0, r.start), end: Math.min(duration, r.end) })));
      if (!merged.length) return;
      onCut(merged);
      onTranscriptChange(rippleTranscript(transcript, merged));
      anchorRef.current = null;
      setSelection(null);
      setReview(null);
    },
    [duration, onCut, onTranscriptChange, transcript]
  );

  const selectedIndexes = useMemo(() => (selection ? Array.from({ length: selection[1] - selection[0] + 1 }, (_, k) => selection[0] + k) : []), [selection]);

  function cutSelection() {
    if (!transcript || !editable || !selectedIndexes.length) return;
    cutRanges(rangesForWords(transcript, selectedIndexes, { duration }));
  }

  const indexAt = (target: EventTarget | null): number | null => {
    const el = target instanceof Element ? target.closest("[data-i]") : null;
    const v = el?.getAttribute("data-i");
    return v === null || v === undefined ? null : Number(v);
  };

  function extendTo(i: number) {
    const a = anchorRef.current ?? i;
    setSelection([Math.min(a, i), Math.max(a, i)]);
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    const seekEl = e.target instanceof Element ? e.target.closest("[data-seek]") : null;
    if (seekEl) {
      onSeek(Number(seekEl.getAttribute("data-seek")));
      return;
    }
    const i = indexAt(e.target);
    if (i === null || !timed) return;
    if (editable && (e.shiftKey || selectMode)) {
      if (selectMode && anchorRef.current === null) {
        anchorRef.current = i;
        setSelection([i, i]);
      } else extendTo(i);
      return;
    }
    dragRef.current = { start: i, moved: false, pointer: e.pointerType };
    anchorRef.current = i;
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const d = dragRef.current;
    if (!d || !editable || d.pointer === "touch" || e.buttons !== 1) return;
    const i = indexAt(e.target);
    if (i === null || (i === d.start && !d.moved)) return;
    d.moved = true;
    setSelection([Math.min(d.start, i), Math.max(d.start, i)]);
  }

  function onPointerUp() {
    const d = dragRef.current;
    dragRef.current = null;
    if (!d || d.moved || !transcript) return;
    setSelection(null);
    onSeek(transcript.words[d.start]?.start ?? 0);
  }

  useEffect(() => {
    const end = () => (dragRef.current = null);
    window.addEventListener("pointerup", end);
    return () => window.removeEventListener("pointerup", end);
  }, []);

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if ((e.key === "Delete" || e.key === "Backspace") && selection && editable) {
      e.preventDefault();
      cutSelection();
    } else if (e.key === "Escape" && selection) {
      e.preventDefault();
      setSelection(null);
      anchorRef.current = null;
    }
  }

  // --- Current word ----------------------------------------------------------

  const wordsRef = useRef<HTMLDivElement>(null);
  const lastScroll = useRef(0);
  const currentIndex = useMemo(() => {
    if (!transcript || !timed) return -1;
    const i = wordAt(transcript.words, currentTime);
    return i >= 0 && currentTime <= transcript.words[i].end + 0.6 ? i : -1;
  }, [currentTime, timed, transcript]);

  useLayoutEffect(() => {
    const box = wordsRef.current;
    if (!box) return;
    box.querySelectorAll("[data-current]").forEach((el) => el.removeAttribute("data-current"));
    if (currentIndex < 0) return;
    const el = box.querySelector<HTMLElement>(`[data-i="${currentIndex}"]`);
    if (!el) return;
    el.setAttribute("data-current", "true");
    // Follow the playhead unless the person scrolled the transcript in the last few seconds.
    if (Date.now() - lastScroll.current < 4000) return;
    const top = el.offsetTop;
    if (top < box.scrollTop || top > box.scrollTop + box.clientHeight - 32) box.scrollTop = Math.max(0, top - box.clientHeight / 3);
  }, [currentIndex, selection, review, transcript]);

  // --- Review list -----------------------------------------------------------

  const openReview = (loose = looseFillers, pause = pauseOver) => {
    if (!transcript) return;
    const ai = (review ?? []).filter((c) => c.source === "ai");
    const rules = findFillers(transcript, { words: loose ? [...DEFAULT_FILLERS, ...LOOSE_FILLERS] : DEFAULT_FILLERS, pausesOverSec: Number(pause) });
    setReview([...rules, ...ai].sort((a, b) => a.start - b.start));
  };

  const flagged = useMemo(() => new Set((review ?? []).filter((c) => c.selected).flatMap((c) => c.wordIndexes)), [review]);
  const chosen = (review ?? []).filter((c) => c.selected);

  function removeSelected() {
    if (!transcript || !chosen.length) return;
    const ranges = chosen.flatMap((c) => (c.wordIndexes.length ? rangesForWords(transcript, c.wordIndexes, { duration }) : [{ start: c.start, end: c.end }]));
    cutRanges(ranges);
  }

  // --- AI text actions (memoized: the playhead re-renders this panel often; keep onAddMarkers stable) ---

  const actions = useMemo<AnyAiAction[]>(() => {
    const list: AnyAiAction[] = [
      {
        ...chaptersAction(transcript, (r) => onAddMarkers(chaptersToMarkers(r.chapters, duration))),
        render: (r: ChaptersResult) => <ChaptersView r={r} />,
      },
      {
        ...translateAction(transcript, tr, (next) => transcript && setTranslation({ source: transcript, tr: next })),
        render: (r: { done: number; total: number; translation: Translation; first: number; last: number }) => (
          <div className="space-y-2 text-sm text-ink">
            <p className="text-xs text-ink-muted">
              Segments {r.first + 1}–{r.last + 1} · {r.done} of {r.total} translated to {r.translation.language}
            </p>
            <ul className="space-y-1">
              {r.translation.texts.slice(r.first, Math.min(r.last + 1, r.first + 8)).map((t, k) => (
                <li key={k}>{t}</li>
              ))}
            </ul>
            {r.last - r.first >= 8 && <p className="text-xs text-ink-muted">…and more. Keep it to download subtitles.</p>}
          </div>
        ),
      },
    ];
    if (!compact && transcript && !transcript.untimed) {
      list.push({
        ...fillerReviewAction(transcript, review ?? [], (found) =>
          setReview((cur) => {
            const base = cur ?? findFillers(transcript, { pausesOverSec: 1.2 });
            return [...base, ...found].sort((a, b) => a.start - b.start);
          })
        ),
        render: (r: Candidate[]) =>
          r.length ? (
            <ul className="space-y-1 text-sm text-ink">
              {r.map((c, k) => (
                <li key={k}>
                  <span className="font-mono text-xs text-ink-muted">{shortTime(c.start)}</span> “{c.text}”{c.note ? <span className="text-ink-muted"> · {c.note}</span> : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink">No more fillers found.</p>
          ),
      });
    }
    return list;
  }, [compact, duration, onAddMarkers, review, tr, transcript]);

  // --- Downloads ---------------------------------------------------------------

  const base = fileBaseName.replace(/[\\/:*?"<>|]+/g, "-") || "transcript";
  const downloads = (t: Transcript, suffix = "") => (
    <div className="flex flex-wrap gap-1.5">
      <SecondaryButton onClick={() => downloadFile(toTxt(t), `${base}${suffix}.txt`)}>
        <Download size={12} aria-hidden="true" /> TXT
      </SecondaryButton>
      <SecondaryButton disabled={Boolean(t.untimed)} title={t.untimed ? "Plain text has no timings" : undefined} onClick={() => downloadFile(toSrt(t), `${base}${suffix}.srt`, "application/x-subrip;charset=utf-8")}>
        <Download size={12} aria-hidden="true" /> SRT
      </SecondaryButton>
      <SecondaryButton disabled={Boolean(t.untimed)} title={t.untimed ? "Plain text has no timings" : undefined} onClick={() => downloadFile(toVtt(t), `${base}${suffix}.vtt`, "text/vtt;charset=utf-8")}>
        <Download size={12} aria-hidden="true" /> VTT
      </SecondaryButton>
      {!suffix && (
        <SecondaryButton onClick={() => downloadFile(toJson(t), `${base}.transcript.json`, "application/json")}>
          <Download size={12} aria-hidden="true" /> JSON
        </SecondaryButton>
      )}
    </div>
  );

  // --- Render ------------------------------------------------------------------

  const pieces = support.ok ? estimatePieces(duration, Math.min(support.maxSec, Math.floor((support.maxBytes - 1024) / 32000))) : 0;
  const cost = support.ok && support.usdPerMinute !== undefined ? formatCost((duration / 60) * support.usdPerMinute) : null;
  const running = phase.kind === "running";
  const progress = phase.kind === "running" ? phase.progress : null;
  const fraction = progress ? Math.min(1, (progress.piece - 1 + (progress.phase === "done" ? 1 : progress.phase === "sending" ? 0.5 : 0.1)) / progress.pieces) : 0;

  const transcribeBlock: ReactNode = (
    <div className="space-y-2.5">
      {!support.ok ? (
        <Notice tone="info">
          <p>{support.reason}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <SecondaryButton onClick={openAiSettings}>
              <Settings2 size={12} aria-hidden="true" /> Open AI settings
            </SecondaryButton>
            <SecondaryButton onClick={() => fileRef.current?.click()}>
              <FileUp size={12} aria-hidden="true" /> Import transcript
            </SecondaryButton>
          </div>
        </Notice>
      ) : phase.kind === "confirm" ? (
        <div className="space-y-2.5 rounded-lg border-2 border-ink bg-cream p-3 text-xs text-ink">
          <p className="font-bold">Send audio to {support.name}?</p>
          <p className="leading-relaxed">
            {minutes(duration)} of audio as 16 kHz mono WAV in {pieces > 1 ? `about ${pieces} pieces` : "1 piece"} to {support.name} ({support.host}){cfg?.apiKey ? " with your key" : ""}; nothing else. Model: {support.model}.
          </p>
          <p className="text-ink-muted">
            {cost
              ? `Estimated cost about ${cost} (approximate list price; your provider's bill is what counts).`
              : settings.provider === "gemini"
                ? "Billed by Google as audio input tokens (about 32 per second) at your model's rate."
                : "Cost depends on your endpoint."}{" "}
            {support.note}
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            <Field label="Language" htmlFor="kp-tx-lang">
              <Select id="kp-tx-lang" value={language} onChange={setLanguage} options={LANGUAGES} />
            </Field>
            {support.modelEditable && (
              <Field label="Transcription model" htmlFor="kp-tx-model">
                <TextInput id="kp-tx-model" value={customModel} placeholder={support.model} onChange={(e) => setCustomModel(e.target.value)} />
              </Field>
            )}
          </div>
          {transcript && <p className="text-ink-muted">This replaces the current transcript.</p>}
          <div className="flex flex-wrap items-center gap-2">
            <PrimaryButton className="!w-auto !px-4 !py-2 !text-[13px]" onClick={() => void runTranscription()}>
              <AudioLines size={14} aria-hidden="true" /> Send and transcribe
            </PrimaryButton>
            <SecondaryButton onClick={() => setPhase({ kind: "idle" })}>Cancel</SecondaryButton>
          </div>
        </div>
      ) : running ? (
        <div className="space-y-2 rounded-lg border-2 border-ink bg-white p-3 text-xs text-ink" aria-live="polite">
          <div className="flex items-center gap-2">
            <Loader2 size={14} className="animate-spin" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              {progress
                ? `${progress.phase === "preparing" ? "Preparing" : progress.phase === "sending" ? "Transcribing" : "Done with"} piece ${progress.piece} of ${progress.pieces} (${shortTime(progress.startSec)}–${shortTime(progress.endSec)})`
                : "Starting…"}
            </span>
            <SecondaryButton onClick={cancel}>
              <Square size={11} aria-hidden="true" /> Cancel
            </SecondaryButton>
          </div>
          <div className="h-2 overflow-hidden rounded-full border-2 border-ink bg-cream" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(fraction * 100)}>
            <div className="h-full bg-violet transition-[width]" style={{ width: `${fraction * 100}%` }} />
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <PrimaryButton className="!w-auto !px-4 !py-2 !text-[13px]" disabled={duration <= 0.1} onClick={() => setPhase({ kind: "confirm" })}>
            <AudioLines size={14} aria-hidden="true" /> {transcript ? "Transcribe again" : "Transcribe"}
          </PrimaryButton>
          <span className="text-[11px] text-ink-muted">With {support.name}, using your own key. You confirm before anything is sent.</span>
        </div>
      )}
      {phase.kind === "error" && (
        <Notice tone="error">
          <p>{phase.message}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {phase.settings && (
              <SecondaryButton onClick={openAiSettings}>
                <Settings2 size={12} aria-hidden="true" /> Open AI settings
              </SecondaryButton>
            )}
            <SecondaryButton onClick={() => setPhase({ kind: "confirm" })}>Try again</SecondaryButton>
            <SecondaryButton onClick={() => setPhase({ kind: "idle" })}>Dismiss</SecondaryButton>
          </div>
        </Notice>
      )}
    </div>
  );

  return (
    <Panel
      title="Transcript"
      actions={
        <>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink hover:bg-cream"
            title="Import a transcript or subtitles (SRT, VTT, TXT, JSON)"
          >
            <FileUp size={12} aria-hidden="true" /> <span className="hidden sm:inline">Import</span>
          </button>
          <AiAssist title="Transcript AI" actions={actions} initialAction={transcript ? "chapters" : undefined} />
        </>
      }
      bodyClassName="space-y-3"
    >
      <input
        ref={fileRef}
        type="file"
        accept=".srt,.vtt,.txt,.json,text/plain,text/vtt,application/json"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          void onImport(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      {transcribeBlock}
      {importError && <Notice tone="error">{importError}</Notice>}

      {transcript && (
        <>
          {transcript.untimed ? (
            <Notice tone="warning">Plain text has no timings, so cutting by words, filler removal and subtitles are off. Summary, title and translation still work. Import SRT, VTT or JSON, or transcribe, for timings.</Notice>
          ) : transcript.approximateTimes ? (
            <Notice tone="warning">
              Word times here are estimates ({transcript.provider === "gemini" ? "Gemini timestamps sentences, not words" : "subtitles have times per line, not per word"}), so cuts by word can be off by a fraction of a second. Listen to each cut, or transcribe with OpenAI or Groq for exact word times.
            </Notice>
          ) : null}

          {editable && (
            <div className="flex flex-wrap items-center gap-1.5">
              <SecondaryButton onClick={() => (review ? setReview(null) : openReview())} aria-expanded={Boolean(review)}>
                <ListChecks size={12} aria-hidden="true" /> {review ? "Close review" : "Remove fillers & pauses"}
              </SecondaryButton>
              <Chip
                active={selectMode}
                onClick={() => {
                  setSelectMode((v) => !v);
                  anchorRef.current = null;
                }}
              >
                <span className="inline-flex items-center gap-1">
                  <MousePointerClick size={12} aria-hidden="true" /> Select words
                </span>
              </Chip>
            </div>
          )}

          {editable && review && (
            <div className="space-y-2 rounded-lg border-2 border-ink bg-white p-2.5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <Checkbox
                  id="kp-tx-loose"
                  checked={looseFillers}
                  onChange={(v) => {
                    setLooseFillers(v);
                    openReview(v, pauseOver);
                  }}
                  label="Also “like”, “you know”, “I mean”"
                />
                <Select
                  value={pauseOver}
                  onChange={(v) => {
                    setPauseOver(v);
                    openReview(looseFillers, v);
                  }}
                  options={PAUSE_OPTIONS}
                />
              </div>
              {review.length === 0 ? (
                <p className="text-xs text-ink-muted">No fillers, repeats or long pauses found. The AI button can look for false starts too.</p>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-ink">
                      {chosen.length} of {review.length} selected
                    </span>
                    <button type="button" className="font-bold text-violet underline-offset-2 hover:underline" onClick={() => setReview(review.map((c) => ({ ...c, selected: true })))}>
                      All
                    </button>
                    <button type="button" className="font-bold text-violet underline-offset-2 hover:underline" onClick={() => setReview(review.map((c) => ({ ...c, selected: false })))}>
                      None
                    </button>
                  </div>
                  <ul className="kp-scroll max-h-56 space-y-1 overflow-y-auto pr-1">
                    {review.map((c, k) => (
                      <li key={`${c.kind}-${c.start}-${k}`} className="flex items-center gap-2 rounded-md border border-ink/15 px-2 py-1 text-xs text-ink">
                        <input
                          type="checkbox"
                          className="h-4 w-4 shrink-0 cursor-pointer accent-violet"
                          checked={c.selected}
                          aria-label={`Remove ${c.text} at ${shortTime(c.start)}`}
                          onChange={(e) => setReview(review.map((x, j) => (j === k ? { ...x, selected: e.target.checked } : x)))}
                        />
                        <span
                          className={cn(
                            "shrink-0 rounded-full border border-ink px-1.5 text-[10px] font-bold uppercase",
                            c.kind === "pause" ? "bg-sky-soft" : c.kind === "repeat" ? "bg-butter-soft" : "bg-coral-soft"
                          )}
                        >
                          {c.source === "ai" ? `AI · ${c.kind}` : c.kind}
                        </span>
                        <span className="w-10 shrink-0 font-mono text-[10.5px] text-ink-muted">{shortTime(c.start)}</span>
                        <span className="min-w-0 flex-1 truncate" title={c.note}>
                          {c.kind === "pause" ? c.text : `“${c.text}”`}
                          {c.note && <span className="text-ink-muted"> · {c.note}</span>}
                        </span>
                        <button type="button" className="shrink-0 rounded-full p-1 hover:bg-cream" aria-label={`Play from ${shortTime(c.start)}`} onClick={() => onSeek(Math.max(0, c.start - 1))}>
                          <Play size={12} aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <SecondaryButton disabled={!chosen.length} onClick={removeSelected} className="!bg-coral-soft">
                    <Scissors size={12} aria-hidden="true" /> Remove {chosen.length} selected
                  </SecondaryButton>
                </>
              )}
            </div>
          )}

          {editable && selection && (
            <div className="sticky top-0 z-10 flex flex-wrap items-center gap-1.5 rounded-lg border-2 border-ink bg-lilac-soft p-2 text-xs text-ink">
              <span className="font-bold">
                {selectedIndexes.length} word{selectedIndexes.length === 1 ? "" : "s"} · {shortTime(transcript.words[selection[0]].start)}–{shortTime(transcript.words[selection[1]].end)}
              </span>
              <SecondaryButton onClick={cutSelection}>
                <Scissors size={12} aria-hidden="true" /> Cut selected words
              </SecondaryButton>
              <SecondaryButton onClick={() => onSeek(transcript.words[selection[0]].start)}>
                <Play size={12} aria-hidden="true" /> Play
              </SecondaryButton>
              <button
                type="button"
                className="rounded-full p-1 hover:bg-white"
                aria-label="Clear selection"
                onClick={() => {
                  setSelection(null);
                  anchorRef.current = null;
                }}
              >
                <X size={13} aria-hidden="true" />
              </button>
            </div>
          )}

          <div
            ref={wordsRef}
            tabIndex={0}
            role="region"
            aria-label={editable ? "Transcript. Click a word to play from it; drag or shift-click to select words, then press Delete to cut them." : "Transcript. Click a word to play from it."}
            className={cn("kp-scroll relative max-h-[50dvh] min-h-24 overflow-y-auto rounded-lg border-2 border-ink bg-white p-3 text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet", editable && "select-none")}
            data-clarity-mask="true"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onKeyDown={onKeyDown}
            onWheel={() => (lastScroll.current = Date.now())}
            onTouchMove={() => (lastScroll.current = Date.now())}
          >
            <WordView transcript={transcript} selection={editable ? selection : null} flagged={editable ? flagged : EMPTY} />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            {downloads(transcript)}
            <button
              type="button"
              onClick={() => onTranscriptChange(null)}
              className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-bold text-ink-muted hover:text-ink"
            >
              <Trash2 size={12} aria-hidden="true" /> Clear transcript
            </button>
          </div>

          {tr && (
            <div className="space-y-2 rounded-lg border-2 border-ink bg-mint-soft p-2.5 text-xs text-ink">
              <div className="flex items-center gap-2">
                <p className="min-w-0 flex-1 font-bold">
                  Translation ({tr.language}): {translationDone(tr)} of {tr.texts.length} segments
                  {translationDone(tr) < tr.texts.length ? " (run Translate again in AI for the rest)" : ""}
                </p>
                <button type="button" className="rounded-full p-1 hover:bg-white" aria-label="Discard translation" onClick={() => setTranslation(null)}>
                  <X size={13} aria-hidden="true" />
                </button>
              </div>
              {downloads(translatedTranscript(transcript, tr), `.${tr.language.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-")}`)}
            </div>
          )}
        </>
      )}

      {!transcript && phase.kind !== "running" && (
        <p className="text-[11px] leading-relaxed text-ink-muted">
          Transcripts stay in this tab. Already have subtitles? Import SRT, VTT, TXT or JSON: chapters, summary and translation then work with any AI provider, including Claude.
        </p>
      )}
    </Panel>
  );
}

const EMPTY: ReadonlySet<number> = new Set();

export default TranscriptPanel;
