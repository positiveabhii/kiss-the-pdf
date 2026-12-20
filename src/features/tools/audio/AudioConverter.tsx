"use client";

import { useState } from "react";
import { FileArchive, RotateCcw } from "lucide-react";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Field, Notice, PrimaryButton, SecondaryButton, Select } from "@/features/tools/core/ui";
import { Panel, Workbench } from "@/features/tools/kit/ui";
import { AUDIO_ACCEPT, baseName, bufferChannels, decodeAudioFile, sniffFile } from "./engine/decode";
import { exportChannels } from "./engine/export";
import { estimateSize, fileExtension } from "./formats/encode";
import type { ExportFormat, FormatInfo } from "./formats/types";
import { BatchRow, decodeRateFor, durationText, FormatRadios, useBatch, useBlobPlayer, type BatchItem } from "./ui/batch-files";
import { ProgressBar, useFormatSupport } from "./ui/kit";
import { downloadZip, EmptyDrop, Meta, useTask } from "./ui/tools-kit";
import { fmtBytes } from "./ui/time";

const RATES = [8000, 16000, 22050, 24000, 32000, 44100, 48000, 96000];
const khz = (r: number) => `${Number((r / 1000).toFixed(2))} kHz`;

interface Options {
  format: ExportFormat;
  bitrateKbps: number;
  bitDepth: 16 | 24 | 32;
  /** 0 = keep each file's own rate. */
  sampleRate: number;
  /** 0 = keep (mono stays mono, stereo stays stereo). */
  channels: 0 | 1 | 2;
}

function outShape(o: Options, it: { sampleRate?: number; channels?: number }) {
  const rate = o.sampleRate || it.sampleRate || 44100;
  const ch = o.channels || Math.min(2, it.channels ?? 2);
  return { rate, ch };
}

function expected(o: Options, it: BatchItem): number {
  const { rate, ch } = outShape(o, it);
  return estimateSize(o.format, it.duration, rate, ch, { bitrateKbps: o.bitrateKbps, bitDepth: o.bitDepth }).bytes;
}

/** Converts a batch of audio files to one format, one file at a time, with a ZIP of the results. */
export default function AudioConverter({ to }: { to?: ExportFormat }) {
  const batch = useBatch();
  const formats = useFormatSupport();
  const task = useTask();
  const blobs = useBlobPlayer();
  const [chosen, setChosen] = useState<Options>(() => ({ format: to ?? "mp3", bitrateKbps: to === "opus" ? 96 : to === "aac" ? 160 : 192, bitDepth: 16, sampleRate: 0, channels: 0 }));
  const { items, clearResults } = batch;
  // If the chosen format can't be encoded here, use the first one that can.
  const fallback = formats?.find((f) => f.format === chosen.format)?.supported === false ? formats.find((f) => f.supported) : undefined;
  const opts: Options = fallback ? { ...chosen, format: fallback.format, bitrateKbps: fallback.defaultBitrate ?? chosen.bitrateKbps } : chosen;
  const info = formats?.find((f) => f.format === opts.format);
  /** Results belong to the options they were made with. */
  const setOpts = (o: Options) => {
    setChosen(o);
    clearResults();
  };

  const pickFormat = (f: FormatInfo) => setOpts({ ...opts, format: f.format, bitrateKbps: f.bitrates?.includes(opts.bitrateKbps) ? opts.bitrateKbps : (f.defaultBitrate ?? opts.bitrateKbps), bitDepth: f.format === "flac" && opts.bitDepth === 32 ? 24 : opts.bitDepth });

  const totalIn = items.reduce((s, it) => s + it.file.size, 0);
  const totalEst = items.reduce((s, it) => s + expected(opts, it), 0);
  const done = items.filter((it) => it.result);
  const todo = items.filter((it) => !it.result);
  const anyApprox = items.some((it) => it.approx);

  const convert = () =>
    task.run(async (signal, onP) => {
      const list = todo;
      for (let i = 0; i < list.length; i++) {
        const it = list[i];
        const label = list.length > 1 ? `Converting ${i + 1} of ${list.length}` : "Converting";
        batch.update(it.id, { status: "working", error: undefined });
        try {
          onP(i / list.length, `${label}: opening`);
          const sniff = await sniffFile(it.file);
          let buf: AudioBuffer | null = await decodeAudioFile(it.file, { sampleRate: decodeRateFor(sniff.sampleRate) });
          const duration = buf.duration;
          const shape = outShape(opts, { sampleRate: buf.sampleRate, channels: buf.numberOfChannels });
          const chans = bufferChannels(buf);
          const sr = buf.sampleRate;
          buf = null; // only the channel views are kept until the encode ends
          const r = await exportChannels(
            chans,
            sr,
            { format: opts.format, bitrateKbps: opts.bitrateKbps, bitDepth: opts.bitDepth, channels: shape.ch as 1 | 2, sampleRate: shape.rate, ceilingDb: null },
            (f) => onP((i + f) / list.length, label),
            signal,
          );
          batch.update(it.id, { status: "done", duration, approx: false, sampleRate: sr, channels: chans.length, result: { blob: r.blob, name: `${baseName(it.file.name)}.${fileExtension(opts.format)}` } });
        } catch (e) {
          if (e instanceof Error && e.name === "AbortError") {
            batch.update(it.id, { status: "waiting" });
            throw e;
          }
          batch.update(it.id, { status: "error", error: e instanceof Error ? e.message : String(e) });
        }
      }
    });

  const addFiles = (f: File[]) => void batch.add(f);

  if (items.length === 0) {
    return (
      <Workbench>
        <EmptyDrop
          accept={AUDIO_ACCEPT}
          multiple
          onFiles={addFiles}
          title="Add audio files to convert"
          subtitle="MP3, WAV, M4A, FLAC, Ogg, Opus or a video's soundtrack. Add one file or a whole batch."
          formatsLabel="Audio · converted on this device"
        />
      </Workbench>
    );
  }

  const rateOptions = [{ value: "0", label: "Keep original" }, ...RATES.map((r) => ({ value: String(r), label: khz(r) }))];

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
            <ul className="kp-scroll max-h-[440px] min-h-0 space-y-2 overflow-y-auto pr-1" aria-label="Files to convert">
              {items.map((it) => (
                <BatchRow
                  key={it.id}
                  item={it}
                  disabled={task.busy}
                  onRemove={() => batch.remove(it.id)}
                  playing={blobs.playing === it.id}
                  onPlay={() => it.result && void blobs.toggle(it.id, it.result.blob)}
                  detail={
                    <>
                      {durationText(it)} · {fmtBytes(it.file.size)} →{" "}
                      {it.result ? <strong className="text-ink">{fmtBytes(it.result.blob.size)}</strong> : `≈ ${fmtBytes(expected(opts, it))}`}
                    </>
                  }
                />
              ))}
            </ul>
            <FileDropZone compact multiple accept={AUDIO_ACCEPT} onFiles={addFiles} title="Add files" subtitle="Drop more audio here" disabled={task.busy} />
          </div>
        </Panel>

        <Panel title="Convert">
          <div className="space-y-4">
            <FormatRadios label="Convert to" formats={formats} value={opts.format} onChange={pickFormat} />
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                {info?.lossy && info.bitrates ? (
                  <Field label="Quality" htmlFor="conv-quality" hint={opts.format === "opus" ? "32–64 kbps is plenty for speech." : opts.format === "mp3" ? "192 kbps for everyday listening, 320 for music you care about." : undefined}>
                    <Select id="conv-quality" value={String(opts.bitrateKbps)} onChange={(v) => setOpts({ ...opts, bitrateKbps: Number(v) })} options={info.bitrates.map((b) => ({ value: String(b), label: `${b} kbps` }))} />
                  </Field>
                ) : (
                  <Field label="Quality" htmlFor="conv-quality" hint="Lossless: the decoded audio is stored exactly.">
                    <Select
                      id="conv-quality"
                      value={String(opts.bitDepth)}
                      onChange={(v) => setOpts({ ...opts, bitDepth: Number(v) as 16 | 24 | 32 })}
                      options={(opts.format === "flac" ? [16, 24] : [16, 24, 32]).map((b) => ({ value: String(b), label: b === 32 ? "32-bit float" : `${b}-bit` }))}
                    />
                  </Field>
                )}
              </div>
              <Field label="Sample rate" htmlFor="conv-rate">
                <Select id="conv-rate" value={String(opts.sampleRate)} onChange={(v) => setOpts({ ...opts, sampleRate: Number(v) })} options={rateOptions} />
              </Field>
              <Field label="Channels" htmlFor="conv-ch">
                <Select
                  id="conv-ch"
                  value={String(opts.channels)}
                  onChange={(v) => setOpts({ ...opts, channels: Number(v) as 0 | 1 | 2 })}
                  options={[
                    { value: "0", label: "Keep original" },
                    { value: "2", label: "Stereo" },
                    { value: "1", label: "Mono" },
                  ]}
                />
              </Field>
            </div>
            {opts.format === "opus" && opts.sampleRate !== 0 && opts.sampleRate !== 48000 && <p className="text-[11px] text-ink-muted">Opus always plays back at 48 kHz; a lower rate here only narrows the bandwidth.</p>}
            <Meta>
              {fmtBytes(totalIn)} in → expected <strong>{anyApprox || info?.lossy || opts.format === "flac" ? "≈ " : ""}{fmtBytes(totalEst)}</strong>
              {done.length > 0 && (
                <>
                  {" "}
                  · converted <strong>{fmtBytes(done.reduce((s, it) => s + (it.result?.blob.size ?? 0), 0))}</strong>
                </>
              )}
            </Meta>
            {task.progress ? (
              <div className="space-y-2">
                <ProgressBar value={task.progress.f} label={task.progress.label} />
                <SecondaryButton onClick={task.cancel}>Cancel</SecondaryButton>
              </div>
            ) : (
              <PrimaryButton onClick={() => void convert()} disabled={todo.length === 0 || !info?.supported}>
                {todo.length === 0 ? "All converted" : todo.length === items.length ? `Convert${items.length > 1 ? ` ${items.length} files` : ""}` : `Convert ${todo.length} remaining`}
              </PrimaryButton>
            )}
            {task.error && <Notice tone="error">{task.error}</Notice>}
            {done.length > 1 && !task.busy && (
              <SecondaryButton onClick={() => void downloadZip(done.map((it) => it.result!), `converted-${opts.format}.zip`)} className="w-full py-2.5">
                <FileArchive size={14} /> Download all (ZIP)
              </SecondaryButton>
            )}
            {(opts.format === "wav" || opts.format === "flac") && <p className="text-[11px] leading-snug text-ink-muted">WAV and FLAC store the decoded audio exactly. From an MP3 or M4A they are bigger, but they can&apos;t bring back detail the earlier encode removed.</p>}
          </div>
        </Panel>
      </div>
    </Workbench>
  );
}
