"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Download, Loader2 } from "lucide-react";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Field, Notice, TextInput } from "@/features/tools/core/ui";
import { cn } from "@/lib/utils";
import { downloadBlob } from "../engine/export";
import { getPreviewContext, PlayToggle, useBufferPlayer } from "./kit";
import { uniqueNames } from "./tools-logic";
import { fmtBytes, fmtTime, parseTime } from "./time";

/**
 * Shared pieces for the focused audio tools (merger, compressor, enhancer,
 * converter, extractor, speed, normalizer, meter, recorder), on top of kit.tsx.
 */

/** True when a key press belongs to a control that uses Space itself. */
export function isTypingTarget(t: EventTarget | null): boolean {
  if (!(t instanceof HTMLElement)) return false;
  if (t.isContentEditable) return true;
  const tag = t.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || tag === "BUTTON" || tag === "A") return true;
  const role = t.getAttribute("role");
  return role === "slider" || role === "radio" || role === "button" || role === "checkbox" || role === "tab" || role === "option";
}

/** Space plays/stops, unless focus is in a control that needs Space. */
export function useSpaceKey(fn: () => void, enabled = true) {
  const ref = useRef(fn);
  useEffect(() => {
    ref.current = fn;
  });
  useEffect(() => {
    if (!enabled) return;
    const on = (e: KeyboardEvent) => {
      if (e.code !== "Space" && e.key !== " ") return;
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || isTypingTarget(e.target)) return;
      e.preventDefault();
      ref.current();
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [enabled]);
}

/** The first screen of a tool: a drop zone with a specific title, plus progress and per-file errors. */
export function EmptyDrop({
  accept,
  multiple,
  title,
  subtitle,
  formatsLabel,
  onFiles,
  busy,
  errors = [],
  children,
}: {
  accept: string;
  multiple?: boolean;
  title: string;
  subtitle: string;
  formatsLabel: string;
  onFiles: (f: File[]) => void;
  busy?: string | null;
  errors?: string[];
  children?: React.ReactNode;
}) {
  return (
    <div className="space-y-3">
      <FileDropZone accept={accept} multiple={multiple} onFiles={onFiles} title={title} subtitle={subtitle} formatsLabel={formatsLabel} disabled={!!busy} />
      {busy && (
        <Notice>
          <span className="inline-flex items-center gap-1.5">
            <Loader2 size={12} className="animate-spin" aria-hidden="true" /> Opening “{busy}”…
          </span>
        </Notice>
      )}
      {errors.map((e) => (
        <Notice key={e} tone="error">
          {e}
        </Notice>
      ))}
      {children}
    </div>
  );
}

/** Runs one cancellable job at a time with a progress fraction and label. */
export function useTask() {
  const [progress, setProgress] = useState<{ f: number; label: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const ctl = useRef<AbortController | null>(null);

  const run = useCallback(async <T,>(job: (signal: AbortSignal, onProgress: (f: number, label: string) => void) => Promise<T>): Promise<T | undefined> => {
    ctl.current?.abort();
    const c = new AbortController();
    ctl.current = c;
    setError(null);
    setProgress({ f: 0, label: "Preparing" });
    try {
      return await job(c.signal, (f, label) => {
        if (ctl.current === c) setProgress({ f: Math.max(0, Math.min(1, f)), label });
      });
    } catch (e) {
      if (!(e instanceof Error && e.name === "AbortError")) setError(e instanceof Error ? e.message : String(e));
      return undefined;
    } finally {
      if (ctl.current === c) {
        ctl.current = null;
        setProgress(null);
      }
    }
  }, []);

  const cancel = useCallback(() => ctl.current?.abort(), []);
  useEffect(() => () => ctl.current?.abort(), []);
  return { run, cancel, progress, busy: progress !== null, error, setError };
}

/** Decodes an exported blob so it can be heard exactly as saved (null if the browser can't). */
export async function decodeBlob(blob: Blob): Promise<AudioBuffer | null> {
  try {
    return await getPreviewContext().decodeAudioData(await blob.arrayBuffer());
  } catch {
    return null;
  }
}

export function DownloadAction({ onClick, label = "Download", small }: { onClick: () => void; label?: string; small?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex shrink-0 items-center gap-2 rounded-xl border-2 border-ink bg-violet font-display font-bold text-white shadow-chunky-sm transition-transform hover:-translate-y-px active:translate-y-0.5 active:shadow-none focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac",
        small ? "px-2.5 py-1.5 text-xs" : "px-4 py-2 text-sm",
      )}
    >
      <Download size={small ? 14 : 16} aria-hidden="true" /> {label}
    </button>
  );
}

/** A finished file: play it as saved, its real size and length, and Download. */
export function ResultFile({ blob, name, detail, preview }: { blob: Blob; name: string; detail?: React.ReactNode; preview?: AudioBuffer | null }) {
  const player = useBufferPlayer();
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border-2 border-ink bg-mint-soft p-3">
      {preview && <PlayToggle playing={player.playing === "result"} onPlay={() => void player.play("result", preview)} onStop={player.stop} label="the saved file" />}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-ink">{name}</p>
        <p className="font-mono text-[11px] text-ink-soft">
          {fmtBytes(blob.size)}
          {preview ? ` · ${fmtTime(preview.duration)}` : ""}
          {detail ? <> · {detail}</> : null}
        </p>
      </div>
      <DownloadAction onClick={() => downloadBlob(blob, name)} />
    </div>
  );
}

/** Zips files (names made unique) and downloads the archive. jszip loads only when used. */
export async function downloadZip(files: { name: string; blob: Blob }[], zipName: string) {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  const names = uniqueNames(files.map((f) => f.name));
  // Audio is already compressed (or PCM that barely shrinks): store, don't deflate.
  files.forEach((f, i) => zip.file(names[i], f.blob, { compression: "STORE" }));
  downloadBlob(await zip.generateAsync({ type: "blob", mimeType: "application/zip" }), zipName);
}

/** A big labelled number for meters and before/after readouts. */
export function Readout({ label, value, unit, hint, tone = "bg-white", big }: { label: string; value: string; unit?: string; hint?: string; tone?: string; big?: boolean }) {
  return (
    <div className={cn("min-w-0 rounded-xl border-2 border-ink px-3 py-2", tone)}>
      <p className="truncate font-display text-[10px] font-bold uppercase tracking-[0.1em] text-ink-soft">{label}</p>
      <p className={cn("font-mono font-bold tabular-nums text-ink", big ? "text-[28px] leading-9" : "text-lg leading-7")}>
        {value}
        {unit && <span className="ml-1 text-[11px] font-semibold text-ink-soft">{unit}</span>}
      </p>
      {hint && <p className="truncate text-[11px] text-ink-muted">{hint}</p>}
    </div>
  );
}

/** A m:ss.t time box that commits on blur or Enter. */
export function TimeField({ label, id, value, max, onChange }: { label: string; id: string; value: number; max: number; onChange: (t: number) => void }) {
  return (
    <Field label={label} htmlFor={id}>
      <TextInput
        id={id}
        key={`${id}-${value.toFixed(2)}`}
        defaultValue={fmtTime(value)}
        onBlur={(e) => {
          const t = parseTime(e.target.value);
          if (Number.isFinite(t)) onChange(Math.max(0, Math.min(max, t)));
          else e.target.value = fmtTime(value);
        }}
        onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
        inputMode="decimal"
        className="font-mono"
      />
    </Field>
  );
}

export type RowStatus = "waiting" | "working" | "done" | "error";

/** Per-file status in batch lists. */
export function StatusPill({ status, label }: { status: RowStatus; label?: string }) {
  const map: Record<RowStatus, { cls: string; text: string; icon: React.ReactNode }> = {
    waiting: { cls: "bg-cream text-ink-soft", text: "Ready", icon: null },
    working: { cls: "bg-butter-soft text-ink", text: "Working", icon: <Loader2 size={11} className="animate-spin" aria-hidden="true" /> },
    done: { cls: "bg-mint-soft text-ink", text: "Done", icon: <CheckCircle2 size={11} aria-hidden="true" /> },
    error: { cls: "bg-coral-soft text-ink", text: "Failed", icon: <AlertCircle size={11} aria-hidden="true" /> },
  };
  const m = map[status];
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-1 rounded-full border-2 border-ink px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider", m.cls)}>
      {m.icon}
      {label ?? m.text}
    </span>
  );
}

/** Two-way switch (Original / Enhanced) that works as a radio group. */
export function ABSwitch<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-full border-2 border-ink bg-white p-0.5 shadow-chunky-sm">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet",
            value === o.value ? "bg-ink text-white" : "text-ink hover:bg-butter-soft",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/**
 * A selection that belongs to one loaded file: a new file starts with the
 * whole length selected (no effect needed, so no extra render).
 */
export function useSelectionFor(audio: { buffer: AudioBuffer } | undefined | null) {
  const [state, setState] = useState<{ of: unknown; sel: { start: number; end: number } } | null>(null);
  const sel = audio ? (state && state.of === audio ? state.sel : { start: 0, end: audio.buffer.duration }) : null;
  const setSel = useCallback((s: { start: number; end: number }) => setState({ of: audio, sel: s }), [audio]);
  return [sel, setSel] as const;
}

/** Small mono label + value pair. */
export function Meta({ children }: { children: React.ReactNode }) {
  return <p className="font-mono text-[12px] text-ink-soft [&_strong]:text-ink">{children}</p>;
}
