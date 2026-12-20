"use client";

import { useCallback, useRef, useState } from "react";
import { Play, Square, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { downloadBlob } from "../engine/export";
import { estimateDuration, sniffFile } from "../engine/decode";
import type { ExportFormat, FormatInfo } from "../formats/types";
import { useBufferPlayer } from "./kit";
import { decodeBlob, DownloadAction, StatusPill, type RowStatus } from "./tools-kit";
import { fmtBytes, fmtTime } from "./time";

/**
 * Batch file lists for the converter and the normalizer: only the File and a
 * few numbers are kept per row; audio is decoded one file at a time when it
 * is processed and dropped right after.
 */

export interface BatchItem<Extra = unknown> {
  id: string;
  file: File;
  /** Seconds; from the header when it says, else a guess (`approx`). */
  duration: number;
  approx: boolean;
  sampleRate?: number;
  channels?: number;
  status: RowStatus;
  error?: string;
  result?: { blob: Blob; name: string };
  extra?: Extra;
}

let seq = 0;

export function useBatch<Extra = unknown>() {
  const [items, setItems] = useState<BatchItem<Extra>[]>([]);

  const add = useCallback(async (files: File[]): Promise<BatchItem<Extra>[]> => {
    const added: BatchItem<Extra>[] = [];
    for (const file of files) {
      let duration = 0;
      let approx = true;
      let sampleRate: number | undefined;
      let channels: number | undefined;
      try {
        const s = await sniffFile(file);
        duration = estimateDuration(file, s);
        approx = !(s.durationSec && Number.isFinite(s.durationSec));
        sampleRate = s.sampleRate;
        channels = s.channels;
      } catch {
        /* the row still shows; decoding will report the problem */
      }
      added.push({ id: `b${++seq}`, file, duration, approx, sampleRate, channels, status: "waiting" });
    }
    setItems((prev) => [...prev, ...added]);
    return added;
  }, []);

  const update = useCallback((id: string, patch: Partial<BatchItem<Extra>> | ((it: BatchItem<Extra>) => Partial<BatchItem<Extra>>)) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...(typeof patch === "function" ? patch(it) : patch) } : it)));
  }, []);

  const remove = useCallback((id: string) => setItems((prev) => prev.filter((it) => it.id !== id)), []);
  const reset = useCallback(() => setItems([]), []);
  /** Forget results (e.g. after the options change), keeping errors from opening. */
  const clearResults = useCallback(() => setItems((prev) => prev.map((it) => (it.result || it.status === "done" ? { ...it, result: undefined, status: "waiting" as const } : it))), []);

  return { items, add, update, remove, reset, clearResults };
}

/** Format radios (unsupported formats stay visible, disabled, with the browser's reason as a title). */
export function FormatRadios({
  label,
  formats,
  value,
  onChange,
  allowed,
}: {
  label: string;
  formats: FormatInfo[] | null;
  value: ExportFormat;
  onChange: (f: FormatInfo) => void;
  allowed?: ExportFormat[];
}) {
  const list = (formats ?? []).filter((f) => !allowed || allowed.includes(f.format));
  const unsupported = list.filter((f) => !f.supported);
  return (
    <div>
      <span className="mb-1.5 block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{label}</span>
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={label}>
        {list.map((f) => (
          <button
            key={f.format}
            type="button"
            role="radio"
            aria-checked={value === f.format}
            disabled={!f.supported}
            title={f.reason}
            onClick={() => onChange(f)}
            className={cn(
              "rounded-lg border-2 border-ink px-2.5 py-1.5 text-xs font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet disabled:cursor-not-allowed disabled:opacity-40",
              value === f.format ? "bg-ink text-white" : "bg-white text-ink hover:bg-butter-soft",
            )}
          >
            {f.label}
          </button>
        ))}
        {!formats && <span className="text-xs text-ink-muted">Checking what this browser can encode…</span>}
      </div>
      {unsupported.length > 0 && <p className="mt-1.5 text-[11px] leading-snug text-ink-muted">{unsupported.map((f) => `${f.label}: ${f.reason}`).join(" ")}</p>}
    </div>
  );
}

/** Plays a finished blob on demand (decoded only when asked, then kept for replay). */
export function useBlobPlayer() {
  const player = useBufferPlayer();
  const cache = useRef(new WeakMap<Blob, AudioBuffer>());
  const toggle = useCallback(
    async (key: string, blob: Blob) => {
      if (player.playing === key) return player.stop();
      let buf = cache.current.get(blob);
      if (!buf) {
        const d = await decodeBlob(blob);
        if (!d) return;
        cache.current.set(blob, d);
        buf = d;
      }
      void player.play(key, buf);
    },
    [player],
  );
  return { playing: player.playing, toggle, stop: player.stop };
}

/** One file in a batch list: name, details, status, and (when done) play + Download. */
export function BatchRow({
  item,
  detail,
  below,
  onRemove,
  disabled,
  playing,
  onPlay,
}: {
  item: BatchItem<unknown>;
  detail: React.ReactNode;
  below?: React.ReactNode;
  onRemove: () => void;
  disabled?: boolean;
  playing: boolean;
  onPlay: () => void;
}) {
  return (
    <li className="rounded-xl border-2 border-ink bg-white px-3 py-2">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        {item.result ? (
          <button
            type="button"
            onClick={onPlay}
            aria-label={playing ? `Stop ${item.result.name}` : `Play ${item.result.name}`}
            aria-pressed={playing}
            className={cn("inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-ink", playing ? "bg-coral" : "bg-mint")}
          >
            {playing ? <Square size={11} fill="currentColor" className="text-ink" /> : <Play size={12} fill="currentColor" className="translate-x-px text-ink" />}
          </button>
        ) : null}
        <div className="min-w-0 flex-1 basis-40">
          <p className="truncate text-sm font-bold text-ink" title={item.file.name}>
            {item.result?.name ?? item.file.name}
          </p>
          <p className="truncate font-mono text-[11px] text-ink-muted">{detail}</p>
        </div>
        <StatusPill status={item.status} />
        {item.result && <DownloadAction small onClick={() => downloadBlob(item.result!.blob, item.result!.name)} />}
        <button type="button" onClick={onRemove} disabled={disabled} aria-label={`Remove ${item.file.name}`} className="rounded-md p-1 text-ink-muted hover:bg-coral-soft hover:text-ink disabled:opacity-40">
          <X size={15} />
        </button>
      </div>
      {below}
      {item.error && <p className="mt-1 text-[12px] leading-snug text-ink">{item.error}</p>}
    </li>
  );
}

/** A rate a file can be decoded at without changing it (falls back to 48 kHz). */
export function decodeRateFor(rate: number | undefined): number {
  return rate && rate >= 8000 && rate <= 192000 ? rate : 48000;
}

export function durationText(it: { duration: number; approx: boolean }): string {
  return it.duration > 0 ? `${it.approx ? "≈ " : ""}${fmtTime(it.duration)}` : "length unknown";
}

export { fmtBytes };
