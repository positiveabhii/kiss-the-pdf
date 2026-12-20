"use client";

import { useMemo, useRef, useState } from "react";
import { Download, FileUp, Loader2, Plus, Settings2, Sparkles, Trash2 } from "lucide-react";
import { Checkbox, Notice } from "@/features/tools/core/ui";
import { downloadFile } from "@/features/tools/kit/ui";
import { AiAssist } from "../../../ai-kit/AiAssist";
import { openAiSettings, useAiSettings } from "../../../ai-kit/settings";
import { buildCues, parseSubtitles, toSrt, toVtt } from "../../engine/captions";
import type { CaptionCue, Captions, Project } from "../../engine/model";
import { addMarker, uid } from "../../engine/model";
import { formatTime } from "../../engine/time";
import { projectSpeech } from "../../ai/speech";
import { STT_RATE, sttRoute, transcribeSamples } from "../../ai/transcribe";
import { chapterLine, polishCaptions, suggestChapters, suggestMeta } from "../../ai/video-ai";
import { CopyButton } from "@/features/tools/kit/ui";
import { SectionLabel, Slider, TimeInput } from "../common";
import { TextStyleFields } from "./Inspector";
import type { Editor } from "./useEditor";

const LANGS = [
  ["", "Detect automatically"],
  ["en", "English"],
  ["hi", "Hindi"],
  ["es", "Spanish"],
  ["fr", "French"],
  ["de", "German"],
  ["pt", "Portuguese"],
  ["it", "Italian"],
  ["ja", "Japanese"],
  ["ko", "Korean"],
  ["zh", "Chinese"],
  ["ar", "Arabic"],
  ["bn", "Bengali"],
  ["ta", "Tamil"],
  ["te", "Telugu"],
  ["mr", "Marathi"],
  ["ur", "Urdu"],
  ["ru", "Russian"],
  ["tr", "Turkish"],
  ["id", "Indonesian"],
] as const;

/** Captions: generate with AI from speech, import SRT/VTT, edit, style, burn in and export. */
export function CaptionsPanel({ ed, time }: { ed: Editor; time: number }) {
  const caps = ed.project.captions;
  const settings = useAiSettings();
  const route = useMemo(() => sttRoute(settings), [settings]);
  const [lang, setLang] = useState("");
  const [withAudioTracks, setWithAudioTracks] = useState(false);
  const [state, setState] = useState<{ kind: "idle" } | { kind: "busy"; text: string } | { kind: "error"; text: string } | { kind: "done"; text: string }>({ kind: "idle" });
  const abort = useRef<AbortController | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const setCaps = (patch: Partial<Captions>, key?: string) => ed.update((p) => ({ ...p, captions: { ...p.captions, ...patch } }), key);
  const setCue = (id: string, patch: Partial<CaptionCue>) => setCaps({ cues: caps.cues.map((c) => (c.id === id ? { ...c, ...patch } : c)) }, `cue:${id}`);
  const audioMinutes = ed.duration / 60;
  const wavMb = (ed.duration * STT_RATE * 2) / 1024 / 1024;

  const run = async () => {
    if (route.kind === "none") return;
    abort.current?.abort();
    const ctrl = new AbortController();
    abort.current = ctrl;
    try {
      setState({ kind: "busy", text: "Preparing the sound…" });
      const source: Project = withAudioTracks ? ed.project : { ...ed.project, clips: ed.project.clips.filter((c) => ed.project.tracks.find((t) => t.id === c.trackId)?.kind !== "audio") };
      const samples = await projectSpeech(source, ed.files, ctrl.signal, (text) => setState({ kind: "busy", text }));
      if (!samples) throw new Error(withAudioTracks ? "The project has no sound to transcribe." : "The video clips have no sound. To caption a voice-over on an audio track, tick Include audio tracks.");
      const r = await transcribeSamples(samples, route, {
        language: lang || undefined,
        signal: ctrl.signal,
        onProgress: (d, t) => setState({ kind: "busy", text: t > 1 ? `Sending piece ${Math.min(d + 1, t)} of ${t} to ${route.name}…` : `Waiting for ${route.name}…` }),
      });
      const cues = buildCues(r.segments);
      if (!cues.length) throw new Error(`${route.name} found no speech in this sound.`);
      setCaps({ cues, language: r.language ?? (lang || undefined) });
      setState({ kind: "done", text: `${cues.length} captions from ${route.name}${r.language ? ` (${r.language})` : ""}. Check them below: speech recognition makes mistakes, especially with names.` });
    } catch (e) {
      if (ctrl.signal.aborted) setState({ kind: "idle" });
      else setState({ kind: "error", text: e instanceof Error ? e.message : String(e) });
    }
  };

  const importFile = async (f: File) => {
    const cues = parseSubtitles(await f.text());
    if (!cues.length) {
      setState({ kind: "error", text: `${f.name} has no captions this page can read. Use an SRT or WebVTT file.` });
      return;
    }
    setCaps({ cues });
    setState({ kind: "done", text: `Imported ${cues.length} captions from ${f.name}.` });
  };

  const base = (ed.project.name || "captions").replace(/[\\/:*?"<>|]+/g, "-");
  const aiActions = [
    suggestMeta(() => ed.latest().captions.cues, (r) => (
      <div className="space-y-2 text-xs text-ink">
        <p className="font-bold">Titles</p>
        <ul className="list-disc space-y-0.5 pl-4">{r.titles.map((t) => <li key={t}>{t}</li>)}</ul>
        <p className="font-bold">Description</p>
        <p className="whitespace-pre-wrap">{r.description}</p>
        <p className="font-bold">Tags</p>
        <p>{r.tags.join(", ")}</p>
        <CopyButton text={`${r.titles[0]}\n\n${r.description}\n\n${r.tags.join(", ")}`} label="Copy all" />
      </div>
    )),
    suggestChapters(
      () => ed.latest().captions.cues,
      () => ed.duration,
      (chapters) => ed.update((p) => chapters.reduce<Project>((acc, c) => addMarker(acc, c.time, c.title), { ...p, markers: [] })),
      (r) => (
        <div className="space-y-2">
          <pre className="whitespace-pre-wrap rounded-md bg-cream p-2 font-mono text-[11.5px] text-ink">{r.map(chapterLine).join("\n")}</pre>
          <CopyButton text={r.map(chapterLine).join("\n")} label="Copy for YouTube" />
        </div>
      )
    ),
    polishCaptions(() => ed.latest().captions.cues, (lines) => ed.update((p) => ({ ...p, captions: { ...p.captions, cues: p.captions.cues.map((c, i) => ({ ...c, text: lines[i] ?? c.text })) } }))),
  ];

  return (
    <div className="space-y-3">
      <div className="space-y-2 rounded-lg border-2 border-ink bg-lilac-soft p-2.5">
        <SectionLabel>Auto-captions from speech</SectionLabel>
        {route.kind === "none" ? (
          <>
            <p className="text-[11.5px] leading-snug text-ink">{route.reason}</p>
            <button type="button" onClick={openAiSettings} className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-white px-3 py-1 text-xs font-bold text-ink">
              <Settings2 size={12} aria-hidden="true" /> Open AI settings
            </button>
          </>
        ) : (
          <>
            <p className="text-[11.5px] leading-snug text-ink">
              Optional and uses your own key. When you click, the sound of the video (not the picture) goes from this browser straight to <strong>{route.name}</strong> as 16 kHz mono WAV, about {wavMb < 1 ? wavMb.toFixed(1) : Math.round(wavMb)} MB for {audioMinutes < 1 ? `${Math.round(ed.duration)} s` : `${Math.round(audioMinutes)} min`}. Nothing else is sent.
            </p>
            <label className="block text-[11px] font-bold text-ink-soft">
              Language
              <select value={lang} onChange={(e) => setLang(e.target.value)} className="mt-1 w-full rounded-lg border-2 border-ink bg-white px-2 py-1 text-xs text-ink">
                {LANGS.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
            <Checkbox id="cap-audio-tracks" label="Include audio tracks (voice-over)" checked={withAudioTracks} onChange={setWithAudioTracks} />
            {state.kind === "busy" ? (
              <div className="flex items-center gap-2">
                <p className="flex flex-1 items-center gap-1.5 text-xs text-ink">
                  <Loader2 size={13} className="animate-spin" aria-hidden="true" /> {state.text}
                </p>
                <button type="button" onClick={() => abort.current?.abort()} className="rounded-full border-2 border-ink bg-white px-2.5 py-0.5 text-xs font-bold">
                  Stop
                </button>
              </div>
            ) : (
              <button type="button" disabled={!ed.duration} onClick={() => void run()} className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-violet px-3 py-1.5 text-xs font-bold text-white disabled:opacity-40">
                <Sparkles size={13} aria-hidden="true" /> {caps.cues.length ? "Make captions again" : "Make captions"}
              </button>
            )}
          </>
        )}
      </div>
      {state.kind === "error" && <Notice tone="error">{state.text}</Notice>}
      {state.kind === "done" && <Notice>{state.text}</Notice>}

      <div className="flex flex-wrap gap-1.5">
        <button type="button" onClick={() => fileInput.current?.click()} className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink">
          <FileUp size={12} aria-hidden="true" /> Import SRT / VTT
        </button>
        <button
          type="button"
          onClick={() => setCaps({ cues: [...caps.cues, { id: uid("q"), start: time, end: time + 2, text: "New caption" }].sort((a, b) => a.start - b.start) })}
          className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink"
        >
          <Plus size={12} aria-hidden="true" /> Add at playhead
        </button>
        <input ref={fileInput} type="file" accept=".srt,.vtt,text/vtt,application/x-subrip" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void importFile(f); e.target.value = ""; }} />
      </div>

      {caps.cues.length > 0 && (
        <>
          <div className="flex flex-wrap items-center gap-1.5">
            <button type="button" onClick={() => downloadFile(toSrt(caps.cues), `${base}.srt`, "application/x-subrip;charset=utf-8")} className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink">
              <Download size={12} aria-hidden="true" /> SRT
            </button>
            <button type="button" onClick={() => downloadFile(toVtt(caps.cues), `${base}.vtt`, "text/vtt;charset=utf-8")} className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink">
              <Download size={12} aria-hidden="true" /> VTT
            </button>
            <AiAssist actions={aiActions} title="AI for this video" label="AI" />
            <button type="button" onClick={() => setCaps({ cues: [] })} className="ml-auto text-[11px] font-bold text-ink-soft underline-offset-2 hover:underline">
              Clear all
            </button>
          </div>
          <Checkbox id="cap-burn" label="Burn captions into the exported video" checked={caps.burnIn} onChange={(v) => setCaps({ burnIn: v })} />
          <ol className="max-h-[260px] space-y-1.5 overflow-y-auto pr-1 kp-scroll" aria-label="Captions">
            {caps.cues.map((c, i) => {
              const now = time >= c.start && time < c.end;
              return (
                <li key={c.id} className={`space-y-1 rounded-lg border-2 p-1.5 ${now ? "border-violet bg-lilac-soft" : "border-ink/15 bg-white"}`}>
                  <div className="flex items-center gap-1">
                    <span className="w-5 font-mono text-[10px] text-ink-muted">{i + 1}</span>
                    <TimeInput label={`Caption ${i + 1} start`} value={c.start} max={c.end} onChange={(v) => setCue(c.id, { start: v })} />
                    <span className="text-ink-muted" aria-hidden="true">→</span>
                    <TimeInput label={`Caption ${i + 1} end`} value={c.end} min={c.start} onChange={(v) => setCue(c.id, { end: v })} />
                    <button type="button" onClick={() => setCaps({ cues: caps.cues.filter((x) => x.id !== c.id) })} className="ml-auto rounded p-1 text-ink-soft hover:bg-coral-soft" aria-label={`Delete caption ${i + 1}`}>
                      <Trash2 size={12} />
                    </button>
                  </div>
                  <textarea
                    aria-label={`Caption ${i + 1} text`}
                    value={c.text}
                    rows={2}
                    onChange={(e) => setCue(c.id, { text: e.target.value })}
                    className="w-full resize-y rounded-md border-2 border-ink/20 bg-white px-1.5 py-1 text-xs text-ink focus:border-ink focus:outline-none"
                  />
                </li>
              );
            })}
          </ol>
          <details className="rounded-lg border-2 border-ink/15 bg-white p-2">
            <summary className="cursor-pointer text-xs font-bold text-ink">Caption style</summary>
            <div className="mt-2 space-y-3">
              <Slider label="Height on screen" value={caps.y} min={0.1} max={0.95} step={0.01} format={(v) => `${Math.round(v * 100)}%`} onChange={(v) => setCaps({ y: v }, "cap-y")} />
              <TextStyleFields compact style={caps.style} onChange={(s, key) => setCaps({ style: { ...caps.style, ...s } }, `cap-${key}`)} />
            </div>
          </details>
          <p className="text-[11px] text-ink-muted">Shown {formatTime(caps.cues[0].start)} to {formatTime(caps.cues[caps.cues.length - 1].end)}.</p>
        </>
      )}
    </div>
  );
}
