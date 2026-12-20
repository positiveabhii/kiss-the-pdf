"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Combine, Loader2, Trash2 } from "lucide-react";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Notice, PrimaryButton } from "@/features/tools/core/ui";
import { Workbench } from "@/features/tools/kit/ui";
import { CANVAS_PRESETS } from "./engine/layout";
import type { TransitionType } from "./engine/model";
import type { Container, Quality } from "./engine/plan";
import { evenCanvas, mergeProject } from "./engine/quick";
import { humanDuration } from "./engine/time";
import { IMAGE_ACCEPT, probeFile, VIDEO_ACCEPT, type Probed } from "./media/probe";
import { JobView, Pills, SectionLabel, Slider, useJob } from "./ui/common";
import { renderProject } from "./ui/tools/run";
import { EditorLink, LimitsNote, OutputPicker, SourceCard, ToolColumns } from "./ui/tools/shell";

type Shape = "first" | (typeof CANVAS_PRESETS)[number]["id"];

export default function VideoMerger() {
  const [items, setItems] = useState<Probed[]>([]);
  const [opening, setOpening] = useState<string[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [shape, setShape] = useState<Shape>("first");
  const [fit, setFit] = useState<"contain" | "cover">("contain");
  const [transition, setTransition] = useState<TransitionType | "none">("none");
  const [tDur, setTDur] = useState(0.5);
  const [container, setContainer] = useState<Container>("mp4");
  const [quality, setQuality] = useState<Quality>("high");
  const [maxShort, setMaxShort] = useState(1080);
  const job = useJob();

  const add = async (files: File[]) => {
    job.reset();
    for (const f of files) {
      setOpening((o) => [...o, f.name]);
      try {
        const p = await probeFile(f);
        setItems((list) => [...list, p]);
      } catch (e) {
        setErrors((list) => [...list, e instanceof Error ? e.message : String(e)]);
      } finally {
        setOpening((o) => o.filter((n) => n !== f.name));
      }
    }
  };
  const move = (i: number, d: -1 | 1) =>
    setItems((list) => {
      const j = i + d;
      if (j < 0 || j >= list.length) return list;
      const next = [...list];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  const first = items.find((p) => p.asset.kind === "video") ?? items[0];
  const preset = CANVAS_PRESETS.find((c) => c.id === shape);
  const canvas = preset ? { width: preset.width, height: preset.height } : first ? evenCanvas(first.asset.width || 1920, first.asset.height || 1080) : null;
  const total = items.reduce((s, p) => s + (p.asset.kind === "image" ? 5 : p.asset.duration), 0) - (transition !== "none" ? tDur * Math.max(0, items.length - 1) : 0);
  const mixedShapes = new Set(items.filter((p) => p.asset.width).map((p) => (p.asset.width / p.asset.height).toFixed(2))).size > 1;

  const run = () => {
    if (items.length < 2 || !canvas) return;
    void job.run(async (signal, progress) => {
      const p = mergeProject(
        items.map((i) => i.asset),
        { canvas: { ...canvas, fps: Math.round(Math.min(60, Math.max(...items.map((i) => i.asset.fps ?? 30)))) }, fit, transition: transition === "none" ? null : transition, transitionDuration: tDur }
      );
      p.name = items[0].asset.name.replace(/\.[^.]+$/, "");
      return renderProject(p, new Map(items.map((i) => [i.asset.id, i.file])), { container, quality, maxShort, withSound: items.some((i) => i.asset.hasAudio), suffix: "merged", before: items.reduce((s, i) => s + i.asset.size, 0) }, progress, signal);
    });
  };

  return (
    <Workbench>
      <ToolColumns
        main={
          <>
            <FileDropZone
              multiple
              compact={items.length > 0}
              accept={`${VIDEO_ACCEPT},${IMAGE_ACCEPT}`}
              title={items.length ? "Add more videos" : "Choose videos to merge"}
              subtitle={items.length ? undefined : "or drop them here, in any order"}
              formatsLabel="MP4, MOV, WebM, MKV · pictures too · Stays on this device"
              onFiles={(f) => void add(f)}
              onRejected={() => undefined}
            />
            {opening.map((n) => (
              <p key={n} className="flex items-center gap-1.5 text-xs text-ink-soft">
                <Loader2 size={12} className="animate-spin" aria-hidden="true" /> Opening {n}…
              </p>
            ))}
            {errors.map((e) => (
              <Notice key={e} tone="error">
                {e}
              </Notice>
            ))}
            {items.length > 0 && (
              <ol className="space-y-2" aria-label="Videos in order">
                {items.map((p, i) => (
                  <li key={p.asset.id} className="flex items-center gap-2">
                    <span className="w-5 shrink-0 text-center font-mono text-xs font-bold text-ink-soft">{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <SourceCard probed={p} compact />
                    </div>
                    <div className="flex shrink-0 flex-col gap-1">
                      <button type="button" aria-label={`Move ${p.asset.name} up`} disabled={i === 0} onClick={() => move(i, -1)} className="rounded-md border-2 border-ink/20 p-0.5 hover:border-ink disabled:opacity-30">
                        <ArrowUp size={13} aria-hidden="true" />
                      </button>
                      <button type="button" aria-label={`Move ${p.asset.name} down`} disabled={i === items.length - 1} onClick={() => move(i, 1)} className="rounded-md border-2 border-ink/20 p-0.5 hover:border-ink disabled:opacity-30">
                        <ArrowDown size={13} aria-hidden="true" />
                      </button>
                    </div>
                    <button type="button" aria-label={`Remove ${p.asset.name}`} onClick={() => setItems((l) => l.filter((x) => x !== p))} className="shrink-0 rounded-md p-1 text-ink-soft hover:bg-coral-soft hover:text-ink">
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </>
        }
        side={
          <>
            <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
              <SectionLabel>Frame</SectionLabel>
              <Pills label="Frame shape" value={shape} onChange={setShape} size="xs" options={[{ value: "first", label: "Like the first video" }, ...CANVAS_PRESETS.map((c) => ({ value: c.id, label: c.label, title: c.hint }))]} />
              {(mixedShapes || shape !== "first") && (
                <Pills
                  label="Fit"
                  value={fit}
                  onChange={setFit}
                  options={[
                    { value: "contain", label: "Fit (bars)" },
                    { value: "cover", label: "Fill (crop)" },
                  ]}
                />
              )}
              <SectionLabel>Between clips</SectionLabel>
              <Pills
                label="Transition"
                value={transition}
                onChange={setTransition}
                size="xs"
                options={[
                  { value: "none", label: "Cut" },
                  { value: "crossfade", label: "Crossfade" },
                  { value: "dip-black", label: "Fade to black" },
                  { value: "wipe-left", label: "Wipe" },
                  { value: "slide-left", label: "Slide" },
                ]}
              />
              {transition !== "none" && <Slider label="Transition length" value={tDur} min={0.2} max={2} step={0.1} format={(v) => `${v.toFixed(1)} s`} onChange={setTDur} />}
              <OutputPicker container={container} onContainer={setContainer} quality={quality} onQuality={setQuality} />
              <div className="space-y-1.5">
                <SectionLabel>Largest size</SectionLabel>
                <Pills label="Largest size" value={maxShort} onChange={setMaxShort} size="xs" options={[2160, 1440, 1080, 720, 480].map((v) => ({ value: v, label: `${v}p` }))} />
              </div>
              {canvas && (
                <p className="font-mono text-[11px] text-ink-soft">
                  {evenCanvas(canvas.width, canvas.height, maxShort).width}×{evenCanvas(canvas.width, canvas.height, maxShort).height} · {humanDuration(Math.max(0, total))}
                </p>
              )}
              <PrimaryButton onClick={run} disabled={job.busy || items.length < 2}>
                <Combine size={16} aria-hidden="true" /> Merge {items.length > 1 ? `${items.length} videos` : "videos"}
              </PrimaryButton>
              {items.length < 2 && <p className="text-[11px] text-ink-muted">Add at least two files.</p>}
            </div>
            <JobView state={job.state} onCancel={job.cancel} onReset={job.reset} />
            <LimitsNote extra="Merging re-encodes every clip into one consistent file, so it takes about as long as exporting." />
            <EditorLink>Want titles or music between clips? Open the Video Editor</EditorLink>
          </>
        }
      />
    </Workbench>
  );
}
