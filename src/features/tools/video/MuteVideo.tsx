"use client";

import Link from "next/link";
import { VolumeX } from "lucide-react";
import { Notice, PrimaryButton } from "@/features/tools/core/ui";
import { Workbench } from "@/features/tools/kit/ui";
import { NEW_TAB } from "@/lib/new-tab";
import { outputName } from "./engine/plan";
import { CONTAINER_EXT, convertFile, sameContainer } from "./media/convert";
import { JobView, useJob } from "./ui/common";
import { EditorLink, FilePreview, LimitsNote, ToolColumns, useProbedFile, VideoSource } from "./ui/tools/shell";

export default function MuteVideo() {
  const src = useProbedFile();
  const job = useJob();
  const p = src.probed;

  const run = () => {
    if (!p) return;
    void job.run(async (signal, progress) => {
      const out = sameContainer(p.file.name);
      const r = await convertFile(p.file, { container: out, mute: true }, (f) => progress(f, "Removing the sound…"), signal);
      return {
        blob: r.blob,
        name: outputName(p.file.name, "muted", CONTAINER_EXT[out]),
        before: p.asset.size,
        notes: [r.copiedVideo ? "The picture was copied as it is, so the quality is exactly the same as the original." : "The picture had to be re-encoded for this format.", ...r.dropped.filter((d) => !d.includes("removed as asked"))],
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
                {!p.asset.hasAudio && <Notice tone="info">This video has no sound track already. You can still save a copy.</Notice>}
                <p className="text-sm text-ink">The sound track is removed completely and the picture is copied untouched, so this takes seconds even for long videos.</p>
                <PrimaryButton onClick={run} disabled={job.busy}>
                  <VolumeX size={16} aria-hidden="true" /> Remove sound
                </PrimaryButton>
              </div>
              <JobView state={job.state} onCancel={job.cancel} onReset={job.reset} />
              <p className="text-xs text-ink-soft">
                Want to keep only the sound instead?{" "}
                <Link href="/extract-audio-from-video" {...NEW_TAB} className="font-bold text-violet-deep underline-offset-2 hover:underline">
                  Extract audio from video
                </Link>
                . To replace it with music, use{" "}
                <Link href="/add-music-to-video" {...NEW_TAB} className="font-bold text-violet-deep underline-offset-2 hover:underline">
                  Add Music to Video
                </Link>
                .
              </p>
              <LimitsNote />
              <EditorLink>Mute only part of it? Open the Video Editor</EditorLink>
            </>
          ) : (
            <LimitsNote />
          )
        }
      />
    </Workbench>
  );
}
