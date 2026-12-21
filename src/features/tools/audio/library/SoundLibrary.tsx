"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Download, ExternalLink, Loader2, Play, Plus, Repeat, Search, Square, X } from "lucide-react";
import { Chip, Panel } from "@/features/tools/kit/ui";
import { Notice, SecondaryButton, TextInput } from "@/features/tools/core/ui";
import { NEW_TAB } from "@/lib/new-tab";
import { cn } from "@/lib/utils";
import {
  LIBRARY_SOUNDS,
  LICENSE_NOTE,
  SOUND_CATEGORIES,
  SOUND_DRAG_TYPE,
  SOUND_KIND_LABELS,
  formatSoundDuration,
  searchSounds,
  type LibrarySound,
  type SoundCategory,
  type SoundKind,
} from "./manifest";
import { loadSoundBuffer } from "./loader";

export type SoundLibraryProps = {
  /**
   * Called with the decoded sound when the visitor presses Add. Without it (the standalone
   * page) each row offers "Download MP3" and "Open in Audio Editor" instead.
   */
  onAdd?: (sound: LibrarySound, buffer: AudioBuffer) => void;
  /** Dense layout for a side panel: no outer Panel, no tags; fills its container's height. */
  compact?: boolean;
  /** Label of the add button (default "Add"). */
  addLabel?: string;
  /**
   * Optional context used to decode and preview, e.g. the editor's own AudioContext so the
   * buffer passed to onAdd already has its sample rate. Without it a context is created on the
   * first preview and closed on unmount.
   */
  audioContext?: AudioContext;
};

const btnLink =
  "inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-ink bg-white px-3 py-1.5 text-xs font-bold text-ink shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px active:translate-x-0.5 active:translate-y-0.5 active:shadow-none focus:outline-none focus-visible:ring-2 focus-visible:ring-violet";

const COUNTS = LIBRARY_SOUNDS.reduce<Record<string, number>>((acc, s) => {
  acc[s.kind] = (acc[s.kind] ?? 0) + 1;
  acc[s.category] = (acc[s.category] ?? 0) + 1;
  return acc;
}, {});

/** Thin bar that runs for the length of the preview (Web Animations, no re-renders). */
function PreviewProgress({ durationSec, loop }: { durationSec: number; loop: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof el.animate !== "function") return;
    const a = el.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: durationSec * 1000, iterations: loop ? Infinity : 1, easing: "linear" });
    return () => a.cancel();
  }, [durationSec, loop]);
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] overflow-hidden rounded-b-md" aria-hidden="true">
      <div ref={ref} className="h-full w-full origin-left bg-violet" style={{ transform: "scaleX(0)" }} />
    </div>
  );
}

export function SoundLibrary({ onAdd, compact = false, addLabel = "Add", audioContext }: SoundLibraryProps) {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<SoundKind>("sfx");
  const [category, setCategory] = useState<SoundCategory | "all">("all");
  const [playing, setPlaying] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [added, setAdded] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const ownCtx = useRef<AudioContext | null>(null);
  const source = useRef<AudioBufferSourceNode | null>(null);
  const playToken = useRef(0);
  const addedTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const getCtx = useCallback((): AudioContext => {
    if (audioContext) return audioContext;
    if (!ownCtx.current || ownCtx.current.state === "closed") ownCtx.current = new AudioContext();
    return ownCtx.current;
  }, [audioContext]);

  const stop = useCallback(() => {
    playToken.current++;
    try {
      source.current?.stop();
    } catch {
      /* already stopped */
    }
    source.current?.disconnect();
    source.current = null;
    setPlaying(null);
  }, []);

  useEffect(
    () => () => {
      playToken.current++;
      try {
        source.current?.stop();
      } catch {
        /* already stopped */
      }
      clearTimeout(addedTimer.current);
      void ownCtx.current?.close().catch(() => undefined);
    },
    [],
  );

  const preview = useCallback(
    async (sound: LibrarySound) => {
      if (playing === sound.id) {
        stop();
        return;
      }
      stop();
      const token = ++playToken.current;
      setError(null);
      setBusy(sound.id);
      try {
        const ctx = getCtx();
        if (ctx.state === "suspended") await ctx.resume();
        const buffer = await loadSoundBuffer(sound, ctx);
        if (token !== playToken.current) return;
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        src.loop = sound.loop;
        const gain = ctx.createGain();
        gain.gain.value = 0.9;
        src.connect(gain).connect(ctx.destination);
        src.onended = () => {
          if (token === playToken.current) {
            source.current = null;
            setPlaying(null);
          }
        };
        src.start();
        source.current = src;
        setPlaying(sound.id);
      } catch (e) {
        if (token === playToken.current) setError(e instanceof Error ? e.message : "This browser could not play the sound.");
      } finally {
        setBusy((b) => (b === sound.id ? null : b));
      }
    },
    [getCtx, playing, stop],
  );

  const add = useCallback(
    async (sound: LibrarySound) => {
      if (!onAdd) return;
      setError(null);
      setBusy(sound.id);
      try {
        const buffer = await loadSoundBuffer(sound, getCtx());
        onAdd(sound, buffer);
        setAdded(sound.id);
        clearTimeout(addedTimer.current);
        addedTimer.current = setTimeout(() => setAdded(null), 1400);
      } catch (e) {
        setError(e instanceof Error ? e.message : "This browser could not decode the sound.");
      } finally {
        setBusy((b) => (b === sound.id ? null : b));
      }
    },
    [getCtx, onAdd],
  );

  const onDragStart = useCallback(
    (e: React.DragEvent, sound: LibrarySound) => {
      e.dataTransfer.effectAllowed = "copy";
      e.dataTransfer.setData(SOUND_DRAG_TYPE, sound.id);
      e.dataTransfer.setData("text/plain", sound.id);
      // warm the cache so the drop target gets the buffer quickly
      if (audioContext) void loadSoundBuffer(sound, audioContext).catch(() => undefined);
    },
    [audioContext],
  );

  const results = useMemo(() => searchSounds(query, { kind, category }), [query, kind, category]);
  const otherKind: SoundKind = kind === "sfx" ? "music" : "sfx";
  const otherCount = useMemo(() => (query.trim() ? searchSounds(query, { kind: otherKind }).length : 0), [query, otherKind]);
  const categories = SOUND_CATEGORIES.filter((c) => c.kind === kind);

  const switchKind = (k: SoundKind) => {
    setKind(k);
    setCategory("all");
  };

  const body = (
    <div className={cn("flex min-h-0 flex-col", compact ? "h-full gap-2" : "gap-3")} onKeyDown={(e) => e.key === "Escape" && playing && stop()}>
      <div className={cn("flex flex-col gap-2", !compact && "sm:flex-row sm:items-center")}>
        <div className="relative min-w-0 flex-1">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft" aria-hidden="true" />
          <TextInput
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={kind === "sfx" ? "Search: whoosh, click, rain, coin…" : "Search: lofi, piano, upbeat, intro…"}
            aria-label="Search sounds"
            className="!pl-8"
          />
        </div>
        <div className="flex shrink-0 gap-1.5" role="group" aria-label="Sound type">
          {(["sfx", "music"] as const).map((k) => (
            <Chip key={k} active={kind === k} onClick={() => switchKind(k)}>
              {SOUND_KIND_LABELS[k]} <span className="font-mono opacity-70">{COUNTS[k] ?? 0}</span>
            </Chip>
          ))}
        </div>
      </div>

      <div className={cn("flex gap-1.5", compact ? "kp-scroll -mx-0.5 overflow-x-auto px-0.5 pb-1 [&>button]:shrink-0 [&>button]:whitespace-nowrap" : "flex-wrap")} role="group" aria-label="Category">
        <Chip active={category === "all"} onClick={() => setCategory("all")}>
          All
        </Chip>
        {categories.map((c) => (
          <Chip key={c.id} active={category === c.id} onClick={() => setCategory(c.id)}>
            <span className="whitespace-nowrap">
              {c.label} <span className="font-mono opacity-70">{COUNTS[c.id] ?? 0}</span>
            </span>
          </Chip>
        ))}
      </div>

      {error && <Notice tone="error">{error}</Notice>}

      <div className="flex items-center justify-between gap-2 text-[11px] text-ink-soft" aria-live="polite">
        <span>
          {results.length} {results.length === 1 ? "sound" : "sounds"}
          {query.trim() ? ` for “${query.trim()}”` : ""}
        </span>
        {otherCount > 0 && (
          <button type="button" onClick={() => switchKind(otherKind)} className="font-bold text-violet underline-offset-2 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-violet">
            {otherCount} in {SOUND_KIND_LABELS[otherKind]} →
          </button>
        )}
      </div>

      <ul className={cn("kp-scroll min-h-0 space-y-1.5 overflow-y-auto pr-1", compact ? "flex-1" : "max-h-[max(320px,calc(100dvh-400px))]")} aria-label={`${SOUND_KIND_LABELS[kind]} list`}>
        {results.map((s) => {
          const isPlaying = playing === s.id;
          const isBusy = busy === s.id;
          return (
            <li
              key={s.id}
              draggable
              onDragStart={(e) => onDragStart(e, s)}
              title={onAdd ? "Drag onto the timeline, or press Add" : undefined}
              className={cn(
                "relative flex items-center gap-2.5 rounded-lg border-2 border-ink px-2 transition-colors",
                compact ? "py-1.5" : "py-2 sm:px-2.5",
                isPlaying ? "bg-lilac-soft" : "bg-white hover:bg-cream",
                onAdd && "cursor-grab active:cursor-grabbing",
              )}
            >
              <button
                type="button"
                onClick={() => void preview(s)}
                aria-label={isPlaying ? `Stop ${s.name}` : `Play ${s.name}`}
                aria-pressed={isPlaying}
                className={cn(
                  "grid shrink-0 place-items-center rounded-full border-2 border-ink text-ink transition-transform hover:-translate-y-px focus:outline-none focus-visible:ring-2 focus-visible:ring-violet",
                  compact ? "h-8 w-8" : "h-9 w-9",
                  isPlaying ? "bg-violet text-white" : "bg-butter",
                )}
              >
                {isBusy && !isPlaying ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : isPlaying ? <Square size={12} fill="currentColor" aria-hidden="true" /> : <Play size={14} fill="currentColor" className="translate-x-px" aria-hidden="true" />}
              </button>

              <div className="min-w-0 flex-1">
                <div className="flex min-w-0 items-center gap-1.5">
                  <span className="truncate text-[13px] font-bold text-ink">{s.name}</span>
                  {s.loop && <Repeat size={12} className="shrink-0 text-ink-soft" aria-label="Seamless loop" />}
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-ink-soft">
                  <span className="font-mono">{formatSoundDuration(s.durationSec)}</span>
                  {s.bpm && <span className="font-mono">{s.bpm} BPM</span>}
                  {s.key && !compact && <span>{s.key}</span>}
                  {compact ? (
                    <span title={LICENSE_NOTE}>
                      CC0<span className="sr-only"> – {LICENSE_NOTE}</span>
                    </span>
                  ) : (
                    <>
                      <span className="md:hidden" title={LICENSE_NOTE}>
                        CC0<span className="sr-only"> – {LICENSE_NOTE}</span>
                      </span>
                      <span className="hidden md:inline">{LICENSE_NOTE}</span>
                      <span className="flex h-[20px] min-w-0 flex-1 flex-wrap gap-1 overflow-hidden">
                        {s.tags.slice(0, 4).map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setQuery(t)}
                            className="rounded-full border border-ink/25 bg-cream px-1.5 leading-[18px] text-ink-soft hover:border-ink hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
                            aria-label={`Search for ${t}`}
                          >
                            {t}
                          </button>
                        ))}
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                {onAdd ? (
                  <SecondaryButton onClick={() => void add(s)} disabled={isBusy} aria-label={`${addLabel} ${s.name}`} className={compact ? "!px-2.5" : ""}>
                    {added === s.id ? <Check size={13} aria-hidden="true" /> : <Plus size={13} aria-hidden="true" />}
                    <span>{added === s.id ? "Added" : addLabel}</span>
                  </SecondaryButton>
                ) : (
                  <>
                    <a href={s.file} download={`${s.id}.mp3`} className={btnLink} aria-label={`Download ${s.name} as MP3`}>
                      <Download size={13} aria-hidden="true" />
                      <span className="hidden sm:inline">Download MP3</span>
                    </a>
                    <Link href={`/audio-editor?sound=${encodeURIComponent(s.id)}`} {...NEW_TAB} className={btnLink} aria-label={`Open ${s.name} in the Audio Editor (new tab)`}>
                      <ExternalLink size={13} aria-hidden="true" />
                      <span className="hidden lg:inline">Open in Audio Editor</span>
                    </Link>
                  </>
                )}
              </div>
              {isPlaying && <PreviewProgress durationSec={s.durationSec} loop={s.loop} />}
            </li>
          );
        })}
        {results.length === 0 && (
          <li className="rounded-lg border-2 border-dashed border-ink/40 p-6 text-center text-xs text-ink-soft">
            No {SOUND_KIND_LABELS[kind].toLowerCase()} match “{query.trim()}”.{" "}
            <button type="button" onClick={() => { setQuery(""); setCategory("all"); }} className="inline-flex items-center gap-1 font-bold text-violet hover:underline">
              <X size={12} aria-hidden="true" /> Clear search
            </button>
          </li>
        )}
      </ul>

      {!compact && <p className="text-[11px] text-ink-soft">{onAdd ? "Press Add or drag a sound onto the timeline. " : ""}All sounds: {LICENSE_NOTE}.</p>}
    </div>
  );

  if (compact) return body;
  return (
    <Panel title="Sound library" actions={<span className="font-mono text-[11px] text-ink-soft">{LIBRARY_SOUNDS.length} sounds · CC0</span>}>
      {body}
    </Panel>
  );
}

export default SoundLibrary;
