"use client";

import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Notice, SecondaryButton } from "@/features/tools/core/ui";
import { Panel, Workbench } from "@/features/tools/kit/ui";
import { VIDEO_ACCEPT, baseName } from "./engine/decode";
import type { ExportFormat } from "./formats/types";
import { ExportBlock, FileChip, MiniTransport, audioDetail, useAudioFiles, useBufferPlayer } from "./ui/kit";
import { EmptyDrop, Meta, TimeField, useSpaceKey } from "./ui/tools-kit";
import { Waveform } from "./ui/Waveform";
import { fmtBytes, fmtTime } from "./ui/time";

/** Pulls the soundtrack out of a video file, optionally only a part of it. */
export default function ExtractAudioFromVideo({ to = "mp3" }: { to?: ExportFormat }) {
  const files = useAudioFiles();
  const audio = files.items[0];
  const [sel, setSel] = useState<{ start: number; end: number } | null>(null);
  const player = useBufferPlayer();

  useEffect(() => {
    if (audio) setSel({ start: 0, end: audio.buffer.duration });
  }, [audio]);

  const duration = audio?.buffer.duration ?? 0;
  const whole = !!sel && sel.start <= 0.001 && sel.end >= duration - 0.001;
  const outDuration = sel ? sel.end - sel.start : duration;

  const togglePlay = () => {
    if (!audio) return;
    if (player.playing) player.stop();
    else void player.play("src", audio.buffer, sel?.start ?? 0, sel?.end);
  };
  useSpaceKey(togglePlay, !!audio);

  if (!audio) {
    return (
      <Workbench>
        <EmptyDrop
          accept={VIDEO_ACCEPT}
          onFiles={(f) => void files.add(f)}
          title="Choose video"
          subtitle="MP4, MOV or WebM (MKV where your browser can decode it). Drop it here or click to browse."
          formatsLabel="Video · read on this device, never uploaded"
          busy={files.busy}
          errors={files.errors}
        />
      </Workbench>
    );
  }

  return (
    <Workbench>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Panel title="Soundtrack" actions={<SecondaryButton onClick={() => (player.stop(), files.reset())}><RotateCcw size={13} /> New video</SecondaryButton>}>
          <div className="space-y-3">
            <FileChip name={audio.name} detail={`video ${fmtBytes(audio.originalBytes)} · audio ${audioDetail({ buffer: audio.buffer })}`} />
            <Waveform
              audio={audio}
              height={170}
              selection={sel}
              onSelection={setSel}
              playhead={player.playing ? player.pos : null}
              onSeek={(t) => void player.play("src", audio.buffer, t, sel?.end)}
              label={`Soundtrack of ${audio.name}`}
            />
            {sel && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                <TimeField label="Start" id="ex-start" value={sel.start} max={duration} onChange={(t) => setSel({ start: Math.min(t, sel.end - 0.05), end: sel.end })} />
                <TimeField label="End" id="ex-end" value={sel.end} max={duration} onChange={(t) => setSel({ start: sel.start, end: Math.max(t, sel.start + 0.05) })} />
                <SecondaryButton className="col-span-2 sm:col-span-1 sm:mb-1" onClick={() => setSel({ start: 0, end: duration })} disabled={whole}>
                  Whole video
                </SecondaryButton>
              </div>
            )}
            <MiniTransport playing={!!player.playing} pos={player.pos} duration={duration} onPlay={togglePlay} onStop={player.stop} />
            <p className="text-[11px] text-ink-muted">Drag across the waveform to keep only a part. Space plays the selection.</p>
          </div>
        </Panel>
        <Panel title="Extract">
          <div className="space-y-4">
            <Meta>
              Audio to save: <strong>{fmtTime(outDuration)}</strong>
              {whole ? " (the whole soundtrack)" : ` (${fmtTime(sel?.start ?? 0)} to ${fmtTime(sel?.end ?? duration)})`}
            </Meta>
            {audio.buffer.numberOfChannels > 2 && <Notice>This video has {audio.buffer.numberOfChannels} audio channels. The file is saved as stereo (the first two channels) or mono.</Notice>}
            <ExportBlock
              duration={outDuration}
              sourceRate={audio.sampleRate}
              sourceChannels={Math.min(2, audio.buffer.numberOfChannels)}
              baseName={baseName(audio.name)}
              suffix={whole ? "audio" : "audio-clip"}
              actionLabel="Extract audio"
              initial={{ format: to }}
              run={async () => {
                const sr = audio.buffer.sampleRate;
                const a = Math.round((sel?.start ?? 0) * sr);
                const b = Math.round((sel?.end ?? duration) * sr);
                const channels = Array.from({ length: audio.buffer.numberOfChannels }, (_, i) => audio.buffer.getChannelData(i).slice(a, b));
                // Short fades at a cut point inside the video avoid a click (5 ms; none at the real start/end).
                const k = Math.min(Math.round(0.005 * sr), Math.floor((b - a) / 2));
                for (const c of channels) {
                  if (a > 0) for (let i = 0; i < k; i++) c[i] *= i / k;
                  if (b < audio.buffer.length) for (let i = 0; i < k; i++) c[c.length - 1 - i] *= i / k;
                }
                return { channels, sampleRate: sr };
              }}
            />
          </div>
        </Panel>
      </div>
    </Workbench>
  );
}
