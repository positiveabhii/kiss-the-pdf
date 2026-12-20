"use client";

import { useState } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { PrimaryButton } from "@/features/tools/core/ui";
import { Workbench } from "@/features/tools/kit/ui";
import { NEW_TAB } from "@/lib/new-tab";
import type { Quality } from "./engine/plan";
import { audioBitrate, outputName, videoBitrate } from "./engine/plan";
import { codecName } from "./media/probe";
import { CONTAINER_EXT, convertFile, sameContainer, type OutContainer } from "./media/convert";
import { JobView, Pills, SectionLabel, useJob } from "./ui/common";
import { EditorLink, FilePreview, LimitsNote, ToolColumns, useProbedFile, VideoSource } from "./ui/tools/shell";

const FORMATS: { value: OutContainer; label: string; hint: string }[] = [
  { value: "mp4", label: "MP4", hint: "Plays everywhere: phones, Windows, Mac, every website." },
  { value: "webm", label: "WebM", hint: "Open format for the web (VP9 + Opus). Not for iPhone Photos or older TVs." },
  { value: "mov", label: "MOV", hint: "QuickTime, for Apple apps and Final Cut." },
  { value: "mkv", label: "MKV", hint: "Matroska: holds almost any codec; VLC and most desktop players." },
];

/** Codecs each container can take without re-encoding. */
const COPYABLE: Record<OutContainer, string[]> = {
  mp4: ["avc", "hevc", "av1", "vp9", "aac", "opus", "mp3", "flac", "ac3", "eac3"],
  mov: ["avc", "hevc", "aac", "mp3", "pcm-s16"],
  webm: ["vp8", "vp9", "av1", "opus", "vorbis"],
  mkv: ["avc", "hevc", "vp8", "vp9", "av1", "aac", "opus", "vorbis", "mp3", "flac", "ac3", "eac3"],
};

export default function VideoConverter() {
  const src = useProbedFile();
  const [format, setFormat] = useState<OutContainer>("mp4");
  const [quality, setQuality] = useState<Quality>("high");
  const job = useJob();
  const p = src.probed;
  const vc = p?.videoCodec ?? "";
  const ac = p?.audioCodec ?? "";
  const copyVideo = !!vc && COPYABLE[format].includes(vc);
  const copyAudio = !ac || COPYABLE[format].includes(ac);
  const same = p ? sameContainer(p.file.name) === format : false;
  const fps = Math.min(60, Math.round(p?.asset.fps ?? 30));

  const run = () => {
    if (!p) return;
    const a = p.asset;
    void job.run(async (signal, progress) => {
      const r = await convertFile(
        p.file,
        {
          container: format,
          // For MP4 and MOV re-encodes, prefer H.264 + AAC so the file plays everywhere.
          videoCodec: copyVideo ? undefined : format === "webm" ? "vp9" : format === "mkv" ? undefined : "avc",
          audioCodec: copyAudio ? undefined : format === "webm" ? "opus" : "aac",
          videoBitrate: copyVideo ? undefined : videoBitrate(a.width, a.height, fps, quality, format === "webm" ? "vp9" : "avc"),
          audioBitrate: copyAudio ? undefined : audioBitrate(quality),
        },
        (f) => progress(f, copyVideo ? "Copying into the new format…" : "Re-encoding on this device…"),
        signal
      );
      return {
        blob: r.blob,
        name: outputName(a.name, same ? "converted" : "", CONTAINER_EXT[format]),
        before: a.size,
        notes: [
          r.copiedVideo ? "The video was copied without re-encoding: same quality, done in seconds." : "The video was re-encoded, because this format can't hold the original codec.",
          a.hasAudio ? (r.copiedAudio ? "The sound was copied as it is." : "The sound was re-encoded.") : "",
          ...r.dropped,
        ],
      };
    });
  };

  return (
    <Workbench>
      <ToolColumns
        main={
          <>
            <VideoSource src={src} />
            {p && <FilePreview file={p.file} />}
          </>
        }
        side={
          p ? (
            <>
              <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
                <SectionLabel>Convert to</SectionLabel>
                <Pills
                  label="Output format"
                  value={format}
                  onChange={(f) => {
                    setFormat(f);
                    job.reset();
                  }}
                  options={FORMATS.map((f) => ({ value: f.value, label: f.label }))}
                />
                <p className="text-[11px] text-ink-muted">{FORMATS.find((f) => f.value === format)?.hint}</p>
                <div className="rounded-lg bg-cream p-2 text-[11.5px] leading-snug text-ink">
                  {copyVideo ? (
                    <>
                      <strong>Fast:</strong> the {codecName(vc)} video fits in {format.toUpperCase()} as it is, so it is copied without quality loss.
                    </>
                  ) : (
                    <>
                      <strong>Re-encode:</strong> {format.toUpperCase()} can&apos;t hold {codecName(vc)} video, so every frame is encoded again{format === "webm" ? " as VP9" : format === "mkv" ? "" : " as H.264"}. This takes a while for long videos.
                    </>
                  )}
                  {!copyAudio && ac && <> The {codecName(ac)} sound is converted too.</>}
                </div>
                {!copyVideo && (
                  <div className="space-y-1.5">
                    <SectionLabel>Quality</SectionLabel>
                    <Pills
                      label="Quality"
                      size="xs"
                      value={quality}
                      onChange={setQuality}
                      options={[
                        { value: "medium", label: "Smaller" },
                        { value: "high", label: "High" },
                        { value: "max", label: "Best" },
                      ]}
                    />
                  </div>
                )}
                <PrimaryButton onClick={run} disabled={job.busy}>
                  <RefreshCw size={16} aria-hidden="true" /> Convert to {format.toUpperCase()}
                </PrimaryButton>
              </div>
              <JobView state={job.state} onCancel={job.cancel} onReset={job.reset} />
              <p className="text-xs text-ink-soft">
                Need a smaller file instead? Use{" "}
                <Link href="/compress-video" {...NEW_TAB} className="font-bold text-violet-deep underline-offset-2 hover:underline">
                  Compress Video
                </Link>
                . Only the sound?{" "}
                <Link href="/extract-audio-from-video" {...NEW_TAB} className="font-bold text-violet-deep underline-offset-2 hover:underline">
                  Extract audio
                </Link>
                .
              </p>
              <LimitsNote extra="Converting to AVI, WMV or FLV isn't possible in a browser." />
              <EditorLink />
            </>
          ) : (
            <LimitsNote />
          )
        }
      />
    </Workbench>
  );
}
