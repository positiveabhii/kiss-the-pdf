"use client";

import { useEffect, useRef, useState } from "react";
import { SecondaryButton } from "@/features/tools/core/ui";
import { Panel, StatGrid } from "@/features/tools/kit/ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

type Phase = "idle" | "waiting" | "ready" | "early" | "result";

export default function ReactionTimeTest() {
  const t = useT();
  const [phase, setPhase] = useState<Phase>("idle");
  const [lastMs, setLastMs] = useState<number | null>(null);
  const [history, setHistory] = useState<number[]>([]);
  const timerRef = useRef<number | null>(null);
  const greenAtRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const beginRound = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setPhase("waiting");
    const delay = 1500 + Math.random() * 2800;
    timerRef.current = window.setTimeout(() => {
      greenAtRef.current = performance.now();
      setPhase("ready");
    }, delay);
  };

  const handlePadClick = () => {
    if (phase === "idle" || phase === "result" || phase === "early") {
      beginRound();
      return;
    }
    if (phase === "waiting") {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      setPhase("early");
      return;
    }
    if (phase === "ready") {
      const elapsed = Math.round(performance.now() - greenAtRef.current);
      setLastMs(elapsed);
      setHistory((prev) => [elapsed, ...prev].slice(0, 10));
      setPhase("result");
    }
  };

  const best = history.length ? Math.min(...history) : null;
  const avg = history.length ? Math.round(history.reduce((a, b) => a + b, 0) / history.length) : null;

  const padStyle =
    phase === "ready"
      ? "bg-mint text-ink"
      : phase === "waiting"
        ? "bg-coral text-ink"
        : phase === "early"
          ? "bg-butter text-ink"
          : "bg-violet text-white";

  return (
    <div className="space-y-4">
      <div
        role="button"
        tabIndex={0}
        onPointerDown={handlePadClick}
        onKeyDown={(e) => {
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            handlePadClick();
          }
        }}
        className={`flex h-64 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-ink p-6 text-center shadow-chunky-sm select-none transition-colors ${padStyle}`}
      >
        {phase === "idle" && (
          <>
            <p className="font-display text-2xl font-extrabold">{t("Click anywhere to start")}</p>
            <p className="mt-1 text-sm opacity-90">{t("Wait for green, then click as fast as you can.")}</p>
          </>
        )}
        {phase === "waiting" && (
          <>
            <p className="font-display text-3xl font-extrabold">{t("Wait for green…")}</p>
            <p className="mt-1 text-sm">{t("Do not click yet.")}</p>
          </>
        )}
        {phase === "ready" && (
          <>
            <p className="font-display text-4xl font-extrabold">{t("CLICK NOW!")}</p>
          </>
        )}
        {phase === "early" && (
          <>
            <p className="font-display text-2xl font-extrabold">{t("Too soon!")}</p>
            <p className="mt-1 text-sm">{t("Click to try that round again.")}</p>
          </>
        )}
        {phase === "result" && (
          <>
            <p className="font-display text-4xl font-extrabold">{lastMs} ms</p>
            <p className="mt-1 text-sm font-semibold">{t("Click to test again")}</p>
          </>
        )}
      </div>

      <Panel
        title={msg("Session stats")}
        actions={history.length > 0 ? <SecondaryButton onClick={() => { setHistory([]); setLastMs(null); setPhase("idle"); }}>{t("Clear")}</SecondaryButton> : undefined}
      >
        <StatGrid
          columns={4}
          items={[
            { label: msg("Last reaction"), value: lastMs !== null ? `${lastMs} ms` : "—" },
            { label: msg("Best attempt"), value: best !== null ? `${best} ms` : "—" },
            { label: msg("Average"), value: avg !== null ? `${avg} ms` : "—" },
            { label: msg("Rounds completed"), value: String(history.length) },
          ]}
        />
      </Panel>
    </div>
  );
}
