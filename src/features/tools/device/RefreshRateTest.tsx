"use client";

import { useEffect, useState } from "react";
import { Panel, ResultHero, StatGrid } from "@/features/tools/kit/ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const COMMON_HZ = [60, 75, 90, 120, 144, 165, 240, 360];

function snapHz(hz: number): number {
  let best = COMMON_HZ[0];
  let bestDiff = Infinity;
  for (const c of COMMON_HZ) {
    const d = Math.abs(hz - c);
    if (d < bestDiff) {
      bestDiff = d;
      best = c;
    }
  }
  return bestDiff <= best * 0.08 ? best : Math.round(hz);
}

export default function RefreshRateTest() {
  const t = useT();
  const [fps, setFps] = useState(0);
  const [frameMs, setFrameMs] = useState(0);
  const [minHz, setMinHz] = useState(Infinity);
  const [maxHz, setMaxHz] = useState(0);
  const [samples, setSamples] = useState(0);

  useEffect(() => {
    let raf = 0;
    const frameTimes: number[] = [];
    let lastReport = performance.now();

    const loop = (now: number) => {
      frameTimes.push(now);
      if (frameTimes.length > 120) frameTimes.shift();

      if (now - lastReport >= 350 && frameTimes.length >= 10) {
        const span = frameTimes[frameTimes.length - 1] - frameTimes[0];
        const avgDelta = span / (frameTimes.length - 1);
        const curHz = avgDelta > 0 ? 1000 / avgDelta : 0;
        setFps(curHz);
        setFrameMs(avgDelta);
        setMinHz((prev) => Math.min(prev, curHz));
        setMaxHz((prev) => Math.max(prev, curHz));
        setSamples((s) => s + 1);
        lastReport = now;
      }
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="space-y-4">
      <ResultHero
        label={msg("Measured display refresh rate")}
        value={fps > 0 ? `${fps.toFixed(1)} Hz` : t("Sampling…")}
        sub={fps > 0 ? t("Nominal panel rate ≈ {rate} Hz · Frame time {time} ms", { rate: String(snapHz(fps)), time: frameMs.toFixed(2) }) : t("Measuring requestAnimationFrame cadence…")}
      />

      <StatGrid
        columns={4}
        items={[
          { label: msg("Live rate"), value: fps > 0 ? `${fps.toFixed(1)} Hz` : "—" },
          { label: msg("Frame interval"), value: frameMs > 0 ? `${frameMs.toFixed(2)} ms` : "—" },
          { label: msg("Min / Max seen"), value: Number.isFinite(minHz) ? `${minHz.toFixed(0)} / ${maxHz.toFixed(0)} Hz` : "—" },
          { label: msg("Sample windows"), value: String(samples) },
        ]}
      />

      <Panel title={msg("Motion smoothness comparison bar")}>
        <div className="overflow-hidden rounded-lg border-2 border-ink bg-cream py-6">
          <div className="h-8 w-20 animate-[pulse_1.2s_ease-in-out_infinite] rounded-lg border-2 border-ink bg-violet mx-auto flex items-center justify-center font-mono text-xs font-bold text-white">
            {fps > 0 ? `${Math.round(fps)} FPS` : "…"}
          </div>
          <p className="mt-3 text-center text-xs text-ink-soft">
            {t("Note: Safari and battery-saver modes may throttle browser animations to 60 Hz even on 120 Hz ProMotion screens.")}
          </p>
        </div>
      </Panel>
    </div>
  );
}
