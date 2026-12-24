"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Download, FileUp, Headphones, ListVideo, Loader2, Plus, Search, Settings2, Sparkles, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { downloadFile } from "@/features/tools/kit/ui";
import { Notice } from "@/features/tools/core/ui";
import { AiAssist } from "../ai-kit/AiAssist";
import { openAiSettings, isAiConfigured, useAiSettings } from "../ai-kit/settings";
import { providerConfig } from "../ai-kit/models-store";
import { runAiAction } from "../ai-kit/core";
import { PROVIDERS } from "../ai-kit/provider-meta";
import { buildCues, toSrt, toVtt } from "../video/engine/captions";
import { sttRoute, transcribeSamples } from "../video/ai/transcribe";
import { suggestChapters } from "../video/ai/video-ai";
import { DEFAULT_FX, EQ_BANDS, EQ_PRESETS, type AudioFx } from "./audio-graph";
import { askAction, fileSpeech, LARGE_DECODE_BYTES, notesAction, summarizeAction } from "./ai";
import { formatTime, resolutionLabel } from "./logic";
import { Pills, Range, SectionTitle, Toggle, type Marker } from "./parts";
import { applyTranslation, batchCues, LANGUAGES, translateAction, type Cue } from "./translate";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";

export interface Item {
  id: string;
  file: File;
  url: string;
  name: string;
}

export interface Track {
  id: string;
  label: string;
  cues: Cue[];
}

export interface CaptionStyle {
  size: number;
  color: string;
  bg: number;
  /** Distance from the bottom, % of the player height. */
  bottom: number;
}

export interface Picture {
  fit: "contain" | "cover" | "fill";
  zoom: number;
  rotate: 0 | 90 | 180 | 270;
  mirror: boolean;
  brightness: number;
  contrast: number;
  saturation: number;
  hue: number;
  sharpen: number;
  ambient: boolean;
}

export const DEFAULT_PICTURE: Picture = { fit: "contain", zoom: 1, rotate: 0, mirror: false, brightness: 1, contrast: 1, saturation: 1, hue: 0, sharpen: 0, ambient: true };

const mb = (n: number) => (n >= 1e9 ? `${(n / 1e9).toFixed(2)} GB` : `${Math.max(0.1, n / 1e6).toFixed(1)} MB`);

const smallBtn = "inline-flex items-center justify-center gap-1 rounded-lg border-2 border-ink bg-white px-2.5 py-1.5 text-xs font-bold text-ink hover:bg-lilac-soft disabled:opacity-50";

export function PlaylistPanel({
  items,
  index,
  onPick,
  onRemove,
  onMove,
  onAdd,
  autoNext,
  setAutoNext,
}: {
  items: Item[];
  index: number;
  onPick: (i: number) => void;
  onRemove: (i: number) => void;
  onMove: (i: number, dir: -1 | 1) => void;
  onAdd: () => void;
  autoNext: boolean;
  setAutoNext: (v: boolean) => void;
}) {
  const t = useT();
  return (
    <div className="space-y-3">
      <ol className="space-y-1.5">
        {items.map((it, i) => (
          <li key={it.id} className={cn("flex items-center gap-1.5 rounded-lg border-2 border-ink px-2 py-1.5", i === index ? "bg-butter" : "bg-white")}>
            <button type="button" onClick={() => onPick(i)} className="min-w-0 flex-1 text-left" aria-current={i === index ? "true" : undefined}>
              <span className="block truncate text-[13px] font-bold text-ink">
                {i + 1}. {it.name}
              </span>
              <span className="block text-[11px] text-ink-muted">{mb(it.file.size)}</span>
            </button>
            <button type="button" aria-label={t("Move {name} up", { name: it.name })} disabled={i === 0} onClick={() => onMove(i, -1)} className="rounded p-1 text-ink hover:bg-ink/10 disabled:opacity-30">
              <ArrowUp size={14} />
            </button>
            <button type="button" aria-label={t("Move {name} down", { name: it.name })} disabled={i === items.length - 1} onClick={() => onMove(i, 1)} className="rounded p-1 text-ink hover:bg-ink/10 disabled:opacity-30">
              <ArrowDown size={14} />
            </button>
            <button type="button" aria-label={t("Remove {name}", { name: it.name })} onClick={() => onRemove(i)} className="rounded p-1 text-ink hover:bg-ink/10">
              <X size={14} />
            </button>
          </li>
        ))}
      </ol>
      <button type="button" onClick={onAdd} className={smallBtn}>
        <Plus size={13} aria-hidden="true" /> {t("Add videos")}
      </button>
      <Toggle label={msg("Play the next video automatically")} checked={autoNext} onChange={setAutoNext} />
    </div>
  );
}

export function CaptionsPanel({
  tracks,
  active,
  second,
  setActive,
  setSecond,
  onImport,
  onRemoveTrack,
  offset,
  setOffset,
  style,
  setStyle,
  time,
  onSeek,
  baseName,
  chapters,
}: {
  tracks: Track[];
  active: string | null;
  second: string | null;
  setActive: (id: string | null) => void;
  setSecond: (id: string | null) => void;
  onImport: () => void;
  onRemoveTrack: (id: string) => void;
  offset: number;
  setOffset: (v: number) => void;
  style: CaptionStyle;
  setStyle: (s: CaptionStyle) => void;
  time: number;
  onSeek: (t: number) => void;
  baseName: string;
  chapters: Marker[];
}) {
  const t = useT();
  const track = tracks.find((tr) => tr.id === active) ?? null;
  const [q, setQ] = useState("");
  const listRef = useRef<HTMLOListElement>(null);
  const at = time - offset;
  const shown = useMemo(() => {
    if (!track) return [];
    const needle = q.trim().toLowerCase();
    return needle ? track.cues.filter((c) => c.text.toLowerCase().includes(needle)) : track.cues;
  }, [track, q]);
  const current = track?.cues.find((c) => at >= c.start && at < c.end)?.id;

  useEffect(() => {
    if (!current || q) return;
    const el = listRef.current?.querySelector<HTMLElement>(`[data-cue="${CSS.escape(current)}"]`);
    const list = listRef.current;
    if (el && list) {
      const top = el.offsetTop - list.offsetTop - list.clientHeight / 3;
      list.scrollTo({ top, behavior: "smooth" });
    }
  }, [current, q]);

  const trackOptions = [{ value: "", label: msg("Off") }, ...tracks.map((tr) => ({ value: tr.id, label: tr.label }))];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={onImport} className={smallBtn}>
          <FileUp size={13} aria-hidden="true" /> {t("Load SRT / VTT")}
        </button>
        {track && (
          <>
            <button type="button" onClick={() => downloadFile(toSrt(track.cues), `${baseName}.srt`, "application/x-subrip")} className={smallBtn}>
              <Download size={13} aria-hidden="true" /> SRT
            </button>
            <button type="button" onClick={() => downloadFile(toVtt(track.cues), `${baseName}.vtt`, "text/vtt")} className={smallBtn}>
              <Download size={13} aria-hidden="true" /> VTT
            </button>
          </>
        )}
      </div>
      {tracks.length === 0 ? (
        <p className="text-[12.5px] leading-relaxed text-ink-soft">
          {t("No captions yet. Load an SRT or VTT file, drop one onto the player, or make captions from speech in the AI tab.")}
        </p>
      ) : (
        <>
          <div className="space-y-1.5">
            <SectionTitle>{t("Show")}</SectionTitle>
            <Pills label={msg("Caption track")} value={active ?? ""} options={trackOptions} onChange={(v) => setActive(v || null)} />
          </div>
          {tracks.length > 1 && (
            <div className="space-y-1.5">
              <SectionTitle>{t("Second line (dual subtitles)")}</SectionTitle>
              <Pills label={msg("Second caption track")} value={second ?? ""} options={trackOptions.filter((o) => o.value !== active)} onChange={(v) => setSecond(v || null)} />
            </div>
          )}
          {track && (
            <button type="button" onClick={() => onRemoveTrack(track.id)} className="inline-flex items-center gap-1 text-[12px] font-bold text-red-700 hover:underline">
              <Trash2 size={12} aria-hidden="true" /> {t("Remove “{name}”", { name: t(track.label) })}
            </button>
          )}
          <Range label={msg("Timing (if captions are early or late)")} value={offset} min={-10} max={10} step={0.1} onChange={setOffset} format={(v) => `${v > 0 ? "+" : ""}${v.toFixed(1)} s`} />
          <Range label={msg("Text size")} value={style.size} min={0.6} max={2} step={0.05} onChange={(size) => setStyle({ ...style, size })} format={(v) => `${Math.round(v * 100)}%`} />
          <Range label={msg("Background")} value={style.bg} min={0} max={1} step={0.05} onChange={(bg) => setStyle({ ...style, bg })} format={(v) => `${Math.round(v * 100)}%`} />
          <Range label={msg("Height")} value={style.bottom} min={2} max={60} step={1} onChange={(bottom) => setStyle({ ...style, bottom })} format={(v) => `${v}%`} />
          <Pills
            label={msg("Text colour")}
            value={style.color}
            options={[
              { value: "#ffffff", label: msg("White") },
              { value: "#ffe14d", label: msg("Yellow") },
              { value: "#7fffd4", label: msg("Aqua") },
            ]}
            onChange={(color) => setStyle({ ...style, color })}
          />
        </>
      )}
      {chapters.length > 0 && (
        <div className="space-y-1.5">
          <SectionTitle>{t("Chapters")}</SectionTitle>
          <ol className="space-y-0.5">
            {chapters.map((c) => (
              <li key={c.time}>
                <button type="button" onClick={() => onSeek(c.time)} className="flex w-full gap-2 rounded px-1.5 py-1 text-left text-[13px] text-ink hover:bg-lilac-soft">
                  <span className="font-mono text-[11.5px] text-ink-muted">{formatTime(c.time)}</span>
                  <span className="font-bold">{c.title}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      )}
      {track && (
        <div className="space-y-1.5">
          <SectionTitle>{t("Transcript")}</SectionTitle>
          <label className="flex items-center gap-1.5 rounded-lg border-2 border-ink bg-white px-2 py-1">
            <Search size={13} className="text-ink-muted" aria-hidden="true" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Search what was said")} aria-label={t("Search the transcript")} className="min-w-0 flex-1 bg-transparent text-[13px] text-ink outline-none" />
          </label>
          <ol ref={listRef} className="kp-scroll relative max-h-72 space-y-0.5 overflow-y-auto pr-1">
            {shown.map((c) => (
              <li key={c.id} data-cue={c.id}>
                <button
                  type="button"
                  onClick={() => onSeek(c.start + offset)}
                  className={cn("flex w-full gap-2 rounded px-1.5 py-1 text-left text-[13px] leading-snug text-ink hover:bg-lilac-soft", c.id === current && "bg-butter")}
                >
                  <span className="shrink-0 font-mono text-[11px] text-ink-muted">{formatTime(c.start)}</span>
                  <span className="whitespace-pre-line">{c.text}</span>
                </button>
              </li>
            ))}
            {!shown.length && <li className="text-[12.5px] text-ink-muted">{t("Nothing matches “{query}”.", { query: q })}</li>}
          </ol>
        </div>
      )}
    </div>
  );
}

export function SoundPanel({ fx, setFx }: { fx: AudioFx; setFx: (f: AudioFx) => void }) {
  const t = useT();
  const preset = EQ_PRESETS.find((p) => p.eq.every((g, i) => g === fx.eq[i]))?.id ?? "custom";
  return (
    <div className="space-y-4">
      <div className="space-y-2 rounded-xl border-2 border-ink bg-lilac-soft p-3">
        <Toggle
          label={msg("8D audio")}
          checked={fx.eightD}
          onChange={(eightD) => setFx({ ...fx, eightD })}
          hint={msg("Moves the sound in a slow circle around your head. A headphone effect: on speakers it just pans.")}
        />
        {fx.eightD && (
          <>
            <Range label={msg("Orbit time")} value={fx.eightDSpeed} min={3} max={20} step={1} onChange={(eightDSpeed) => setFx({ ...fx, eightDSpeed })} format={(v) => `${v} s`} />
            <Range label={msg("Swing")} value={fx.eightDWidth} min={1} max={3} step={0.1} onChange={(eightDWidth) => setFx({ ...fx, eightDWidth })} format={(v) => v.toFixed(1)} />
          </>
        )}
        <p className="flex items-center gap-1.5 text-[11.5px] text-ink-muted">
          <Headphones size={12} aria-hidden="true" /> {t("Best with headphones.")}
        </p>
      </div>
      <Range label={msg("Volume boost")} value={fx.gain} min={1} max={3} step={0.05} onChange={(gain) => setFx({ ...fx, gain })} format={(v) => `${Math.round(v * 100)}%`} />
      <Toggle label={msg("Voice clarity")} checked={fx.voice} onChange={(voice) => setFx({ ...fx, voice })} hint={msg("Lifts speech and evens out levels: dialogue, lectures, podcasts.")} />
      <Toggle label={msg("Night mode")} checked={fx.night} onChange={(night) => setFx({ ...fx, night })} hint={msg("Quiets explosions and lifts whispers, so you don't keep changing the volume.")} />
      <Range label={msg("Bass boost")} value={fx.bass} min={0} max={12} step={1} onChange={(bass) => setFx({ ...fx, bass })} format={(v) => `+${v} dB`} />
      <Range label={msg("Stereo width")} value={fx.width} min={0} max={2} step={0.05} onChange={(width) => setFx({ ...fx, width })} format={(v) => (v === 1 ? t("Normal") : v < 1 ? `${Math.round(v * 100)}%` : t("Wide {percent}%", { percent: Math.round(v * 100) }))} />
      <Range label={msg("Balance")} value={fx.balance} min={-1} max={1} step={0.05} onChange={(balance) => setFx({ ...fx, balance })} format={(v) => (v === 0 ? t("Centre") : v < 0 ? `L ${Math.round(-v * 100)}` : `R ${Math.round(v * 100)}`)} />
      <Toggle label={msg("Mono")} checked={fx.mono} onChange={(mono) => setFx({ ...fx, mono })} hint={msg("Both ears hear everything: for one earbud or one-sided recordings.")} />
      <div className="space-y-2">
        <SectionTitle>{t("Equalizer")}</SectionTitle>
        <Pills label={msg("Equalizer preset")} value={preset} options={[...EQ_PRESETS.map((p) => ({ value: p.id, label: p.label })), ...(preset === "custom" ? [{ value: "custom", label: msg("Custom") }] : [])]} onChange={(id) => {
          const p = EQ_PRESETS.find((x) => x.id === id);
          if (p) setFx({ ...fx, eq: p.eq });
        }} />
        <div className="grid grid-cols-5 gap-1">
          {EQ_BANDS.map((b, i) => (
            <label key={b.label} className="flex flex-col items-center gap-1 text-[10.5px] font-bold text-ink-soft">
              <span className="font-mono text-ink">{fx.eq[i] > 0 ? "+" : ""}{fx.eq[i]}</span>
              <input
                type="range"
                min={-12}
                max={12}
                step={1}
                value={fx.eq[i]}
                aria-label={t("{band} gain", { band: b.label })}
                onChange={(e) => {
                  const eq = [...fx.eq] as AudioFx["eq"];
                  eq[i] = Number(e.target.value);
                  setFx({ ...fx, eq });
                }}
                className="h-24 w-5 accent-violet [direction:rtl] [writing-mode:vertical-lr]"
              />
              <span>{b.label}</span>
            </label>
          ))}
        </div>
      </div>
      <button type="button" onClick={() => setFx({ ...DEFAULT_FX })} className={smallBtn}>
        {t("Reset sound")}
      </button>
    </div>
  );
}

export function PicturePanel({ pic, setPic, size }: { pic: Picture; setPic: (p: Picture) => void; size: { w: number; h: number } }) {
  const t = useT();
  const label = resolutionLabel(size.w, size.h);
  return (
    <div className="space-y-4">
      {label && (
        <div className="rounded-xl border-2 border-ink bg-mint-soft p-3 text-[12.5px] leading-relaxed text-ink">
          <p className="font-display text-[15px] font-extrabold">
            {label} · {size.w} × {size.h}
          </p>
          <p className="text-ink-soft">{t("This is your file's real resolution, played as-is. A local file has no lower or higher “quality” to switch to.")}</p>
        </div>
      )}
      <div className="space-y-1.5">
        <SectionTitle>{t("Fit")}</SectionTitle>
        <Pills
          label={msg("Fit")}
          value={pic.fit}
          options={[
            { value: "contain", label: msg("Fit") },
            { value: "cover", label: msg("Fill (crop)") },
            { value: "fill", label: msg("Stretch") },
          ]}
          onChange={(fit) => setPic({ ...pic, fit })}
        />
      </div>
      <Range label={msg("Zoom")} value={pic.zoom} min={1} max={3} step={0.05} onChange={(zoom) => setPic({ ...pic, zoom })} format={(v) => `${Math.round(v * 100)}%`} />
      <div className="flex flex-wrap gap-2">
        <button type="button" className={smallBtn} onClick={() => setPic({ ...pic, rotate: (((pic.rotate + 90) % 360) as Picture["rotate"]) })}>
          {t("Rotate 90° ({degrees}°)", { degrees: pic.rotate })}
        </button>
        <button type="button" className={cn(smallBtn, pic.mirror && "bg-butter")} aria-pressed={pic.mirror} onClick={() => setPic({ ...pic, mirror: !pic.mirror })}>
          {t("Mirror")}
        </button>
      </div>
      <Range label={msg("Brightness")} value={pic.brightness} min={0.3} max={2} step={0.05} onChange={(brightness) => setPic({ ...pic, brightness })} format={(v) => `${Math.round(v * 100)}%`} />
      <Range label={msg("Contrast")} value={pic.contrast} min={0.5} max={2} step={0.05} onChange={(contrast) => setPic({ ...pic, contrast })} format={(v) => `${Math.round(v * 100)}%`} />
      <Range label={msg("Saturation")} value={pic.saturation} min={0} max={2.5} step={0.05} onChange={(saturation) => setPic({ ...pic, saturation })} format={(v) => `${Math.round(v * 100)}%`} />
      <Range label={msg("Hue")} value={pic.hue} min={-180} max={180} step={1} onChange={(hue) => setPic({ ...pic, hue })} format={(v) => `${v}°`} />
      <Range label={msg("Sharpen")} value={pic.sharpen} min={0} max={1} step={0.05} onChange={(sharpen) => setPic({ ...pic, sharpen })} format={(v) => (v ? `${Math.round(v * 100)}%` : t("Off"))} />
      {pic.sharpen > 0 && size.w * size.h > 2560 * 1440 && <Notice tone="warning">{t("Sharpening a 4K picture is heavy work for the browser. If playback stutters, turn it off.")}</Notice>}
      <Toggle label={msg("Ambient glow")} checked={pic.ambient} onChange={(ambient) => setPic({ ...pic, ambient })} hint={msg("A soft glow around the video in the colours of the scene.")} />
      <button type="button" onClick={() => setPic({ ...DEFAULT_PICTURE, ambient: pic.ambient })} className={smallBtn}>
        {t("Reset picture")}
      </button>
    </div>
  );
}

type Busy = { kind: "idle" } | { kind: "busy"; text: string } | { kind: "error"; text: string } | { kind: "done"; text: string };

export function AiPanel({
  item,
  tracks,
  active,
  duration,
  addTrack,
  setSecond,
  setChapters,
}: {
  item: Item | null;
  tracks: Track[];
  active: string | null;
  duration: number;
  addTrack: (t: Track, makeActive: boolean) => void;
  setSecond: (id: string | null) => void;
  setChapters: (c: Marker[]) => void;
}) {
  const t = useT();
  const settings = useAiSettings();
  const route = useMemo(() => sttRoute(settings), [settings]);
  const [lang, setLang] = useState("");
  const [target, setTarget] = useState<string>("English");
  const [custom, setCustom] = useState("");
  const [dual, setDual] = useState(true);
  const [stt, setStt] = useState<Busy>({ kind: "idle" });
  const [tr, setTr] = useState<Busy>({ kind: "idle" });
  const abort = useRef<AbortController | null>(null);
  useEffect(() => () => abort.current?.abort(), []);

  const source = tracks.find((tr) => tr.id === active) ?? tracks[0] ?? null;
  const actions = useMemo(() => {
    const cues = source?.cues ?? [];
    return [summarizeAction(() => cues, t), askAction(() => cues), suggestChapters(() => cues, () => duration, (c) => setChapters(c)), notesAction(() => cues)];
  }, [source, duration, setChapters, t]);

  const transcribe = async () => {
    if (!item || route.kind === "none") return;
    abort.current?.abort();
    const ctrl = new AbortController();
    abort.current = ctrl;
    try {
      setStt({ kind: "busy", text: t("Reading the sound on this device…") });
      const samples = await fileSpeech(item.file, ctrl.signal);
      if (!samples) throw new Error(t("This video has no sound to transcribe."));
      const r = await transcribeSamples(samples, route, {
        language: lang || undefined,
        signal: ctrl.signal,
        onProgress: (d, total) => setStt({ kind: "busy", text: total > 1 ? t("Sending piece {done} of {total} to {name}…", { done: Math.min(d + 1, total), total, name: route.name }) : t("Waiting for {name}…", { name: route.name }) }),
      });
      const cues = buildCues(r.segments);
      if (!cues.length) throw new Error(t("{name} found no speech in this video.", { name: route.name }));
      addTrack({ id: `ai-${Date.now()}`, label: t("Speech ({language})", { language: r.language ?? (lang || "auto") }), cues }, true);
      setStt({ kind: "done", text: t("{count} captions from {name}. Speech recognition can get names and quiet words wrong.", { count: cues.length, name: route.name }) });
    } catch (e) {
      if (ctrl.signal.aborted) setStt({ kind: "idle" });
      else setStt({ kind: "error", text: e instanceof Error ? e.message : String(e) });
    }
  };

  const translate = async () => {
    const language = (target === "other" ? custom : target).trim();
    if (!source || !language) return;
    const cfg = providerConfig(settings);
    const model = settings.models[settings.provider]?.trim();
    if (!cfg || !model) {
      openAiSettings();
      return;
    }
    abort.current?.abort();
    const ctrl = new AbortController();
    abort.current = ctrl;
    const batches = batchCues(source.cues);
    const lines: string[] = [];
    try {
      for (let i = 0; i < batches.length; i++) {
        setTr({ kind: "busy", text: batches.length > 1 ? t("Translating part {n} of {total}…", { n: i + 1, total: batches.length }) : t("Translating…") });
        const r = await runAiAction(translateAction(batches[i], language, t), "", { ...cfg, model, signal: ctrl.signal });
        if (r.aborted) return setTr({ kind: "idle" });
        lines.push(...r.value);
      }
      const id = `tr-${Date.now()}`;
      addTrack({ id, label: language, cues: applyTranslation(source.cues, lines) }, !dual);
      if (dual) setSecond(id);
      setTr({ kind: "done", text: dual ? t("Showing {language} under the original. Change it in the Captions tab.", { language: t(language) }) : t("{language} captions are on.", { language: t(language) }) });
    } catch (e) {
      if (ctrl.signal.aborted) setTr({ kind: "idle" });
      else setTr({ kind: "error", text: e instanceof Error ? e.message : String(e) });
    }
  };

  const configured = isAiConfigured(settings);
  const chatName = PROVIDERS[settings.provider]?.label ?? settings.provider;
  const chars = source ? source.cues.reduce((n, c) => n + c.text.length, 0) : 0;
  const wavMb = (duration * 16000 * 2) / 1e6;

  return (
    <div className="space-y-4 text-[12.5px] leading-relaxed text-ink-soft">
      <p>
        {t("Optional, with your own key from AI settings. Nothing is sent until you click, and it goes from this browser straight to the provider you chose, never to KissThePDF.")}
      </p>

      <section className="space-y-2 rounded-xl border-2 border-ink bg-white p-3">
        <SectionTitle>{t("Captions from speech")}</SectionTitle>
        {route.kind === "none" ? (
          <>
            <p>{t(route.reason)}</p>
            <button type="button" onClick={openAiSettings} className={smallBtn}>
              <Settings2 size={13} aria-hidden="true" /> {t("Open AI settings")}
            </button>
          </>
        ) : (
          <>
            <p>
              {rich(t("Only the sound (not the picture) goes to <b>{name}</b> as 16 kHz mono WAV, about {size} MB.", { name: route.name, size: wavMb < 1 ? wavMb.toFixed(1) : Math.round(wavMb) }), {
                b: (c) => <strong className="text-ink">{c}</strong>,
              })}
              {item && item.file.size > LARGE_DECODE_BYTES && ` ${t("This file is large: reading its sound needs a lot of memory on this device.")}`}
            </p>
            <label className="block text-[11.5px] font-bold text-ink-soft">
              {t("Spoken language code (optional)")}
              <input value={lang} onChange={(e) => setLang(e.target.value.trim().toLowerCase())} placeholder={t("en, hi, es… or leave empty")} className="mt-1 w-full rounded-lg border-2 border-ink bg-white px-2 py-1 text-xs text-ink" />
            </label>
            {stt.kind === "busy" ? (
              <button type="button" onClick={() => abort.current?.abort()} className={cn(smallBtn, "w-full")}>
                <Loader2 size={13} className="animate-spin" aria-hidden="true" /> {t("Stop")}
              </button>
            ) : (
              <button type="button" disabled={!item} onClick={() => void transcribe()} className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border-2 border-ink bg-violet px-3 py-2 text-xs font-bold text-white disabled:opacity-50">
                <Sparkles size={13} aria-hidden="true" /> {t("Make captions with {name}", { name: route.name })}
              </button>
            )}
          </>
        )}
        <Status s={stt} />
      </section>

      <section className="space-y-2 rounded-xl border-2 border-ink bg-white p-3">
        <SectionTitle>{t("Translate captions")}</SectionTitle>
        {!source ? (
          <p>{t("Load or make captions first, then translate them into any language. Timings stay the same.")}</p>
        ) : (
          <>
            <p>
              {rich(t("Sends the caption text of “{label}” (about {count}k characters, not the video) to <b>{provider}</b>.", { label: t(source.label), count: Math.max(1, Math.round(chars / 1000)), provider: configured ? chatName : t("your AI provider") }), {
                b: (c) => <strong className="text-ink">{c}</strong>,
              })}
            </p>
            <label className="block text-[11.5px] font-bold">
              {t("Into")}
              <select value={target} onChange={(e) => setTarget(e.target.value)} className="mt-1 w-full rounded-lg border-2 border-ink bg-white px-2 py-1 text-xs text-ink">
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>
                    {t(l)}
                  </option>
                ))}
                <option value="other">{t("Other…")}</option>
              </select>
            </label>
            {target === "other" && (
              <input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder={t("Language, e.g. Swahili")} aria-label={t("Language to translate into")} className="w-full rounded-lg border-2 border-ink bg-white px-2 py-1 text-xs text-ink" />
            )}
            <Toggle label={msg("Dual subtitles")} checked={dual} onChange={setDual} hint={msg("Show the translation under the original: good for learning a language.")} />
            {tr.kind === "busy" ? (
              <button type="button" onClick={() => abort.current?.abort()} className={cn(smallBtn, "w-full")}>
                <Loader2 size={13} className="animate-spin" aria-hidden="true" /> {t("Stop")}
              </button>
            ) : configured ? (
              <button type="button" onClick={() => void translate()} disabled={target === "other" && !custom.trim()} className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border-2 border-ink bg-violet px-3 py-2 text-xs font-bold text-white disabled:opacity-50">
                <Sparkles size={13} aria-hidden="true" /> {t("Translate")}
              </button>
            ) : (
              <button type="button" onClick={openAiSettings} className={smallBtn}>
                <Settings2 size={13} aria-hidden="true" /> {t("Connect an AI provider")}
              </button>
            )}
          </>
        )}
        <Status s={tr} />
      </section>

      <section className="space-y-2 rounded-xl border-2 border-ink bg-white p-3">
        <SectionTitle>{t("Understand the video")}</SectionTitle>
        <p>{t("Summary, questions, chapters on the seek bar, and study notes with a quiz, all from the transcript text.")}</p>
        <AiAssist actions={actions} title={msg("AI for this video")} label={msg("Open AI assist")}>
          <ListVideo size={14} aria-hidden="true" /> {t("Summary, Q&A, chapters, notes")}
        </AiAssist>
        {!source && <p className="text-[11.5px] text-ink-muted">{t("Needs captions first.")}</p>}
      </section>
    </div>
  );
}

function Status({ s }: { s: Busy }) {
  const t = useT();
  if (s.kind === "busy") return <p aria-live="polite">{t(s.text)}</p>;
  if (s.kind === "error") return <Notice tone="error">{t(s.text)}</Notice>;
  if (s.kind === "done") return <p aria-live="polite">{t(s.text)}</p>;
  return null;
}
