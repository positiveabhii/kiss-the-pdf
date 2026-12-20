"use client";

import { useCallback, useRef, useState } from "react";
import { Film } from "lucide-react";
import { PrimaryButton } from "@/features/tools/core/ui";
import { Workbench } from "@/features/tools/kit/ui";
import { scaledSize } from "./engine/layout";
import { outputName } from "./engine/plan";
import { mergeProject } from "./engine/quick";
import { exportGif, gifDelay } from "./media/gif";
import { JobView, Pills, SectionLabel, useJob } from "./ui/common";
import { EditorLink, FilePreview, LimitsNote, RangeSelect, ToolColumns, useProbedFile, VideoSource, type Span } from "./ui/tools/shell";

const MAX_GIF_SECONDS = 30;

export default function VideoToGif() {
  const src = useProbedFile();
  const video = useRef<HTMLVideoElement>(null);
  const [t, setT] = useState(0);
  const [span, setSpan] = useState<Span | null>(null);
  const [fps, setFps] = useState(12);
  const [width, setWidth] = useState(480);
  const [colors, setColors] = useState(256);
  const [loop, setLoop] = useState(true);
  const job = useJob();
  const p = src.probed;
  const [forFile, setForFile] = useState<string | null>(null);
  if (p && forFile !== p.asset.id) {
    setForFile(p.asset.id);
    setSpan({ start: 0, end: Math.min(p.asset.duration, 5) });
    job.reset();
  }
  const seek = useCallback((s: number) => {
    if (video.current) video.current.currentTime = s;
  }, []);
  const a = p?.asset;
  // Width limit as the long side for portrait clips too.
  const size = a ? (a.width >= a.height ? scaledSize(a.width, a.height, Math.round((width * a.height) / a.width)) : scaledSize(a.width, a.height, width)) : null;
  const length = span ? span.end - span.start : 0;
  const delay = gifDelay(fps);
  const frames = Math.ceil((length * 1000) / delay);
  const tooLong = length > MAX_GIF_SECONDS;

  const run = () => {
    if (!p || !a || !span || !size) return;
    void job.run(async (signal, progress) => {
      const project = mergeProject([a]);
      const blob = await exportGif(project, new Map([[a.id, p.file]]), { width: size.width, height: size.height, fps, from: span.start, to: span.end, colors, repeat: loop ? 0 : -1 }, progress, signal);
      return {
        blob,
        name: outputName(a.name, "", "gif"),
        notes: [`${size.width}×${size.height}, ${frames} frames at ${(1000 / delay).toFixed(1)} fps, ${colors} colours${loop ? ", loops forever" : ", plays once"}. GIFs have no sound.`],
      };
    });
  };

  return (
    <Workbench>
      <ToolColumns
        main={
          <>
            <VideoSource src={src} />
            {p && <FilePreview file={p.file} videoRef={video} onTime={setT} />}
            {p && span && <RangeSelect duration={p.asset.duration} value={span} onChange={setSpan} playhead={t} onSeek={seek} label="Part to turn into a GIF" />}
          </>
        }
        side={
          a && size ? (
            <>
              <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
                <div className="space-y-1.5">
                  <SectionLabel>Width</SectionLabel>
                  <Pills label="Width" size="xs" value={width} onChange={setWidth} options={[320, 480, 640, 800].map((v) => ({ value: v, label: `${v}px` }))} />
                </div>
                <div className="space-y-1.5">
                  <SectionLabel>Frame rate</SectionLabel>
                  <Pills label="Frame rate" size="xs" value={fps} onChange={setFps} options={[8, 10, 12, 15, 20, 25].map((v) => ({ value: v, label: `${v} fps` }))} />
                </div>
                <div className="space-y-1.5">
                  <SectionLabel>Colours</SectionLabel>
                  <Pills
                    label="Colours"
                    size="xs"
                    value={colors}
                    onChange={setColors}
                    options={[
                      { value: 64, label: "64 (smallest)" },
                      { value: 128, label: "128" },
                      { value: 256, label: "256 (best)" },
                    ]}
                  />
                </div>
                <label className="flex items-center gap-2 text-xs font-semibold text-ink">
                  <input type="checkbox" checked={loop} onChange={(e) => setLoop(e.target.checked)} className="accent-violet" /> Loop forever
                </label>
                <p className="font-mono text-[11px] text-ink-soft">
                  {size.width}×{size.height} · {frames} frames
                </p>
                {tooLong && <p className="rounded-md bg-coral-soft p-1.5 text-[11px] font-semibold text-ink">GIFs longer than {MAX_GIF_SECONDS} seconds get very large. Choose a shorter part, or make an MP4 with the Video Trimmer.</p>}
                <PrimaryButton onClick={run} disabled={job.busy || tooLong}>
                  <Film size={16} aria-hidden="true" /> Make GIF
                </PrimaryButton>
                <p className="text-[11px] leading-snug text-ink-muted">GIF timing is in hundredths of a second, so some frame rates are rounded (for example 15 fps plays at 14.3).</p>
              </div>
              <JobView state={job.state} onCancel={job.cancel} onReset={job.reset} preview="image" />
              <LimitsNote />
              <EditorLink>Add text to the GIF first? Open the Video Editor</EditorLink>
            </>
          ) : (
            <LimitsNote />
          )
        }
      />
    </Workbench>
  );
}
