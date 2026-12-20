"use client";

import { useEffect, useId, useState } from "react";
import { AlignCenter, AlignLeft, AlignRight, FlipHorizontal2, FlipVertical2, RotateCcw, RotateCw, Wand2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { ColorInput, Checkbox, Select, TextArea } from "@/features/tools/core/ui";
import type { ColorAdjust, FilterId, MediaClip, TextClip, TextStyle, Transform, TransitionType } from "../../engine/model";
import { FILTERS, MAX_SPEED, MIN_SPEED, TRANSITIONS, assetById, clipEnd, mainTrack, setCanvas, setSpeed, setTransition, trackClips, updateClip, NEUTRAL_COLOR } from "../../engine/model";
import { CANVAS_PRESETS, centreCrop, presetFor } from "../../engine/layout";
import { formatTime } from "../../engine/time";
import { VIDEO_FONTS, ensureFont } from "../../media/fonts";
import { IconBtn, Pills, SectionLabel, Slider } from "../common";
import type { Editor } from "./useEditor";

const FILTER_LABEL: Record<FilterId, string> = { none: "None", mono: "Mono", sepia: "Sepia", vintage: "Vintage", warm: "Warm", cool: "Cool", vivid: "Vivid", fade: "Faded", noir: "Noir" };
const TRANSITION_LABEL: Record<TransitionType, string> = {
  crossfade: "Crossfade",
  "dip-black": "Dip to black",
  "dip-white": "Dip to white",
  "wipe-left": "Wipe left",
  "wipe-right": "Wipe right",
  "slide-left": "Slide",
  "slide-up": "Slide up",
  zoom: "Zoom",
};

const pct = (v: number) => `${Math.round(v * 100)}%`;
const signed = (v: number) => `${v > 0 ? "+" : ""}${Math.round(v * 100)}`;
const secs = (v: number) => `${v.toFixed(1)} s`;

function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string }[]; value: T; onChange: (t: T) => void }) {
  return (
    <div role="tablist" aria-label="Inspector sections" className="flex gap-1 border-b-2 border-ink/10 pb-2">
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={value === t.id}
          onClick={() => onChange(t.id)}
          className={cn("rounded-lg px-2 py-1 text-xs font-bold", value === t.id ? "bg-ink text-white" : "text-ink-soft hover:bg-lilac-soft hover:text-ink")}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

function ProjectPanel({ ed }: { ed: Editor }) {
  const p = ed.project;
  const preset = presetFor(p.canvas.width, p.canvas.height);
  const id = useId();
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor={`${id}-name`} className="font-display text-[11px] font-bold uppercase tracking-[0.08em] text-ink-soft">
          Project name
        </label>
        <input id={`${id}-name`} value={p.name} onChange={(e) => ed.update((x) => ({ ...x, name: e.target.value }), "name")} className="w-full rounded-lg border-2 border-ink bg-white px-2 py-1.5 text-sm text-ink" />
      </div>
      <div className="space-y-2">
        <SectionLabel>Canvas shape</SectionLabel>
        <div className="grid grid-cols-3 gap-1.5">
          {CANVAS_PRESETS.map((c) => {
            const active = preset?.id === c.id;
            const w = c.width >= c.height ? 26 : Math.round((26 * c.width) / c.height);
            const h = c.height >= c.width ? 26 : Math.round((26 * c.height) / c.width);
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={active}
                title={c.hint}
                onClick={() => {
                  // Keep about the same resolution class as now.
                  const short = Math.min(p.canvas.width, p.canvas.height);
                  const k = short / Math.min(c.width, c.height);
                  ed.update((x) => setCanvas(x, { width: c.width * k, height: c.height * k }));
                }}
                className={cn("flex flex-col items-center gap-1 rounded-lg border-2 p-1.5 text-[11px] font-bold", active ? "border-violet bg-lilac-soft text-ink" : "border-ink/15 bg-white text-ink-soft hover:border-ink")}
              >
                <span className="flex h-7 items-center" aria-hidden="true">
                  <span className="block rounded-sm border-2 border-current" style={{ width: w, height: h }} />
                </span>
                {c.label}
                <span className="text-[9.5px] font-medium leading-tight text-ink-muted">{c.hint}</span>
              </button>
            );
          })}
        </div>
        <p className="font-mono text-[11px] text-ink-muted">
          {p.canvas.width} × {p.canvas.height} px
        </p>
      </div>
      <div className="space-y-1.5">
        <SectionLabel>Frame rate</SectionLabel>
        <Pills label="Frame rate" value={p.canvas.fps} options={[24, 25, 30, 50, 60].map((f) => ({ value: f, label: `${f}` }))} onChange={(fps) => ed.update((x) => setCanvas(x, { fps }))} />
      </div>
      <div className="space-y-1.5">
        <SectionLabel>Background</SectionLabel>
        <ColorInput value={p.canvas.background} onChange={(background) => ed.update((x) => setCanvas(x, { background }), "bg")} />
      </div>
      <p className="text-[11.5px] leading-snug text-ink-muted">Select a clip on the timeline to change its speed, sound, look, framing or transition.</p>
    </div>
  );
}

function ClipSound({ ed, c }: { ed: Editor; c: MediaClip }) {
  const asset = assetById(ed.project, c.assetId);
  const set = (patch: Partial<MediaClip>, key: string) => ed.update((p) => updateClip(p, c.id, patch), `${key}:${c.id}`);
  const hasSound = asset?.kind === "audio" || (asset?.kind === "video" && asset.hasAudio);
  return (
    <div className="space-y-3">
      {asset?.kind !== "image" && (
        <>
          <Slider label="Speed" value={c.speed} min={MIN_SPEED} max={4} step={0.05} format={(v) => `${v.toFixed(2)}×`} onChange={(v) => ed.update((p) => setSpeed(p, c.id, v), `speed:${c.id}`)} />
          <Pills label="Speed presets" size="xs" value={c.speed} options={[0.25, 0.5, 1, 1.5, 2, 4].map((v) => ({ value: v, label: `${v}×` }))} onChange={(v) => ed.update((p) => setSpeed(p, c.id, v))} />
          {c.speed > 4 && <p className="text-[11px] text-ink-muted">Up to {MAX_SPEED}× is possible from the presets.</p>}
        </>
      )}
      {hasSound ? (
        <>
          <Slider label="Volume" value={c.volume} min={0} max={2} step={0.01} format={pct} onChange={(v) => set({ volume: v }, "vol")} disabled={c.muted} />
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            <Checkbox id={`mute-${c.id}`} label="Mute this clip" checked={c.muted} onChange={(v) => set({ muted: v }, "mute")} />
            {c.speed !== 1 && <Checkbox id={`pitch-${c.id}`} label="Keep pitch" checked={c.keepPitch} onChange={(v) => set({ keepPitch: v }, "pitch")} />}
            {asset?.kind === "audio" && <Checkbox id={`loop-${c.id}`} label="Loop to fill" checked={!!c.loop} onChange={(v) => set({ loop: v }, "loop")} />}
          </div>
        </>
      ) : (
        asset?.kind === "video" && <p className="text-[11.5px] text-ink-muted">This clip has no sound{ed.extras[c.assetId]?.note ? `: ${ed.extras[c.assetId]?.note}` : "."}</p>
      )}
      <Slider label="Fade in" value={c.fadeIn} min={0} max={Math.min(5, c.duration / 2)} step={0.1} format={secs} onChange={(v) => set({ fadeIn: v }, "fin")} />
      <Slider label="Fade out" value={c.fadeOut} min={0} max={Math.min(5, c.duration / 2)} step={0.1} format={secs} onChange={(v) => set({ fadeOut: v }, "fout")} />
      <p className="font-mono text-[11px] text-ink-muted">
        {formatTime(c.start, 2)} → {formatTime(clipEnd(c), 2)} · source from {formatTime(c.in, 2)}
      </p>
    </div>
  );
}

function ClipLook({ ed, c }: { ed: Editor; c: MediaClip }) {
  const set = (patch: Partial<ColorAdjust>, key: string) => ed.update((p) => updateClip(p, c.id, { color: { ...c.color, ...patch } }), `${key}:${c.id}`);
  return (
    <div className="space-y-3">
      <SectionLabel action={<button type="button" onClick={() => ed.update((p) => updateClip(p, c.id, { color: { ...NEUTRAL_COLOR } }))} className="text-[11px] font-bold text-ink-soft underline-offset-2 hover:underline">Reset</button>}>Filter</SectionLabel>
      <div className="grid grid-cols-3 gap-1">
        {FILTERS.map((f) => (
          <button key={f} type="button" aria-pressed={c.color.filter === f} onClick={() => set({ filter: f }, "filter")} className={cn("rounded-lg border-2 px-1 py-1.5 text-[11px] font-bold", c.color.filter === f ? "border-violet bg-lilac-soft text-ink" : "border-ink/15 bg-white text-ink-soft hover:border-ink")}>
            {FILTER_LABEL[f]}
          </button>
        ))}
      </div>
      {c.color.filter !== "none" && <Slider label="Filter strength" value={c.color.filterAmount} min={0} max={1} format={pct} onChange={(v) => set({ filterAmount: v }, "famt")} />}
      <Slider label="Brightness" value={c.color.brightness} min={-1} max={1} format={signed} onChange={(v) => set({ brightness: v }, "bri")} />
      <Slider label="Contrast" value={c.color.contrast} min={-1} max={1} format={signed} onChange={(v) => set({ contrast: v }, "con")} />
      <Slider label="Saturation" value={c.color.saturation} min={-1} max={1} format={signed} onChange={(v) => set({ saturation: v }, "sat")} />
      <Slider label="Temperature" value={c.color.temperature} min={-1} max={1} format={signed} onChange={(v) => set({ temperature: v }, "temp")} />
    </div>
  );
}

function ClipFrame({ ed, c }: { ed: Editor; c: MediaClip }) {
  const asset = assetById(ed.project, c.assetId);
  const t = c.transform;
  const set = (patch: Partial<Transform>, key: string) => ed.update((p) => updateClip(p, c.id, { transform: { ...t, ...patch } }), `${key}:${c.id}`);
  const setCrop = (k: keyof Transform["crop"], v: number) => set({ crop: { ...t.crop, [k]: v } }, `crop-${k}`);
  const W = ed.project.canvas.width;
  const H = ed.project.canvas.height;
  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <SectionLabel>Fit</SectionLabel>
        <Pills label="Fit" value={t.fit} options={[{ value: "contain", label: "Fit" }, { value: "cover", label: "Fill" }, { value: "fill", label: "Stretch" }]} onChange={(fit) => set({ fit }, "fit")} />
      </div>
      {asset && asset.kind !== "audio" && Math.abs(asset.width / asset.height - W / H) > 0.01 && (
        <button
          type="button"
          onClick={() => set({ crop: centreCrop(asset.width, asset.height, W, H), fit: "cover", x: 0.5, y: 0.5, scale: 1 }, "reframe")}
          className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-butter-soft px-3 py-1 text-xs font-bold text-ink hover:bg-butter"
        >
          <Wand2 size={13} aria-hidden="true" /> Reframe to {presetFor(W, H)?.label ?? "canvas"}
        </button>
      )}
      <Slider label="Scale" value={t.scale} min={0.1} max={3} step={0.01} format={pct} onChange={(v) => set({ scale: v }, "scale")} />
      <Slider label="Position across" value={t.x} min={-0.5} max={1.5} step={0.005} format={pct} onChange={(v) => set({ x: v }, "x")} />
      <Slider label="Position down" value={t.y} min={-0.5} max={1.5} step={0.005} format={pct} onChange={(v) => set({ y: v }, "y")} />
      <Slider label="Rotation" value={t.rotation} min={-180} max={180} step={1} format={(v) => `${Math.round(v)}°`} onChange={(v) => set({ rotation: v }, "rot")} />
      <div className="flex flex-wrap gap-1">
        <IconBtn label="Rotate left 90°" onClick={() => set({ rotation: ((t.rotation - 90 + 540) % 360) - 180 }, "rot90")}>
          <RotateCcw size={15} />
        </IconBtn>
        <IconBtn label="Rotate right 90°" onClick={() => set({ rotation: ((t.rotation + 90 + 540) % 360) - 180 }, "rot90")}>
          <RotateCw size={15} />
        </IconBtn>
        <IconBtn label="Flip horizontally" active={t.flipH} onClick={() => set({ flipH: !t.flipH }, "flip")}>
          <FlipHorizontal2 size={15} />
        </IconBtn>
        <IconBtn label="Flip vertically" active={t.flipV} onClick={() => set({ flipV: !t.flipV }, "flip")}>
          <FlipVertical2 size={15} />
        </IconBtn>
      </div>
      <Slider label="Opacity" value={t.opacity} min={0} max={1} format={pct} onChange={(v) => set({ opacity: v }, "op")} />
      <SectionLabel>Crop</SectionLabel>
      <div className="grid grid-cols-2 gap-x-3 gap-y-2">
        {(["left", "right", "top", "bottom"] as const).map((k) => (
          <Slider key={k} label={k[0].toUpperCase() + k.slice(1)} value={t.crop[k]} min={0} max={0.45} step={0.005} format={pct} onChange={(v) => setCrop(k, v)} />
        ))}
      </div>
    </div>
  );
}

function ClipTransition({ ed, c }: { ed: Editor; c: MediaClip }) {
  const main = mainTrack(ed.project);
  const order = trackClips(ed.project, main.id);
  const index = order.findIndex((x) => x.id === c.id);
  if (c.trackId !== main.id) return <p className="text-[11.5px] text-ink-muted">Transitions go between clips on the main Video track. Overlays can fade in and out instead (Clip tab).</p>;
  if (index <= 0) return <p className="text-[11.5px] text-ink-muted">This is the first clip, so there is nothing to transition from. Use Fade in on the Clip tab to start from black.</p>;
  const tr = c.transition;
  const prev = order[index - 1];
  const max = Math.min(prev.duration, c.duration) / 2;
  return (
    <div className="space-y-3">
      <p className="text-[11.5px] text-ink-muted">From the previous clip into this one. The clips overlap by the transition length.</p>
      <div className="grid grid-cols-2 gap-1">
        <button type="button" aria-pressed={!tr} onClick={() => ed.update((p) => setTransition(p, c.id, null))} className={cn("rounded-lg border-2 px-1 py-1.5 text-[11px] font-bold", !tr ? "border-violet bg-lilac-soft" : "border-ink/15 bg-white text-ink-soft hover:border-ink")}>
          Cut (none)
        </button>
        {TRANSITIONS.map((type) => (
          <button
            key={type}
            type="button"
            aria-pressed={tr?.type === type}
            onClick={() => ed.update((p) => setTransition(p, c.id, { type, duration: tr?.duration ?? Math.min(1, max) }))}
            className={cn("rounded-lg border-2 px-1 py-1.5 text-[11px] font-bold", tr?.type === type ? "border-violet bg-lilac-soft text-ink" : "border-ink/15 bg-white text-ink-soft hover:border-ink")}
          >
            {TRANSITION_LABEL[type]}
          </button>
        ))}
      </div>
      {tr && <Slider label="Length" value={tr.duration} min={0.1} max={Math.max(0.1, max)} step={0.05} format={secs} onChange={(v) => ed.update((p) => setTransition(p, c.id, { ...tr, duration: v }), `tr:${c.id}`)} />}
      {tr && (
        <button type="button" onClick={() => ed.update((p) => order.slice(1).reduce((acc, x) => setTransition(acc, x.id, { ...tr }), p))} className="text-[11.5px] font-bold text-violet-deep underline-offset-2 hover:underline">
          Use this transition between every clip
        </button>
      )}
    </div>
  );
}

export const TEXT_POSITIONS: { label: string; x: number; y: number }[] = [
  { label: "Top", x: 0.5, y: 0.14 },
  { label: "Middle", x: 0.5, y: 0.5 },
  { label: "Lower third", x: 0.5, y: 0.78 },
  { label: "Bottom", x: 0.5, y: 0.9 },
];

export function TextStyleFields({ style, onChange, compact }: { style: TextStyle; onChange: (s: Partial<TextStyle>, key: string) => void; compact?: boolean }) {
  const id = useId();
  useEffect(() => {
    void ensureFont(style.font);
  }, [style.font]);
  const groups = ["Sans", "Display", "Serif", "Script", "Mono"] as const;
  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <label htmlFor={`${id}-font`} className="font-display text-[11px] font-bold uppercase tracking-[0.08em] text-ink-soft">
          Font
        </label>
        <select id={`${id}-font`} value={style.font} onChange={(e) => onChange({ font: e.target.value }, "font")} className="w-full cursor-pointer rounded-lg border-2 border-ink bg-white px-2 py-1.5 text-sm text-ink">
          {groups.map((g) => (
            <optgroup key={g} label={g}>
              {VIDEO_FONTS.filter((f) => f.group === g).map((f) => (
                <option key={f.key} value={f.key}>
                  {f.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>
      <Slider label="Size" value={style.size} min={0.02} max={0.25} step={0.002} format={(v) => `${Math.round(v * 1000) / 10}%`} onChange={(v) => onChange({ size: v }, "size")} />
      <div className="flex flex-wrap items-center gap-2">
        <Pills label="Weight" size="xs" value={style.weight} options={[400, 600, 700, 800, 900].map((w) => ({ value: w, label: String(w) }))} onChange={(v) => onChange({ weight: v }, "weight")} />
        <div className="flex">
          {(
            [
              ["left", AlignLeft],
              ["center", AlignCenter],
              ["right", AlignRight],
            ] as const
          ).map(([a, Icon]) => (
            <IconBtn key={a} label={`Align ${a}`} active={style.align === a} onClick={() => onChange({ align: a }, "align")}>
              <Icon size={14} />
            </IconBtn>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <span className="font-display text-[11px] font-bold uppercase tracking-[0.08em] text-ink-soft">Colour</span>
          <ColorInput value={style.color} onChange={(v) => onChange({ color: v }, "color")} />
        </div>
        <div className="space-y-1">
          <span className="font-display text-[11px] font-bold uppercase tracking-[0.08em] text-ink-soft">Box</span>
          <ColorInput value={style.boxColor} onChange={(v) => onChange({ boxColor: v, boxOpacity: style.boxOpacity || 0.6 }, "boxc")} />
        </div>
      </div>
      <Slider label="Box opacity" value={style.boxOpacity} min={0} max={1} format={pct} onChange={(v) => onChange({ boxOpacity: v }, "boxo")} />
      <Slider label="Outline" value={style.stroke} min={0} max={0.12} step={0.005} format={(v) => (v ? `${Math.round(v * 100)}%` : "off")} onChange={(v) => onChange({ stroke: v }, "stroke")} />
      {style.stroke > 0 && <ColorInput value={style.strokeColor} onChange={(v) => onChange({ strokeColor: v }, "strokec")} />}
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        <Checkbox id={`${id}-shadow`} label="Shadow" checked={style.shadow} onChange={(v) => onChange({ shadow: v }, "shadow")} />
        <Checkbox id={`${id}-upper`} label="Capitals" checked={style.uppercase} onChange={(v) => onChange({ uppercase: v }, "upper")} />
        <Checkbox id={`${id}-italic`} label="Italic" checked={style.italic} onChange={(v) => onChange({ italic: v }, "italic")} />
      </div>
      {!compact && (
        <div className="space-y-1.5">
          <SectionLabel>Animation</SectionLabel>
          <Select
            value={style.animation}
            onChange={(v) => onChange({ animation: v }, "anim")}
            options={[
              { value: "none", label: "None" },
              { value: "fade", label: "Fade" },
              { value: "pop", label: "Pop" },
              { value: "slide-up", label: "Slide up" },
              { value: "typewriter", label: "Typewriter" },
            ]}
          />
        </div>
      )}
    </div>
  );
}

function TextPanel({ ed, c }: { ed: Editor; c: TextClip }) {
  const [text, setText] = useState(c.text);
  const [shown, setShown] = useState(c.text);
  if (shown !== c.text) {
    setShown(c.text);
    setText(c.text);
  }
  const set = (patch: Partial<TextClip>, key: string) => ed.update((p) => updateClip(p, c.id, patch), `${key}:${c.id}`);
  return (
    <div className="space-y-3">
      <TextArea
        aria-label="Text"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          set({ text: e.target.value }, "text");
        }}
        rows={3}
      />
      <div className="space-y-1.5">
        <SectionLabel>Position</SectionLabel>
        <Pills label="Position" size="xs" value={TEXT_POSITIONS.find((p) => Math.abs(p.y - c.y) < 0.01 && Math.abs(p.x - c.x) < 0.01)?.label ?? ""} options={TEXT_POSITIONS.map((p) => ({ value: p.label, label: p.label }))} onChange={(l) => {
          const pos = TEXT_POSITIONS.find((p) => p.label === l)!;
          set({ x: pos.x, y: pos.y }, "pos");
        }} />
        <p className="text-[11px] text-ink-muted">Or drag the handle on the preview.</p>
      </div>
      <TextStyleFields style={c.style} onChange={(s, key) => set({ style: { ...c.style, ...s } }, key)} />
      <Slider label="Fade in" value={c.fadeIn} min={0} max={Math.min(3, c.duration / 2)} step={0.1} format={secs} onChange={(v) => set({ fadeIn: v }, "fin")} />
      <Slider label="Fade out" value={c.fadeOut} min={0} max={Math.min(3, c.duration / 2)} step={0.1} format={secs} onChange={(v) => set({ fadeOut: v }, "fout")} />
    </div>
  );
}

type MediaTab = "clip" | "look" | "frame" | "transition";

export function Inspector({ ed, tab, onTab }: { ed: Editor; tab: MediaTab; onTab: (t: MediaTab) => void }) {
  const sel = ed.selected;
  if (!sel) return <ProjectPanel ed={ed} />;
  if (sel.type === "text") return <TextPanel ed={ed} c={sel} />;
  const asset = assetById(ed.project, sel.assetId);
  const visual = asset?.kind !== "audio";
  const tabs: { id: MediaTab; label: string }[] = [{ id: "clip", label: visual ? "Clip" : "Sound" }];
  if (visual) tabs.push({ id: "look", label: "Look" }, { id: "frame", label: "Frame" }, { id: "transition", label: "Transition" });
  const current = tabs.some((t) => t.id === tab) ? tab : "clip";
  return (
    <div className="space-y-3">
      <p className="truncate text-xs font-bold text-ink" title={asset?.name}>
        {asset?.name ?? "Missing file"}
      </p>
      {tabs.length > 1 && <Tabs tabs={tabs} value={current} onChange={onTab} />}
      {current === "clip" && <ClipSound ed={ed} c={sel} />}
      {current === "look" && <ClipLook ed={ed} c={sel} />}
      {current === "frame" && <ClipFrame ed={ed} c={sel} />}
      {current === "transition" && <ClipTransition ed={ed} c={sel} />}
    </div>
  );
}

export type { MediaTab };
