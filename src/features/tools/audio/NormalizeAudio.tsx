"use client";

import { useCallback, useRef, useState } from "react";
import { FileArchive, Loader2, RotateCcw } from "lucide-react";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Field, Notice, NumberInput, PrimaryButton, SecondaryButton, Select } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Chip, Panel, Workbench } from "@/features/tools/kit/ui";
import { initialFormat } from "./AudioTrimmer";
import { AUDIO_ACCEPT, baseName, bufferChannels, decodeAudioFile, sniffFile } from "./engine/decode";
import { exportChannels } from "./engine/export";
import { fileExtension } from "./formats/encode";
import type { ExportFormat, FormatInfo } from "./formats/types";
import { BatchRow, decodeRateFor, durationText, useBatch, useBlobPlayer, type BatchItem } from "./ui/batch-files";
import { ProgressBar, useFormatSupport } from "./ui/kit";
import { decodeBlob, downloadZip, EmptyDrop, useTask } from "./ui/tools-kit";
import { fmtBytes, fmtDb } from "./ui/time";
import { loudnessInWorker } from "./worker/client";

type Mode = "lufs" | "peak";

interface Measure {
  integrated: number;
  truePeakDb: number;
  samplePeakDb: number;
}

interface Extra {
  before?: Measure;
  after?: Measure;
  gainDb?: number;
  measuring?: boolean;
  measureError?: string;
}

const LUFS_PRESETS = [
  { value: -14, label: "−14 Spotify, YouTube" },
  { value: -16, label: "−16 Apple, podcasts" },
  { value: -19, label: "−19 mono podcast" },
  { value: -23, label: "−23 broadcast" },
];
const PEAK_PRESETS = [
  { value: -1, label: "−1 dBFS" },
  { value: -0.1, label: "−0.1 dBFS" },
  { value: -3, label: "−3 dBFS" },
];

/** Bitrates used when each file keeps its own (lossy) format: high enough that the re-encode is transparent. */
const KEEP_BITRATE: Partial<Record<ExportFormat, number>> = { mp3: 256, aac: 192, opus: 128 };

const lufs = (v: number | undefined) => (v === undefined ? "—" : Number.isFinite(v) ? `${fmtDb(v)} LUFS` : "silent");
const db = (v: number | undefined, unit: string) => (v === undefined ? "—" : `${fmtDb(v)} ${unit}`);

async function measureFile(file: File, signal?: AbortSignal) {
  const sniff = await sniffFile(file);
  const buf = await decodeAudioFile(file, { sampleRate: decodeRateFor(sniff.sampleRate) });
  const r = await loudnessInWorker(bufferChannels(buf), buf.sampleRate, signal);
  return { buf, measure: { integrated: r.integrated, truePeakDb: r.truePeakDb, samplePeakDb: r.samplePeakDb } };
}

/** Loudness (LUFS) or peak normalization for a batch, with measured before and after readings. */
export default function NormalizeAudio() {
  const batch = useBatch<Extra>();
  const formats = useFormatSupport();
  const task = useTask();
  const blobs = useBlobPlayer();
  const [mode, setModeRaw] = useState<Mode>("lufs");
  const [target, setTargetRaw] = useState(-14);
  const [ceiling, setCeilingRaw] = useState(-1);
  const [out, setOutRaw] = useState<"same" | ExportFormat>("same");
  const [bitrate, setBitrateRaw] = useState(256);
  const { items, update, clearResults } = batch;
  const queue = useRef(Promise.resolve());

  const changed = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    clearResults();
  };
  const setTarget = changed(setTargetRaw);
  const setCeiling = changed(setCeilingRaw);
  const setBitrate = changed(setBitrateRaw);
  const setOut = changed(setOutRaw);
  const setMode = (m: Mode) => {
    setModeRaw(m);
    setTargetRaw(m === "lufs" ? -14 : -1);
    clearResults();
  };

  const supported = (f: ExportFormat) => formats?.find((x) => x.format === f)?.supported ?? (f !== "aac" && f !== "opus");
  const formatFor = (it: BatchItem<Extra>): ExportFormat => {
    if (out !== "same") return out;
    const f = initialFormat(it.file.name).format ?? "mp3";
    return supported(f) ? f : "mp3";
  };
  const outInfo: FormatInfo | undefined = out === "same" ? undefined : formats?.find((f) => f.format === out);

  const add = useCallback(
    async (files: File[]) => {
      const added = await batch.add(files);
      for (const it of added) {
        update(it.id, { extra: { measuring: true } });
        queue.current = queue.current.then(async () => {
          try {
            const { buf, measure } = await measureFile(it.file);
            update(it.id, { duration: buf.duration, approx: false, sampleRate: buf.sampleRate, channels: buf.numberOfChannels, extra: { before: measure } });
          } catch (e) {
            update(it.id, { status: "error", error: e instanceof Error ? e.message : String(e), extra: {} });
          }
        });
      }
    },
    [batch, update],
  );

  const todo = items.filter((it) => !it.result && it.extra?.before);
  const measuring = items.some((it) => it.extra?.measuring);
  const done = items.filter((it) => it.result);

  const normalize = () =>
    task.run(async (signal, onP) => {
      const list = todo;
      for (let i = 0; i < list.length; i++) {
        const it = list[i];
        const label = list.length > 1 ? `Normalizing ${i + 1} of ${list.length}` : "Normalizing";
        update(it.id, { status: "working", error: undefined });
        try {
          const format = formatFor(it);
          const sniff = await sniffFile(it.file);
          const buf = await decodeAudioFile(it.file, { sampleRate: decodeRateFor(sniff.sampleRate) });
          const r = await exportChannels(
            bufferChannels(buf),
            buf.sampleRate,
            {
              format,
              bitrateKbps: out === "same" ? (KEEP_BITRATE[format] ?? 256) : bitrate,
              bitDepth: 16,
              channels: buf.numberOfChannels === 1 ? 1 : 2,
              sampleRate: buf.sampleRate,
              normalize: { mode, target },
              ceilingDb: mode === "lufs" ? ceiling : null,
            },
            (f, l) => onP((i + f * 0.85) / list.length, `${label}: ${l.toLowerCase()}`),
            signal,
          );
          onP((i + 0.9) / list.length, `${label}: measuring the result`);
          // Measure the file as saved (after encoding), not the audio before it.
          const saved = await decodeBlob(r.blob);
          let after: Measure | undefined;
          if (saved) {
            const m = await loudnessInWorker(bufferChannels(saved), saved.sampleRate, signal);
            after = { integrated: m.integrated, truePeakDb: m.truePeakDb, samplePeakDb: m.samplePeakDb };
          }
          update(it.id, (prev) => ({ status: "done", result: { blob: r.blob, name: `${baseName(it.file.name)}-normalized.${fileExtension(format)}` }, extra: { ...prev.extra, after, gainDb: r.gainDb } }));
        } catch (e) {
          if (e instanceof Error && e.name === "AbortError") {
            update(it.id, { status: "waiting" });
            throw e;
          }
          update(it.id, { status: "error", error: e instanceof Error ? e.message : String(e) });
        }
      }
    });

  if (items.length === 0) {
    return (
      <Workbench>
        <EmptyDrop
          accept={AUDIO_ACCEPT}
          multiple
          onFiles={(f) => void add(f)}
          title="Add audio files to normalize"
          subtitle="One file or a whole album, podcast season or set of voice notes. Each one is measured as it opens."
          formatsLabel="Audio · measured on this device"
        />
      </Workbench>
    );
  }

  const presets = mode === "lufs" ? LUFS_PRESETS : PEAK_PRESETS;
  const unit = mode === "lufs" ? "LUFS" : "dBFS";

  return (
    <Workbench>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Panel
          title={`Files (${items.length})`}
          actions={
            <SecondaryButton onClick={batch.reset} disabled={task.busy}>
              <RotateCcw size={13} /> Start over
            </SecondaryButton>
          }
        >
          <div className="flex h-full flex-col gap-3">
            <ul className="kp-scroll max-h-[440px] min-h-0 space-y-2 overflow-y-auto pr-1" aria-label="Files to normalize">
              {items.map((it) => {
                const b = it.extra?.before;
                const a = it.extra?.after;
                const plannedGain = b && Number.isFinite(b.integrated) ? (mode === "lufs" ? target - b.integrated : target - b.samplePeakDb) : undefined;
                const limiting = mode === "lufs" && b && plannedGain !== undefined ? b.truePeakDb + plannedGain - ceiling : 0;
                return (
                  <BatchRow
                    key={it.id}
                    item={it}
                    disabled={task.busy}
                    onRemove={() => batch.remove(it.id)}
                    playing={blobs.playing === it.id}
                    onPlay={() => it.result && void blobs.toggle(it.id, it.result.blob)}
                    detail={
                      <>
                        {durationText(it)} · {fmtBytes(it.file.size)}
                        {it.result && <> → {fmtBytes(it.result.blob.size)}</>}
                      </>
                    }
                    below={
                      it.extra?.measuring ? (
                        <p className="mt-1.5 inline-flex items-center gap-1.5 font-mono text-[11px] text-ink-soft">
                          <Loader2 size={11} className="animate-spin" aria-hidden="true" /> Measuring loudness…
                        </p>
                      ) : b ? (
                        <div className="mt-2 grid grid-cols-1 gap-1.5 font-mono text-[11px] text-ink-soft sm:grid-cols-2">
                          <div className="rounded-lg border-2 border-ink/15 bg-cream px-2 py-1">
                            <span className="font-bold uppercase tracking-wider text-ink-muted">Before</span>{" "}
                            <strong className="text-ink">{lufs(b.integrated)}</strong> · TP {db(b.truePeakDb, "dBTP")}
                            {mode === "peak" && <> · peak {db(b.samplePeakDb, "dBFS")}</>}
                          </div>
                          <div className={`rounded-lg border-2 px-2 py-1 ${a ? "border-ink bg-mint-soft" : "border-dashed border-ink/25"}`}>
                            <span className="font-bold uppercase tracking-wider text-ink-muted">After</span>{" "}
                            {a ? (
                              <>
                                <strong className="text-ink">{lufs(a.integrated)}</strong> · TP {db(a.truePeakDb, "dBTP")}
                                {mode === "peak" && <> · peak {db(a.samplePeakDb, "dBFS")}</>}
                              </>
                            ) : plannedGain !== undefined ? (
                              <>
                                gain {fmtDb(plannedGain)} dB
                                {limiting > 0.05 && <> · limiter catches up to {limiting.toFixed(1)} dB of peaks</>}
                              </>
                            ) : (
                              "silent: nothing to normalize"
                            )}
                          </div>
                          {a && mode === "lufs" && Number.isFinite(a.integrated) && Math.abs(a.integrated - target) > 0.5 && (
                            <p className="font-sans text-[11px] leading-snug text-ink sm:col-span-2">
                              Ended {Math.abs(a.integrated - target).toFixed(1)} LU {a.integrated < target ? "below" : "above"} the target: {a.integrated < target ? "the limiter that keeps peaks under the ceiling took some loudness away. Choose a lower target, or raise the ceiling." : "the encoder changed the level slightly."}
                            </p>
                          )}
                        </div>
                      ) : null
                    }
                  />
                );
              })}
            </ul>
            <FileDropZone compact multiple accept={AUDIO_ACCEPT} onFiles={(f) => void add(f)} title="Add files" subtitle="Drop more audio here" disabled={task.busy} />
          </div>
        </Panel>

        <Panel title="Normalize">
          <div className="space-y-4">
            <SegmentedControl
              label="Mode"
              value={mode}
              onChange={setMode}
              options={[
                { value: "lufs", label: "Loudness (LUFS)" },
                { value: "peak", label: "Peak" },
              ]}
            />
            <div className="space-y-2">
              <Field label="Target" htmlFor="norm-target">
                <NumberInput id="norm-target" value={target} onChange={(v) => setTarget(Math.max(mode === "lufs" ? -40 : -20, Math.min(mode === "lufs" ? -5 : 0, v)))} step={mode === "lufs" ? 1 : 0.1} min={mode === "lufs" ? -40 : -20} max={mode === "lufs" ? -5 : 0} suffix={unit} />
              </Field>
              <div className="flex flex-wrap gap-1.5" aria-label="Target presets">
                {presets.map((p) => (
                  <Chip key={p.value} active={target === p.value} onClick={() => setTarget(p.value)}>
                    {p.label}
                  </Chip>
                ))}
              </div>
            </div>
            {mode === "lufs" ? (
              <Field label="True-peak ceiling" htmlFor="norm-ceiling" hint="A limiter keeps peaks under this level when raising the loudness would push them higher.">
                <NumberInput id="norm-ceiling" value={ceiling} onChange={(v) => setCeiling(Math.max(-9, Math.min(0, v)))} step={0.1} min={-9} max={0} suffix="dBTP" />
              </Field>
            ) : (
              <p className="text-[11px] leading-snug text-ink-muted">Peak mode sets the highest sample to the target. It says nothing about how loud a file sounds; use Loudness to make files match. For MP3 or M4A, −1 dBFS leaves room for the encoder.</p>
            )}
            <div className="grid grid-cols-2 gap-3">
              <Field label="Save as" htmlFor="norm-format">
                <Select
                  id="norm-format"
                  value={out}
                  onChange={(v) => setOut(v as "same" | ExportFormat)}
                  options={[{ value: "same", label: "Same as original" }, ...(formats ?? []).filter((f) => f.supported).map((f) => ({ value: f.format, label: f.label }))]}
                />
              </Field>
              {outInfo?.lossy && outInfo.bitrates && (
                <Field label="Bitrate" htmlFor="norm-bitrate">
                  <Select id="norm-bitrate" value={String(outInfo.bitrates.includes(bitrate) ? bitrate : (outInfo.defaultBitrate ?? 192))} onChange={(v) => setBitrate(Number(v))} options={outInfo.bitrates.map((b) => ({ value: String(b), label: `${b} kbps` }))} />
                </Field>
              )}
            </div>
            {out === "same" && <p className="-mt-2 text-[11px] leading-snug text-ink-muted">Each file keeps its format (MP3 at 256 kbps, M4A 192, Opus 128, WAV and FLAC 16-bit). Other formats are saved as MP3.</p>}
            {task.progress ? (
              <div className="space-y-2">
                <ProgressBar value={task.progress.f} label={task.progress.label} />
                <SecondaryButton onClick={task.cancel}>Cancel</SecondaryButton>
              </div>
            ) : (
              <PrimaryButton onClick={() => void normalize()} disabled={todo.length === 0}>
                {measuring && todo.length === 0 ? "Measuring…" : todo.length === 0 && done.length > 0 ? "All normalized" : `Normalize${todo.length > 1 ? ` ${todo.length} files` : ""}`}
              </PrimaryButton>
            )}
            {task.error && <Notice tone="error">{task.error}</Notice>}
            {done.length > 1 && !task.busy && (
              <SecondaryButton onClick={() => void downloadZip(done.map((it) => it.result!), "normalized-audio.zip")} className="w-full py-2.5">
                <FileArchive size={14} /> Download all (ZIP)
              </SecondaryButton>
            )}
            <p className="text-[11px] leading-snug text-ink-muted">Measured to ITU-R BS.1770 / EBU R128. The After readings come from the saved files themselves. Normalizing changes the volume only (and limits the few peaks over the ceiling); it also raises background noise along with the voice.</p>
          </div>
        </Panel>
      </div>
    </Workbench>
  );
}
