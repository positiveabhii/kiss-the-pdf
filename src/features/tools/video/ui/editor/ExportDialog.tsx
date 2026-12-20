"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Clapperboard, X } from "lucide-react";
import { Checkbox, Notice } from "@/features/tools/core/ui";
import { bytes } from "@/features/tools/kit/format";
import { audible } from "../../engine/compose";
import { isMedia } from "../../engine/model";
import { scaledSize } from "../../engine/layout";
import type { Container, Quality } from "../../engine/plan";
import { AUDIO_CODEC_LABEL, QUALITY_LABEL, SHORT_SIDES, VIDEO_CODEC_LABEL, audioBitrate, checkJob, chooseCodecs, estimateSize, outputName, videoBitrate } from "../../engine/plan";
import { humanDuration } from "../../engine/time";
import { exportProject } from "../../media/export";
import { deviceMemory, isMobileDevice } from "../../media/support";
import { JobView, Pills, SectionLabel, useCodecSupport, useJob } from "../common";
import type { Editor } from "./useEditor";

export function ExportDialog({ ed, onClose }: { ed: Editor; onClose: () => void }) {
  const p = ed.project;
  const short = Math.min(p.canvas.width, p.canvas.height);
  const sides = useMemo(() => [...new Set([short, ...SHORT_SIDES.filter((s) => s < short && s >= 240)])].sort((a, b) => b - a), [short]);
  const [container, setContainer] = useState<Container>("mp4");
  const [side, setSide] = useState(Math.min(short, 1080));
  const [fps, setFps] = useState(p.canvas.fps);
  const [quality, setQuality] = useState<Quality>("high");
  const hasSound = p.clips.some((c) => isMedia(c) && audible(p, c));
  const [withSound, setWithSound] = useState(hasSound);
  const size = scaledSize(p.canvas.width, p.canvas.height, side);
  const support = useCodecSupport(size.width, size.height);
  const choice = support ? chooseCodecs(container, support, withSound && hasSound) : null;
  const job = useJob();
  const panel = useRef<HTMLDivElement>(null);
  const vbr = videoBitrate(size.width, size.height, fps, quality, choice?.video ?? "avc");
  const abr = withSound && hasSound ? audioBitrate(quality) : 0;
  const est = estimateSize(ed.duration, vbr, abr);
  const check = checkJob({ width: size.width, height: size.height, fps, duration: ed.duration, outputBytes: est, hasAudio: abr > 0, deviceMemory: typeof navigator !== "undefined" ? deviceMemory() : undefined, mobile: typeof navigator !== "undefined" ? isMobileDevice() : false });
  const missing = p.clips.some((c) => isMedia(c) && ed.missing.has(c.assetId));

  useEffect(() => {
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !job.busy && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, job.busy]);

  const start = () => {
    if (!choice?.video) return;
    const name = outputName(p.name || "video", "", container);
    void job.run(async (signal, progress) => {
      const r = await exportProject(
        p,
        ed.files,
        { container, width: size.width, height: size.height, fps, videoCodec: choice.video!, audioCodec: withSound && hasSound ? choice.audio : null, videoBitrate: vbr, audioBitrate: abr || 128_000, captions: p.captions.burnIn },
        (pr) => progress(pr.fraction, pr.stage),
        signal
      );
      return {
        blob: r.blob,
        name,
        notes: [
          `${size.width}×${size.height}, ${fps} fps, ${humanDuration(r.duration)}. ${VIDEO_CODEC_LABEL[choice.video!]}${r.hasAudio && choice.audio ? ` + ${AUDIO_CODEC_LABEL[choice.audio]}` : ", no sound"}.`,
          ...choice.notes,
        ],
      };
    });
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/50 p-0 sm:items-center sm:p-4" role="presentation" onClick={(e) => e.target === e.currentTarget && !job.busy && onClose()}>
      <div ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="export-title" className="kp-scroll max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl border-2 border-ink bg-white p-4 shadow-chunky-lg focus:outline-none sm:rounded-2xl">
        <div className="mb-3 flex items-center gap-2">
          <Clapperboard size={18} aria-hidden="true" />
          <h2 id="export-title" className="font-display text-lg font-extrabold text-ink">
            Export video
          </h2>
          <button type="button" onClick={onClose} disabled={job.busy} className="ml-auto rounded-md p-1 text-ink hover:bg-cream disabled:opacity-40" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        {job.state.kind === "idle" || job.state.kind === "error" ? (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <SectionLabel>Format</SectionLabel>
              <Pills label="Format" value={container} options={[{ value: "mp4", label: "MP4", title: "H.264 + AAC: plays everywhere" }, { value: "webm", label: "WebM", title: "VP9 + Opus: smaller, for the web" }]} onChange={setContainer} />
            </div>
            <div className="space-y-1.5">
              <SectionLabel>Resolution</SectionLabel>
              <Pills label="Resolution" value={side} options={sides.map((s) => ({ value: s, label: s === 2160 ? "4K" : `${s}p` }))} onChange={setSide} />
              <p className="font-mono text-[11px] text-ink-muted">
                {size.width} × {size.height} px
              </p>
            </div>
            <div className="space-y-1.5">
              <SectionLabel>Frame rate</SectionLabel>
              <Pills label="Frame rate" value={fps} options={[24, 25, 30, 50, 60].map((f) => ({ value: f, label: `${f} fps` }))} onChange={setFps} />
            </div>
            <div className="space-y-1.5">
              <SectionLabel>Quality</SectionLabel>
              <Pills label="Quality" value={quality} options={(["low", "medium", "high", "max"] as Quality[]).map((q) => ({ value: q, label: QUALITY_LABEL[q] }))} onChange={setQuality} />
              <p className="text-[11.5px] text-ink-soft">
                About <strong>{bytes(est)}</strong> for {humanDuration(ed.duration)} ({Math.round(vbr / 1000).toLocaleString()} kbps video{abr ? `, ${abr / 1000} kbps sound` : ""}). The real size depends on how much moves in the picture.
              </p>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              <Checkbox id="exp-sound" label={hasSound ? "Include sound" : "No sound in this project"} checked={withSound && hasSound} onChange={setWithSound} />
              {p.captions.cues.length > 0 && <Checkbox id="exp-caps" label="Burn in captions" checked={p.captions.burnIn} onChange={(v) => ed.update((x) => ({ ...x, captions: { ...x.captions, burnIn: v } }))} />}
            </div>
            {!support && <p className="text-xs text-ink-muted">Checking what this browser can encode…</p>}
            {choice?.notes.map((n) => (
              <Notice key={n} tone={choice.video ? "info" : "warning"}>
                {n}
              </Notice>
            ))}
            {check.warnings.map((w) => (
              <Notice key={w} tone="warning">
                {w}
              </Notice>
            ))}
            {check.error && <Notice tone="error">{check.error}</Notice>}
            {missing && <Notice tone="error">Some clips use files that are missing after a reload. Add them again in the Media tab first.</Notice>}
            {job.state.kind === "error" && <Notice tone="error">{job.state.message}</Notice>}
            <button
              type="button"
              onClick={start}
              disabled={!choice?.video || !!check.error || missing || !ed.duration}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-ink bg-violet px-5 py-3 font-display text-[15px] font-bold text-white shadow-chunky hover:bg-violet-deep disabled:cursor-not-allowed disabled:opacity-45"
            >
              Export {container.toUpperCase()}
            </button>
            <p className="text-[11px] leading-snug text-ink-muted">Rendering happens on this device with the browser&apos;s own video encoder (WebCodecs). It usually takes about as long as the video, or less; 4K and long projects take longer.</p>
          </div>
        ) : (
          <JobView state={job.state} onCancel={job.cancel} onReset={job.reset} />
        )}
      </div>
    </div>
  );
}
