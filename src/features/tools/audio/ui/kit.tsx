"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, Loader2, Pause, Play, Square, X } from "lucide-react";
import { Field, Notice, PrimaryButton, Select, SecondaryButton } from "@/features/tools/core/ui";
import { getFormatSupport, estimateSize, fileExtension } from "../formats/encode";
import type { ExportFormat, FormatInfo } from "../formats/types";
import { downloadBlob, exportChannels, type ExportSettings } from "../engine/export";
import { AudioFileError, decodeAudioFile, preferredRate, sniffFile } from "../engine/decode";
import { computePeaks } from "../engine/peaks";
import type { StoredAudio } from "../engine/store";
import { fmtBytes, fmtTime } from "./time";
import { cn } from "@/lib/utils";

/** One AudioContext per page for previews (created on first use, after a user gesture). */
let previewCtx: AudioContext | null = null;
/** True on the render where any of `deps` changed (React's "adjust state on prop change" pattern, no effect). */
export function useChanged(deps: unknown[]): boolean {
  const [prev, setPrev] = useState(deps);
  const changed = prev.length !== deps.length || deps.some((d, i) => !Object.is(d, prev[i]));
  if (changed) setPrev(deps);
  return changed;
}

export function getPreviewContext(): AudioContext {
  if (!previewCtx || previewCtx.state === "closed") {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    previewCtx = new Ctor({ latencyHint: "interactive" });
  }
  return previewCtx;
}

export interface LoadedAudio extends StoredAudio {
  file: File;
  name: string;
  /** Rate the file was decoded at. */
  sampleRate: number;
  originalBytes: number;
}

export function toStored(buffer: AudioBuffer): StoredAudio {
  return { buffer, peaks: computePeaks(Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i))) };
}

/**
 * Decodes picked files one by one with the memory check, keeping errors per
 * file (a bad file never blocks the others).
 */
export function useAudioFiles(opts: { multiple?: boolean } = {}) {
  const [items, setItems] = useState<LoadedAudio[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const used = useRef(0);

  const add = useCallback(
    async (files: File[]) => {
      setErrors([]);
      const list = opts.multiple ? files : files.slice(0, 1);
      if (!opts.multiple) {
        used.current = 0;
        setItems([]);
      }
      for (const file of list) {
        setBusy(file.name);
        try {
          const sniff = await sniffFile(file);
          const rate = preferredRate(sniff);
          const buffer = await decodeAudioFile(file, { sampleRate: rate, usedBytes: used.current });
          used.current += buffer.length * buffer.numberOfChannels * 4;
          const item: LoadedAudio = { ...toStored(buffer), file, name: file.name, sampleRate: buffer.sampleRate, originalBytes: file.size };
          setItems((prev) => (opts.multiple ? [...prev, item] : [item]));
        } catch (e) {
          setErrors((prev) => [...prev, e instanceof AudioFileError ? e.message : `“${file.name}” couldn't be opened: ${e instanceof Error ? e.message : String(e)}`]);
        }
      }
      setBusy(null);
    },
    [opts.multiple],
  );

  const remove = useCallback((i: number) => {
    setItems((prev) => {
      const it = prev[i];
      if (it) used.current -= it.buffer.length * it.buffer.numberOfChannels * 4;
      return prev.filter((_, j) => j !== i);
    });
  }, []);

  const reset = useCallback(() => {
    used.current = 0;
    setItems([]);
    setErrors([]);
  }, []);

  return { items, setItems, add, remove, reset, errors, setErrors, busy };
}

/** Plays one AudioBuffer (with an optional start/end) and reports the position. */
export function useBufferPlayer() {
  const [playing, setPlaying] = useState<string | null>(null);
  const [pos, setPos] = useState(0);
  const node = useRef<AudioBufferSourceNode | null>(null);
  const raf = useRef(0);
  const started = useRef({ ctxTime: 0, from: 0 });

  const stop = useCallback(() => {
    cancelAnimationFrame(raf.current);
    try {
      node.current?.stop();
    } catch {
      /* not started */
    }
    node.current?.disconnect();
    node.current = null;
    setPlaying(null);
  }, []);

  const play = useCallback(
    async (key: string, buffer: AudioBuffer, from = 0, to?: number, loop = false) => {
      stop();
      const ctx = getPreviewContext();
      if (ctx.state !== "running") await ctx.resume();
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(ctx.destination);
      const end = Math.min(buffer.duration, to ?? buffer.duration);
      if (loop) {
        src.loop = true;
        src.loopStart = from;
        src.loopEnd = end;
        src.start(0, from);
      } else src.start(0, from, Math.max(0, end - from));
      started.current = { ctxTime: ctx.currentTime, from };
      node.current = src;
      setPlaying(key);
      src.onended = () => {
        if (node.current === src) stop();
      };
      const step = () => {
        let p = from + (ctx.currentTime - started.current.ctxTime);
        if (loop && end > from) p = from + ((p - from) % (end - from));
        setPos(p);
        raf.current = requestAnimationFrame(step);
      };
      raf.current = requestAnimationFrame(step);
    },
    [stop],
  );

  useEffect(() => stop, [stop]);
  return { playing, pos, play, stop };
}

export function PlayToggle({ playing, onPlay, onStop, label, size = "md" }: { playing: boolean; onPlay: () => void; onStop: () => void; label: string; size?: "sm" | "md" }) {
  return (
    <button
      type="button"
      onClick={playing ? onStop : onPlay}
      aria-label={playing ? `Stop ${label}` : `Play ${label}`}
      aria-pressed={playing}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full border-2 border-ink shadow-chunky-sm transition-transform hover:-translate-y-px active:translate-y-0.5 active:shadow-none focus:outline-none focus-visible:ring-2 focus-visible:ring-violet",
        playing ? "bg-coral text-ink" : "bg-mint text-ink",
        size === "sm" ? "h-8 w-8" : "h-11 w-11",
      )}
    >
      {playing ? <Square size={size === "sm" ? 12 : 15} fill="currentColor" /> : <Play size={size === "sm" ? 13 : 17} fill="currentColor" className="translate-x-px" />}
    </button>
  );
}

export function FileChip({ name, detail, onRemove }: { name: string; detail?: string; onRemove?: () => void }) {
  return (
    <div className="flex min-w-0 items-center gap-2 rounded-xl border-2 border-ink bg-white px-3 py-2">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-ink">{name}</p>
        {detail && <p className="truncate font-mono text-[11px] text-ink-muted">{detail}</p>}
      </div>
      {onRemove && (
        <button type="button" onClick={onRemove} aria-label={`Remove ${name}`} className="rounded-md p-1 text-ink-muted hover:bg-coral-soft hover:text-ink">
          <X size={15} />
        </button>
      )}
    </div>
  );
}

export function audioDetail(a: { buffer: AudioBuffer; originalBytes?: number }): string {
  const ch = a.buffer.numberOfChannels === 1 ? "mono" : a.buffer.numberOfChannels === 2 ? "stereo" : `${a.buffer.numberOfChannels} ch`;
  return [fmtTime(a.buffer.duration), `${(a.buffer.sampleRate / 1000).toFixed(1)} kHz`, ch, a.originalBytes ? fmtBytes(a.originalBytes) : ""].filter(Boolean).join(" · ");
}

export function useFormatSupport() {
  const [formats, setFormats] = useState<FormatInfo[] | null>(null);
  useEffect(() => {
    let live = true;
    void getFormatSupport().then((f) => live && setFormats(f));
    return () => {
      live = false;
    };
  }, []);
  return formats;
}

export function ProgressBar({ value, label }: { value: number; label: string }) {
  return (
    <div className="space-y-1" role="status" aria-live="polite">
      <div className="flex items-center justify-between font-mono text-[11px] font-bold uppercase tracking-wider text-ink-soft">
        <span className="flex items-center gap-1.5">
          <Loader2 size={12} className="animate-spin" aria-hidden="true" /> {label}
        </span>
        <span>{Math.round(value * 100)}%</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full border-2 border-ink bg-white">
        <div className="h-full bg-violet transition-[width] duration-150" style={{ width: `${Math.max(2, value * 100)}%` }} />
      </div>
    </div>
  );
}

export interface OutputChoice {
  format: ExportFormat;
  bitrateKbps: number;
  bitDepth: 16 | 24 | 32;
  channels: 1 | 2;
  sampleRate: number;
}

const khz = (r: number) => `${Number((r / 1000).toFixed(2))} kHz`;
const RATES = [8000, 16000, 22050, 24000, 32000, 44100, 48000, 96000];

/**
 * Format, quality, channels and sample rate, with the expected size. Unsupported
 * formats stay visible but disabled, with the browser's reason.
 */
export function OutputOptions({
  value,
  onChange,
  duration,
  sourceRate,
  sourceChannels,
  showRate = true,
  showChannels = true,
  allowed,
}: {
  value: OutputChoice;
  onChange: (v: OutputChoice) => void;
  duration: number;
  sourceRate: number;
  sourceChannels: number;
  showRate?: boolean;
  showChannels?: boolean;
  allowed?: ExportFormat[];
}) {
  const formats = useFormatSupport();
  const list = (formats ?? []).filter((f) => !allowed || allowed.includes(f.format));
  const info = list.find((f) => f.format === value.format);
  const est = estimateSize(value.format, duration, value.sampleRate, value.channels, { bitrateKbps: value.bitrateKbps, bitDepth: value.bitDepth });
  useEffect(() => {
    // If the chosen format can't be encoded here, switch to the first one that can.
    if (formats && info && !info.supported) {
      const ok = list.find((f) => f.supported);
      if (ok) onChange({ ...value, format: ok.format, bitrateKbps: ok.defaultBitrate ?? value.bitrateKbps });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formats]);
  const unsupported = list.filter((f) => !f.supported);
  return (
    <div className="space-y-3">
      <div>
        <span className="mb-1.5 block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">Format</span>
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Format">
          {(formats ? list : []).map((f) => (
            <button
              key={f.format}
              type="button"
              role="radio"
              aria-checked={value.format === f.format}
              disabled={!f.supported}
              title={f.reason}
              onClick={() => onChange({ ...value, format: f.format, bitrateKbps: f.bitrates?.includes(value.bitrateKbps) ? value.bitrateKbps : (f.defaultBitrate ?? value.bitrateKbps) })}
              className={cn(
                "rounded-lg border-2 border-ink px-2.5 py-1.5 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-40",
                value.format === f.format ? "bg-ink text-white" : "bg-white text-ink hover:bg-butter-soft",
              )}
            >
              {f.label}
            </button>
          ))}
          {!formats && <span className="text-xs text-ink-muted">Checking what this browser can encode…</span>}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {info?.lossy && info.bitrates ? (
          <Field label="Bitrate" htmlFor="kp-bitrate">
            <Select id="kp-bitrate" value={String(value.bitrateKbps)} onChange={(v) => onChange({ ...value, bitrateKbps: Number(v) })} options={info.bitrates.map((b) => ({ value: String(b), label: `${b} kbps` }))} />
          </Field>
        ) : (
          <Field label="Bit depth" htmlFor="kp-depth">
            <Select
              id="kp-depth"
              value={String(value.bitDepth)}
              onChange={(v) => onChange({ ...value, bitDepth: Number(v) as 16 | 24 | 32 })}
              options={(value.format === "flac" ? [16, 24] : [16, 24, 32]).map((b) => ({ value: String(b), label: b === 32 ? "32-bit float" : `${b}-bit` }))}
            />
          </Field>
        )}
        {showChannels && (
          <Field label="Channels" htmlFor="kp-ch">
            <Select id="kp-ch" value={String(value.channels)} onChange={(v) => onChange({ ...value, channels: Number(v) as 1 | 2 })} options={[{ value: "2", label: sourceChannels === 1 ? "Stereo (copy)" : "Stereo" }, { value: "1", label: "Mono" }]} />
          </Field>
        )}
        {showRate && (
          <Field label="Sample rate" htmlFor="kp-rate" hint={`Source: ${khz(sourceRate)}`}>
            <Select
              id="kp-rate"
              value={String(value.sampleRate)}
              onChange={(v) => onChange({ ...value, sampleRate: Number(v) })}
              options={[...new Set([...RATES, sourceRate])].sort((a, b) => a - b).map((r) => ({ value: String(r), label: khz(r) }))}
            />
          </Field>
        )}
      </div>
      <p className="font-mono text-[12px] text-ink-soft">
        Expected size: <strong className="text-ink">{est.approximate ? "≈ " : ""}{fmtBytes(est.bytes)}</strong> for {fmtTime(duration)}
        {value.format === "mp3" && value.bitrateKbps <= 64 ? " (low bitrates are written at a lower sample rate)" : ""}
      </p>
      {unsupported.length > 0 && <p className="text-[11px] leading-snug text-ink-muted">{unsupported.map((f) => `${f.label}: ${f.reason}`).join(" ")}</p>}
    </div>
  );
}

export function defaultOutput(sourceRate: number, sourceChannels: number, format: ExportFormat = "mp3"): OutputChoice {
  return { format, bitrateKbps: format === "mp3" ? 192 : format === "opus" ? 96 : 160, bitDepth: 16, channels: sourceChannels === 1 ? 1 : 2, sampleRate: sourceRate };
}

export interface ExportResult {
  blob: Blob;
  name: string;
  note?: string;
}

/**
 * The export block every focused tool ends with: output options, an Export
 * button with progress and Cancel, then the file with its real size and Download.
 */
export function ExportBlock({
  duration,
  sourceRate,
  sourceChannels,
  baseName,
  suffix,
  run,
  initial,
  allowed,
  actionLabel = "Export",
  disabled,
  extra,
}: {
  duration: number;
  sourceRate: number;
  sourceChannels: number;
  baseName: string;
  suffix: string;
  /** Produces the audio to encode (or the encoded blob itself). */
  run: (choice: OutputChoice, onProgress: (f: number, label: string) => void, signal: AbortSignal) => Promise<{ channels: Float32Array[]; sampleRate: number; normalize?: ExportSettings["normalize"]; ceilingDb?: number | null } | { blob: Blob }>;
  initial?: Partial<OutputChoice>;
  allowed?: ExportFormat[];
  actionLabel?: string;
  disabled?: boolean;
  extra?: React.ReactNode;
}) {
  const [choice, setChoice] = useState<OutputChoice>(() => ({ ...defaultOutput(sourceRate, sourceChannels), ...initial }));
  const [progress, setProgress] = useState<{ f: number; label: string } | null>(null);
  const [result, setResult] = useState<ExportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const ctl = useRef<AbortController | null>(null);
  const player = useBufferPlayer();
  const [preview, setPreview] = useState<AudioBuffer | null>(null);

  if (useChanged([choice, duration]) && result) setResult(null);

  const go = async () => {
    setError(null);
    setResult(null);
    setPreview(null);
    const c = new AbortController();
    ctl.current = c;
    try {
      const onP = (f: number, label: string) => setProgress({ f, label });
      onP(0, "Preparing");
      const out = await run(choice, (f, l) => onP(f * 0.5, l), c.signal);
      let blob: Blob;
      if ("blob" in out) blob = out.blob;
      else {
        const r = await exportChannels(out.channels, out.sampleRate, { format: choice.format, bitrateKbps: choice.bitrateKbps, bitDepth: choice.bitDepth, channels: choice.channels, sampleRate: choice.sampleRate, normalize: out.normalize, ceilingDb: out.ceilingDb === undefined ? null : out.ceilingDb }, (f, l) => onP(0.5 + f * 0.5, l), c.signal);
        blob = r.blob;
      }
      setResult({ blob, name: `${baseName}-${suffix}.${fileExtension(choice.format)}` });
      // Decode the result so it can be heard exactly as saved.
      try {
        const ab = await blob.arrayBuffer();
        setPreview(await getPreviewContext().decodeAudioData(ab));
      } catch {
        /* preview is optional */
      }
    } catch (e) {
      if (!(e instanceof Error && e.name === "AbortError")) setError(e instanceof Error ? e.message : String(e));
    } finally {
      setProgress(null);
      ctl.current = null;
    }
  };

  return (
    <div className="space-y-3">
      <OutputOptions value={choice} onChange={setChoice} duration={duration} sourceRate={sourceRate} sourceChannels={sourceChannels} allowed={allowed} />
      {extra}
      {progress ? (
        <div className="space-y-2">
          <ProgressBar value={progress.f} label={progress.label} />
          <SecondaryButton onClick={() => ctl.current?.abort()}>Cancel</SecondaryButton>
        </div>
      ) : (
        <PrimaryButton onClick={go} disabled={disabled || duration <= 0}>
          {actionLabel}
        </PrimaryButton>
      )}
      {error && <Notice tone="error">{error}</Notice>}
      {result && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border-2 border-ink bg-mint-soft p-3">
          {preview && <PlayToggle playing={player.playing === "result"} onPlay={() => void player.play("result", preview)} onStop={player.stop} label="the exported file" />}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-ink">{result.name}</p>
            <p className="font-mono text-[11px] text-ink-soft">
              {fmtBytes(result.blob.size)}
              {preview ? ` · ${fmtTime(preview.duration)}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={() => downloadBlob(result.blob, result.name)}
            className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-violet px-4 py-2 font-display text-sm font-bold text-white shadow-chunky-sm transition-transform hover:-translate-y-px active:translate-y-0.5 active:shadow-none"
          >
            <Download size={16} /> Download
          </button>
        </div>
      )}
    </div>
  );
}

/** A compact transport for previews: play/pause and a time readout. */
export function MiniTransport({ playing, pos, duration, onPlay, onStop }: { playing: boolean; pos: number; duration: number; onPlay: () => void; onStop: () => void }) {
  return (
    <div className="flex items-center gap-3">
      <button type="button" onClick={playing ? onStop : onPlay} aria-label={playing ? "Pause" : "Play"} className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-ink bg-violet text-white shadow-chunky-sm">
        {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" className="translate-x-px" />}
      </button>
      <span className="font-mono text-[12px] font-bold text-ink">
        {fmtTime(playing ? pos : 0)} <span className="text-ink-muted">/ {fmtTime(duration)}</span>
      </span>
    </div>
  );
}

