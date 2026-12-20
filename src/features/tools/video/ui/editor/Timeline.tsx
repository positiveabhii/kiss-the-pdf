"use client";

import { memo, useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { AudioLines, Eye, EyeOff, Film, Image as ImageIcon, Layers, Plus, Type, Volume2, VolumeX, Diamond } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Clip, MediaClip, Project, Track } from "../../engine/model";
import { addTrack, assetById, clipEnd, compatible, isMedia, moveClip, trackClips, trimEnd, trimStart, updateTrack } from "../../engine/model";
import { formatTime } from "../../engine/time";
import type { AssetExtras, Editor } from "./useEditor";

const ROW_H: Record<Track["kind"], number> = { video: 60, overlay: 42, text: 36, audio: 46 };
const RULER_H = 26;
const SNAP_PX = 8;

const TICKS = [0.1, 0.2, 0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300, 600];

function tickStep(pps: number): number {
  return TICKS.find((s) => s * pps >= 70) ?? 600;
}

const CLIP_TONE: Record<string, string> = {
  video: "bg-lilac border-ink",
  image: "bg-azure border-ink",
  audio: "bg-mint border-ink",
  text: "bg-butter border-ink",
};

function Waveform({ peaks, from, to, total, color = "rgba(21,17,46,0.55)" }: { peaks: Float32Array; from: number; to: number; total: number; color?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const w = Math.max(1, Math.min(4000, c.clientWidth));
    const h = Math.max(1, c.clientHeight);
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d")!;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = color;
    const buckets = peaks.length / 2;
    const a = Math.max(0, (from / Math.max(1e-6, total)) * buckets);
    const b = Math.min(buckets, (to / Math.max(1e-6, total)) * buckets);
    for (let x = 0; x < w; x++) {
      const i = Math.floor(a + ((b - a) * x) / w);
      const lo = peaks[i * 2] ?? 0;
      const hi = peaks[i * 2 + 1] ?? 0;
      const y0 = h / 2 - hi * (h / 2);
      const y1 = h / 2 - lo * (h / 2);
      ctx.fillRect(x, y0, 1, Math.max(1, y1 - y0));
    }
  });
  return <canvas ref={ref} className="pointer-events-none absolute inset-x-0 bottom-0 h-[60%] w-full" aria-hidden="true" />;
}

type Drag = {
  id: string;
  mode: "move" | "start" | "end";
  x0: number;
  y0: number;
  orig: Project;
  clip: Clip;
  moved: boolean;
};

const ClipBlock = memo(function ClipBlock({
  clip,
  project,
  pps,
  selected,
  extras,
  missing,
  onPointerDown,
  onSelect,
}: {
  clip: Clip;
  project: Project;
  pps: number;
  selected: boolean;
  extras?: AssetExtras;
  missing: boolean;
  onPointerDown: (e: RPointerEvent, clip: Clip, mode: Drag["mode"]) => void;
  onSelect: (id: string) => void;
}) {
  const asset = isMedia(clip) ? assetById(project, clip.assetId) : undefined;
  const kind = clip.type === "text" ? "text" : (asset?.kind ?? "video");
  const name = clip.type === "text" ? clip.text.split("\n")[0] || "Text" : (asset?.name ?? "Missing file");
  const left = clip.start * pps;
  const width = Math.max(6, clip.duration * pps);
  const m = isMedia(clip) ? (clip as MediaClip) : null;
  const label = `${kind === "text" ? "Text" : kind === "audio" ? "Audio" : kind === "image" ? "Picture" : "Video"} clip ${name}, starts ${formatTime(clip.start)}, ${formatTime(clip.duration)} long`;
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-pressed={selected}
      data-clip={clip.id}
      onPointerDown={(e) => onPointerDown(e, clip, "move")}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          e.stopPropagation();
          onSelect(clip.id);
        }
      }}
      className={cn(
        "group absolute top-1 bottom-1 cursor-grab touch-none select-none overflow-hidden rounded-md border-2 text-ink shadow-chunky-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-violet active:cursor-grabbing",
        CLIP_TONE[kind],
        selected && "ring-2 ring-violet ring-offset-1",
        missing && "bg-coral-soft"
      )}
      style={{ left, width }}
      title={name}
    >
      {kind === "video" && extras?.thumb && (
        <div className="pointer-events-none absolute inset-0 opacity-70" style={{ backgroundImage: `url(${extras.thumb})`, backgroundSize: "auto 100%", backgroundRepeat: "repeat-x" }} aria-hidden="true" />
      )}
      {kind === "image" && extras?.thumb && (
        <div className="pointer-events-none absolute inset-0 opacity-60" style={{ backgroundImage: `url(${extras.thumb})`, backgroundSize: "auto 100%", backgroundRepeat: "repeat-x" }} aria-hidden="true" />
      )}
      {m && extras?.peaks && asset && (kind === "audio" || (kind === "video" && asset.hasAudio && !m.muted)) && (
        <Waveform peaks={extras.peaks} from={m.in} to={m.in + m.duration * m.speed} total={asset.duration} color={kind === "audio" ? "rgba(21,17,46,0.55)" : "rgba(255,255,255,0.85)"} />
      )}
      <div className="pointer-events-none relative flex items-center gap-1 px-1.5 pt-0.5">
        <span className={cn("truncate rounded px-1 text-[10.5px] font-bold leading-4", kind === "video" || kind === "image" ? "bg-white/85" : "")}>
          {name}
        </span>
        {m && m.speed !== 1 && <span className="rounded bg-ink px-1 font-mono text-[9.5px] font-bold text-white">{m.speed}×</span>}
        {m?.muted && <VolumeX size={11} aria-label="muted" />}
      </div>
      {clip.fadeIn > 0 && <div className="pointer-events-none absolute left-0 top-0 h-full bg-gradient-to-r from-ink/40 to-transparent" style={{ width: clip.fadeIn * pps }} aria-hidden="true" />}
      {clip.fadeOut > 0 && <div className="pointer-events-none absolute right-0 top-0 h-full bg-gradient-to-l from-ink/40 to-transparent" style={{ width: clip.fadeOut * pps }} aria-hidden="true" />}
      <div
        onPointerDown={(e) => {
          e.stopPropagation();
          onPointerDown(e, clip, "start");
        }}
        className="absolute inset-y-0 left-0 w-2 cursor-ew-resize bg-ink/0 hover:bg-ink/30 group-aria-pressed:bg-ink/25"
        aria-hidden="true"
      />
      <div
        onPointerDown={(e) => {
          e.stopPropagation();
          onPointerDown(e, clip, "end");
        }}
        className="absolute inset-y-0 right-0 w-2 cursor-ew-resize bg-ink/0 hover:bg-ink/30 group-aria-pressed:bg-ink/25"
        aria-hidden="true"
      />
    </div>
  );
});

const TRACK_ICON = { video: Film, overlay: Layers, text: Type, audio: AudioLines } as const;

export function Timeline({
  ed,
  time,
  onSeek,
  pps,
  onZoom,
  playing,
  onTransition,
}: {
  ed: Editor;
  time: number;
  onSeek: (t: number) => void;
  pps: number;
  onZoom: (pps: number) => void;
  playing: boolean;
  onTransition: (clipId: string) => void;
}) {
  const { project } = ed;
  const scroller = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const scrub = useRef(false);
  const [snapAt, setSnapAt] = useState<number | null>(null);
  const contentW = Math.max((ed.duration + 15) * pps, 600);
  const step = tickStep(pps);

  const rows = project.tracks;
  const top = (i: number) => RULER_H + rows.slice(0, i).reduce((n, t) => n + ROW_H[t.kind], 0);
  const totalH = top(rows.length);

  // Keep the playhead in view while playing.
  useEffect(() => {
    const el = scroller.current;
    if (!el || !playing) return;
    const x = time * pps;
    if (x < el.scrollLeft || x > el.scrollLeft + el.clientWidth - 40) el.scrollLeft = Math.max(0, x - 80);
  }, [time, pps, playing]);

  const snapPoints = useMemo(() => {
    const pts = [0, ...project.markers.map((m) => m.time)];
    for (const c of project.clips) pts.push(c.start, clipEnd(c));
    return pts;
  }, [project.clips, project.markers]);

  const snap = (t: number, exclude?: string): number => {
    const pts = [...snapPoints, time];
    const own = exclude ? project.clips.find((c) => c.id === exclude) : undefined;
    let best = t;
    let bestD = SNAP_PX / pps;
    for (const p of pts) {
      if (own && (Math.abs(p - own.start) < 1e-6 || Math.abs(p - clipEnd(own)) < 1e-6)) continue;
      const d = Math.abs(p - t);
      if (d < bestD) {
        bestD = d;
        best = p;
      }
    }
    setSnapAt(best !== t ? best : null);
    return best;
  };

  const xToTime = (clientX: number) => {
    const el = scroller.current!;
    const r = el.getBoundingClientRect();
    return Math.max(0, (clientX - r.left + el.scrollLeft) / pps);
  };

  const onClipDown = (e: RPointerEvent, clip: Clip, mode: Drag["mode"]) => {
    if (e.button !== 0) return;
    e.preventDefault();
    ed.setSelection(clip.id);
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    drag.current = { id: clip.id, mode, x0: e.clientX, y0: e.clientY, orig: project, clip, moved: false };
  };

  const onMove = (e: RPointerEvent) => {
    if (scrub.current) {
      onSeek(xToTime(e.clientX));
      return;
    }
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x0;
    if (!d.moved && Math.abs(dx) < 3 && Math.abs(e.clientY - d.y0) < 3) return;
    d.moved = true;
    const dt = dx / pps;
    const c = d.clip;
    let next = d.orig;
    if (d.mode === "move") {
      let start = Math.max(0, c.start + dt);
      const s1 = snap(start, c.id);
      if (s1 !== start) start = s1;
      else {
        const s2 = snap(start + c.duration, c.id);
        if (s2 !== start + c.duration) start = s2 - c.duration;
      }
      // Which track is under the pointer?
      const el = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-track]") as HTMLElement | null;
      const trackId = el?.dataset.track;
      const target = trackId ? project.tracks.find((t) => t.id === trackId) : undefined;
      next = moveClip(d.orig, c.id, start, target && compatible(c, target, d.orig) ? target.id : undefined);
    } else if (d.mode === "start") {
      next = trimStart(d.orig, c.id, snap(c.start + dt, c.id));
    } else {
      next = trimEnd(d.orig, c.id, snap(clipEnd(c) + dt, c.id));
    }
    ed.apply(next, `drag:${c.id}:${d.mode}`);
  };

  const onUp = () => {
    scrub.current = false;
    drag.current = null;
    setSnapAt(null);
  };

  const onWheel = (e: React.WheelEvent) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    onZoom(Math.max(4, Math.min(600, pps * (e.deltaY > 0 ? 0.85 : 1.18))));
  };

  const ticks: number[] = [];
  for (let t = 0; t * pps <= contentW; t += step) ticks.push(Math.round(t * 1000) / 1000);

  const main = rows.find((t) => t.kind === "video");
  const junctions = main ? (trackClips(project, main.id).slice(1) as MediaClip[]) : [];

  return (
    <div className="flex min-h-0 select-none rounded-xl border-2 border-ink bg-white" onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
      {/* Track headers */}
      <div className="w-[76px] shrink-0 border-r-2 border-ink bg-cream sm:w-[118px]" style={{ minHeight: totalH }}>
        <div className="flex items-center gap-1 border-b border-ink/15 px-1.5" style={{ height: RULER_H }}>
          <span className="font-mono text-[10px] font-bold text-ink-muted">{formatTime(time, 2)}</span>
        </div>
        {rows.map((t) => {
          const Icon = TRACK_ICON[t.kind];
          const visual = t.kind !== "audio";
          const hasSound = t.kind === "video" || t.kind === "audio" || t.kind === "overlay";
          return (
            <div key={t.id} className="flex items-center gap-0.5 border-b border-ink/10 px-1" style={{ height: ROW_H[t.kind] }}>
              <Icon size={13} className="hidden shrink-0 text-ink-soft sm:block" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate pl-0.5 text-[11px] font-bold text-ink" title={t.name}>
                {t.name}
              </span>
              {hasSound && (
                <button
                  type="button"
                  onClick={() => ed.update((p) => updateTrack(p, t.id, { muted: !t.muted }))}
                  aria-label={`${t.muted ? "Unmute" : "Mute"} ${t.name} track`}
                  aria-pressed={t.muted}
                  className="rounded p-0.5 text-ink-soft hover:bg-white hover:text-ink"
                >
                  {t.muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
                </button>
              )}
              {visual && (
                <button
                  type="button"
                  onClick={() => ed.update((p) => updateTrack(p, t.id, { hidden: !t.hidden }))}
                  aria-label={`${t.hidden ? "Show" : "Hide"} ${t.name} track`}
                  aria-pressed={t.hidden}
                  className="rounded p-0.5 text-ink-soft hover:bg-white hover:text-ink"
                >
                  {t.hidden ? <EyeOff size={13} /> : <Eye size={13} />}
                </button>
              )}
            </div>
          );
        })}
        <div className="flex flex-wrap gap-0.5 p-1">
          {(["overlay", "text", "audio"] as const).map((k) => {
            const Icon = k === "overlay" ? ImageIcon : k === "text" ? Type : AudioLines;
            return (
              <button key={k} type="button" onClick={() => ed.update((p) => addTrack(p, k).project)} className="inline-flex items-center gap-0.5 rounded border border-ink/20 bg-white px-1 py-0.5 text-[10px] font-bold text-ink-soft hover:border-ink hover:text-ink" aria-label={`Add ${k} track`} title={`Add ${k} track`}>
                <Plus size={10} aria-hidden="true" />
                <Icon size={11} aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Lanes */}
      <div ref={scroller} className="kp-scroll relative min-w-0 flex-1 overflow-x-auto overflow-y-hidden" onWheel={onWheel}>
        <div className="relative" style={{ width: contentW, height: totalH }}>
          {/* Ruler */}
          <div
            className="absolute inset-x-0 top-0 cursor-pointer border-b border-ink/15 bg-cream"
            style={{ height: RULER_H }}
            onPointerDown={(e) => {
              (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
              scrub.current = true;
              onSeek(xToTime(e.clientX));
            }}
            role="slider"
            aria-label="Timeline position"
            aria-valuemin={0}
            aria-valuemax={Math.round(ed.duration * 100) / 100}
            aria-valuenow={Math.round(time * 100) / 100}
            aria-valuetext={formatTime(time, 2)}
            tabIndex={-1}
          >
            {ticks.map((t) => (
              <div key={t} className="absolute top-0 h-full border-l border-ink/25" style={{ left: t * pps }}>
                <span className="absolute left-1 top-1 font-mono text-[9.5px] text-ink-muted">{formatTime(t, step < 1 ? 1 : 0)}</span>
              </div>
            ))}
            {project.markers.map((m) => (
              <div key={m.id} className="absolute bottom-0 -translate-x-1/2 text-coral" style={{ left: m.time * pps }} title={m.label}>
                <Diamond size={10} fill="currentColor" aria-label={`Marker ${m.label} at ${formatTime(m.time)}`} />
              </div>
            ))}
          </div>

          {/* Rows */}
          {rows.map((t, i) => (
            <div
              key={t.id}
              data-track={t.id}
              className={cn("absolute inset-x-0 border-b border-ink/10", t.kind === "video" ? "bg-lilac-soft/40" : "", t.hidden && "opacity-50")}
              style={{ top: top(i), height: ROW_H[t.kind] }}
              onPointerDown={(e) => {
                if (e.target !== e.currentTarget) return;
                ed.setSelection(null);
                onSeek(xToTime(e.clientX));
              }}
            >
              {trackClips(project, t.id).map((c) => (
                <ClipBlock
                  key={c.id}
                  clip={c}
                  project={project}
                  pps={pps}
                  selected={ed.selection === c.id}
                  extras={isMedia(c) ? ed.extras[c.assetId] : undefined}
                  missing={isMedia(c) && ed.missing.has(c.assetId)}
                  onPointerDown={onClipDown}
                  onSelect={ed.setSelection}
                />
              ))}
              {t.kind === "video" && !trackClips(project, t.id).length && (
                <p className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-ink-muted">Add video or pictures here: drop files or use Media</p>
              )}
            </div>
          ))}

          {/* Transition junctions on the main track */}
          {main &&
            junctions.map((c) => {
              const i = rows.indexOf(main);
              const x = c.start * pps + (c.transition ? (c.transition.duration * pps) / 2 : 0);
              return (
                <button
                  key={`j-${c.id}`}
                  type="button"
                  onClick={() => onTransition(c.id)}
                  aria-label={c.transition ? `Edit ${c.transition.type} transition` : "Add a transition"}
                  title={c.transition ? `${c.transition.type} · ${c.transition.duration.toFixed(1)} s` : "Add a transition"}
                  className={cn(
                    "absolute z-10 flex h-5 w-5 -translate-x-1/2 items-center justify-center rounded-md border-2 border-ink text-[10px] font-bold shadow-chunky-sm",
                    c.transition ? "bg-violet text-white" : "bg-white text-ink opacity-80 hover:opacity-100"
                  )}
                  style={{ left: x, top: top(i) + ROW_H.video - 12 }}
                >
                  <Diamond size={10} aria-hidden="true" />
                </button>
              );
            })}

          {snapAt !== null && <div className="pointer-events-none absolute top-0 z-20 w-px bg-coral" style={{ left: snapAt * pps, height: totalH }} aria-hidden="true" />}
          {/* Playhead */}
          <div className="pointer-events-none absolute top-0 z-30" style={{ left: time * pps, height: totalH }} aria-hidden="true">
            <div className="absolute -left-[5px] top-0 h-3 w-[11px] rounded-b-sm bg-coral" />
            <div className="absolute left-0 top-0 h-full w-0.5 -translate-x-1/2 bg-coral" />
          </div>
        </div>
      </div>
    </div>
  );
}
