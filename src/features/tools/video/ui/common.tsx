"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { Download, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { bytes } from "@/features/tools/kit/format";
import { downloadFile } from "@/features/tools/kit/ui";
import { Notice } from "@/features/tools/core/ui";
import { formatTime, parseTime } from "../engine/time";
import type { CodecSupport } from "../engine/plan";
import { detectSupport } from "../media/support";

/** Small square icon button used in toolbars. */
export function IconBtn({
  label,
  onClick,
  children,
  active,
  disabled,
  className,
  shortcut,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  active?: boolean;
  disabled?: boolean;
  className?: string;
  shortcut?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={active}
      title={shortcut ? `${label} (${shortcut})` : label}
      className={cn(
        "inline-flex h-8 min-w-8 shrink-0 items-center justify-center gap-1 rounded-lg px-1.5 text-ink transition-colors hover:bg-lilac-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-violet disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent",
        active && "bg-lilac-soft text-violet-deep",
        className
      )}
    >
      {children}
    </button>
  );
}

/** Labelled slider row with a live value. */
export function Slider({
  label,
  value,
  min,
  max,
  step = 0.01,
  format,
  onChange,
  disabled,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  format?: (v: number) => string;
  onChange: (v: number) => void;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="font-display text-[11px] font-bold uppercase tracking-[0.08em] text-ink-soft">
          {label}
        </label>
        <span className="font-mono text-[11px] font-semibold text-ink">{format ? format(value) : value}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full accent-violet disabled:opacity-40"
      />
    </div>
  );
}

/** Text box for a time ("1:05.2"); commits on blur or Enter. */
export function TimeInput({ value, onChange, label, min = 0, max = Infinity, id }: { value: number; onChange: (v: number) => void; label: string; min?: number; max?: number; id?: string }) {
  const [text, setText] = useState(formatTime(value, 2));
  const [bad, setBad] = useState(false);
  const [shown, setShown] = useState(value);
  if (shown !== value) {
    // The value changed from outside: show it.
    setShown(value);
    setText(formatTime(value, 2));
    setBad(false);
  }
  const commit = () => {
    const t = parseTime(text);
    if (t == null || t < min - 1e-6 || t > max + 1e-6) {
      setBad(true);
      return;
    }
    setBad(false);
    onChange(t);
  };
  return (
    <input
      id={id}
      aria-label={label}
      aria-invalid={bad}
      value={text}
      onChange={(e) => setText(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => e.key === "Enter" && commit()}
      inputMode="decimal"
      className={cn(
        "w-[92px] rounded-lg border-2 border-ink bg-white px-2 py-1 text-center font-mono text-xs text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet",
        bad && "border-coral bg-coral-soft"
      )}
    />
  );
}

export function ProgressBar({ value, label }: { value: number; label: string }) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-[11px] font-semibold text-ink-soft">
        <span className="truncate">{label}</span>
        <span className="font-mono">{pct}%</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full border-2 border-ink bg-white" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <div className="h-full bg-violet transition-[width] duration-200" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export interface JobResult {
  blob: Blob;
  name: string;
  /** Lines shown with the result (what was done, honest caveats). */
  notes?: string[];
  /** Original size, to show the change. */
  before?: number;
}

export type JobState =
  | { kind: "idle" }
  | { kind: "running"; progress: number; stage: string }
  | { kind: "done"; result: JobResult }
  | { kind: "error"; message: string };

/** Runs one cancellable job at a time with progress. */
export function useJob() {
  const [state, setState] = useState<JobState>({ kind: "idle" });
  const ctrl = useRef<AbortController | null>(null);
  useEffect(() => () => ctrl.current?.abort(), []);
  const run = useCallback(async (fn: (signal: AbortSignal, progress: (fraction: number, stage?: string) => void) => Promise<JobResult>) => {
    ctrl.current?.abort();
    const c = new AbortController();
    ctrl.current = c;
    setState({ kind: "running", progress: 0, stage: "Starting…" });
    let last = 0;
    try {
      const result = await fn(c.signal, (fraction, stage) => {
        const now = performance.now();
        if (now - last < 80 && fraction < 1) return;
        last = now;
        setState((s) => ({ kind: "running", progress: fraction, stage: stage ?? (s.kind === "running" ? s.stage : "Working…") }));
      });
      if (c.signal.aborted) return;
      setState({ kind: "done", result });
    } catch (e) {
      if (c.signal.aborted || (e instanceof Error && e.name === "AbortError")) {
        setState({ kind: "idle" });
        return;
      }
      setState({ kind: "error", message: e instanceof Error ? e.message : String(e) });
    }
  }, []);
  const cancel = useCallback(() => {
    ctrl.current?.abort();
    setState({ kind: "idle" });
  }, []);
  const reset = useCallback(() => setState({ kind: "idle" }), []);
  return { state, run, cancel, reset, busy: state.kind === "running" };
}

/** Progress, error or the finished file with a preview and download. */
export function JobView({ state, onCancel, onReset, preview = "video" }: { state: JobState; onCancel: () => void; onReset?: () => void; preview?: "video" | "image" | "none" }) {
  const url = useObjectUrl(state.kind === "done" ? state.result.blob : null);
  if (state.kind === "idle") return null;
  if (state.kind === "running") {
    return (
      <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-3" aria-live="polite">
        <ProgressBar value={state.progress} label={state.stage} />
        <div className="flex items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-[11px] text-ink-muted">
            <Loader2 size={12} className="animate-spin" aria-hidden="true" /> Working on this device. Keep this tab open.
          </p>
          <button type="button" onClick={onCancel} className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-white px-3 py-1 text-xs font-bold text-ink hover:bg-coral-soft">
            <X size={12} aria-hidden="true" /> Cancel
          </button>
        </div>
      </div>
    );
  }
  if (state.kind === "error") {
    return (
      <Notice tone="error">
        <p>{state.message}</p>
        {onReset && (
          <button type="button" onClick={onReset} className="mt-1 font-bold underline">
            Dismiss
          </button>
        )}
      </Notice>
    );
  }
  const r = state.result;
  return (
    <div className="space-y-3 rounded-xl border-2 border-ink bg-mint-soft p-3">
      {url && preview === "video" && <video src={url} controls playsInline className="max-h-[320px] w-full rounded-lg border-2 border-ink bg-black" aria-label="Result preview" />}
      {url && preview === "image" && (
        // eslint-disable-next-line @next/next/no-img-element -- a local blob preview
        <img src={url} alt="Result preview" className="kp-checker mx-auto max-h-[320px] rounded-lg border-2 border-ink" />
      )}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => downloadFile(r.blob, r.name)}
          className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-violet px-4 py-2 font-display text-sm font-bold text-white shadow-chunky-sm hover:bg-violet-deep"
        >
          <Download size={15} aria-hidden="true" /> Download {r.name.split(".").pop()?.toUpperCase()}
        </button>
        <span className="font-mono text-xs text-ink">
          {bytes(r.blob.size)}
          {r.before ? ` · was ${bytes(r.before)} (${r.blob.size <= r.before ? "−" : "+"}${Math.abs(Math.round((1 - r.blob.size / r.before) * 100))}%)` : ""}
        </span>
        {onReset && (
          <button type="button" onClick={onReset} className="ml-auto text-xs font-bold text-ink-soft underline-offset-2 hover:underline">
            Change settings
          </button>
        )}
      </div>
      {r.notes?.filter(Boolean).map((n) => (
        <p key={n} className="text-[12px] leading-snug text-ink-soft">
          {n}
        </p>
      ))}
    </div>
  );
}

/** Object URL for a blob, revoked when it changes or unmounts. */
export function useObjectUrl(blob: Blob | null | undefined): string | null {
  const url = useMemo(() => (blob ? URL.createObjectURL(blob) : null), [blob]);
  useEffect(() => () => {
    if (url) URL.revokeObjectURL(url);
  }, [url]);
  return url;
}

/** Encoders available in this browser (null while checking). */
export function useCodecSupport(width = 1920, height = 1080): CodecSupport | null {
  const [s, setS] = useState<CodecSupport | null>(null);
  useEffect(() => {
    let live = true;
    detectSupport(Math.max(16, Math.round(width / 2) * 2), Math.max(16, Math.round(height / 2) * 2)).then(
      (r) => live && setS(r),
      () => live && setS({ webcodecs: false, video: [], audio: [] })
    );
    return () => {
      live = false;
    };
  }, [width, height]);
  return s;
}

/** Group label used in side panels. */
export function SectionLabel({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <h3 className="font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{children}</h3>
      {action}
    </div>
  );
}

/** Pill toggle group (accessible radio-like buttons). */
export function Pills<T extends string | number>({ value, options, onChange, label, size = "sm" }: { value: T; options: { value: T; label: string; title?: string }[]; onChange: (v: T) => void; label: string; size?: "sm" | "xs" }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1">
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          title={o.title}
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-lg border-2 font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet",
            size === "xs" ? "px-1.5 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs",
            o.value === value ? "border-ink bg-ink text-white underline decoration-2 underline-offset-2" : "border-ink/15 bg-white text-ink-soft hover:border-ink hover:text-ink"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
