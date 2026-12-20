"use client";

import { useState } from "react";
import { Minimize2 } from "lucide-react";
import { NumberInput, PrimaryButton } from "@/features/tools/core/ui";
import { bytes } from "@/features/tools/kit/format";
import { Workbench } from "@/features/tools/kit/ui";
import { scaledSize } from "./engine/layout";
import type { Quality } from "./engine/plan";
import { audioBitrate, chooseCodecs, estimateSize, outputName, planForTargetSize, QUALITY_LABEL, VIDEO_CODEC_LABEL, videoBitrate } from "./engine/plan";
import { convertFile } from "./media/convert";
import { detectSupport } from "./media/support";
import { JobView, Pills, SectionLabel, useJob } from "./ui/common";
import { EditorLink, FilePreview, LimitsNote, ToolColumns, useProbedFile, VideoSource } from "./ui/tools/shell";

type Mode = "size" | "quality";
const MB = 1024 * 1024;
const TARGETS = [
  { mb: 8, label: "8 MB", hint: "Discord free" },
  { mb: 16, label: "16 MB", hint: "WhatsApp" },
  { mb: 25, label: "25 MB", hint: "Email (Gmail)" },
  { mb: 50, label: "50 MB", hint: "" },
  { mb: 100, label: "100 MB", hint: "" },
];

export default function CompressVideo() {
  const src = useProbedFile();
  const [mode, setMode] = useState<Mode>("size");
  const [targetMb, setTargetMb] = useState(25);
  const [quality, setQuality] = useState<Quality>("medium");
  const [maxShort, setMaxShort] = useState(720);
  const [keepSound, setKeepSound] = useState(true);
  const job = useJob();
  const p = src.probed;
  const a = p?.asset;
  const fps = Math.min(60, Math.round(a?.fps ?? 30));
  const withSound = !!a?.hasAudio && keepSound;
  const plan = a ? planForTargetSize(targetMb * MB, a.duration, a.width, a.height, fps, "avc", withSound) : null;
  const short = a ? Math.min(a.width, a.height) : 0;
  const side = mode === "size" ? (plan?.shortSide ?? 720) : Math.min(maxShort, short);
  const size = a ? scaledSize(a.width, a.height, side) : null;
  const vbr = mode === "size" ? (plan?.videoBitrate ?? 0) : size ? videoBitrate(size.width, size.height, fps, quality) : 0;
  const abr = withSound ? (mode === "size" ? (plan?.audioBitrate ?? 96_000) : audioBitrate(quality)) : 0;
  const est = a ? estimateSize(a.duration, vbr, abr) : 0;
  const alreadySmall = !!a && mode === "size" && a.size <= targetMb * MB;

  const run = () => {
    if (!p || !a || !size) return;
    void job.run(async (signal, progress) => {
      const support = await detectSupport(size.width, size.height);
      const choice = chooseCodecs("mp4", support, withSound);
      if (!choice.video) throw new Error(choice.notes[0] ?? "This browser can't encode video.");
      const r = await convertFile(
        p.file,
        { container: "mp4", videoCodec: choice.video, audioCodec: withSound ? (choice.audio ?? undefined) : undefined, videoBitrate: vbr, audioBitrate: abr || undefined, width: size.width, height: size.height, fit: "fill", mute: !withSound, forceTranscode: true },
        (f) => progress(f, "Re-encoding on this device…"),
        signal
      );
      const target = targetMb * MB;
      const notes = [`${size.width}×${size.height}, ${VIDEO_CODEC_LABEL[choice.video]} at ${(vbr / 1000).toFixed(0)} kbps${withSound ? `, sound ${(abr / 1000).toFixed(0)} kbps` : ", no sound"}.`, ...choice.notes];
      if (mode === "size") {
        notes.push(r.blob.size <= target ? `Under your ${bytes(target)} target.` : `It came out ${bytes(r.blob.size)}, over the ${bytes(target)} target: the encoder only aims for an average bitrate. Try a target about ${Math.ceil(((target / r.blob.size) * targetMb) * 0.9)} MB.`);
      }
      if (r.blob.size >= a.size) notes.push("The result isn't smaller than the original, which was already well compressed. Keep the original, or choose a smaller size.");
      return { blob: r.blob, name: outputName(p.file.name, "compressed", "mp4"), before: a.size, notes: [...notes, ...r.dropped] };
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
          a && size ? (
            <>
              <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
                <SectionLabel>Compress to</SectionLabel>
                <Pills
                  label="Compression mode"
                  value={mode}
                  onChange={setMode}
                  options={[
                    { value: "size", label: "A file size" },
                    { value: "quality", label: "A quality" },
                  ]}
                />
                {mode === "size" ? (
                  <div className="space-y-2">
                    <Pills label="Target size" size="xs" value={targetMb} onChange={setTargetMb} options={TARGETS.map((t) => ({ value: t.mb, label: t.label, title: t.hint }))} />
                    <label className="flex items-center gap-2 text-xs font-semibold text-ink-soft">
                      Or exactly
                      <NumberInput value={targetMb} min={1} max={4000} step={1} onChange={(v) => setTargetMb(Math.max(1, v))} suffix="MB" />
                    </label>
                    {plan?.note && <p className="rounded-md bg-coral-soft p-1.5 text-[11px] font-semibold text-ink">{plan.note}</p>}
                    {alreadySmall && <p className="text-[11px] text-ink-muted">This video is already {bytes(a.size)}, under the target. You can still make it smaller with a lower target.</p>}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Pills label="Quality" value={quality} onChange={setQuality} size="xs" options={(["low", "medium", "high"] as Quality[]).map((q) => ({ value: q, label: QUALITY_LABEL[q] }))} />
                    <SectionLabel>Largest size</SectionLabel>
                    <Pills label="Largest size" size="xs" value={maxShort} onChange={setMaxShort} options={[1080, 720, 540, 480, 360].filter((v) => v <= Math.max(short, 360)).map((v) => ({ value: v, label: `${v}p` }))} />
                  </div>
                )}
                {a.hasAudio && (
                  <label className="flex items-center gap-2 text-xs font-semibold text-ink">
                    <input type="checkbox" checked={keepSound} onChange={(e) => setKeepSound(e.target.checked)} className="accent-violet" /> Keep the sound
                  </label>
                )}
                <dl className="grid grid-cols-2 gap-1 rounded-lg bg-cream p-2 font-mono text-[11px]">
                  <dt className="text-ink-soft">Now</dt>
                  <dd className="text-right text-ink">{bytes(a.size)}</dd>
                  <dt className="text-ink-soft">Expected</dt>
                  <dd className="text-right font-bold text-ink">≈ {bytes(est)}</dd>
                  <dt className="text-ink-soft">Size</dt>
                  <dd className="text-right text-ink">
                    {size.width}×{size.height}
                  </dd>
                </dl>
                <PrimaryButton onClick={run} disabled={job.busy}>
                  <Minimize2 size={16} aria-hidden="true" /> Compress video
                </PrimaryButton>
                <p className="text-[11px] leading-snug text-ink-muted">Saves an H.264 MP4, the format every phone, browser and site plays. Expect the real size to land within about 10% of the estimate.</p>
              </div>
              <JobView state={job.state} onCancel={job.cancel} onReset={job.reset} />
              <LimitsNote extra="Compressing re-encodes every frame: a 10-minute 1080p video takes a few minutes on a laptop." />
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
