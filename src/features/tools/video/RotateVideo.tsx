"use client";

import { useState } from "react";
import { FlipHorizontal2, FlipVertical2, RotateCcw, RotateCw } from "lucide-react";
import { PrimaryButton } from "@/features/tools/core/ui";
import { Workbench } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { outputName } from "./engine/plan";
import { orientation, type Angle } from "./engine/quick";
import { CONTAINER_EXT, convertFile, sameContainer } from "./media/convert";
import { JobView, Pills, SectionLabel, useJob } from "./ui/common";
import { EditorLink, FilePreview, LimitsNote, ToolColumns, useProbedFile, VideoSource } from "./ui/tools/shell";

export default function RotateVideo() {
  const src = useProbedFile();
  const [angle, setAngle] = useState<Angle>(90);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [bake, setBake] = useState(false);
  const job = useJob();
  const p = src.probed;
  const turn = (d: 90 | -90) => {
    setAngle((a) => ((((a + d) % 360) + 360) % 360) as Angle);
    job.reset();
  };
  const container = p ? sameContainer(p.file.name) : "mp4";
  const metadataOk = container === "mp4" || container === "mov";
  const nothing = angle === 0 && !flipH && !flipV;

  const run = () => {
    if (!p) return;
    const o = orientation(angle, flipH, flipV);
    void job.run(async (signal, progress) => {
      const r = await convertFile(p.file, { container, rotate: o.rotate, flip: o.flip, bakeRotation: bake || !metadataOk }, (f) => progress(f, bake || !metadataOk ? "Re-encoding every frame…" : "Writing the new orientation…"), signal);
      return {
        blob: r.blob,
        name: outputName(p.file.name, "rotated", CONTAINER_EXT[container]),
        before: p.asset.size,
        notes: [
          r.copiedVideo
            ? "The picture was copied untouched and the file now tells players how to turn it, so quality is unchanged. Almost every player and site respects this; if one shows it sideways, choose Re-encode."
            : "Every frame was turned and re-encoded, so the result looks the same in every player.",
          ...r.dropped,
        ],
      };
    });
  };

  // Preview with CSS: rotation first, then mirror, like the export.
  const swap = angle % 180 !== 0;
  const transform = `rotate(${angle}deg) scale(${(flipH ? -1 : 1) * (swap ? 0.62 : 1)}, ${(flipV ? -1 : 1) * (swap ? 0.62 : 1)})`;

  return (
    <Workbench>
      <ToolColumns
        main={
          <>
            <VideoSource src={src} />
            {p && (
              <div className="overflow-hidden rounded-xl">
                <FilePreview file={p.file} className={cn("transition-transform duration-300")} style={{ transform }} />
              </div>
            )}
          </>
        }
        side={
          p ? (
            <>
              <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
                <SectionLabel>Turn</SectionLabel>
                <div className="flex gap-2">
                  <button type="button" onClick={() => turn(-90)} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border-2 border-ink bg-white px-2 py-2 text-xs font-bold text-ink hover:bg-lilac-soft">
                    <RotateCcw size={15} aria-hidden="true" /> Left
                  </button>
                  <button type="button" onClick={() => turn(90)} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border-2 border-ink bg-white px-2 py-2 text-xs font-bold text-ink hover:bg-lilac-soft">
                    <RotateCw size={15} aria-hidden="true" /> Right
                  </button>
                </div>
                <p className="text-center font-mono text-xs text-ink-soft">{angle}° clockwise</p>
                <SectionLabel>Mirror</SectionLabel>
                <div className="flex gap-2">
                  <button type="button" aria-pressed={flipH} onClick={() => setFlipH((f) => !f)} className={cn("inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border-2 border-ink px-2 py-2 text-xs font-bold", flipH ? "bg-ink text-white" : "bg-white text-ink hover:bg-lilac-soft")}>
                    <FlipHorizontal2 size={15} aria-hidden="true" /> Horizontal
                  </button>
                  <button type="button" aria-pressed={flipV} onClick={() => setFlipV((f) => !f)} className={cn("inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border-2 border-ink px-2 py-2 text-xs font-bold", flipV ? "bg-ink text-white" : "bg-white text-ink hover:bg-lilac-soft")}>
                    <FlipVertical2 size={15} aria-hidden="true" /> Vertical
                  </button>
                </div>
                {metadataOk ? (
                  <>
                    <SectionLabel>How</SectionLabel>
                    <Pills
                      label="How to rotate"
                      value={bake ? "bake" : "meta"}
                      onChange={(v) => setBake(v === "bake")}
                      options={[
                        { value: "meta", label: "Instant, no quality loss" },
                        { value: "bake", label: "Re-encode" },
                      ]}
                    />
                  </>
                ) : (
                  <p className="text-[11px] text-ink-muted">{container.toUpperCase()} files can&apos;t store a rotation flag, so every frame is re-encoded.</p>
                )}
                <PrimaryButton onClick={run} disabled={job.busy || nothing}>
                  <RotateCw size={16} aria-hidden="true" /> Save rotated video
                </PrimaryButton>
              </div>
              <JobView state={job.state} onCancel={job.cancel} onReset={job.reset} />
              <LimitsNote />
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
