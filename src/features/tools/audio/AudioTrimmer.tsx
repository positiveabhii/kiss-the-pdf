"use client";

import { useEffect, useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Field, Notice, RangeInput, SecondaryButton, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Panel, Workbench } from "@/features/tools/kit/ui";
import { AUDIO_ACCEPT, baseName } from "./engine/decode";
import { fadeGain } from "./engine/fades";
import { ExportBlock, FileChip, MiniTransport, audioDetail, useAudioFiles, useBufferPlayer, type OutputChoice } from "./ui/kit";
import { Waveform } from "./ui/Waveform";
import { fmtTime, parseTime } from "./ui/time";

/** Cut out a part of a file (or cut a part away), with fades, previewed before export. */
export default function AudioTrimmer() {
  const files = useAudioFiles();
  const audio = files.items[0];
  const [sel, setSel] = useState<{ start: number; end: number } | null>(null);
  const [mode, setMode] = useState<"keep" | "remove">("keep");
  const [fadeIn, setFadeIn] = useState(0);
  const [fadeOut, setFadeOut] = useState(0);
  const player = useBufferPlayer();

  useEffect(() => {
    if (audio) setSel({ start: 0, end: audio.buffer.duration });
  }, [audio]);

  const duration = audio?.buffer.duration ?? 0;
  const outDuration = sel ? (mode === "keep" ? sel.end - sel.start : duration - (sel.end - sel.start)) : 0;

  /** The trimmed audio as planar channels, fades applied. */
  const build = useMemo(
    () => () => {
      if (!audio || !sel) throw new Error("Choose a file first.");
      const sr = audio.buffer.sampleRate;
      const a = Math.round(sel.start * sr);
      const b = Math.round(sel.end * sr);
      const chans = Array.from({ length: audio.buffer.numberOfChannels }, (_, i) => audio.buffer.getChannelData(i));
      const out = chans.map((c) => {
        if (mode === "keep") return c.slice(a, b);
        const r = new Float32Array(c.length - (b - a));
        r.set(c.subarray(0, a), 0);
        r.set(c.subarray(b), a);
        // A short crossfade-like smoothing at the join avoids a click.
        const k = Math.min(Math.round(0.004 * sr), a, r.length - a);
        for (let i = 0; i < k; i++) {
          const g = i / k;
          r[a - k + i] = c[a - k + i] * (1 - g) + c[b - k + i] * g;
        }
        return r;
      });
      const len = out[0].length;
      const fi = Math.min(len, Math.round(fadeIn * sr));
      const fo = Math.min(len, Math.round(fadeOut * sr));
      for (const c of out) {
        for (let i = 0; i < fi; i++) c[i] *= fadeGain("equal-power", i / fi);
        for (let i = 0; i < fo; i++) c[len - 1 - i] *= fadeGain("equal-power", i / fo);
      }
      return { channels: out, sampleRate: sr };
    },
    [audio, sel, mode, fadeIn, fadeOut],
  );

  const preview = async () => {
    const { channels, sampleRate } = build();
    const buf = new AudioBuffer({ length: Math.max(1, channels[0].length), numberOfChannels: channels.length, sampleRate });
    channels.forEach((c, i) => buf.copyToChannel(c, i));
    void player.play("cut", buf);
  };

  if (!audio) {
    return (
      <Workbench>
        <FileDropZone accept={AUDIO_ACCEPT} onFiles={(f) => void files.add(f)} title="Choose an audio file" subtitle="MP3, WAV, M4A, FLAC, Ogg or a video. Drop it here or click to browse." formatsLabel="Audio · stays on this device" disabled={!!files.busy} />
        {files.busy && <Notice>Opening “{files.busy}”…</Notice>}
        {files.errors.map((e) => <Notice key={e} tone="error">{e}</Notice>)}
      </Workbench>
    );
  }

  const time = (label: string, id: string, value: number, set: (t: number) => void) => (
    <Field label={label} htmlFor={id}>
      <TextInput
        id={id}
        key={`${id}-${value.toFixed(2)}`}
        defaultValue={fmtTime(value)}
        onBlur={(e) => {
          const t = parseTime(e.target.value);
          if (Number.isFinite(t)) set(Math.max(0, Math.min(duration, t)));
        }}
        onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
        inputMode="decimal"
        className="font-mono"
      />
    </Field>
  );

  return (
    <Workbench>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Panel title="Select the part" actions={<SecondaryButton onClick={files.reset}><RotateCcw size={13} /> New file</SecondaryButton>}>
          <div className="space-y-3">
            <FileChip name={audio.name} detail={audioDetail(audio)} />
            <Waveform
              audio={audio}
              height={170}
              selection={sel}
              onSelection={setSel}
              playhead={player.playing === "src" ? player.pos : null}
              onSeek={(t) => void player.play("src", audio.buffer, t)}
              label={`Waveform of ${audio.name}`}
            />
            {sel && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {time("Start", "trim-start", sel.start, (t) => setSel({ start: Math.min(t, sel.end - 0.05), end: sel.end }))}
                {time("End", "trim-end", sel.end, (t) => setSel({ start: sel.start, end: Math.max(t, sel.start + 0.05) }))}
                <div className="col-span-2 flex items-end gap-2">
                  <SecondaryButton onClick={() => void player.play("src", audio.buffer, sel.start, sel.end)}>Play selection</SecondaryButton>
                  <SecondaryButton onClick={() => void preview()}>Preview result</SecondaryButton>
                </div>
              </div>
            )}
            <MiniTransport playing={!!player.playing} pos={player.pos} duration={player.playing === "cut" ? outDuration : duration} onPlay={() => void player.play("src", audio.buffer)} onStop={player.stop} />
          </div>
        </Panel>
        <Panel title="Trim">
          <div className="space-y-4">
            <SegmentedControl label="Mode" value={mode} onChange={setMode} options={[{ value: "keep", label: "Keep selection" }, { value: "remove", label: "Remove selection" }]} />
            <Field label="Fade in" htmlFor="fade-in">
              <RangeInput id="fade-in" min={0} max={Math.min(10, outDuration / 2)} step={0.1} value={fadeIn} onChange={setFadeIn} format={(v) => `${v.toFixed(1)} s`} />
            </Field>
            <Field label="Fade out" htmlFor="fade-out">
              <RangeInput id="fade-out" min={0} max={Math.min(10, outDuration / 2)} step={0.1} value={fadeOut} onChange={setFadeOut} format={(v) => `${v.toFixed(1)} s`} />
            </Field>
            <p className="font-mono text-[12px] text-ink-soft">
              Result: <strong className="text-ink">{fmtTime(outDuration)}</strong>
            </p>
            <ExportBlock
              duration={outDuration}
              sourceRate={audio.sampleRate}
              sourceChannels={audio.buffer.numberOfChannels}
              baseName={baseName(audio.name)}
              suffix="trimmed"
              actionLabel="Trim"
              initial={initialFormat(audio.name)}
              run={async () => build()}
            />
          </div>
        </Panel>
      </div>
    </Workbench>
  );
}

/** Keep the original's format when it is one we can write. */
export function initialFormat(name: string): Partial<OutputChoice> {
  const ext = name.split(".").pop()?.toLowerCase();
  if (ext === "wav") return { format: "wav" };
  if (ext === "flac") return { format: "flac" };
  if (ext === "m4a" || ext === "aac") return { format: "aac" };
  if (ext === "opus" || ext === "ogg") return { format: "opus" };
  return { format: "mp3" };
}
