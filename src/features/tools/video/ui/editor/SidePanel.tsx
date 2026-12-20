"use client";

import { useEffect, useRef, useState } from "react";
import { AudioLines, Captions, Film, Image as ImageIcon, Layers, Loader2, Music, Pause, Play, Plus, Trash2, Type, Upload } from "lucide-react";
import { cn } from "@/lib/utils";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Notice } from "@/features/tools/core/ui";
import { bytes } from "@/features/tools/kit/format";
import type { MediaAsset, TextStyle } from "../../engine/model";
import { addClip, addTextClip, DEFAULT_TEXT_STYLE, projectDuration } from "../../engine/model";
import { formatTime } from "../../engine/time";
import { MEDIA_ACCEPT } from "../../media/probe";
import { STOCK_SOUNDS, stockSoundFile } from "../../media/sounds";
import { SectionLabel } from "../common";
import { CaptionsPanel } from "./CaptionsPanel";
import type { Editor } from "./useEditor";

export type SideTab = "media" | "text" | "audio" | "captions";

const KIND_ICON = { video: Film, image: ImageIcon, audio: AudioLines } as const;

function MediaTab({ ed, time }: { ed: Editor; time: number }) {
  const relinkInput = useRef<HTMLInputElement>(null);
  const [relinkId, setRelinkId] = useState<string | null>(null);
  const add = (a: MediaAsset, overlay = false) => {
    const r = addClip(ed.project, a, overlay ? { trackId: ed.project.tracks.find((t) => t.kind === "overlay")!.id, at: time } : { at: time });
    ed.apply(r.project);
    ed.setSelection(r.clip.id);
  };
  return (
    <div className="space-y-3">
      <FileDropZone
        compact={ed.project.assets.length > 0}
        multiple
        accept={MEDIA_ACCEPT}
        title={ed.project.assets.length ? "Add more files" : "Import video, pictures or music"}
        subtitle={ed.project.assets.length ? undefined : "or drop them here"}
        formatsLabel="MP4, MOV, WebM, MKV · JPG, PNG, WebP · MP3, WAV, M4A · Stays on this device"
        onFiles={(f) => void ed.importFiles(f)}
        onRejected={() => undefined}
      />
      {ed.importing.map((n) => (
        <p key={n} className="flex items-center gap-1.5 text-xs text-ink-soft">
          <Loader2 size={12} className="animate-spin" aria-hidden="true" /> Opening {n}…
        </p>
      ))}
      {ed.errors.map((e, i) => (
        <Notice key={i} tone="error">
          {e}{" "}
          <button type="button" className="font-bold underline" onClick={() => ed.dismissError(i)}>
            Dismiss
          </button>
        </Notice>
      ))}
      {ed.storageNote && <Notice tone="warning">{ed.storageNote}</Notice>}
      <ul className="space-y-1.5" aria-label="Media in this project">
        {ed.project.assets.map((a) => {
          const Icon = KIND_ICON[a.kind];
          const x = ed.extras[a.id];
          const missing = ed.missing.has(a.id);
          return (
            <li key={a.id} className={cn("flex items-center gap-2 rounded-lg border-2 border-ink/15 bg-white p-1.5", missing && "border-coral bg-coral-soft")}>
              <div className="flex h-10 w-14 shrink-0 items-center justify-center overflow-hidden rounded-md bg-neutral-900 text-white">
                {x?.thumb ? (
                  // eslint-disable-next-line @next/next/no-img-element -- local thumbnail
                  <img src={x.thumb} alt="" className="h-full w-full object-cover" />
                ) : (
                  <Icon size={16} aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-bold text-ink" title={a.name}>
                  {a.name}
                </p>
                <p className="truncate font-mono text-[10.5px] text-ink-muted">
                  {missing ? "File missing: add it again" : a.kind === "image" ? `${a.width}×${a.height}` : `${formatTime(a.duration, 1)}${a.kind === "video" ? ` · ${a.width}×${a.height}` : ""} · ${bytes(a.size)}`}
                </p>
                {x?.note && <p className="text-[10.5px] text-ink-soft">{x.note}</p>}
              </div>
              {missing ? (
                <button type="button" onClick={() => { setRelinkId(a.id); relinkInput.current?.click(); }} className="rounded-md border-2 border-ink bg-white px-2 py-1 text-[11px] font-bold text-ink" aria-label={`Find ${a.name} again`}>
                  <Upload size={12} aria-hidden="true" />
                </button>
              ) : (
                <>
                  <button type="button" onClick={() => add(a)} className="rounded-md p-1 text-ink hover:bg-lilac-soft" aria-label={`Add ${a.name} at the playhead`} title={a.kind === "audio" ? "Add to an audio track at the playhead" : "Add to the end of the video track"}>
                    <Plus size={15} aria-hidden="true" />
                  </button>
                  {a.kind !== "audio" && (
                    <button type="button" onClick={() => add(a, true)} className="rounded-md p-1 text-ink hover:bg-lilac-soft" aria-label={`Add ${a.name} as an overlay`} title="Add as an overlay at the playhead (logo, picture-in-picture)">
                      <Layers size={15} aria-hidden="true" />
                    </button>
                  )}
                </>
              )}
              <button type="button" onClick={() => ed.deleteAsset(a.id)} className="rounded-md p-1 text-ink-soft hover:bg-coral-soft hover:text-ink" aria-label={`Remove ${a.name} and its clips`}>
                <Trash2 size={14} aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>
      <input
        ref={relinkInput}
        type="file"
        hidden
        accept={MEDIA_ACCEPT}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f && relinkId) void ed.relink(relinkId, f);
          e.target.value = "";
        }}
      />
    </div>
  );
}

interface TextPreset {
  id: string;
  label: string;
  text: string;
  style: Partial<TextStyle>;
  y: number;
  duration?: number;
}

const TEXT_PRESETS: TextPreset[] = [
  { id: "title", label: "Title", text: "Your title", style: { font: "lib:montserrat", weight: 800, size: 0.1 }, y: 0.5 },
  { id: "subtitle", label: "Subtitle", text: "A short subtitle", style: { font: "lib:inter", weight: 600, size: 0.055 }, y: 0.62 },
  { id: "lower", label: "Lower third", text: "Name Surname\nRole or place", style: { font: "lib:inter", weight: 700, size: 0.045, align: "left", boxColor: "#15112e", boxOpacity: 0.75, shadow: false, animation: "slide-up" }, y: 0.82 },
  { id: "bold", label: "Bold caption", text: "THIS CHANGED EVERYTHING", style: { font: "lib:anton", weight: 400, size: 0.09, stroke: 0.06, strokeColor: "#000000", uppercase: true, animation: "pop" }, y: 0.7 },
  { id: "quote", label: "Quote", text: "“Make it simple, but significant.”", style: { font: "lib:playfair-display", weight: 700, italic: true, size: 0.065 }, y: 0.5 },
  { id: "cta", label: "Call to action", text: "Subscribe for more", style: { font: "lib:outfit", weight: 800, size: 0.055, boxColor: "#5b3df5", boxOpacity: 1, shadow: false, animation: "pop" }, y: 0.86 },
  { id: "type", label: "Typewriter", text: "Typing it out…", style: { font: "lib:geist-mono", weight: 600, size: 0.06, animation: "typewriter" }, y: 0.5 },
  { id: "end", label: "End card", text: "Thanks for watching", style: { font: "lib:bricolage-grotesque", weight: 800, size: 0.085 }, y: 0.45, duration: 4 },
];

function TextTab({ ed, time }: { ed: Editor; time: number }) {
  return (
    <div className="space-y-2">
      <SectionLabel>Add text at the playhead</SectionLabel>
      <div className="grid grid-cols-2 gap-1.5">
        {TEXT_PRESETS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              const r = addTextClip(ed.project, t.text, time, { style: { ...DEFAULT_TEXT_STYLE, ...t.style }, y: t.y, duration: t.duration ?? 4 });
              ed.apply(r.project);
              ed.setSelection(r.clip.id);
            }}
            className="flex h-16 flex-col items-start justify-between rounded-lg border-2 border-ink/15 bg-white p-2 text-left hover:border-ink"
          >
            <Type size={14} className="text-ink-soft" aria-hidden="true" />
            <span className="text-[12px] font-bold text-ink">{t.label}</span>
          </button>
        ))}
      </div>
      <p className="text-[11.5px] text-ink-muted">Fonts come from the site&apos;s open-licence font library and are drawn into the video, so they look the same everywhere.</p>
    </div>
  );
}

function AudioTab({ ed, time }: { ed: Editor; time: number }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  useEffect(() => () => audio.current?.pause(), []);
  const preview = async (id: string) => {
    if (playing === id) {
      audio.current?.pause();
      setPlaying(null);
      return;
    }
    setBusy(id);
    try {
      const f = await stockSoundFile(id);
      audio.current?.pause();
      const url = URL.createObjectURL(f);
      const a = new Audio(url);
      a.onended = () => {
        setPlaying(null);
        URL.revokeObjectURL(url);
      };
      audio.current = a;
      await a.play();
      setPlaying(id);
    } finally {
      setBusy(null);
    }
  };
  return <StockList busy={busy} playing={playing} onPreview={preview} ed={ed} time={time} setBusy={setBusy} />;
}

function StockList({ busy, playing, onPreview, ed, time, setBusy }: { busy: string | null; playing: string | null; onPreview: (id: string) => void; ed: Editor; time: number; setBusy: (id: string | null) => void }) {
  const add = async (id: string) => {
    setBusy(id);
    try {
      const s = STOCK_SOUNDS.find((x) => x.id === id)!;
      const f = await stockSoundFile(id);
      if (s.kind === "music") {
        // Music goes under the whole edit: looped, at a background level, with a fade out.
        const total = Math.max(projectDuration(ed.latest()), 5);
        await ed.importFiles([f], { at: 0, clip: { loop: true, duration: total, volume: 0.35, fadeOut: Math.min(3, total / 4) }, select: true });
      } else await ed.importFiles([f], { at: time, select: true });
    } finally {
      setBusy(null);
    }
  };
  return (
    <div className="space-y-3">
      {(["music", "sfx"] as const).map((kind) => (
        <div key={kind} className="space-y-1.5">
          <SectionLabel>{kind === "music" ? "Music beds" : "Sound effects"}</SectionLabel>
          <ul className="space-y-1">
            {STOCK_SOUNDS.filter((s) => s.kind === kind).map((s) => (
              <li key={s.id} className="flex items-center gap-2 rounded-lg border-2 border-ink/15 bg-white p-1.5">
                <button type="button" onClick={() => onPreview(s.id)} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-mint text-ink" aria-label={`${playing === s.id ? "Stop" : "Play"} ${s.name}`}>
                  {busy === s.id ? <Loader2 size={13} className="animate-spin" /> : playing === s.id ? <Pause size={13} /> : <Play size={13} className="translate-x-px" />}
                </button>
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-bold text-ink">
                    {s.name} <span className="font-mono text-[10px] font-normal text-ink-muted">{formatTime(s.duration, 1)}</span>
                  </p>
                  <p className="truncate text-[10.5px] text-ink-muted" title={s.description}>
                    {s.description}
                  </p>
                </div>
                <button type="button" onClick={() => void add(s.id)} className="rounded-md p-1 text-ink hover:bg-lilac-soft" aria-label={`Add ${s.name} ${kind === "music" ? "under the whole video" : "at the playhead"}`} title={kind === "music" ? "Add under the whole video (loops)" : "Add at the playhead"}>
                  <Plus size={15} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <p className="text-[11.5px] leading-snug text-ink-muted">
        <Music size={12} className="mr-1 inline" aria-hidden="true" />
        These sounds are generated in your browser by this page, so they are original and free to use in any video, with no licence or credit needed. Import your own music from the Media tab.
      </p>
    </div>
  );
}

export function SidePanel({ ed, time, tab, onTab }: { ed: Editor; time: number; tab: SideTab; onTab: (t: SideTab) => void }) {
  const tabs: { id: SideTab; label: string; icon: typeof Film }[] = [
    { id: "media", label: "Media", icon: Film },
    { id: "text", label: "Text", icon: Type },
    { id: "audio", label: "Audio", icon: Music },
    { id: "captions", label: "Captions", icon: Captions },
  ];
  return (
    <div className="flex min-h-0 flex-col">
      <div role="tablist" aria-label="Add to the video" className="grid grid-cols-4 gap-1 border-b-2 border-ink/10 p-1.5">
        {tabs.map((t) => (
          <button
            key={t.id}
            id={`side-tab-${t.id}`}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            aria-controls={`side-panel-${t.id}`}
            onClick={() => onTab(t.id)}
            className={cn("flex flex-col items-center gap-0.5 rounded-lg px-1 py-1 text-[10.5px] font-bold", tab === t.id ? "bg-ink text-white" : "text-ink-soft hover:bg-lilac-soft hover:text-ink")}
          >
            <t.icon size={15} aria-hidden="true" />
            {t.label}
          </button>
        ))}
      </div>
      <div id={`side-panel-${tab}`} role="tabpanel" aria-labelledby={`side-tab-${tab}`} className="kp-scroll min-h-0 flex-1 overflow-y-auto p-2.5">
        {tab === "media" && <MediaTab ed={ed} time={time} />}
        {tab === "text" && <TextTab ed={ed} time={time} />}
        {tab === "audio" && <AudioTab ed={ed} time={time} />}
        {tab === "captions" && <CaptionsPanel ed={ed} time={time} />}
      </div>
    </div>
  );
}
