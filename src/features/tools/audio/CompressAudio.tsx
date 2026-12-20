"use client";

import Link from "next/link";
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { Checkbox, Field, Notice, NumberInput, PrimaryButton, SecondaryButton, Select } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Panel, Workbench } from "@/features/tools/kit/ui";
import { AUDIO_ACCEPT, baseName, bufferChannels } from "./engine/decode";
import { exportChannels } from "./engine/export";
import { estimateSize, fileExtension, formatInfo } from "./formats/encode";
import type { ExportFormat, FormatInfo } from "./formats/types";
import { FormatRadios } from "./ui/batch-files";
import { audioDetail, FileChip, MiniTransport, ProgressBar, useAudioFiles, useBufferPlayer, useFormatSupport } from "./ui/kit";
import { decodeBlob, EmptyDrop, Readout, ResultFile, useSpaceKey, useTask } from "./ui/tools-kit";
import { bitrateForSize, MB, savedPct } from "./ui/tools-logic";
import { fmtBytes, fmtTime } from "./ui/time";
import { Waveform } from "./ui/Waveform";

const ALLOWED: ExportFormat[] = ["mp3", "opus", "aac"];
const RATES = [48000, 44100, 32000, 24000, 22050, 16000];
const khz = (r: number) => `${Number((r / 1000).toFixed(2))} kHz`;

/** Bitrates a format offers (from the browser's support list, else the static list). */
function bitratesOf(formats: FormatInfo[] | null, f: ExportFormat): number[] {
  return formats?.find((x) => x.format === f)?.bitrates ?? formatInfo(f).bitrates ?? [128];
}

/** Makes an audio file smaller: a chosen bitrate, or the bitrate that fits a target size. */
export default function CompressAudio() {
  const files = useAudioFiles();
  const audio = files.items[0];
  const formats = useFormatSupport();
  const player = useBufferPlayer();
  const task = useTask();
  const [chosenFormat, setFormat] = useState<ExportFormat>("mp3");
  const [mode, setMode] = useState<"bitrate" | "size">("bitrate");
  const [bitrate, setBitrate] = useState(96);
  const [targetMb, setTargetMb] = useState<number | null>(null);
  const [mono, setMono] = useState(false);
  const [rate, setRate] = useState(0);
  const [result, setResult] = useState<{ blob: Blob; name: string; preview: AudioBuffer | null; key: string } | null>(null);

  useSpaceKey(() => {
    if (!audio) return;
    if (player.playing) player.stop();
    else void player.play("src", audio.buffer);
  }, !!audio);

  // If the chosen format can't be encoded here, use the first one that can (MP3 always can).
  const unsupported = formats?.find((f) => f.format === chosenFormat)?.supported === false;
  const format: ExportFormat = unsupported ? "mp3" : chosenFormat;

  if (!audio) {
    return (
      <Workbench>
        <EmptyDrop
          accept={AUDIO_ACCEPT}
          onFiles={(f) => {
            setResult(null);
            setTargetMb(null);
            void files.add(f);
          }}
          busy={files.busy}
          errors={files.errors}
          title="Choose an audio file to compress"
          subtitle="WAV, MP3, M4A, FLAC, Ogg or a video's soundtrack. You'll see the size before and after."
          formatsLabel="Audio · compressed on this device"
        />
      </Workbench>
    );
  }

  const duration = audio.buffer.duration;
  const original = audio.originalBytes;
  const channels = mono || audio.buffer.numberOfChannels === 1 ? 1 : 2;
  const outRate = format === "opus" ? 48000 : rate || audio.sampleRate;
  // MP3 below 32 kHz (MPEG-2) tops out at 160 kbps.
  const bitrates = bitratesOf(formats, format).filter((b) => !(format === "mp3" && outRate < 32000 && b > 160));
  const target = targetMb ?? Math.max(0.1, Math.round((original / MB / 4) * 10) / 10);
  const plan = bitrateForSize(format, duration, target * MB, bitrates, outRate, channels);
  const kbps = mode === "size" ? plan.bitrateKbps : bitrates.includes(bitrate) ? bitrate : bitrates.reduce((a, b) => (Math.abs(b - bitrate) < Math.abs(a - bitrate) ? b : a));
  const estimate = estimateSize(format, duration, outRate, channels, { bitrateKbps: kbps }).bytes;
  const key = `${format}|${kbps}|${channels}|${outRate}`;
  const current = result && result.key === key ? result : null;
  const fmtLabel = formatInfo(format).label;

  const compress = () =>
    task.run(async (signal, onP) => {
      setResult(null);
      const r = await exportChannels(bufferChannels(audio.buffer), audio.buffer.sampleRate, { format, bitrateKbps: kbps, channels, sampleRate: outRate, ceilingDb: null }, onP, signal);
      const name = `${baseName(audio.name)}-compressed.${fileExtension(format)}`;
      setResult({ blob: r.blob, name, preview: await decodeBlob(r.blob), key });
    });

  return (
    <Workbench>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Panel
          title="Your file"
          actions={
            <SecondaryButton
              onClick={() => {
                player.stop();
                setResult(null);
                setTargetMb(null);
                files.reset();
              }}
            >
              <RotateCcw size={13} /> New file
            </SecondaryButton>
          }
        >
          <div className="space-y-3">
            <FileChip name={audio.name} detail={audioDetail(audio)} />
            <Waveform audio={audio} height={120} playhead={player.playing === "src" ? player.pos : null} onSeek={(t) => void player.play("src", audio.buffer, t)} label={`Waveform of ${audio.name}`} />
            <MiniTransport playing={player.playing === "src"} pos={player.pos} duration={duration} onPlay={() => void player.play("src", audio.buffer)} onStop={player.stop} />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <Readout label="Original" value={fmtBytes(original)} hint={`${fmtTime(duration)} · ${Math.round((original * 8) / Math.max(0.001, duration) / 1000)} kbps average`} />
              <Readout label="Estimated" value={`≈ ${fmtBytes(estimate)}`} hint={`${fmtLabel} ${kbps} kbps · ${savedPct(original, estimate) >= 0 ? `${Math.round(savedPct(original, estimate))}% smaller` : `${Math.round(-savedPct(original, estimate))}% bigger`}`} tone="bg-butter-soft" />
              <Readout
                label="Actual"
                value={current ? fmtBytes(current.blob.size) : "—"}
                hint={current ? (savedPct(original, current.blob.size) >= 0 ? `${Math.round(savedPct(original, current.blob.size))}% saved` : `${Math.round(-savedPct(original, current.blob.size))}% bigger than the original`) : "after Compress"}
                tone={current ? "bg-mint-soft" : "bg-white"}
              />
            </div>
            {mode === "size" && current && current.blob.size > target * MB && plan.fits && <Notice tone="warning">The file came out at {fmtBytes(current.blob.size)}, just over the {fmtBytes(target * MB)} target (encoders don&apos;t hit a byte count exactly). Lower the target a little and compress again.</Notice>}
            {current && <ResultFile blob={current.blob} name={current.name} preview={current.preview} />}
            {estimate >= original * 0.95 && !current && <Notice tone="warning">At these settings the result would be about as big as the original or bigger: the file is already compressed at a similar or lower bitrate. Choose a lower bitrate or a target size below {fmtBytes(original)}.</Notice>}
          </div>
        </Panel>

        <Panel title="Compress">
          <div className="space-y-4">
            <FormatRadios
              label="Format"
              formats={formats}
              allowed={ALLOWED}
              value={format}
              onChange={(f) => {
                setFormat(f.format);
                if (f.bitrates && !f.bitrates.includes(bitrate)) setBitrate(f.bitrates.reduce((a, b) => (Math.abs(b - bitrate) < Math.abs(a - bitrate) ? b : a)));
              }}
            />
            <SegmentedControl
              label="Compress by"
              value={mode}
              onChange={setMode}
              options={[
                { value: "bitrate", label: "Bitrate" },
                { value: "size", label: "Target size" },
              ]}
            />
            {mode === "bitrate" ? (
              <Field label="Bitrate" htmlFor="cmp-bitrate" hint={format === "opus" ? "Opus: 24–48 kbps is clear for speech, 96–128 for music." : "Speech: 64 kbps mono. Music: 128–192 kbps."}>
                <Select id="cmp-bitrate" value={String(kbps)} onChange={(v) => setBitrate(Number(v))} options={bitrates.map((b) => ({ value: String(b), label: `${b} kbps` }))} />
              </Field>
            ) : (
              <div className="space-y-2">
                <Field label="Target size" htmlFor="cmp-target" hint={`1 MB = 1,048,576 bytes. Allowed now: about ${Math.max(0, Math.floor(plan.idealKbps))} kbps; using ${plan.bitrateKbps} kbps.`}>
                  <NumberInput id="cmp-target" value={target} onChange={(v) => setTargetMb(Math.max(0.01, v))} min={0.01} step={0.1} suffix="MB" />
                </Field>
                {!plan.fits && (
                  <Notice tone="warning">
                    Even the lowest {fmtLabel} bitrate ({bitrates[0]} kbps) gives about <strong>{fmtBytes(plan.smallestBytes)}</strong> for {fmtTime(duration)} of audio. That&apos;s the smallest reachable size in this format
                    {format !== "opus" && formats?.find((f) => f.format === "opus")?.supported ? "; Opus goes lower" : ""}. To get under {fmtBytes(target * MB)}, shorten the file first with the{" "}
                    <Link href="/audio-trimmer" className="font-bold underline">
                      Audio Trimmer
                    </Link>
                    .
                  </Notice>
                )}
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-end pb-2">
                <Checkbox id="cmp-mono" checked={channels === 1} onChange={setMono} label={audio.buffer.numberOfChannels === 1 ? "Mono (source is mono)" : "Mono"} />
              </div>
              {format !== "opus" ? (
                <Field label="Sample rate" htmlFor="cmp-rate" hint={`Source: ${khz(audio.sampleRate)}`}>
                  <Select id="cmp-rate" value={String(rate)} onChange={(v) => setRate(Number(v))} options={[{ value: "0", label: "Original" }, ...RATES.filter((r) => r < audio.sampleRate).map((r) => ({ value: String(r), label: khz(r) }))]} />
                </Field>
              ) : (
                <p className="self-end pb-1 text-[11px] leading-snug text-ink-muted">Opus always encodes at 48 kHz.</p>
              )}
            </div>
            <p className="-mt-1 text-[11px] leading-snug text-ink-muted">
              The size follows the bitrate. Mono and a lower sample rate don&apos;t shrink the file by themselves, but they let a low bitrate spend its bits on less, so speech sounds cleaner at 64 kbps and below.
            </p>
            {task.progress ? (
              <div className="space-y-2">
                <ProgressBar value={task.progress.f} label={task.progress.label} />
                <SecondaryButton onClick={task.cancel}>Cancel</SecondaryButton>
              </div>
            ) : (
              <PrimaryButton onClick={() => void compress()}>Compress</PrimaryButton>
            )}
            {task.error && <Notice tone="error">{task.error}</Notice>}
          </div>
        </Panel>
      </div>
    </Workbench>
  );
}
