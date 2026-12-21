"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { rangeMinMax } from "../engine/peaks";
import type { StoredAudio } from "../engine/store";
import { fmtTime } from "./time";

/** Reads a theme colour (CSS variable) so canvases follow light and dark themes. */
export function themeColor(el: Element | null, name: string, fallback: string): string {
  if (!el) return fallback;
  const v = getComputedStyle(el).getPropertyValue(name).trim();
  return v || fallback;
}

/** Redraws when the theme switches (data-theme attribute or system preference). */
export function useThemeVersion(): number {
  const [v, setV] = useState(0);
  useEffect(() => {
    const bump = () => setV((x) => x + 1);
    const mo = new MutationObserver(bump);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", bump);
    return () => {
      mo.disconnect();
      mq.removeEventListener("change", bump);
    };
  }, []);
  return v;
}

/** Draws min/max columns of one channel range into a canvas context. */
export function drawWave(
  g: CanvasRenderingContext2D,
  audio: StoredAudio,
  ch: number,
  fromSample: number,
  samplesPerPx: number,
  x0: number,
  width: number,
  yMid: number,
  half: number,
  gain = 1,
) {
  const data = audio.buffer.getChannelData(Math.min(ch, audio.buffer.numberOfChannels - 1));
  const peaks = audio.peaks;
  const pch = Math.min(ch, peaks.channelCount - 1);
  if (samplesPerPx < 1.5) {
    // Sample level: a line through the samples, with dots when they are far apart.
    g.beginPath();
    let first = true;
    const a = Math.max(0, Math.floor(fromSample));
    const b = Math.min(data.length, Math.ceil(fromSample + width * samplesPerPx) + 1);
    for (let i = a; i < b; i++) {
      const x = x0 + (i - fromSample) / samplesPerPx;
      const y = yMid - Math.max(-1, Math.min(1, data[i] * gain)) * half;
      if (first) g.moveTo(x, y);
      else g.lineTo(x, y);
      first = false;
    }
    g.lineWidth = 1.5;
    g.stroke();
    if (samplesPerPx < 0.12) for (let i = a; i < b; i++) g.fillRect(x0 + (i - fromSample) / samplesPerPx - 2, yMid - data[i] * gain * half - 2, 4, 4);
    return;
  }
  for (let px = 0; px < width; px++) {
    const s0 = fromSample + px * samplesPerPx;
    const s1 = s0 + samplesPerPx;
    if (s1 < 0 || s0 >= data.length) continue;
    let [lo, hi] = rangeMinMax(peaks, data, pch, s0, s1, samplesPerPx);
    lo = Math.max(-1, lo * gain);
    hi = Math.min(1, hi * gain);
    const yTop = yMid - hi * half;
    const h = Math.max(1, (hi - lo) * half);
    g.fillRect(x0 + px, yTop, 1, h);
  }
}

/**
 * A single-file waveform with an optional draggable selection (trimmer),
 * playhead and click-to-seek. Keyboard: the handles are sliders (arrow keys
 * move 0.1 s, Shift+arrow 1 s).
 */
export function Waveform({
  audio,
  height = 150,
  playhead,
  onSeek,
  selection,
  onSelection,
  tone = "violet",
  label = "Waveform",
}: {
  audio: StoredAudio;
  height?: number;
  playhead?: number | null;
  onSeek?: (t: number) => void;
  selection?: { start: number; end: number } | null;
  onSelection?: (s: { start: number; end: number }) => void;
  tone?: "violet" | "mint" | "coral" | "sky";
  label?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [width, setWidth] = useState(600);
  const theme = useThemeVersion();
  const duration = audio.buffer.duration;

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(100, Math.floor(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    c.width = width * dpr;
    c.height = height * dpr;
    const g = c.getContext("2d");
    if (!g) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, width, height);
    const ink = themeColor(c, "--color-ink", "#15112e");
    const fill = themeColor(c, `--color-${tone}`, "#5b3df5");
    const n = audio.buffer.numberOfChannels > 1 ? 2 : 1;
    const laneH = height / n;
    const spp = audio.buffer.length / width;
    for (let ch = 0; ch < n; ch++) {
      const mid = laneH * ch + laneH / 2;
      g.fillStyle = ink;
      g.globalAlpha = 0.12;
      g.fillRect(0, mid, width, 1);
      g.globalAlpha = 1;
      g.fillStyle = fill;
      g.strokeStyle = fill;
      drawWave(g, audio, ch, 0, spp, 0, width, mid, laneH / 2 - 4);
    }
  }, [audio, width, height, tone, theme]);

  const toTime = useCallback((clientX: number) => {
    const r = wrap.current!.getBoundingClientRect();
    return Math.max(0, Math.min(duration, ((clientX - r.left) / r.width) * duration));
  }, [duration]);

  const drag = useRef<null | "start" | "end" | "new">(null);
  const anchor = useRef(0);
  const onDown = (e: React.PointerEvent) => {
    const t = toTime(e.clientX);
    if (onSelection) {
      drag.current = "new";
      anchor.current = t;
      (e.target as Element).setPointerCapture?.(e.pointerId);
    } else onSeek?.(t);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current || !onSelection) return;
    const t = toTime(e.clientX);
    if (drag.current === "new") onSelection({ start: Math.min(anchor.current, t), end: Math.max(anchor.current, t) });
    else if (drag.current === "start" && selection) onSelection({ start: Math.min(t, selection.end - 0.01), end: selection.end });
    else if (drag.current === "end" && selection) onSelection({ start: selection.start, end: Math.max(t, selection.start + 0.01) });
  };
  const onUp = (e: React.PointerEvent) => {
    if (drag.current === "new" && selection && selection.end - selection.start < 0.02) {
      onSeek?.(toTime(e.clientX));
      if (selection.end - selection.start < 0.02) onSelection?.({ start: 0, end: duration });
    }
    drag.current = null;
  };

  const pct = (t: number) => `${(t / duration) * 100}%`;
  const handle = (which: "start" | "end") => {
    if (!selection || !onSelection) return null;
    const t = which === "start" ? selection.start : selection.end;
    const move = (d: number) => onSelection(which === "start" ? { start: Math.max(0, Math.min(selection.end - 0.01, selection.start + d)), end: selection.end } : { start: selection.start, end: Math.min(duration, Math.max(selection.start + 0.01, selection.end + d)) });
    return (
      <div
        role="slider"
        tabIndex={0}
        aria-label={which === "start" ? "Selection start" : "Selection end"}
        aria-valuemin={0}
        aria-valuemax={Math.round(duration * 10) / 10}
        aria-valuenow={Math.round(t * 10) / 10}
        aria-valuetext={fmtTime(t)}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 1 : 0.1;
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            move(-step);
          }
          if (e.key === "ArrowRight") {
            e.preventDefault();
            move(step);
          }
        }}
        onPointerDown={(e) => {
          e.stopPropagation();
          drag.current = which;
          wrap.current?.setPointerCapture?.(e.pointerId);
        }}
        className="absolute top-0 z-10 flex h-full w-5 -translate-x-1/2 cursor-ew-resize touch-none justify-center focus:outline-none focus-visible:[&>span]:ring-2 focus-visible:[&>span]:ring-violet"
        style={{ left: pct(t) }}
      >
        <span className="h-full w-[3px] rounded-full bg-ink" />
        <span className={`absolute ${which === "start" ? "top-0" : "bottom-0"} h-4 w-4 rounded-md border-2 border-ink bg-butter`} />
      </div>
    );
  };

  return (
    <div
      ref={wrap}
      className="relative w-full touch-none select-none overflow-hidden rounded-lg border-2 border-ink bg-cream"
      style={{ height }}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      role="img"
      aria-label={`${label}, ${fmtTime(duration)} long`}
    >
      <canvas ref={canvas} className="pointer-events-none absolute inset-0 h-full w-full" />
      {selection && onSelection && (
        <>
          <div className="pointer-events-none absolute inset-y-0 left-0 bg-ink/45" style={{ width: pct(selection.start) }} />
          <div className="pointer-events-none absolute inset-y-0 right-0 bg-ink/45" style={{ left: pct(selection.end) }} />
          {handle("start")}
          {handle("end")}
        </>
      )}
      {playhead != null && playhead >= 0 && (
        <div className="pointer-events-none absolute inset-y-0 z-20 w-0.5 bg-coral" style={{ left: pct(Math.min(duration, playhead)) }} />
      )}
    </div>
  );
}
