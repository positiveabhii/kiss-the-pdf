"use client";

import { useCallback, useRef, useState } from "react";
import { Scissors } from "lucide-react";
import { PrimaryButton } from "@/features/tools/core/ui";
import { Workbench } from "@/features/tools/kit/ui";
import type { Container, Quality } from "./engine/plan";
import { outputName } from "./engine/plan";
import { cutOutProject } from "./engine/quick";
import { humanDuration } from "./engine/time";
import { CONTAINER_EXT, convertFile, sameContainer } from "./media/convert";
import { JobView, Pills, SectionLabel, useJob } from "./ui/common";
import { renderProject } from "./ui/tools/run";
import { EditorLink, FilePreview, LimitsNote, OutputPicker, RangeSelect, ToolColumns, useProbedFile, VideoSource, type Span } from "./ui/tools/shell";

type Mode = "keep" | "cut";
type Precision = "fast" | "exact";

export default function VideoTrimmer() {
  const src = useProbedFile();
  const video = useRef<HTMLVideoElement>(null);
  const [t, setT] = useState(0);
  const [span, setSpan] = useState<Span | null>(null);
  const [mode, setMode] = useState<Mode>("keep");
  const [precision, setPrecision] = useState<Precision>("fast");
  const [container, setContainer] = useState<Container>("mp4");
  const [quality, setQuality] = useState<Quality>("high");
  const job = useJob();
  const p = src.probed;
  const duration = p?.asset.duration ?? 0;
  const [forFile, setForFile] = useState<string | null>(null);
  if (p && forFile !== p.asset.id) {
    setForFile(p.asset.id);
    setSpan({ start: 0, end: duration });
    setT(0);
    job.reset();
  }
  const seek = useCallback((s: number) => {
    if (video.current) video.current.currentTime = s;
  }, []);

  const run = () => {
    if (!p || !span) return;
    void job.run(async (signal, progress) => {
      if (mode === "keep") {
        const out = sameContainer(p.file.name);
        const r = await convertFile(p.file, { container: out, trim: span, forceTranscode: precision === "exact" }, (f) => progress(f, precision === "exact" ? "Re-encoding the part you kept…" : "Copying the part you kept…"), signal);
        return {
          blob: r.blob,
          name: outputName(p.file.name, "trimmed", CONTAINER_EXT[out]),
          before: p.asset.size,
          notes: [
            `Kept ${humanDuration(span.end - span.start)}.`,
            r.copiedVideo ? "The video was copied without re-encoding, so quality is unchanged. The cut snaps to the nearest keyframe, so it can start up to a couple of seconds early; choose Exact if that matters." : "The video was re-encoded so the cut lands on the exact frame.",
            ...r.dropped,
          ],
        };
      }
      return renderProject(cutOutProject(p.asset, span), new Map([[p.asset.id, p.file]]), { container, quality, withSound: p.asset.hasAudio, suffix: "cut", before: p.asset.size }, progress, signal);
    });
  };

  return (
    <Workbench>
      <ToolColumns
        main={
          <>
            <VideoSource src={src} />
            {p && <FilePreview file={p.file} videoRef={video} onTime={setT} />}
            {p && span && <RangeSelect duration={duration} value={span} onChange={setSpan} playhead={t} onSeek={seek} label={mode === "keep" ? "Part to keep" : "Part to remove"} tone={mode === "keep" ? "bg-violet" : "bg-coral"} />}
          </>
        }
        side={
          p && span ? (
            <>
              <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
                <SectionLabel>What to do</SectionLabel>
                <Pills
                  label="Mode"
                  value={mode}
                  onChange={(m) => {
                    setMode(m);
                    job.reset();
                  }}
                  options={[
                    { value: "keep", label: "Keep the selection" },
                    { value: "cut", label: "Cut it out" },
                  ]}
                />
                {mode === "keep" ? (
                  <div className="space-y-1.5">
                    <SectionLabel>Precision</SectionLabel>
                    <Pills
                      label="Precision"
                      value={precision}
                      onChange={setPrecision}
                      options={[
                        { value: "fast", label: "Fast, no quality loss" },
                        { value: "exact", label: "Exact frame" },
                      ]}
                    />
                    <p className="text-[11px] leading-snug text-ink-muted">
                      {precision === "fast"
                        ? "Copies the video as it is: seconds, not minutes. The start snaps to the keyframe just before it."
                        : "Re-encodes the part you keep, so it starts on the exact frame. Slower, and very slightly lower quality."}
                    </p>
                  </div>
                ) : (
                  <>
                    <p className="text-[11px] leading-snug text-ink-muted">The parts before and after the selection are joined and re-encoded.</p>
                    <OutputPicker container={container} onContainer={setContainer} quality={quality} onQuality={setQuality} />
                  </>
                )}
                <PrimaryButton onClick={run} disabled={job.busy}>
                  <Scissors size={16} aria-hidden="true" /> {mode === "keep" ? "Trim video" : "Cut out and join"}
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
