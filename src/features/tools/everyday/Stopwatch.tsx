"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Flag, Pause, Play, RotateCcw } from "lucide-react";
import { Checkbox } from "@/features/tools/core/ui";
import { CopyButton, DownloadButton, Panel } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { ActionButton, useDocumentTitle } from "./shared";
import { formatClock } from "./time-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";

type Lap = { lap: number; split: number };

/** Stopwatch with laps, split times, best/worst lap, keyboard shortcuts and CSV export. */
export default function Stopwatch() {
  const t = useT();
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [laps, setLaps] = useState<Lap[]>([]);
  const [inTitle, setInTitle] = useState(true);
  const startRef = useRef(0); // performance.now() when last started
  const baseRef = useRef(0); // ms accumulated before last start
  const raf = useRef(0);

  const read = useCallback(() => baseRef.current + (startRef.current ? performance.now() - startRef.current : 0), []);

  useEffect(() => {
    if (!running) return;
    const loop = () => {
      setElapsed(read());
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf.current);
  }, [running, read]);

  const toggle = useCallback(() => {
    if (running) {
      baseRef.current = read();
      startRef.current = 0;
      setElapsed(baseRef.current);
      setRunning(false);
    } else {
      startRef.current = performance.now();
      setRunning(true);
    }
  }, [running, read]);

  const lap = useCallback(() => {
    if (!running) return;
    const now = read();
    setLaps((l) => [...l, { lap: now - (l.length ? l[l.length - 1].split : 0), split: now }]);
  }, [running, read]);

  const reset = useCallback(() => {
    baseRef.current = 0;
    startRef.current = running ? performance.now() : 0;
    setElapsed(0);
    setLaps([]);
  }, [running]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, select, [contenteditable]")) return;
      if (e.code === "Space") {
        e.preventDefault();
        toggle();
      } else if (e.key === "l" || e.key === "L") lap();
      else if (e.key === "r" || e.key === "R") reset();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle, lap, reset]);

  useDocumentTitle(inTitle && (running || elapsed > 0) ? t("{time} · Stopwatch", { time: formatClock(elapsed, 1) }) : null);

  const times = laps.map((l) => l.lap);
  const best = times.length > 1 ? Math.min(...times) : -1;
  const worst = times.length > 1 ? Math.max(...times) : -1;
  const currentLap = elapsed - (laps.length ? laps[laps.length - 1].split : 0);
  const csv = () => ["Lap,Lap time,Split,Lap ms,Split ms", ...laps.map((l, i) => `${i + 1},${formatClock(l.lap, 3)},${formatClock(l.split, 3)},${Math.round(l.lap)},${Math.round(l.split)}`)].join("\n");
  const text = () => laps.map((l, i) => `Lap ${i + 1}: ${formatClock(l.lap, 2)} (split ${formatClock(l.split, 2)})`).join("\n");

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
      <div className="flex min-w-0 flex-col items-center justify-center gap-5 rounded-xl border-2 border-ink bg-white p-6 shadow-chunky-sm">
        <p className="font-mono text-[clamp(3rem,11vw,6.5rem)] font-bold tabular-nums leading-none tracking-tight text-ink" role="timer" aria-live="off">
          {formatClock(elapsed, 2)}
        </p>
        {laps.length > 0 && <p className="font-mono text-lg tabular-nums text-ink-soft">{t("Lap {number}: {time}", { number: laps.length + 1, time: formatClock(currentLap, 2) })}</p>}
        <div className="flex flex-wrap justify-center gap-3">
          <ActionButton onClick={toggle} tone={running ? "coral" : "violet"} className="min-w-36">
            {running ? <Pause size={18} /> : <Play size={18} />} {running ? t("Stop") : elapsed ? t("Resume") : t("Start")}
          </ActionButton>
          <ActionButton onClick={lap} tone="white" disabled={!running} className="min-w-28">
            <Flag size={16} />{" "}{t("Lap")}
          </ActionButton>
          <ActionButton onClick={reset} tone="white" disabled={!elapsed && !laps.length} className="min-w-28">
            <RotateCcw size={16} />{" "}{t("Reset")}
          </ActionButton>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-ink-muted">
          <span>
            {rich(t("Keys: <space>Space</space> start/stop · <l>L</l> lap · <r>R</r> reset"), {
              space: (c) => <kbd className="rounded border border-ink/30 px-1 font-mono">{c}</kbd>,
              l: (c) => <kbd className="rounded border border-ink/30 px-1 font-mono">{c}</kbd>,
              r: (c) => <kbd className="rounded border border-ink/30 px-1 font-mono">{c}</kbd>,
            })}
          </span>
          <Checkbox id="sw-title" label={msg("Show in tab title")} checked={inTitle} onChange={setInTitle} />
        </div>
      </div>

      <Panel
        title={`Laps · ${laps.length}`}
        bodyClassName="p-0"
        actions={
          laps.length ? (
            <>
              <CopyButton text={text} />
              <DownloadButton data={csv} fileName="stopwatch-laps.csv" mime="text/csv;charset=utf-8" label="CSV" />
            </>
          ) : undefined
        }
      >
        {laps.length ? (
          <div className="kp-scroll max-h-[calc(100dvh-260px)] overflow-auto">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-butter-soft">
                <tr className="font-display text-[11px] uppercase tracking-wide text-ink">
                  <th className="border-b-2 border-ink px-3 py-2">{t("Lap")}</th>
                  <th className="border-b-2 border-ink px-3 py-2">{t("Lap time")}</th>
                  <th className="border-b-2 border-ink px-3 py-2">{t("Split")}</th>
                </tr>
              </thead>
              <tbody className="font-mono tabular-nums">
                {laps
                  .map((l, i) => ({ ...l, i }))
                  .reverse()
                  .map((l) => (
                    <tr key={l.i} className={cn("border-b border-ink/10", l.lap === best && "bg-mint-soft", l.lap === worst && "bg-coral-soft")}>
                      <td className="px-3 py-1.5 text-ink-muted">{l.i + 1}</td>
                      <td className="px-3 py-1.5 font-bold text-ink">
                        {formatClock(l.lap, 2)}
                        {l.lap === best && <span className="ml-2 font-sans text-[10px] font-bold uppercase text-ink-soft">{t("best")}</span>}
                        {l.lap === worst && <span className="ml-2 font-sans text-[10px] font-bold uppercase text-ink-soft">{t("slowest")}</span>}
                      </td>
                      <td className="px-3 py-1.5 text-ink-soft">{formatClock(l.split, 2)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="p-4 text-sm text-ink-muted">{t("Press Lap while running to record lap and split times. The fastest lap is green, the slowest red.")}</p>
        )}
      </Panel>
    </div>
  );
}
