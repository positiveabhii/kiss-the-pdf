"use client";

import { useRef, useState } from "react";
import { Crop } from "lucide-react";
import { PrimaryButton } from "@/features/tools/core/ui";
import { Workbench } from "@/features/tools/kit/ui";
import type { Container, Quality } from "./engine/plan";
import { audioBitrate, chooseCodecs, outputName, videoBitrate, VIDEO_CODEC_LABEL } from "./engine/plan";
import { cropBox, cropOutput, CROP_PRESETS } from "./engine/quick";
import { clamp } from "./engine/time";
import { convertFile } from "./media/convert";
import { detectSupport } from "./media/support";
import { JobView, Pills, SectionLabel, Slider, useJob, useObjectUrl } from "./ui/common";
import { EditorLink, LimitsNote, OutputPicker, ToolColumns, useProbedFile, VideoSource } from "./ui/tools/shell";

export default function CropVideo() {
  const src = useProbedFile();
  const [presetId, setPresetId] = useState("9x16");
  const [cx, setCx] = useState(0.5);
  const [cy, setCy] = useState(0.5);
  const [zoom, setZoom] = useState(1);
  const [maxShort, setMaxShort] = useState(1080);
  const [container, setContainer] = useState<Container>("mp4");
  const [quality, setQuality] = useState<Quality>("high");
  const job = useJob();
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; cx: number; cy: number } | null>(null);
  const p = src.probed;
  const url = useObjectUrl(p?.file);
  const a = p?.asset;
  const preset = CROP_PRESETS.find((c) => c.id === presetId) ?? CROP_PRESETS[0];
  const box = a ? cropBox(a.width, a.height, preset.aspect, cx, cy, zoom) : null;
  const out = box ? cropOutput(box, maxShort) : null;
  const fps = Math.min(60, Math.round(a?.fps ?? 30));
  const changed = !!a && !!box && !!out && (box.width !== a.width || box.height !== a.height || out.width !== a.width);

  const run = () => {
    if (!p || !a || !box || !out) return;
    void job.run(async (signal, progress) => {
      const support = await detectSupport(out.width, out.height);
      const choice = chooseCodecs(container, support, a.hasAudio);
      if (!choice.video) throw new Error(choice.notes[0] ?? "This browser can't encode video.");
      const r = await convertFile(
        p.file,
        { container, videoCodec: choice.video, audioCodec: choice.audio ?? undefined, audioBitrate: audioBitrate(quality), videoBitrate: videoBitrate(out.width, out.height, fps, quality, choice.video), crop: box, width: out.width, height: out.height, fit: "fill" },
        (f) => progress(f, "Cropping every frame…"),
        signal
      );
      return {
        blob: r.blob,
        name: outputName(p.file.name, preset.aspect ? `${preset.aspect[0]}x${preset.aspect[1]}` : "cropped", container),
        before: a.size,
        notes: [`${out.width}×${out.height} (cut from a ${box.width}×${box.height} area of the ${a.width}×${a.height} original), ${VIDEO_CODEC_LABEL[choice.video]}.`, ...choice.notes, ...r.dropped],
      };
    });
  };

  const pct = (v: number, of: number) => `${(v / of) * 100}%`;
  return (
    <Workbench>
      <ToolColumns
        main={
          <>
            <VideoSource src={src} />
            {a && box && url && (
              <div className="rounded-xl border-2 border-ink bg-neutral-900 p-2">
                <div ref={frame} className="relative mx-auto overflow-hidden" style={{ aspectRatio: `${a.width} / ${a.height}`, width: `min(100%, calc(56vh * ${a.width / a.height}))` }}>
                  <video src={url} controls={false} muted playsInline autoPlay loop className="absolute inset-0 h-full w-full" aria-label="Video preview" />
                  <div
                    role="slider"
                    tabIndex={0}
                    aria-label="Crop position"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round((preset.aspect && box.width < a.width ? cx : cy) * 100)}
                    className="absolute cursor-move touch-none border-2 border-white outline-none focus-visible:ring-4 focus-visible:ring-violet"
                    style={{ left: pct(box.left, a.width), top: pct(box.top, a.height), width: pct(box.width, a.width), height: pct(box.height, a.height), boxShadow: "0 0 0 9999px rgba(0,0,0,0.55)" }}
                    onPointerDown={(e) => {
                      drag.current = { x: e.clientX, y: e.clientY, cx, cy };
                      (e.target as HTMLElement).setPointerCapture(e.pointerId);
                    }}
                    onPointerMove={(e) => {
                      const d = drag.current;
                      const r = frame.current?.getBoundingClientRect();
                      if (!d || !r) return;
                      const freeX = r.width * (1 - box.width / a.width);
                      const freeY = r.height * (1 - box.height / a.height);
                      if (freeX > 1) setCx(clamp(d.cx + (e.clientX - d.x) / freeX, 0, 1));
                      if (freeY > 1) setCy(clamp(d.cy + (e.clientY - d.y) / freeY, 0, 1));
                    }}
                    onPointerUp={() => (drag.current = null)}
                    onKeyDown={(e) => {
                      const step = e.shiftKey ? 0.1 : 0.02;
                      if (e.key === "ArrowLeft") setCx((v) => clamp(v - step, 0, 1));
                      else if (e.key === "ArrowRight") setCx((v) => clamp(v + step, 0, 1));
                      else if (e.key === "ArrowUp") setCy((v) => clamp(v - step, 0, 1));
                      else if (e.key === "ArrowDown") setCy((v) => clamp(v + step, 0, 1));
                      else return;
                      e.preventDefault();
                    }}
                  >
                    <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3" aria-hidden="true">
                      {Array.from({ length: 9 }, (_, i) => (
                        <span key={i} className="border border-white/25" />
                      ))}
                    </div>
                  </div>
                </div>
                <p className="mt-2 text-center text-[11px] text-white/70">Drag the frame to choose what stays in view.</p>
              </div>
            )}
          </>
        }
        side={
          a && box && out ? (
            <>
              <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
                <SectionLabel>Shape</SectionLabel>
                <Pills
                  label="Shape"
                  size="xs"
                  value={presetId}
                  onChange={(v) => {
                    setPresetId(v);
                    setCx(0.5);
                    setCy(0.5);
                    job.reset();
                  }}
                  options={CROP_PRESETS.map((c) => ({ value: c.id, label: c.label, title: c.hint }))}
                />
                <p className="text-[11px] text-ink-muted">{preset.hint}</p>
                <Slider label="Zoom in" value={zoom} min={1} max={4} step={0.05} format={(v) => `${v.toFixed(2)}×`} onChange={setZoom} />
                <div className="space-y-1.5">
                  <SectionLabel>Output size</SectionLabel>
                  <Pills label="Output size" size="xs" value={maxShort} onChange={setMaxShort} options={[2160, 1440, 1080, 720, 480, 360].map((v) => ({ value: v, label: `${v}p` }))} />
                </div>
                <OutputPicker container={container} onContainer={setContainer} quality={quality} onQuality={setQuality} />
                <p className="font-mono text-[11px] text-ink-soft">
                  {a.width}×{a.height} → {out.width}×{out.height}
                </p>
                <PrimaryButton onClick={run} disabled={job.busy || !changed}>
                  <Crop size={16} aria-hidden="true" /> Crop and save
                </PrimaryButton>
                {!changed && <p className="text-[11px] text-ink-muted">Choose a shape, a zoom or a smaller size first.</p>}
                <p className="text-[11px] leading-snug text-ink-muted">Videos are never enlarged: a size above the cropped area keeps the cropped area&apos;s own size.</p>
              </div>
              <JobView state={job.state} onCancel={job.cancel} onReset={job.reset} />
              <LimitsNote extra="Cropping re-encodes the video." />
              <EditorLink>Want to move the frame over time? Open the Video Editor</EditorLink>
            </>
          ) : (
            <LimitsNote />
          )
        }
      />
    </Workbench>
  );
}
