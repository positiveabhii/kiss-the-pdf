"use client";

import { useEffect, useRef, useState } from "react";
import { Gauge } from "lucide-react";
import { PrimaryButton } from "@/features/tools/core/ui";
import { Workbench } from "@/features/tools/kit/ui";
import { MAX_SPEED, MIN_SPEED } from "./engine/model";
import type { Container, Quality } from "./engine/plan";
import { speedProject } from "./engine/quick";
import { humanDuration } from "./engine/time";
import { JobView, Pills, SectionLabel, Slider, useJob } from "./ui/common";
import { renderProject } from "./ui/tools/run";
import { EditorLink, FilePreview, LimitsNote, OutputPicker, ToolColumns, useProbedFile, VideoSource } from "./ui/tools/shell";

const PRESETS = [0.25, 0.5, 0.75, 1.25, 1.5, 2, 3, 4];

export default function ChangeVideoSpeed() {
  const src = useProbedFile();
  const [speed, setSpeed] = useState(2);
  const [keepPitch, setKeepPitch] = useState(true);
  const [container, setContainer] = useState<Container>("mp4");
  const [quality, setQuality] = useState<Quality>("high");
  const job = useJob();
  const video = useRef<HTMLVideoElement>(null);
  const p = src.probed;

  // The preview plays at the chosen speed (browsers cap it at 16× and may mute past 4×).
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    v.playbackRate = speed;
    v.preservesPitch = keepPitch;
    const keep = () => {
      v.playbackRate = speed;
    };
    v.addEventListener("loadedmetadata", keep);
    return () => v.removeEventListener("loadedmetadata", keep);
  }, [speed, keepPitch, p]);

  const run = () => {
    if (!p) return;
    void job.run(async (signal, progress) => {
      const proj = speedProject(p.asset, speed, keepPitch);
      return renderProject(proj, new Map([[p.asset.id, p.file]]), { container, quality, withSound: p.asset.hasAudio, suffix: `${speed}x`, before: p.asset.size }, progress, signal);
    });
  };

  return (
    <Workbench>
      <ToolColumns
        main={
          <>
            <VideoSource src={src} />
            {p && <FilePreview file={p.file} videoRef={video} />}
          </>
        }
        side={
          p ? (
            <>
              <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
                <SectionLabel>Speed</SectionLabel>
                <Pills
                  label="Speed"
                  size="xs"
                  value={speed}
                  onChange={(v) => {
                    setSpeed(v);
                    job.reset();
                  }}
                  options={PRESETS.map((v) => ({ value: v, label: `${v}×` }))}
                />
                <Slider label="Exact speed" value={speed} min={MIN_SPEED} max={MAX_SPEED} step={0.05} format={(v) => `${v.toFixed(2)}×`} onChange={setSpeed} />
                <p className="font-mono text-[11px] text-ink-soft">
                  {humanDuration(p.asset.duration)} → {humanDuration(p.asset.duration / speed)}
                </p>
                {p.asset.hasAudio && (
                  <label className="flex items-center gap-2 text-xs font-semibold text-ink">
                    <input type="checkbox" checked={keepPitch} onChange={(e) => setKeepPitch(e.target.checked)} className="accent-violet" /> Keep voices at their normal pitch
                  </label>
                )}
                <OutputPicker container={container} onContainer={setContainer} quality={quality} onQuality={setQuality} />
                <PrimaryButton onClick={run} disabled={job.busy || speed === 1}>
                  <Gauge size={16} aria-hidden="true" /> Save at {speed}×
                </PrimaryButton>
                <p className="text-[11px] leading-snug text-ink-muted">
                  {speed < 1 ? "Slow motion repeats frames; it doesn't invent new in-between frames, so fast movement can look steppy below 0.5×." : "Speeding up skips frames; the frame rate of the file stays the same."}
                </p>
              </div>
              <JobView state={job.state} onCancel={job.cancel} onReset={job.reset} />
              <LimitsNote />
              <EditorLink>Speed up only part of a video? Open the Video Editor</EditorLink>
            </>
          ) : (
            <LimitsNote />
          )
        }
      />
    </Workbench>
  );
}
