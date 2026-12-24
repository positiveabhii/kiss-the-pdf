"use client";

import { useEffect, useRef, useState } from "react";
import { Maximize2 } from "lucide-react";
import { PrimaryButton } from "@/features/tools/core/ui";
import { Panel } from "@/features/tools/kit/ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const COLORS = [
  { id: "red", label: msg("Pure Red"), hex: "#ff0000" },
  { id: "green", label: msg("Pure Green"), hex: "#00ff00" },
  { id: "blue", label: msg("Pure Blue"), hex: "#0000ff" },
  { id: "white", label: msg("Pure White"), hex: "#ffffff" },
  { id: "black", label: msg("Pure Black"), hex: "#000000" },
  { id: "cyan", label: msg("Cyan"), hex: "#00ffff" },
  { id: "magenta", label: msg("Magenta"), hex: "#ff00ff" },
  { id: "yellow", label: msg("Yellow"), hex: "#ffff00" },
];

export default function DeadPixelTest() {
  const t = useT();
  const [index, setIndex] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  const launchFullscreen = async () => {
    setFullscreen(true);
    try {
      await stageRef.current?.requestFullscreen?.();
    } catch {
      // Fallback overlay still works without native fullscreen
    }
  };

  useEffect(() => {
    const onFs = () => {
      if (!document.fullscreenElement) setFullscreen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (!fullscreen) return;
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        setIndex((i) => (i + 1) % COLORS.length);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setIndex((i) => (i - 1 + COLORS.length) % COLORS.length);
      } else if (e.key === "Escape") {
        setFullscreen(false);
      }
    };
    document.addEventListener("fullscreenchange", onFs);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("fullscreenchange", onFs);
      window.removeEventListener("keydown", onKey);
    };
  }, [fullscreen]);

  const current = COLORS[index];

  return (
    <div className="space-y-4">
      <Panel title={msg("Pick a solid test color & inspect your display")}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {COLORS.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setIndex(idx);
                  void launchFullscreen();
                }}
                className={`flex items-center gap-2 rounded-lg border-2 border-ink p-2.5 text-left text-xs font-bold shadow-chunky-sm ${
                  idx === index ? "bg-butter" : "bg-white hover:bg-cream"
                }`}
              >
                <span className="h-5 w-5 shrink-0 rounded border border-ink" style={{ backgroundColor: c.hex }} />
                <span>{t(c.label)}</span>
              </button>
            ))}
          </div>

          <PrimaryButton onClick={() => void launchFullscreen()} className="w-full justify-center">
            <Maximize2 size={16} /> {t("Start Fullscreen Pixel Check ({colour})", { colour: t(current.label) })}
          </PrimaryButton>

          <p className="text-xs text-ink-muted">
            {t("Click anywhere or press Space / Arrow keys in fullscreen to cycle through colors. Stuck subpixels show up against Black; dead pixels show up as dark dots on White, Red, Green, or Blue.")}
          </p>
        </div>
      </Panel>

      <div
        ref={stageRef}
        onClick={() => fullscreen && setIndex((i) => (i + 1) % COLORS.length)}
        style={{ backgroundColor: current.hex }}
        className={
          fullscreen
            ? "fixed inset-0 z-50 flex cursor-none flex-col items-center justify-end p-6"
            : "h-48 rounded-xl border-2 border-ink shadow-chunky-sm"
        }
      >
        {fullscreen && (
          <div className="cursor-default rounded-lg border border-black/20 bg-white/80 px-4 py-2 font-mono text-xs font-bold text-black backdrop-blur">
            {t("{colour} — Click or Space for next · Esc to exit", { colour: t(current.label) })}
          </div>
        )}
      </div>
    </div>
  );
}
