"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Headphones, Plus, Trash2, Volume2, VolumeX } from "lucide-react";
import { spectrogramColumns, SPECTROGRAM_LUT } from "../dsp/spectrogram";
import { dbToGain } from "../dsp/types";
import { fadeGain } from "../engine/fades";
import { fxKey } from "../engine/fx-chain";
import * as ops from "../engine/project";
import type { Clip, Project } from "../engine/types";
import { SOUND_DRAG_TYPE, getSound } from "../library/manifest";
import { loadSoundBuffer } from "../library/loader";
import { drawWave, themeColor, useThemeVersion } from "../ui/Waveform";
import { fmtTime, gridStep } from "../ui/time";
import type { Editor } from "./useEditor";
import { cn } from "@/lib/utils";

const RULER_H = 30;
const EDGE = 7;

type Drag =
  | { kind: "move"; id: string; x0: number; y0: number; t0: number; base: Project; moved: boolean; key: string; shift: boolean }
  | { kind: "trimL" | "trimR"; id: string; base: Project; key: string }
  | { kind: "fadeIn" | "fadeOut"; id: string; base: Project; key: string }
  | { kind: "range"; t0: number; track: number; moved: boolean; x0: number }
  | { kind: "seek" };

export function Timeline({ ed, mode, compact }: { ed: Editor; mode: "wave" | "spectrogram"; compact: boolean }) {
  const { project, view, setView } = ed;
  const trackH = compact ? 76 : 92;
  const headerW = compact ? 104 : 196;
  const lanesRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rulerRef = useRef<HTMLCanvasElement>(null);
  const [width, setWidth] = useState(800);
  const theme = useThemeVersion();
  const drag = useRef<Drag | null>(null);
  const [hover, setHover] = useState<string>("default");
  const [dropTrack, setDropTrack] = useState<number | null>(null);
  const specCache = useRef(new Map<string, ImageData>());
  const [specVersion, setSpecVersion] = useState(0);

  useLayoutEffect(() => {
    const el = lanesRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(120, Math.floor(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const pps = view.pxPerSec;
  const tAt = useCallback((x: number) => view.scroll + x / pps, [view.scroll, pps]);
  const xAt = useCallback((t: number) => (t - view.scroll) * pps, [view.scroll, pps]);
  const lanesHeight = Math.max(trackH, project.tracks.length * trackH);

  const pendingSpec = useRef(new Set<string>());
  const scheduleSpectrogram = (key: string, buffer: AudioBuffer, fromSample: number, spp: number, cols: number, rows: number) => {
    if (pendingSpec.current.has(key)) return;
    pendingSpec.current.add(key);
    setTimeout(() => {
      const ch = buffer.getChannelData(0);
      const start = Math.max(0, Math.floor(fromSample));
      const end = Math.min(ch.length, Math.ceil(fromSample + cols * spp));
      if (end - start < 64) return;
      const fftSize = spp < 64 ? 512 : spp < 256 ? 1024 : 2048;
      const s = spectrogramColumns(ch, buffer.sampleRate, { fftSize, startSample: start, endSample: end, columns: Math.min(cols, 1600), rows, minDb: -100, maxDb: -10, scale: "log" });
      const img = new ImageData(s.columns, s.rows);
      for (let x = 0; x < s.columns; x++)
        for (let r = 0; r < s.rows; r++) {
          const v = s.data[x * s.rows + r];
          const o = ((s.rows - 1 - r) * s.columns + x) * 4;
          img.data[o] = SPECTROGRAM_LUT[v * 3];
          img.data[o + 1] = SPECTROGRAM_LUT[v * 3 + 1];
          img.data[o + 2] = SPECTROGRAM_LUT[v * 3 + 2];
          img.data[o + 3] = 255;
        }
      if (specCache.current.size > 60) specCache.current.clear();
      specCache.current.set(key, img);
      pendingSpec.current.delete(key);
      setSpecVersion((v) => v + 1);
    }, 30);
  };

  // ---- drawing

  const colorOf = useCallback((el: Element, name: string) => themeColor(el, `--color-${name}`, "#5b3df5"), []);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    const h = lanesHeight;
    c.width = Math.round(width * dpr);
    c.height = Math.round(h * dpr);
    const g = c.getContext("2d");
    if (!g) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, width, h);
    const ink = themeColor(c, "--color-ink", "#15112e");
    const paper = themeColor(c, "--color-white", "#ffffff");
    const muted = themeColor(c, "--color-ink-muted", "#6b6790");
    // Grid
    const step = gridStep(pps);
    g.fillStyle = ink;
    g.globalAlpha = 0.07;
    for (let t = Math.floor(view.scroll / step) * step; t < view.scroll + width / pps; t += step) g.fillRect(Math.round(xAt(t)), 0, 1, h);
    g.globalAlpha = 0.12;
    for (let i = 1; i <= project.tracks.length; i++) g.fillRect(0, i * trackH - 1, width, 1);
    g.globalAlpha = 1;

    const audible = ops.audibleTracks(project);
    project.tracks.forEach((tr, ti) => {
      const y0 = ti * trackH + 4;
      const hh = trackH - 8;
      const col = colorOf(c, tr.color);
      const soft = colorOf(c, `${tr.color}-soft`);
      for (const clip of project.clips) {
        if (clip.trackId !== tr.id) continue;
        const x0 = xAt(clip.start);
        const x1 = xAt(clip.start + clip.duration);
        if (x1 < -2 || x0 > width + 2) continue;
        const sel = ed.selectedClips.has(clip.id);
        const dim = clip.muted || !audible.has(tr.id);
        const cx0 = Math.max(-4, x0);
        const cx1 = Math.min(width + 4, x1);
        // Body
        g.globalAlpha = dim ? 0.45 : 1;
        g.fillStyle = sel ? soft : paper;
        roundRect(g, cx0, y0, cx1 - cx0, hh, 8);
        g.fill();
        g.lineWidth = sel ? 3 : 2;
        g.strokeStyle = sel ? themeColor(c, "--color-violet", "#5b3df5") : ink;
        g.stroke();
        // Waveform / spectrogram
        const play = ed.store.playable(clip.sourceId, clip.fx);
        g.save();
        roundRect(g, cx0 + 1, y0 + 1, cx1 - cx0 - 2, hh - 2, 7);
        g.clip();
        const label = 16;
        const wy0 = y0 + label;
        const wh = hh - label - 2;
        if (play) {
          const audio = play.audio;
          const sr = audio.buffer.sampleRate;
          const visX0 = Math.max(0, x0);
          const visX1 = Math.min(width, x1);
          const fromSample = (clip.offset + (tAt(visX0) - clip.start)) * sr;
          const spp = sr / pps;
          if (mode === "spectrogram") {
            const key = `${clip.id}|${fxKey(clip.sourceId, clip.fx)}|${clip.offset}|${clip.start}|${pps.toFixed(4)}|${view.scroll.toFixed(4)}|${Math.round(visX1 - visX0)}|${wh}`;
            const img = specCache.current.get(key);
            if (img) {
              const tmp = document.createElement("canvas");
              tmp.width = img.width;
              tmp.height = img.height;
              tmp.getContext("2d")!.putImageData(img, 0, 0);
              g.drawImage(tmp, visX0, wy0, visX1 - visX0, wh);
            } else scheduleSpectrogram(key, audio.buffer, fromSample, spp, Math.max(1, Math.round(visX1 - visX0)), Math.max(8, Math.round(wh)));
          } else {
            g.fillStyle = col;
            g.strokeStyle = col;
            const n = Math.min(2, audio.buffer.numberOfChannels);
            const laneH = wh / n;
            const gain = dbToGain(clip.gainDb);
            for (let ch = 0; ch < n; ch++) drawWave(g, audio, ch, fromSample, spp, visX0, Math.ceil(visX1 - visX0), wy0 + laneH * ch + laneH / 2, laneH / 2 - 1, gain);
          }
          if (play.pending) {
            g.fillStyle = ink;
            g.globalAlpha = 0.08;
            g.fillRect(cx0, y0, cx1 - cx0, hh);
            g.globalAlpha = 1;
          }
        }
        // Fades
        g.strokeStyle = ink;
        g.lineWidth = 1.5;
        g.fillStyle = ink;
        const drawFade = (start: number, dur: number, out: boolean, curve: Clip["fadeIn"]["curve"]) => {
          if (dur <= 0) return;
          const fx0 = xAt(start);
          const fw = dur * pps;
          g.globalAlpha = 0.12;
          g.beginPath();
          g.moveTo(fx0, y0);
          for (let i = 0; i <= 24; i++) {
            const x = i / 24;
            const gn = fadeGain(curve, out ? 1 - x : x);
            g.lineTo(fx0 + x * fw, y0 + (1 - gn) * hh);
          }
          g.lineTo(fx0 + (out ? fw : 0), y0);
          g.fill();
          g.globalAlpha = 0.9;
          g.beginPath();
          for (let i = 0; i <= 24; i++) {
            const x = i / 24;
            const gn = fadeGain(curve, out ? 1 - x : x);
            if (i === 0) g.moveTo(fx0, y0 + (1 - gn) * hh);
            else g.lineTo(fx0 + x * fw, y0 + (1 - gn) * hh);
          }
          g.stroke();
          g.globalAlpha = 1;
        };
        drawFade(clip.start, clip.fadeIn.duration, false, clip.fadeIn.curve);
        drawFade(clip.start + clip.duration - clip.fadeOut.duration, clip.fadeOut.duration, true, clip.fadeOut.curve);
        // Label
        g.globalAlpha = dim ? 0.6 : 1;
        g.fillStyle = ink;
        g.font = "700 11px ui-sans-serif, system-ui, sans-serif";
        const lx = Math.max(cx0, 0) + 8;
        const tags = [clip.groupId ? "▣" : "", Object.keys(clip.fx).length ? "fx" : "", clip.muted ? "muted" : "", play?.pending ? "processing…" : "", clip.gainDb ? `${clip.gainDb > 0 ? "+" : ""}${clip.gainDb.toFixed(1)} dB` : ""].filter(Boolean).join(" · ");
        g.fillText(`${clip.name}${tags ? `  ${tags}` : ""}`, lx, y0 + 12, Math.max(0, cx1 - lx - 6));
        // Fade handles on the selected clip
        if (sel) {
          g.fillStyle = themeColor(c, "--color-butter", "#ffd45c");
          g.strokeStyle = ink;
          g.lineWidth = 2;
          for (const hx of [xAt(clip.start + clip.fadeIn.duration), xAt(clip.start + clip.duration - clip.fadeOut.duration)]) {
            g.beginPath();
            g.arc(hx, y0 + 2, 5, 0, Math.PI * 2);
            g.fill();
            g.stroke();
          }
        }
        g.restore();
        g.globalAlpha = 1;
      }
    });
    // Markers
    g.fillStyle = themeColor(c, "--color-coral", "#ff8a6b");
    for (const m of project.markers) {
      const x = xAt(m.time);
      if (x < 0 || x > width) continue;
      g.globalAlpha = 0.8;
      g.fillRect(Math.round(x), 0, 1.5, h);
    }
    g.globalAlpha = 1;
    void muted;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project, view, width, theme, ed.selectedClips, ed.storeVersion, mode, specVersion, trackH, lanesHeight]);


  // Ruler
  useEffect(() => {
    const c = rulerRef.current;
    if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    c.width = Math.round(width * dpr);
    c.height = RULER_H * dpr;
    const g = c.getContext("2d")!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, width, RULER_H);
    const ink = themeColor(c, "--color-ink", "#15112e");
    const step = gridStep(pps);
    g.fillStyle = ink;
    g.font = "700 10px ui-monospace, SFMono-Regular, Menlo, monospace";
    const decimals = step < 0.01 ? 3 : step < 0.1 ? 2 : step < 1 ? 1 : 0;
    for (let t = Math.floor(view.scroll / step) * step; t < view.scroll + width / pps; t += step) {
      const x = Math.round(xAt(t));
      g.globalAlpha = 0.9;
      g.fillRect(x, RULER_H - 9, 1, 9);
      g.fillText(fmtTime(t, decimals), x + 3, RULER_H - 12);
      g.globalAlpha = 0.4;
      for (let k = 1; k < 5; k++) g.fillRect(Math.round(xAt(t + (k * step) / 5)), RULER_H - 4, 1, 4);
    }
    g.globalAlpha = 1;
    if (ed.range) {
      g.fillStyle = themeColor(c, "--color-violet", "#5b3df5");
      g.globalAlpha = 0.35;
      g.fillRect(xAt(ed.range.start), 0, (ed.range.end - ed.range.start) * pps, RULER_H);
      g.globalAlpha = 1;
    }
  }, [view, width, theme, pps, xAt, ed.range]);

  // ---- interaction

  const hit = useCallback(
    (x: number, y: number) => {
      const ti = Math.floor(y / trackH);
      const track = project.tracks[ti];
      if (!track) return { ti, track: undefined, clip: undefined, zone: "none" as const };
      const t = tAt(x);
      const clips = project.clips.filter((c) => c.trackId === track.id && t >= c.start - EDGE / pps && t <= c.start + c.duration + EDGE / pps);
      const clip = clips[clips.length - 1];
      if (!clip) return { ti, track, clip: undefined, zone: "none" as const };
      const x0 = xAt(clip.start);
      const x1 = xAt(clip.start + clip.duration);
      const yIn = y - ti * trackH;
      const sel = ed.selectedClips.has(clip.id);
      if (sel && yIn < 16) {
        if (Math.abs(x - xAt(clip.start + clip.fadeIn.duration)) < 9) return { ti, track, clip, zone: "fadeIn" as const };
        if (Math.abs(x - xAt(clip.start + clip.duration - clip.fadeOut.duration)) < 9) return { ti, track, clip, zone: "fadeOut" as const };
      }
      if (x1 - x0 > 3 * EDGE) {
        if (x - x0 < EDGE) return { ti, track, clip, zone: "trimL" as const };
        if (x1 - x < EDGE) return { ti, track, clip, zone: "trimR" as const };
      }
      return { ti, track, clip, zone: "body" as const };
    },
    [project, trackH, tAt, xAt, pps, ed.selectedClips],
  );

  const snapT = useCallback(
    (t: number, ignore?: Set<string>) => (ed.snap ? ops.snapTime(ed.project, t, 8 / pps, [ed.playheadRef.current], ignore) : t),
    [ed.snap, ed.project, pps, ed.playheadRef],
  );

  const local = (e: React.PointerEvent | React.DragEvent | React.MouseEvent) => {
    const r = lanesRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top + (lanesRef.current!.scrollTop ?? 0) };
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const { x, y } = local(e);
    const h = hit(x, y);
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    if (h.track) ed.setSelectedTrack(h.track.id);
    if (!h.clip || e.altKey) {
      ed.seek(snapT(tAt(x)));
      if (!e.shiftKey) ed.setSelectedClips(new Set());
      drag.current = { kind: "range", t0: snapT(tAt(x)), track: h.ti, moved: false, x0: x };
      return;
    }
    const key = `${h.zone}-${h.clip.id}-${Date.now()}`;
    if (h.zone === "body") {
      if (e.shiftKey || e.metaKey || e.ctrlKey) {
        const s = new Set(ed.selectedClips);
        if (s.has(h.clip.id)) s.delete(h.clip.id);
        else s.add(h.clip.id);
        ed.setSelectedClips(s);
      } else if (!ed.selectedClips.has(h.clip.id)) ed.setSelectedClips(new Set([h.clip.id]));
      drag.current = { kind: "move", id: h.clip.id, x0: x, y0: y, t0: h.clip.start, base: project, moved: false, key, shift: e.shiftKey };
    } else {
      ed.setSelectedClips(new Set([h.clip.id]));
      drag.current = { kind: h.zone, id: h.clip.id, base: project, key };
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const { x, y } = local(e);
    const d = drag.current;
    if (!d) {
      const h = hit(x, y);
      setHover(h.zone === "trimL" || h.zone === "trimR" ? "ew-resize" : h.zone === "fadeIn" || h.zone === "fadeOut" ? "col-resize" : h.zone === "body" ? "grab" : "text");
      return;
    }
    if (d.kind === "range") {
      if (Math.abs(x - d.x0) < 3 && !d.moved) return;
      d.moved = true;
      const t = snapT(tAt(x));
      ed.setRange({ start: Math.max(0, Math.min(d.t0, t)), end: Math.max(d.t0, t) });
      autoScroll(x);
      return;
    }
    if (d.kind === "seek") return;
    const base = d.base;
    const clip = base.clips.find((c) => c.id === d.id);
    if (!clip) return;
    const srcDur = ops.processedDuration(ed.sourceDuration(clip.sourceId), clip.fx);
    if (d.kind === "move") {
      if (!d.moved && Math.abs(x - d.x0) < 4 && Math.abs(y - d.y0) < 6) return;
      d.moved = true;
      const ids = ed.selectedClips.has(clip.id) ? [...ed.selectedClips] : [clip.id];
      const moving = ops.withGroups(base, ids);
      let start = d.t0 + (x - d.x0) / pps;
      if (ed.snap) {
        const s1 = snapT(start, moving);
        const s2 = snapT(start + clip.duration, moving) - clip.duration;
        start = Math.abs(s1 - start) <= Math.abs(s2 - start) ? s1 : s2;
      }
      const trackDelta = Math.round((y - d.y0) / trackH);
      ed.commit(ops.moveClips(base, moving, start - clip.start, trackDelta), "Move", d.key);
      autoScroll(x);
    } else if (d.kind === "trimL") ed.commit(ops.trimClipStart(base, clip.id, snapT(tAt(x), new Set([clip.id])), srcDur), "Trim start", d.key);
    else if (d.kind === "trimR") ed.commit(ops.trimClipEnd(base, clip.id, snapT(tAt(x), new Set([clip.id])), srcDur), "Trim end", d.key);
    else if (d.kind === "fadeIn") ed.commit(ops.updateClip(base, clip.id, { fadeIn: { ...clip.fadeIn, duration: Math.max(0, tAt(x) - clip.start) } }), "Fade in", d.key);
    else if (d.kind === "fadeOut") ed.commit(ops.updateClip(base, clip.id, { fadeOut: { ...clip.fadeOut, duration: Math.max(0, clip.start + clip.duration - tAt(x)) } }), "Fade out", d.key);
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (d.kind === "range" && !d.moved) ed.setRange(null);
    if (d.kind === "move" && !d.moved) {
      const { x } = local(e);
      if (!d.shift) ed.setSelectedClips(new Set([d.id]));
      ed.seek(snapT(tAt(x)));
    }
    ed.sealHistory();
  };

  const autoScroll = (x: number) => {
    if (x > width - 30) setView((v) => ({ ...v, scroll: v.scroll + 20 / v.pxPerSec }));
    else if (x < 30 && view.scroll > 0) setView((v) => ({ ...v, scroll: Math.max(0, v.scroll - 20 / v.pxPerSec) }));
  };

  const onWheel = useCallback(
    (e: WheelEvent) => {
      const r = lanesRef.current!.getBoundingClientRect();
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const t = view.scroll + (e.clientX - r.left) / view.pxPerSec;
        ed.zoom(Math.exp(-e.deltaY * 0.0025), t, width);
        return;
      }
      const dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
      if (dx) {
        e.preventDefault();
        setView((v) => ({ ...v, scroll: Math.max(0, v.scroll + dx / v.pxPerSec) }));
      }
    },
    [view, ed, width, setView],
  );
  useEffect(() => {
    const el = lanesRef.current;
    const ru = rulerRef.current?.parentElement;
    if (!el) return;
    el.addEventListener("wheel", onWheel, { passive: false });
    ru?.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      ru?.removeEventListener("wheel", onWheel);
    };
  }, [onWheel]);

  // Keep the playhead in view while playing.
  useEffect(() => {
    if (!ed.playing) return;
    const x = (ed.playhead - view.scroll) * pps;
    if (x > width * 0.92 || x < 0) setView((v) => ({ ...v, scroll: Math.max(0, ed.playhead - (width * 0.1) / v.pxPerSec) }));
  }, [ed.playhead, ed.playing, pps, view.scroll, width, setView]);

  // Drops: files from the desktop, or sounds from the library.
  const onDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setDropTrack(null);
    const { x, y } = local(e);
    const ti = Math.floor(y / trackH);
    const track = project.tracks[ti];
    const at = Math.max(0, snapT(tAt(x)));
    const soundId = e.dataTransfer.getData(SOUND_DRAG_TYPE);
    if (soundId) {
      const sound = getSound(soundId);
      if (!sound) return;
      ed.setBusy(`Adding ${sound.name}`);
      try {
        const buf = await loadSoundBuffer(sound, ed.getTransport().ctx);
        ed.addBuffer(sound.name, buf, { trackId: track?.id, at, newTrack: sound.kind === "music" ? "Music" : "Sound effects" });
      } catch (err) {
        ed.setErrors([err instanceof Error ? err.message : String(err)]);
      } finally {
        ed.setBusy(null);
      }
      return;
    }
    const files = Array.from(e.dataTransfer.files);
    if (files.length) await ed.importFiles(files, { trackId: track?.id, at });
  };

  const playheadX = (ed.playhead - view.scroll) * pps;
  const totalWidthSec = Math.max(ed.duration * 1.1, view.scroll + width / pps, 10);
  const audible = useMemo(() => ops.audibleTracks(project), [project]);

  return (
    <div className="flex min-h-0 flex-col">
      <div className="flex min-h-0 flex-1 overflow-hidden rounded-xl border-2 border-ink bg-white">
        {/* Track headers + lanes share one vertical scroll */}
        <div className="kp-scroll flex min-h-0 w-full flex-col overflow-y-auto overflow-x-hidden" style={{ maxHeight: compact ? 380 : 440 }}>
          <div className="sticky top-0 z-30 flex border-b-2 border-ink bg-cream">
            <div className="flex shrink-0 items-center justify-between border-r-2 border-ink px-2" style={{ width: headerW, height: RULER_H }}>
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-ink-muted">{project.tracks.length} tracks</span>
              <button type="button" onClick={ed.addTrack} aria-label="Add track" title="Add track" className="rounded-md border-2 border-ink bg-white p-0.5 hover:bg-butter-soft">
                <Plus size={13} />
              </button>
            </div>
            <div
              className="relative min-w-0 flex-1 cursor-pointer touch-none"
              style={{ height: RULER_H }}
              onPointerDown={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                drag.current = { kind: "seek" };
                e.currentTarget.setPointerCapture(e.pointerId);
                ed.seek(tAt(e.clientX - r.left));
              }}
              onPointerMove={(e) => {
                if (drag.current?.kind !== "seek") return;
                const r = e.currentTarget.getBoundingClientRect();
                ed.seek(tAt(e.clientX - r.left));
              }}
              onPointerUp={() => (drag.current = null)}
              role="slider"
              tabIndex={0}
              aria-label="Playhead position"
              aria-valuemin={0}
              aria-valuemax={Math.round(ed.duration)}
              aria-valuenow={Math.round(ed.playhead * 10) / 10}
              aria-valuetext={fmtTime(ed.playhead, 2)}
            >
              <canvas ref={rulerRef} className="pointer-events-none absolute inset-0 h-full w-full" />
              {project.markers.map((m) => {
                const x = (m.time - view.scroll) * pps;
                if (x < -40 || x > width) return null;
                return (
                  <button
                    key={m.id}
                    type="button"
                    title={`${m.label} · ${fmtTime(m.time)}`}
                    aria-label={`Marker ${m.label} at ${fmtTime(m.time)}`}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => ed.seek(m.time)}
                    className="absolute top-0 z-10 max-w-[120px] -translate-x-px truncate rounded-br-md border-2 border-l-0 border-t-0 border-ink bg-coral px-1 font-mono text-[9.5px] font-bold leading-[14px] text-ink"
                    style={{ left: x }}
                  >
                    {m.label}
                  </button>
                );
              })}
              {playheadX >= 0 && playheadX <= width && (
                <div className="pointer-events-none absolute bottom-0 z-20 h-0 w-0 -translate-x-[6px] border-x-[6px] border-t-[8px] border-x-transparent border-t-coral" style={{ left: playheadX }} />
              )}
            </div>
          </div>
          <div className="flex">
            {/* Headers */}
            <div className="shrink-0 border-r-2 border-ink bg-cream" style={{ width: headerW }}>
              {project.tracks.map((t) => (
                <TrackHeader key={t.id} ed={ed} trackId={t.id} height={trackH} compact={compact} audible={audible.has(t.id)} />
              ))}
              {project.tracks.length === 0 && <div style={{ height: trackH }} />}
            </div>
            {/* Lanes */}
            <div
              ref={lanesRef}
              className={cn("relative min-w-0 flex-1 select-none", dropTrack !== null && "bg-butter-soft")}
              style={{ height: lanesHeight, cursor: hover, touchAction: "pan-y" }}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onPointerLeave={() => setHover("default")}
              onDoubleClick={(e) => {
                const { x, y } = local(e);
                const h = hit(x, y);
                if (h.clip) ed.setSelectedClips(new Set([h.clip.id]));
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setDropTrack(Math.floor(local(e).y / trackH));
              }}
              onDragLeave={() => setDropTrack(null)}
              onDrop={(e) => void onDrop(e)}
              aria-label="Timeline: drag clips to move them, drag their edges to trim, drag on empty space to select a time range"
              role="application"
            >
              <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />
              {ed.range && (
                <div
                  className="pointer-events-none absolute inset-y-0 border-x-2 border-violet bg-violet/15"
                  style={{ left: (ed.range.start - view.scroll) * pps, width: Math.max(1, (ed.range.end - ed.range.start) * pps) }}
                />
              )}
              {playheadX >= 0 && playheadX <= width && <div className="pointer-events-none absolute inset-y-0 z-20 w-0.5 bg-coral" style={{ left: playheadX }} />}
              {project.tracks.length === 0 && (
                <p className="pointer-events-none absolute inset-0 flex items-center justify-center px-4 text-center text-sm text-ink-muted">Import audio, record, or drop files and library sounds here.</p>
              )}
            </div>
          </div>
        </div>
      </div>
      {/* Overview: the whole project with the visible window; drag to scroll */}
      <Overview ed={ed} width={width} totalSec={totalWidthSec} headerW={headerW} />
    </div>
  );
}

function Overview({ ed, width, totalSec, headerW }: { ed: Editor; width: number; totalSec: number; headerW: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const visSec = width / ed.view.pxPerSec;
  const left = (ed.view.scroll / totalSec) * 100;
  const w = Math.min(100, (visSec / totalSec) * 100);
  const move = (clientX: number) => {
    const r = ref.current!.getBoundingClientRect();
    const t = ((clientX - r.left) / r.width) * totalSec - visSec / 2;
    ed.setView((v) => ({ ...v, scroll: Math.max(0, t) }));
  };
  return (
    <div className="mt-2 flex items-center gap-2" style={{ paddingLeft: headerW }}>
      <div
        ref={ref}
        className="relative h-3 flex-1 cursor-pointer touch-none rounded-full border-2 border-ink bg-white"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          move(e.clientX);
        }}
        onPointerMove={(e) => e.buttons && move(e.clientX)}
        role="scrollbar"
        aria-label="Scroll the timeline"
        aria-orientation="horizontal"
        aria-controls="kp-timeline"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(left)}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") ed.setView((v) => ({ ...v, scroll: v.scroll + visSec * 0.2 }));
          if (e.key === "ArrowLeft") ed.setView((v) => ({ ...v, scroll: Math.max(0, v.scroll - visSec * 0.2) }));
        }}
      >
        {ed.duration > 0 && <div className="absolute inset-y-0 left-0 rounded-full bg-lilac-soft" style={{ width: `${Math.min(100, (ed.duration / totalSec) * 100)}%` }} />}
        <div className="absolute -inset-y-[2px] rounded-full border-2 border-ink bg-violet/70" style={{ left: `${left}%`, width: `${Math.max(2, w)}%` }} />
      </div>
    </div>
  );
}

function TrackHeader({ ed, trackId, height, compact, audible }: { ed: Editor; trackId: string; height: number; compact: boolean; audible: boolean }) {
  const t = ed.project.tracks.find((x) => x.id === trackId)!;
  const selected = ed.selectedTrack === trackId;
  const update = (patch: Partial<typeof t>, label: string, key?: string) => ed.commit(ops.updateTrack(ed.project, trackId, patch), label, key);
  return (
    <div
      className={cn("relative flex flex-col justify-center gap-1 border-b border-ink/15 px-2", selected ? "bg-white" : "bg-cream")}
      style={{ height }}
      onClick={() => ed.setSelectedTrack(trackId)}
    >
      <span className={cn("absolute inset-y-2 left-0 w-1 rounded-r", `bg-${t.color}`)} aria-hidden="true" />
      <div className="flex items-center gap-1 pl-1">
        <input
          value={t.name}
          onChange={(e) => update({ name: e.target.value }, "Rename track", `name-${trackId}`)}
          onBlur={ed.sealHistory}
          aria-label="Track name"
          className="min-w-0 flex-1 truncate rounded bg-transparent px-1 font-display text-[12.5px] font-bold text-ink focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
        />
        {!compact && (
          <button type="button" onClick={() => ed.commit(ops.removeTrack(ed.project, trackId), "Remove track")} aria-label={`Remove ${t.name}`} title="Remove track" className="rounded p-0.5 text-ink-muted hover:bg-coral-soft hover:text-ink">
            <Trash2 size={12} />
          </button>
        )}
      </div>
      <div className="flex items-center gap-1 pl-1">
        <button
          type="button"
          onClick={() => update({ mute: !t.mute }, t.mute ? "Unmute" : "Mute")}
          aria-pressed={t.mute}
          aria-label={`Mute ${t.name}`}
          title="Mute"
          className={cn("inline-flex h-6 w-6 items-center justify-center rounded-md border-2 border-ink text-[10px] font-extrabold", t.mute ? "bg-coral" : "bg-white")}
        >
          {t.mute ? <VolumeX size={12} /> : "M"}
        </button>
        <button
          type="button"
          onClick={() => update({ solo: !t.solo }, t.solo ? "Unsolo" : "Solo")}
          aria-pressed={t.solo}
          aria-label={`Solo ${t.name}`}
          title="Solo"
          className={cn("inline-flex h-6 w-6 items-center justify-center rounded-md border-2 border-ink text-[10px] font-extrabold", t.solo ? "bg-butter" : "bg-white")}
        >
          {t.solo ? <Headphones size={12} /> : "S"}
        </button>
        {!compact && (
          <span className={cn("ml-auto font-mono text-[10px] font-bold", audible ? "text-ink-soft" : "text-ink-muted line-through")}>
            {t.gainDb > 0 ? "+" : ""}
            {t.gainDb.toFixed(1)} dB
          </span>
        )}
      </div>
      {!compact && (
        <div className="flex items-center gap-1.5 pl-1">
          <Volume2 size={11} className="shrink-0 text-ink-muted" aria-hidden="true" />
          <input
            type="range"
            min={-36}
            max={12}
            step={0.5}
            value={t.gainDb}
            onChange={(e) => update({ gainDb: Number(e.target.value) }, "Track volume", `vol-${trackId}`)}
            onPointerUp={ed.sealHistory}
            onDoubleClick={() => update({ gainDb: 0 }, "Reset volume")}
            aria-label={`${t.name} volume`}
            className="h-1 min-w-0 flex-1 accent-violet"
          />
          <input
            type="range"
            min={-1}
            max={1}
            step={0.05}
            value={t.pan}
            onChange={(e) => update({ pan: Number(e.target.value) }, "Pan", `pan-${trackId}`)}
            onPointerUp={ed.sealHistory}
            onDoubleClick={() => update({ pan: 0 }, "Center pan")}
            aria-label={`${t.name} pan`}
            title={`Pan ${t.pan === 0 ? "center" : t.pan < 0 ? `${Math.round(-t.pan * 100)}% left` : `${Math.round(t.pan * 100)}% right`}`}
            className="h-1 w-10 shrink-0 accent-ink"
          />
        </div>
      )}
    </div>
  );
}

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  g.beginPath();
  g.moveTo(x + rr, y);
  g.arcTo(x + w, y, x + w, y + h, rr);
  g.arcTo(x + w, y + h, x, y + h, rr);
  g.arcTo(x, y + h, x, y, rr);
  g.arcTo(x, y, x + w, y, rr);
  g.closePath();
}
