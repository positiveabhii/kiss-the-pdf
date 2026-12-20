"use client";

/**
 * Shared frame for the one-job video tools: open a video, preview it, pick a
 * part, choose the output and run the job with progress and cancel.
 */

import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import Link from "next/link";
import { FileVideo, Loader2, RefreshCw } from "lucide-react";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Notice } from "@/features/tools/core/ui";
import { bytes } from "@/features/tools/kit/format";
import { NEW_TAB } from "@/lib/new-tab";
import { cn } from "@/lib/utils";
import type { Container, Quality } from "../../engine/plan";
import { QUALITY_LABEL } from "../../engine/plan";
import { clamp, formatTime, humanDuration } from "../../engine/time";
import { codecName, probeFile, VIDEO_ACCEPT, type Probed } from "../../media/probe";
import { Pills, TimeInput, useObjectUrl } from "../common";

export const VIDEO_FORMATS_LABEL = "MP4, MOV, WebM, MKV · Stays on this device";

/** Opens and probes one file; keeps the error when it can't be read. */
export function useProbedFile() {
  const [probed, setProbed] = useState<Probed | null>(null);
  const [opening, setOpening] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const seq = useRef(0);
  const open = useCallback(async (file: File) => {
    const n = ++seq.current;
    setOpening(file.name);
    setError(null);
    try {
      const p = await probeFile(file);
      if (n !== seq.current) return null;
      setProbed(p);
      return p;
    } catch (e) {
      if (n === seq.current) setError(e instanceof Error ? e.message : String(e));
      return null;
    } finally {
      if (n === seq.current) setOpening(null);
    }
  }, []);
  const clear = useCallback(() => {
    seq.current++;
    setProbed(null);
    setError(null);
    setOpening(null);
  }, []);
  return { probed, opening, error, open, clear };
}

/** Drop zone for one video, or a card for the open one. */
export function VideoSource({
  src,
  title = "Choose a video",
  accept = VIDEO_ACCEPT,
  formatsLabel = VIDEO_FORMATS_LABEL,
}: {
  src: ReturnType<typeof useProbedFile>;
  title?: string;
  accept?: string;
  formatsLabel?: string;
}) {
  if (!src.probed) {
    return (
      <div className="space-y-3">
        <FileDropZone accept={accept} title={title} subtitle="or drop it here" formatsLabel={formatsLabel} onFiles={(f) => f[0] && void src.open(f[0])} onRejected={() => undefined} disabled={!!src.opening} />
        {src.opening && (
          <p className="flex items-center gap-1.5 text-xs text-ink-soft" aria-live="polite">
            <Loader2 size={12} className="animate-spin" aria-hidden="true" /> Opening {src.opening}…
          </p>
        )}
        {src.error && <Notice tone="error">{src.error}</Notice>}
      </div>
    );
  }
  return <SourceCard probed={src.probed} onChange={src.clear} />;
}

export function SourceCard({ probed, onChange, compact }: { probed: Probed; onChange?: () => void; compact?: boolean }) {
  const a = probed.asset;
  const facts = [
    a.width ? `${a.width}×${a.height}` : null,
    a.duration ? humanDuration(a.duration) : null,
    a.fps ? `${Math.round(a.fps * 100) / 100} fps` : null,
    probed.videoCodec ? codecName(probed.videoCodec) : null,
    probed.audioCodec ? codecName(probed.audioCodec) : a.kind === "video" ? "no sound" : null,
    bytes(a.size),
  ].filter(Boolean);
  return (
    <div className={cn("flex items-start gap-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm", compact && "p-2 shadow-none")}>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 border-ink bg-pink-soft">
        <FileVideo size={17} aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-ink" title={a.name}>
          {a.name}
        </p>
        <p className="font-mono text-[11px] text-ink-soft">{facts.join(" · ")}</p>
        {probed.note && <p className="mt-1 text-[11px] text-ink-muted">{probed.note}</p>}
      </div>
      {onChange && (
        <button type="button" onClick={onChange} className="inline-flex shrink-0 items-center gap-1 rounded-full border-2 border-ink bg-white px-2.5 py-1 text-[11px] font-bold text-ink hover:bg-lilac-soft">
          <RefreshCw size={11} aria-hidden="true" /> Change
        </button>
      )}
    </div>
  );
}

/** A plain <video> preview of a file that reports its current time. */
export function FilePreview({
  file,
  videoRef,
  onTime,
  className,
  style,
  muted,
  children,
}: {
  file: Blob;
  videoRef?: RefObject<HTMLVideoElement | null>;
  onTime?: (t: number) => void;
  className?: string;
  style?: React.CSSProperties;
  muted?: boolean;
  children?: ReactNode;
}) {
  const url = useObjectUrl(file);
  const own = useRef<HTMLVideoElement | null>(null);
  const ref = videoRef ?? own;
  useEffect(() => {
    const v = ref.current;
    if (!v || !onTime) return;
    let raf = 0;
    const tick = () => {
      onTime(v.currentTime);
      if (!v.paused) raf = requestAnimationFrame(tick);
    };
    const start = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    };
    v.addEventListener("play", start);
    v.addEventListener("seeked", tick);
    v.addEventListener("timeupdate", tick);
    return () => {
      cancelAnimationFrame(raf);
      v.removeEventListener("play", start);
      v.removeEventListener("seeked", tick);
      v.removeEventListener("timeupdate", tick);
    };
  }, [ref, onTime, url]);
  if (!url) return null;
  return (
    <div className={cn("relative overflow-hidden rounded-xl border-2 border-ink bg-neutral-900", className)} style={style}>
      <video ref={ref} src={url} controls playsInline preload="auto" muted={muted} className="block max-h-[56vh] w-full bg-black object-contain" aria-label="Video preview" />
      {children}
    </div>
  );
}

export interface Span {
  start: number;
  end: number;
}

/** In/out selector: a bar with two handles, time boxes and "set to playhead" buttons. */
export function RangeSelect({ duration, value, onChange, playhead, onSeek, label = "Part to keep", tone = "bg-violet" }: { duration: number; value: Span; onChange: (s: Span) => void; playhead?: number; onSeek?: (t: number) => void; label?: string; tone?: string }) {
  const bar = useRef<HTMLDivElement>(null);
  const drag = useRef<"start" | "end" | null>(null);
  const toTime = (clientX: number) => {
    const r = bar.current!.getBoundingClientRect();
    return clamp(((clientX - r.left) / Math.max(1, r.width)) * duration, 0, duration);
  };
  const set = (which: "start" | "end", t: number) => {
    const min = 0.1;
    if (which === "start") onChange({ start: clamp(t, 0, value.end - min), end: value.end });
    else onChange({ start: value.start, end: clamp(t, value.start + min, duration) });
    onSeek?.(t);
  };
  const pct = (t: number) => `${(clamp(t, 0, duration) / Math.max(0.001, duration)) * 100}%`;
  const handle = (which: "start" | "end") => (
    <div
      role="slider"
      tabIndex={0}
      aria-label={which === "start" ? "Start" : "End"}
      aria-valuemin={0}
      aria-valuemax={Math.round(duration * 100) / 100}
      aria-valuenow={Math.round(value[which] * 100) / 100}
      aria-valuetext={formatTime(value[which], 2)}
      onPointerDown={(e) => {
        e.stopPropagation();
        drag.current = which;
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => drag.current === which && set(which, toTime(e.clientX))}
      onPointerUp={() => (drag.current = null)}
      onKeyDown={(e) => {
        const step = e.shiftKey ? 1 : 0.1;
        if (e.key === "ArrowLeft") set(which, value[which] - step);
        else if (e.key === "ArrowRight") set(which, value[which] + step);
        else return;
        e.preventDefault();
      }}
      className="absolute top-1/2 z-10 h-9 w-4 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize touch-none rounded-md border-2 border-ink bg-white shadow-chunky-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
      style={{ left: pct(value[which]) }}
    >
      <span className="absolute inset-y-2 left-1/2 w-0.5 -translate-x-1/2 rounded bg-ink/50" aria-hidden="true" />
    </div>
  );
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.08em] text-ink-soft">
        <span>{label}</span>
        <span className="font-mono normal-case tracking-normal text-ink">{humanDuration(value.end - value.start)}</span>
      </div>
      <div
        ref={bar}
        className="relative h-9 cursor-pointer touch-none select-none rounded-lg border-2 border-ink bg-neutral-100"
        onPointerDown={(e) => {
          const t = toTime(e.clientX);
          onSeek?.(t);
        }}
      >
        <div className={cn("absolute inset-y-0 opacity-30", tone)} style={{ left: pct(value.start), width: `calc(${pct(value.end)} - ${pct(value.start)})` }} />
        {playhead != null && <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-coral" style={{ left: pct(playhead) }} aria-hidden="true" />}
        {handle("start")}
        {handle("end")}
      </div>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <label className="flex items-center gap-1.5 font-semibold text-ink-soft">
          From <TimeInput label="Start time" value={value.start} min={0} max={value.end - 0.1} onChange={(t) => set("start", t)} />
        </label>
        <label className="flex items-center gap-1.5 font-semibold text-ink-soft">
          to <TimeInput label="End time" value={value.end} min={value.start + 0.1} max={duration} onChange={(t) => set("end", t)} />
        </label>
        {playhead != null && (
          <span className="ml-auto flex gap-1">
            <button type="button" onClick={() => set("start", playhead)} className="rounded-full border-2 border-ink/20 px-2 py-0.5 font-bold text-ink hover:border-ink">
              Start at playhead
            </button>
            <button type="button" onClick={() => set("end", playhead)} className="rounded-full border-2 border-ink/20 px-2 py-0.5 font-bold text-ink hover:border-ink">
              End at playhead
            </button>
          </span>
        )}
      </div>
    </div>
  );
}

/** Two-column tool layout: preview left, options right (stacked on phones). */
export function ToolColumns({ main, side }: { main: ReactNode; side: ReactNode }) {
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0 space-y-3">{main}</div>
      <div className="min-w-0 space-y-4">{side}</div>
    </div>
  );
}

export function OutputPicker({ container, onContainer, quality, onQuality, containers = ["mp4", "webm"] }: { container: Container; onContainer: (c: Container) => void; quality?: Quality; onQuality?: (q: Quality) => void; containers?: Container[] }) {
  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <p className="font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">Format</p>
        <Pills label="Format" value={container} onChange={onContainer} options={containers.map((c) => ({ value: c, label: c === "mp4" ? "MP4 (H.264)" : "WebM (VP9)" }))} />
      </div>
      {quality && onQuality && (
        <div className="space-y-1.5">
          <p className="font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">Quality</p>
          <Pills label="Quality" value={quality} onChange={onQuality} options={(["low", "medium", "high", "max"] as Quality[]).map((q) => ({ value: q, label: QUALITY_LABEL[q] }))} />
        </div>
      )}
    </div>
  );
}

/** "Need more? Open the Video Editor" link, in a new tab. */
export function EditorLink({ children = "Need more? Open the Video Editor" }: { children?: ReactNode }) {
  return (
    <Link href="/video-editor" {...NEW_TAB} className="inline-block text-xs font-bold text-violet-deep underline-offset-2 hover:underline">
      {children} →
    </Link>
  );
}

/** Honest small print shown on every video tool. */
export function LimitsNote({ extra }: { extra?: string }) {
  return (
    <p className="text-[11px] leading-snug text-ink-muted">
      Runs on this device with WebCodecs: nothing is uploaded. Long or 4K videos need a lot of memory and time, and phones may only manage 1080p.
      {extra ? ` ${extra}` : ""}
    </p>
  );
}
