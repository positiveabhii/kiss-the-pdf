"use client";

import { useEffect, useState } from "react";
import { CopyButton, Panel, StatGrid } from "@/features/tools/kit/ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

type ScreenMetrics = {
  screenWidth: number;
  screenHeight: number;
  availWidth: number;
  availHeight: number;
  viewportWidth: number;
  viewportHeight: number;
  dpr: number;
  physicalWidth: number;
  physicalHeight: number;
  colorDepth: number;
  orientation: string;
  touchPoints: number;
  colorGamut: string;
  hdr: boolean;
  darkMode: boolean;
};

function readMetrics(): ScreenMetrics {
  if (typeof window === "undefined") {
    return {
      screenWidth: 0, screenHeight: 0, availWidth: 0, availHeight: 0,
      viewportWidth: 0, viewportHeight: 0, dpr: 1, physicalWidth: 0, physicalHeight: 0,
      colorDepth: 24, orientation: "landscape", touchPoints: 0, colorGamut: "sRGB", hdr: false, darkMode: false,
    };
  }
  const dpr = window.devicePixelRatio || 1;
  const gamut = window.matchMedia("(color-gamut: rec2020)").matches
    ? "Rec. 2020"
    : window.matchMedia("(color-gamut: p3)").matches
      ? "Display P3"
      : "sRGB";
  return {
    screenWidth: window.screen.width,
    screenHeight: window.screen.height,
    availWidth: window.screen.availWidth,
    availHeight: window.screen.availHeight,
    viewportWidth: window.innerWidth,
    viewportHeight: window.innerHeight,
    dpr,
    physicalWidth: Math.round(window.screen.width * dpr),
    physicalHeight: Math.round(window.screen.height * dpr),
    colorDepth: window.screen.colorDepth,
    orientation: window.screen.orientation?.type ?? "unknown",
    touchPoints: navigator.maxTouchPoints ?? 0,
    colorGamut: gamut,
    hdr: window.matchMedia("(dynamic-range: high)").matches,
    darkMode: window.matchMedia("(prefers-color-scheme: dark)").matches,
  };
}

export default function ScreenInfo() {
  const t = useT();
  const [info, setInfo] = useState<ScreenMetrics | null>(null);

  useEffect(() => {
    const sync = () => setInfo(readMetrics());
    const raf = requestAnimationFrame(sync);
    window.addEventListener("resize", sync);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", sync);
    };
  }, []);

  if (!info) return null;

  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const div = info.screenWidth && info.screenHeight ? gcd(info.screenWidth, info.screenHeight) : 1;
  const aspect = info.screenWidth ? `${info.screenWidth / div}:${info.screenHeight / div}` : "—";

  return (
    <div className="space-y-4">
      <Panel title={msg("Live display & viewport specifications")} actions={<CopyButton text={JSON.stringify(info, null, 2)} label={msg("Copy JSON")} />}>
        <StatGrid
          columns={3}
          items={[
            { label: msg("Screen resolution (CSS)"), value: `${info.screenWidth} × ${info.screenHeight} px` },
            { label: msg("Estimated physical pixels"), value: `${info.physicalWidth} × ${info.physicalHeight} px`, hint: `DPR ${info.dpr}×` },
            { label: msg("Browser viewport"), value: `${info.viewportWidth} × ${info.viewportHeight} px` },
            { label: msg("Available screen area"), value: `${info.availWidth} × ${info.availHeight} px` },
            { label: msg("Aspect ratio"), value: aspect },
            { label: msg("Color gamut & HDR"), value: `${info.colorGamut} · ${info.hdr ? "HDR" : "SDR"}` },
            { label: msg("Color depth"), value: `${info.colorDepth}-bit` },
            { label: msg("Touch points"), value: String(info.touchPoints) },
            { label: msg("Orientation / Theme"), value: `${info.orientation} · ${info.darkMode ? t("Dark") : t("Light")}` },
          ]}
        />
      </Panel>
    </div>
  );
}
