"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Captions as CaptionsIcon, Download, FileUp, Loader2, Plus, Settings2, Sparkles, Trash2 } from "lucide-react";
import { Notice, PrimaryButton } from "@/features/tools/core/ui";
import { downloadFile, Workbench } from "@/features/tools/kit/ui";
import { AiAssist } from "../ai-kit/AiAssist";
import { openAiSettings, useAiSettings } from "../ai-kit/settings";
import { projectSpeech } from "./ai/speech";
import { STT_RATE, sttRoute, transcribeSamples } from "./ai/transcribe";
import { buildCues, parseSubtitles, toSrt, toVtt } from "./engine/captions";
import { frameLayers } from "./engine/compose";
import type { CaptionCue, TextStyle } from "./engine/model";
import { DEFAULT_CAPTION_STYLE, uid } from "./engine/model";
import type { Container, Quality } from "./engine/plan";
import { captionProject, mergeProject } from "./engine/quick";
import { ensureFont } from "./media/fonts";
import { renderLayers } from "./media/render";
import { JobView, Pills, SectionLabel, Slider, TimeInput, useJob, useObjectUrl } from "./ui/common";
import { captionAiActions } from "./ui/editor/ai-actions";
import { renderProject } from "./ui/tools/run";
import { EditorLink, LimitsNote, OutputPicker, ToolColumns, useProbedFile, VideoSource } from "./ui/tools/shell";

const STYLES: { id: string; label: string; style: TextStyle }[] = [
  { id: "box", label: "Box", style: DEFAULT_CAPTION_STYLE },
  { id: "outline", label: "Outline", style: { ...DEFAULT_CAPTION_STYLE, boxOpacity: 0, stroke: 0.14, weight: 800 } },
  { id: "yellow", label: "Yellow", style: { ...DEFAULT_CAPTION_STYLE, boxOpacity: 0, stroke: 0.12, color: "#ffd400", weight: 800 } },
  { id: "bold", label: "Big & bold", style: { ...DEFAULT_CAPTION_STYLE, boxOpacity: 0, stroke: 0.16, weight: 400, size: 0.075, uppercase: true, font: "lib:anton" } },
];

type Source = "file" | "ai" | "type";
type Status = { kind: "idle" } | { kind: "busy"; text: string } | { kind: "error"; text: string } | { kind: "done"; text: string };

export default function AddSubtitlesToVideo() {
  const src = useProbedFile();
  const [cues, setCues] = useState<CaptionCue[]>([]);
  const [source, setSource] = useState<Source>("file");
  const [styleId, setStyleId] = useState("box");
  const [size, setSize] = useState(DEFAULT_CAPTION_STYLE.size);
  const [y, setY] = useState(0.86);
  const [lang, setLang] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [t, setT] = useState(0);
  const [container, setContainer] = useState<Container>("mp4");
  const [quality, setQuality] = useState<Quality>("high");
  const job = useJob();
  const settings = useAiSettings();
  const route = useMemo(() => sttRoute(settings), [settings]);
  const abort = useRef<AbortController | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const overlay = useRef<HTMLCanvasElement>(null);
  const p = src.probed;
  const a = p?.asset;
  const url = useObjectUrl(p?.file);
  const base = STYLES.find((s) => s.id === styleId)?.style ?? DEFAULT_CAPTION_STYLE;
  const style = useMemo(() => ({ ...base, size }), [base, size]);
  const project = useMemo(() => (a ? captionProject(a, cues, { style, y, burnIn: true }) : null), [a, cues, style, y]);

  useEffect(() => () => abort.current?.abort(), []);
  useEffect(() => {
    void ensureFont(style.font);
  }, [style.font]);

  // Captions drawn over the preview with the same renderer as the export.
  useEffect(() => {
    const c = overlay.current;
    if (!c || !project) return;
    const W = 960;
    const H = Math.round((W * project.canvas.height) / project.canvas.width);
    if (c.width !== W) c.width = W;
    if (c.height !== H) c.height = H;
    const ctx = c.getContext("2d")!;
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      const layers = frameLayers(project, t, { captions: true }).filter((l) => l.kind === "text");
      renderLayers(ctx, layers, { width: W, height: H, background: "rgba(0,0,0,0)", picture: () => null, color: null });
    };
    draw();
    void ensureFont(style.font).then(draw);
  }, [project, t, style.font]);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    let raf = 0;
    const tick = () => {
      setT(v.currentTime);
      if (!v.paused) raf = requestAnimationFrame(tick);
    };
    const start = () => (raf = requestAnimationFrame(tick));
    v.addEventListener("play", start);
    v.addEventListener("seeked", tick);
    return () => {
      cancelAnimationFrame(raf);
      v.removeEventListener("play", start);
      v.removeEventListener("seeked", tick);
    };
  }, [url]);

  const transcribe = async () => {
    if (!p || !a || route.kind === "none") return;
    abort.current?.abort();
    const ctrl = new AbortController();
    abort.current = ctrl;
    try {
      setStatus({ kind: "busy", text: "Preparing the sound…" });
      const samples = await projectSpeech(mergeProject([a]), new Map([[a.id, p.file]]), ctrl.signal, (text) => setStatus({ kind: "busy", text }));
      if (!samples) throw new Error("This video has no sound to transcribe.");
      const r = await transcribeSamples(samples, route, {
        language: lang || undefined,
        signal: ctrl.signal,
        onProgress: (d, total) => setStatus({ kind: "busy", text: total > 1 ? `Sending piece ${Math.min(d + 1, total)} of ${total} to ${route.name}…` : `Waiting for ${route.name}…` }),
      });
      const next = buildCues(r.segments);
      if (!next.length) throw new Error(`${route.name} found no speech in this video.`);
      setCues(next);
      setStatus({ kind: "done", text: `${next.length} captions from ${route.name}. Read them through: speech recognition gets names and quiet words wrong.` });
    } catch (e) {
      if (ctrl.signal.aborted) setStatus({ kind: "idle" });
      else setStatus({ kind: "error", text: e instanceof Error ? e.message : String(e) });
    }
  };
  const importFile = async (f: File) => {
    const next = parseSubtitles(await f.text());
    if (!next.length) return setStatus({ kind: "error", text: `${f.name} has no captions this page can read. Use an SRT or WebVTT file.` });
    setCues(next);
    setStatus({ kind: "done", text: `Imported ${next.length} captions from ${f.name}.` });
  };
  const setCue = (id: string, patch: Partial<CaptionCue>) => {
    setCues((list) => list.map((c) => (c.id === id ? { ...c, ...patch } : c)));
    job.reset();
  };
  const addCue = () => {
    const start = Math.round(t * 10) / 10;
    setCues((list) => [...list, { id: uid("q"), start, end: Math.min(a?.duration ?? start + 2, start + 2), text: "New caption" }].sort((x, z) => x.start - z.start));
  };
  const aiActions = captionAiActions(
    () => cues,
    (lines) => setCues((list) => list.map((c, i) => ({ ...c, text: lines[i] ?? c.text })))
  );
  const baseName = (a?.name ?? "captions").replace(/\.[^.]+$/, "");
  const wavMb = a ? (a.duration * STT_RATE * 2) / 1024 / 1024 : 0;

  const run = () => {
    if (!p || !a || !project) return;
    void job.run((signal, progress) => renderProject({ ...project, name: baseName }, new Map([[a.id, p.file]]), { container, quality, withSound: a.hasAudio, suffix: "subtitled", captions: true, before: a.size }, progress, signal));
  };

  return (
    <Workbench>
      <ToolColumns
        main={
          <>
            <VideoSource src={src} />
            {a && url && (
              <div className="rounded-xl border-2 border-ink bg-neutral-900 p-2">
                <div className="relative mx-auto" style={{ aspectRatio: `${a.width} / ${a.height}`, width: `min(100%, calc(56vh * ${a.width / a.height}))` }}>
                  <video ref={video} src={url} controls playsInline className="absolute inset-0 h-full w-full" aria-label="Video preview" />
                  <canvas ref={overlay} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />
                </div>
              </div>
            )}
            {a && (
              <div className="space-y-2 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
                <SectionLabel
                  action={
                    <button type="button" onClick={addCue} className="inline-flex items-center gap-1 rounded-full border-2 border-ink px-2 py-0.5 text-[11px] font-bold text-ink hover:bg-lilac-soft">
                      <Plus size={12} aria-hidden="true" /> Caption at playhead
                    </button>
                  }
                >
                  Captions ({cues.length})
                </SectionLabel>
                {cues.length > 0 && (
                  <div className="flex items-center gap-2">
                    <AiAssist actions={aiActions} title="AI for these captions" label="AI" />
                    <span className="text-[11px] text-ink-muted">Fix spelling and punctuation, or get a title and description. Sends the caption text only.</span>
                  </div>
                )}
                {!cues.length && <p className="text-xs text-ink-muted">No captions yet. Import a subtitle file, generate them with AI, or add them one by one.</p>}
                <ul className="max-h-[340px] space-y-1.5 overflow-y-auto pr-1">
                  {cues.map((c) => (
                    <li key={c.id} className={`flex flex-wrap items-start gap-1.5 rounded-lg border-2 p-1.5 ${t >= c.start && t < c.end ? "border-violet bg-lilac-soft" : "border-ink/10"}`}>
                      <div className="flex flex-col gap-1">
                        <TimeInput label="Caption start" value={c.start} onChange={(v) => setCue(c.id, { start: v })} />
                        <TimeInput label="Caption end" value={c.end} onChange={(v) => setCue(c.id, { end: v })} />
                      </div>
                      <textarea value={c.text} onChange={(e) => setCue(c.id, { text: e.target.value })} onFocus={() => video.current && (video.current.currentTime = c.start + 0.01)} rows={2} aria-label="Caption text" className="min-w-[160px] flex-1 resize-y rounded-lg border-2 border-ink/20 bg-white px-2 py-1 text-xs text-ink focus:border-ink focus:outline-none" />
                      <button type="button" aria-label="Delete caption" onClick={() => setCues((l) => l.filter((x) => x.id !== c.id))} className="rounded-md p-1 text-ink-soft hover:bg-coral-soft hover:text-ink">
                        <Trash2 size={13} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        }
        side={
          a ? (
            <>
              <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
                <SectionLabel>Get captions</SectionLabel>
                <Pills
                  label="Captions from"
                  value={source}
                  onChange={setSource}
                  size="xs"
                  options={[
                    { value: "file", label: "SRT / VTT file" },
                    { value: "ai", label: "AI from speech" },
                    { value: "type", label: "Type them" },
                  ]}
                />
                {source === "file" && (
                  <>
                    <input ref={fileInput} type="file" accept=".srt,.vtt,text/vtt,application/x-subrip" className="hidden" onChange={(e) => e.target.files?.[0] && void importFile(e.target.files[0])} />
                    <button type="button" onClick={() => fileInput.current?.click()} className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border-2 border-ink bg-white px-3 py-2 text-xs font-bold text-ink hover:bg-lilac-soft">
                      <FileUp size={14} aria-hidden="true" /> Open SRT or VTT
                    </button>
                  </>
                )}
                {source === "ai" &&
                  (route.kind === "none" ? (
                    <div className="space-y-2 rounded-lg bg-lilac-soft p-2">
                      <p className="text-[11.5px] leading-snug text-ink">{route.reason}</p>
                      <button type="button" onClick={openAiSettings} className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-white px-3 py-1 text-xs font-bold text-ink">
                        <Settings2 size={12} aria-hidden="true" /> Open AI settings
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2 rounded-lg bg-lilac-soft p-2">
                      <p className="text-[11.5px] leading-snug text-ink">
                        Uses your own key. When you click, only the sound (not the picture) goes from this browser straight to <strong>{route.name}</strong> as 16 kHz mono WAV, about {wavMb < 1 ? wavMb.toFixed(1) : Math.round(wavMb)} MB.
                      </p>
                      <label className="block text-[11px] font-bold text-ink-soft">
                        Language code (optional)
                        <input value={lang} onChange={(e) => setLang(e.target.value.trim().toLowerCase())} placeholder="en, hi, es… or leave empty" className="mt-1 w-full rounded-lg border-2 border-ink bg-white px-2 py-1 text-xs text-ink" />
                      </label>
                      {status.kind === "busy" ? (
                        <button type="button" onClick={() => abort.current?.abort()} className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border-2 border-ink bg-white px-3 py-2 text-xs font-bold text-ink">
                          <Loader2 size={13} className="animate-spin" aria-hidden="true" /> Stop
                        </button>
                      ) : (
                        <button type="button" onClick={() => void transcribe()} className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border-2 border-ink bg-violet px-3 py-2 text-xs font-bold text-white">
                          <Sparkles size={13} aria-hidden="true" /> Transcribe with {route.name}
                        </button>
                      )}
                    </div>
                  ))}
                {source === "type" && <p className="text-[11.5px] text-ink-muted">Pause the video where a line starts and press “Caption at playhead”, then type it.</p>}
                {status.kind === "busy" && <p className="text-[11px] text-ink-soft" aria-live="polite">{status.text}</p>}
                {status.kind === "error" && <Notice tone="error">{status.text}</Notice>}
                {status.kind === "done" && <p className="text-[11px] text-ink-soft" aria-live="polite">{status.text}</p>}
              </div>

              {cues.length > 0 && (
                <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
                  <SectionLabel>Look</SectionLabel>
                  <Pills label="Caption style" value={styleId} onChange={setStyleId} size="xs" options={STYLES.map((s) => ({ value: s.id, label: s.label }))} />
                  <Slider label="Text size" value={size} min={0.03} max={0.1} step={0.005} format={(v) => `${Math.round(v * 1000) / 10}%`} onChange={setSize} />
                  <Slider label="Height on screen" value={y} min={0.1} max={0.95} step={0.01} format={(v) => `${Math.round(v * 100)}%`} onChange={setY} />
                  <SectionLabel>Save</SectionLabel>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => downloadFile(toSrt(cues), `${baseName}.srt`, "application/x-subrip")} className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border-2 border-ink bg-white px-2 py-1.5 text-xs font-bold text-ink hover:bg-lilac-soft">
                      <Download size={13} aria-hidden="true" /> SRT
                    </button>
                    <button type="button" onClick={() => downloadFile(toVtt(cues), `${baseName}.vtt`, "text/vtt")} className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border-2 border-ink bg-white px-2 py-1.5 text-xs font-bold text-ink hover:bg-lilac-soft">
                      <Download size={13} aria-hidden="true" /> VTT
                    </button>
                  </div>
                  <p className="text-[11px] text-ink-muted">A subtitle file is instant and can be switched off by viewers (upload it next to the video on YouTube). Burning in draws the captions into the picture, for Reels, Shorts and TikTok.</p>
                  <OutputPicker container={container} onContainer={setContainer} quality={quality} onQuality={setQuality} />
                  <PrimaryButton onClick={run} disabled={job.busy}>
                    <CaptionsIcon size={16} aria-hidden="true" /> Burn captions into video
                  </PrimaryButton>
                </div>
              )}
              <JobView state={job.state} onCancel={job.cancel} onReset={job.reset} />
              <LimitsNote extra="Burning in re-encodes the video." />
              <EditorLink>More caption styles and AI chapters? Open the Video Editor</EditorLink>
            </>
          ) : (
            <LimitsNote />
          )
        }
      />
    </Workbench>
  );
}
