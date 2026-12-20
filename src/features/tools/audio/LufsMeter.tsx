"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, RotateCcw } from "lucide-react";
import { Notice, SecondaryButton } from "@/features/tools/core/ui";
import { Panel, Workbench } from "@/features/tools/kit/ui";
import type { LoudnessResult } from "./dsp";
import { AUDIO_ACCEPT } from "./engine/decode";
import { loudnessInWorker } from "./worker/client";
import { FileChip, MiniTransport, ProgressBar, audioDetail, useAudioFiles, useBufferPlayer, type LoadedAudio } from "./ui/kit";
import { EmptyDrop, Readout, useSpaceKey, useTask } from "./ui/tools-kit";
import { createTimeline, platformGain, PLATFORM_TARGETS, type PlatformTarget } from "./ui/tools-logic";
import { themeColor, useThemeVersion } from "./ui/Waveform";
import { fmtTime, gridStep } from "./ui/time";

/** A signed level with a real minus sign: −14.2, +0.3, −∞. */
function lv(v: number, digits = 1, plus = false): string {
  if (!Number.isFinite(v)) return v > 0 ? "+∞" : "−∞";
  const s = Math.abs(v).toFixed(digits);
  if (Number(s) === 0) return (0).toFixed(digits);
  return v < 0 ? `−${s}` : plus ? `+${s}` : s;
}

interface Measured {
  result: LoudnessResult;
  /** Short-term loudness at the end of each second. */
  timeline: number[];
}

/** Measures a file: the BS.1770 numbers in the worker, the 1 s short-term timeline here with yields. */
async function measure(audio: LoadedAudio, signal: AbortSignal, onProgress: (f: number, l: string) => void): Promise<Measured> {
  const buf = audio.buffer;
  const channels = Array.from({ length: buf.numberOfChannels }, (_, i) => buf.getChannelData(i));
  const worker = loudnessInWorker(channels, buf.sampleRate, signal);
  const tl = createTimeline(buf.sampleRate, channels.length, 1);
  const step = buf.sampleRate * 20;
  for (let s = 0; s < buf.length; s += step) {
    if (signal.aborted) {
      const e = new Error("Cancelled");
      e.name = "AbortError";
      throw e;
    }
    tl.push(channels.map((c) => c.subarray(s, Math.min(buf.length, s + step))));
    onProgress((Math.min(buf.length, s + step) / buf.length) * 0.5, "Drawing loudness over time");
    await new Promise((r) => setTimeout(r, 0));
  }
  onProgress(0.5, "Measuring loudness and true peak");
  const result = await worker;
  return { result, timeline: tl.values() };
}

/** Loudness meter for a whole file: ITU-R BS.1770-4 / EBU R128 readings, a graph and platform gains. */
export default function LufsMeter() {
  const files = useAudioFiles();
  const audio = files.items[0];
  const task = useTask();
  const [measured, setMeasured] = useState<(Measured & { of: LoadedAudio }) | null>(null);
  const player = useBufferPlayer();
  const { run } = task;

  useEffect(() => {
    if (!audio) return;
    void run((signal, onP) => measure(audio, signal, onP)).then((r) => r && setMeasured({ ...r, of: audio }));
  }, [audio, run]);
  const m = measured && measured.of === audio ? measured : null;

  useSpaceKey(() => {
    if (!audio) return;
    if (player.playing) player.stop();
    else void player.play("src", audio.buffer);
  }, !!audio);

  if (!audio) {
    return (
      <Workbench>
        <EmptyDrop
          accept={AUDIO_ACCEPT}
          onFiles={(f) => void files.add(f)}
          title="Choose file to measure"
          subtitle="An audio or video file: MP3, WAV, M4A, FLAC, Ogg, MP4 or MOV. Drop it here or click to browse."
          formatsLabel="Audio or video · measured on this device"
          busy={files.busy}
          errors={files.errors}
        />
      </Workbench>
    );
  }

  const r = m?.result;
  return (
    <Workbench>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Panel title="Loudness" actions={<SecondaryButton onClick={files.reset}><RotateCcw size={13} aria-hidden="true" /> New file</SecondaryButton>}>
          <div className="space-y-3">
            <FileChip name={audio.name} detail={audioDetail(audio)} />
            {task.progress && <ProgressBar value={task.progress.f} label={task.progress.label} />}
            {task.error && <Notice tone="error">{task.error}</Notice>}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              <div className="col-span-2 sm:col-span-1 sm:row-span-2">
                <div className="flex h-full flex-col justify-center rounded-xl border-2 border-ink bg-butter-soft px-3 py-2">
                  <p className="font-display text-[10px] font-bold uppercase tracking-[0.1em] text-ink-soft">Integrated</p>
                  <p className="font-mono text-[40px] font-bold leading-[44px] tabular-nums text-ink" aria-live="polite">
                    {r ? lv(r.integrated) : "…"}
                    <span className="ml-1 text-sm font-semibold text-ink-soft">LUFS</span>
                  </p>
                  <p className="text-[11px] text-ink-muted">Whole file, gated (BS.1770-4)</p>
                </div>
              </div>
              <Readout label="Short-term max" value={r ? lv(r.shortTermMax) : "…"} unit="LUFS" hint="Loudest 3 s" />
              <Readout label="Momentary max" value={r ? lv(r.momentaryMax) : "…"} unit="LUFS" hint="Loudest 400 ms" />
              <Readout label="Loudness range" value={r ? r.lra.toFixed(1) : "…"} unit="LU" hint="LRA (EBU Tech 3342)" />
              <Readout
                label="True peak"
                value={r ? lv(r.truePeakDb, 1, true) : "…"}
                unit="dBTP"
                hint={r ? (r.truePeakDb > -1 ? "Above −1 dBTP" : "Under −1 dBTP") : "4× oversampled"}
                tone={r && r.truePeakDb > -1 ? "bg-coral-soft" : "bg-white"}
              />
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              <Readout label="Sample peak" value={r ? lv(r.samplePeakDb, 1, true) : "…"} unit="dBFS" />
              <div className="col-span-1 flex items-center sm:col-span-2">
                <MiniTransport playing={player.playing === "src"} pos={player.pos} duration={audio.buffer.duration} onPlay={() => void player.play("src", audio.buffer)} onStop={player.stop} />
              </div>
            </div>
            <LoudnessGraph
              values={m?.timeline ?? null}
              integrated={r?.integrated}
              duration={audio.buffer.duration}
              playhead={player.playing === "src" ? player.pos : null}
              onSeek={(t) => void player.play("src", audio.buffer, t)}
            />
          </div>
        </Panel>
        <Panel title="Platform targets">
          <div className="space-y-3">
            <PlatformTable integrated={r?.integrated} truePeak={r?.truePeakDb} />
            <p className="text-[11px] leading-snug text-ink-muted">
              YouTube only turns louder uploads down. Spotify (default setting) and Apple Music turn loud tracks down and raise quieter ones only as far as the true peak stays under −1 dBTP. Podcast and broadcast rows are delivery targets: the gain you would apply yourself.
            </p>
            <Link
              href="/normalize-audio"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-ink bg-violet px-5 py-2.5 font-display text-sm font-bold text-white shadow-chunky-sm transition-transform hover:-translate-y-px focus:outline-none focus-visible:ring-2 focus-visible:ring-lilac"
            >
              Change the level with Normalize Audio <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </Panel>
      </div>
    </Workbench>
  );
}

function describe(p: PlatformTarget, integrated: number, truePeak: number): { gain: string; text: string; ok: boolean } {
  const g = platformGain(p, integrated, truePeak);
  const amt = `${Math.abs(g.gainDb).toFixed(1)} dB`;
  const ok = Math.abs(integrated - p.target) <= 1;
  if (p.rule === "deliver") {
    if (Math.abs(g.gainDb) < 0.05) return { gain: "0.0", text: "On target", ok: true };
    return { gain: lv(g.gainDb, 1, true), text: `Apply ${lv(g.gainDb, 1, true)} dB${g.needsLimiter ? " (needs a limiter)" : ""}`, ok };
  }
  if (g.gainDb < -0.05) return { gain: lv(g.gainDb, 1, true), text: `Turns it down ${amt}`, ok };
  if (g.gainDb > 0.05) return { gain: lv(g.gainDb, 1, true), text: `Raises it ${amt}${g.limitedByPeak ? " (limited by the peaks)" : ""}`, ok };
  if (p.rule === "down" && integrated < p.target - 0.05) return { gain: "0.0", text: "Leaves it as is (never turns up)", ok };
  if (g.limitedByPeak) return { gain: "0.0", text: "Leaves it as is (no peak headroom)", ok };
  return { gain: "0.0", text: "Leaves it as is", ok };
}

function PlatformTable({ integrated, truePeak }: { integrated?: number; truePeak?: number }) {
  const ready = integrated !== undefined && truePeak !== undefined;
  if (ready && !Number.isFinite(integrated)) return <Notice>The file is silent (below the −70 LUFS gate), so there is no loudness to compare.</Notice>;
  return (
    <div className="overflow-hidden rounded-xl border-2 border-ink">
      <table className="w-full text-left text-[12px] text-ink">
        <caption className="sr-only">Gain each platform or delivery target would apply to this file</caption>
        <thead className="bg-cream font-display text-[10px] uppercase tracking-[0.08em] text-ink-soft">
          <tr>
            <th scope="col" className="px-2.5 py-1.5">Target</th>
            <th scope="col" className="px-2 py-1.5 text-right">LUFS</th>
            <th scope="col" className="px-2.5 py-1.5">What happens</th>
          </tr>
        </thead>
        <tbody>
          {PLATFORM_TARGETS.map((p) => {
            const d = ready ? describe(p, integrated, truePeak) : null;
            return (
              <tr key={p.name} className="border-t-2 border-ink/10 bg-white">
                <th scope="row" className="px-2.5 py-1.5 font-bold">{p.name}</th>
                <td className="px-2 py-1.5 text-right font-mono tabular-nums">{lv(p.target, 0)}</td>
                <td className="px-2.5 py-1.5">
                  {d ? (
                    <span className="flex items-center gap-1.5">
                      <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full border border-ink ${d.ok ? "bg-mint" : "bg-butter"}`} />
                      <span>{d.text}</span>
                    </span>
                  ) : (
                    <span className="text-ink-muted">…</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

const TARGET_LINES = [
  { v: -14, label: "−14 Spotify · YouTube", short: "−14", below: false },
  { v: -16, label: "−16 Apple Music · podcasts", short: "−16", below: true },
  { v: -23, label: "−23 EBU R128", short: "−23", below: false },
];

/** Short-term loudness per second, with target lines; click to play from a point. */
function LoudnessGraph({ values, integrated, duration, playhead, onSeek }: { values: number[] | null; integrated?: number; duration: number; playhead: number | null; onSeek: (t: number) => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [width, setWidth] = useState(600);
  const [hover, setHover] = useState<number | null>(null);
  const theme = useThemeVersion();
  const height = 190;
  const finite = (values ?? []).filter(Number.isFinite);
  const lo = Math.min(-40, Math.floor((Math.min(0, ...finite) - 2) / 10) * 10, Number.isFinite(integrated ?? NaN) ? Math.floor(((integrated as number) - 10) / 10) * 10 : -40);
  const bottom = Math.max(-60, lo);
  const top = 0;
  const padL = 34;
  const padB = 18;

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(200, Math.floor(e.contentRect.width))));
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
    const muted = themeColor(c, "--color-ink-muted", "#6b6790");
    const violet = themeColor(c, "--color-violet", "#5b3df5");
    const coral = themeColor(c, "--color-coral", "#ff8a6b");
    const plotW = width - padL - 4;
    const plotH = height - padB - 6;
    const y = (v: number) => 6 + ((top - Math.max(bottom, Math.min(top, v))) / (top - bottom)) * plotH;
    const x = (t: number) => padL + (t / Math.max(0.001, duration)) * plotW;
    g.font = "10px ui-monospace, SFMono-Regular, Menlo, monospace";
    // grid
    g.textAlign = "right";
    g.textBaseline = "middle";
    for (let v = top; v >= bottom; v -= 10) {
      g.fillStyle = ink;
      g.globalAlpha = 0.1;
      g.fillRect(padL, Math.round(y(v)), plotW, 1);
      g.globalAlpha = 1;
      g.fillStyle = muted;
      g.fillText(v === 0 ? "0" : `−${Math.abs(v)}`, padL - 5, y(v));
    }
    // time axis
    g.textAlign = "center";
    g.textBaseline = "top";
    const step = gridStep(plotW / Math.max(0.001, duration));
    for (let t = 0; t <= duration + 1e-6; t += step) {
      g.fillStyle = muted;
      g.fillText(fmtTime(t, 0), Math.min(width - 16, Math.max(padL + 10, x(t))), height - padB + 4);
    }
    // targets
    g.setLineDash([5, 4]);
    g.lineWidth = 1;
    g.textAlign = "right";
    for (const tl of TARGET_LINES) {
      g.textBaseline = tl.below ? "top" : "bottom";
      g.strokeStyle = muted;
      g.beginPath();
      g.moveTo(padL, Math.round(y(tl.v)) + 0.5);
      g.lineTo(padL + plotW, Math.round(y(tl.v)) + 0.5);
      g.stroke();
      g.fillStyle = muted;
      g.fillText(width < 520 ? tl.short : tl.label, padL + plotW - 3, y(tl.v) + (tl.below ? 2 : -1));
    }
    g.setLineDash([]);
    // integrated
    if (integrated !== undefined && Number.isFinite(integrated)) {
      g.strokeStyle = coral;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(padL, y(integrated));
      g.lineTo(padL + plotW, y(integrated));
      g.stroke();
      g.fillStyle = ink;
      g.textAlign = "left";
      g.textBaseline = "bottom";
      g.fillText(`Integrated ${lv(integrated)}`, padL + 4, y(integrated) - 2);
    }
    // short-term line
    if (values && values.length) {
      g.strokeStyle = violet;
      g.fillStyle = violet;
      g.lineWidth = 2;
      g.beginPath();
      let pen = false;
      values.forEach((v, i) => {
        const px = x(Math.min(duration, i + 1));
        if (!Number.isFinite(v) || v < bottom) {
          pen = false;
          return;
        }
        if (pen) g.lineTo(px, y(v));
        else g.moveTo(px, y(v));
        pen = true;
      });
      g.stroke();
      g.globalAlpha = 0.12;
      g.beginPath();
      values.forEach((v, i) => {
        const px = x(Math.min(duration, i + 1));
        g.rect(px - plotW / Math.max(1, duration) / 2, y(v), Math.max(1, plotW / Math.max(1, duration)), y(bottom) - y(v));
      });
      g.fill();
      g.globalAlpha = 1;
    }
    g.strokeStyle = ink;
    g.lineWidth = 1;
    g.strokeRect(padL + 0.5, 6.5, plotW - 1, plotH);
  }, [values, integrated, duration, width, theme, bottom]);

  const tAt = (clientX: number) => {
    const r = wrap.current!.getBoundingClientRect();
    return Math.max(0, Math.min(duration, ((clientX - r.left - padL) / (r.width - padL - 4)) * duration));
  };
  const hv = hover !== null && values ? values[Math.min(values.length - 1, Math.max(0, Math.ceil(hover) - 1))] : undefined;
  const loudest = values && values.length ? values.reduce((b, v, i) => (v > values[b] ? i : b), 0) : -1;

  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 font-mono text-[11px] text-ink-soft">
        <span className="font-display text-[10px] font-bold uppercase tracking-[0.1em]">Short-term loudness over time</span>
        <span aria-live="off">
          {hover !== null ? `${fmtTime(hover)} · ${hv !== undefined ? lv(hv) : "—"} LUFS` : loudest >= 0 && Number.isFinite(values![loudest]) ? `Loudest at ${fmtTime(loudest + 1, 0)}: ${lv(values![loudest])} LUFS` : ""}
        </span>
      </div>
      <div
        ref={wrap}
        className="relative w-full cursor-pointer overflow-hidden rounded-lg border-2 border-ink bg-cream"
        style={{ height }}
        onPointerMove={(e) => setHover(tAt(e.clientX))}
        onPointerLeave={() => setHover(null)}
        onClick={(e) => onSeek(tAt(e.clientX))}
        role="img"
        aria-label={values ? `Graph of short-term loudness, one point per second over ${fmtTime(duration, 0)}; click to play from a point` : "Loudness graph, measuring"}
      >
        <canvas ref={canvas} className="pointer-events-none absolute inset-0 h-full w-full" />
        {playhead !== null && (
          <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-coral" style={{ left: `calc(${padL}px + (100% - ${padL + 4}px) * ${Math.min(1, playhead / Math.max(0.001, duration))})` }} />
        )}
      </div>
    </div>
  );
}
