"use client";

import { useEffect, useRef, useState } from "react";
import { Grid3x3, Maximize2, Minimize2, Pause, Play, Repeat, SkipBack, SkipForward, StepBack, StepForward } from "lucide-react";
import type { Project, TextClip } from "../../engine/model";
import { clipById, isMedia, updateClip } from "../../engine/model";
import { formatTime, formatTimecode } from "../../engine/time";
import { IconBtn } from "../common";
import type { Editor } from "./useEditor";

/** The preview canvas with transport controls. The canvas is drawn by PreviewPlayer. */
export function Stage({
  ed,
  canvasRef,
  time,
  playing,
  onToggle,
  onSeek,
  onStep,
  onJump,
  loop,
  onLoop,
  fullscreen,
  onFullscreen,
}: {
  ed: Editor;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  time: number;
  playing: boolean;
  onToggle: () => void;
  onSeek: (t: number) => void;
  onStep: (frames: number) => void;
  onJump: (dir: 1 | -1) => void;
  loop: boolean;
  onLoop: () => void;
  fullscreen: boolean;
  onFullscreen: () => void;
}) {
  const p: Project = ed.project;
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [guides, setGuides] = useState(false);
  const dragging = useRef<{ id: string; x0: number; y0: number; ox: number; oy: number; orig: Project } | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      const k = Math.min(r.width / p.canvas.width, r.height / p.canvas.height);
      setSize({ w: Math.floor(p.canvas.width * k), h: Math.floor(p.canvas.height * k) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [p.canvas.width, p.canvas.height]);

  const sel = ed.selected;
  const movable = sel && (sel.type === "text" || (isMedia(sel) && sel.trackId !== p.tracks.find((t) => t.kind === "video")?.id));
  const pos = sel ? (sel.type === "text" ? { x: sel.x, y: sel.y } : isMedia(sel) ? { x: sel.transform.x, y: sel.transform.y } : null) : null;
  const visibleNow = sel && time >= sel.start && time < sel.start + sel.duration;

  const onDown = (e: React.PointerEvent) => {
    if (!movable || !pos || !sel) return;
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    dragging.current = { id: sel.id, x0: e.clientX, y0: e.clientY, ox: pos.x, oy: pos.y, orig: p };
  };
  const onMove = (e: React.PointerEvent) => {
    const d = dragging.current;
    if (!d || !size.w) return;
    let x = d.ox + (e.clientX - d.x0) / size.w;
    let y = d.oy + (e.clientY - d.y0) / size.h;
    // Snap to the centre lines.
    if (Math.abs(x - 0.5) < 0.015) x = 0.5;
    if (Math.abs(y - 0.5) < 0.015) y = 0.5;
    const c = clipById(d.orig, d.id);
    if (!c) return;
    const next = c.type === "text" ? updateClip(d.orig, d.id, { x, y } as Partial<TextClip>) : isMedia(c) ? updateClip(d.orig, d.id, { transform: { ...c.transform, x, y } }) : d.orig;
    ed.apply(next, `stage-move:${d.id}`);
  };
  const onUp = () => (dragging.current = null);

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2">
      <div ref={box} className="relative flex min-h-[180px] flex-1 items-center justify-center overflow-hidden rounded-xl border-2 border-ink bg-neutral-900">
        <div className="relative" style={{ width: size.w || undefined, height: size.h || undefined }}>
          <canvas ref={canvasRef} className="block h-full w-full" aria-label={`Preview at ${formatTime(time, 1)}`} role="img" />
          {guides && (
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              <div className="absolute inset-[5%] border border-dashed border-white/50" />
              <div className="absolute inset-x-0 top-1/3 border-t border-white/25" />
              <div className="absolute inset-x-0 top-2/3 border-t border-white/25" />
              <div className="absolute inset-y-0 left-1/3 border-l border-white/25" />
              <div className="absolute inset-y-0 left-2/3 border-l border-white/25" />
            </div>
          )}
          {movable && pos && visibleNow && (
            <div
              className="absolute h-10 w-10 -translate-x-1/2 -translate-y-1/2 cursor-move touch-none rounded-full border-2 border-dashed border-white bg-violet/30 shadow"
              style={{ left: pos.x * size.w, top: pos.y * size.h }}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              role="slider"
              tabIndex={0}
              aria-label="Position of the selected layer: drag, or use the arrow keys"
              aria-valuenow={Math.round(pos.x * 100)}
              aria-valuetext={`${Math.round(pos.x * 100)}% across, ${Math.round(pos.y * 100)}% down`}
              onKeyDown={(e) => {
                if (!sel || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
                e.preventDefault();
                e.stopPropagation();
                const step = e.shiftKey ? 0.05 : 0.01;
                const dx = e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
                const dy = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
                const next = sel.type === "text" ? updateClip(p, sel.id, { x: sel.x + dx, y: sel.y + dy } as Partial<TextClip>) : isMedia(sel) ? updateClip(p, sel.id, { transform: { ...sel.transform, x: sel.transform.x + dx, y: sel.transform.y + dy } }) : p;
                ed.apply(next, `stage-move:${sel.id}`);
              }}
            />
          )}
        </div>
        {!p.clips.length && (
          <p className="pointer-events-none absolute inset-0 flex items-center justify-center p-6 text-center text-sm font-semibold text-white/70">Import a video, pictures or music to start. Everything stays on this device.</p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-1 rounded-xl border-2 border-ink bg-white px-1.5 py-1">
        <IconBtn label="Go to previous edit" shortcut="↑" onClick={() => onJump(-1)}>
          <SkipBack size={15} />
        </IconBtn>
        <IconBtn label="Back one frame" shortcut="←" onClick={() => onStep(-1)}>
          <StepBack size={15} />
        </IconBtn>
        <button
          type="button"
          onClick={onToggle}
          aria-label={playing ? "Pause" : "Play"}
          title={`${playing ? "Pause" : "Play"} (Space)`}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-ink bg-violet text-white shadow-chunky-sm hover:bg-violet-deep focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac"
        >
          {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" className="translate-x-px" />}
        </button>
        <IconBtn label="Forward one frame" shortcut="→" onClick={() => onStep(1)}>
          <StepForward size={15} />
        </IconBtn>
        <IconBtn label="Go to next edit" shortcut="↓" onClick={() => onJump(1)}>
          <SkipForward size={15} />
        </IconBtn>
        <span className="ml-1 font-mono text-[11.5px] font-semibold text-ink" aria-live="off">
          <span className="sm:hidden">{formatTime(time, 1)}</span>
          <span className="hidden sm:inline">{formatTimecode(time, p.canvas.fps)}</span>
          <span className="text-ink-muted"> / {formatTime(ed.duration, 1)}</span>
        </span>
        <input
          type="range"
          min={0}
          max={Math.max(0.01, ed.duration)}
          step={1 / p.canvas.fps}
          value={Math.min(time, ed.duration)}
          onChange={(e) => onSeek(parseFloat(e.target.value))}
          aria-label="Scrub"
          className="mx-1 min-w-[60px] flex-1 accent-violet"
        />
        <IconBtn label="Loop playback" shortcut="L" active={loop} onClick={onLoop}>
          <Repeat size={15} />
        </IconBtn>
        <IconBtn label="Safe-area and thirds guides" active={guides} onClick={() => setGuides((g) => !g)}>
          <Grid3x3 size={15} />
        </IconBtn>
        <IconBtn label={fullscreen ? "Exit full screen" : "Full screen editor"} shortcut="F" onClick={onFullscreen}>
          {fullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
        </IconBtn>
      </div>
    </div>
  );
}
