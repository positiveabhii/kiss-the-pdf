"use client";

import { useRef, useState } from "react";
import { Notice, SecondaryButton } from "@/features/tools/core/ui";
import { Panel, StatGrid } from "@/features/tools/kit/ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const BUTTON_NAMES: Record<number, string> = {
  0: msg("Left click"),
  1: msg("Middle wheel"),
  2: msg("Right click"),
  3: msg("Back (Side 4)"),
  4: msg("Forward (Side 5)"),
};

export default function MouseTester() {
  const t = useT();
  const [activeBtns, setActiveBtns] = useState<Set<number>>(() => new Set());
  const [counts, setCounts] = useState<Record<number, number>>({});
  const [scrollUp, setScrollUp] = useState(0);
  const [scrollDown, setScrollDown] = useState(0);
  const [pollingHz, setPollingHz] = useState(0);
  const [faults, setFaults] = useState<string[]>([]); // double-click gaps in ms
  const [cpsClicks, setCpsClicks] = useState(0);
  const [cpsStart, setCpsStart] = useState<number | null>(null);
  const [cpsRate, setCpsRate] = useState(0);

  const lastLeftRef = useRef<number>(0);
  const lastMoveRef = useRef<number>(0);

  const onMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    const now = performance.now();
    if (e.button === 0) {
      if (lastLeftRef.current > 0 && now - lastLeftRef.current < 80) {
        const gap = (now - lastLeftRef.current).toFixed(1);
        setFaults((prev) => [gap, ...prev].slice(0, 5));
      }
      lastLeftRef.current = now;

      if (cpsStart === null || now - cpsStart > 5000) {
        setCpsStart(now);
        setCpsClicks(1);
        setCpsRate(0);
      } else {
        const nextClicks = cpsClicks + 1;
        setCpsClicks(nextClicks);
        const elapsed = Math.max(0.1, (now - cpsStart) / 1000);
        setCpsRate(nextClicks / elapsed);
      }
    }
    setActiveBtns((p) => {
      const n = new Set(p);
      n.add(e.button);
      return n;
    });
    setCounts((prev) => ({ ...prev, [e.button]: (prev[e.button] ?? 0) + 1 }));
  };

  const onMouseUp = (e: React.MouseEvent) => {
    setActiveBtns((p) => {
      const n = new Set(p);
      n.delete(e.button);
      return n;
    });
  };

  const onWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    if (e.deltaY < 0) setScrollUp((c) => c + 1);
    else if (e.deltaY > 0) setScrollDown((c) => c + 1);
  };

  const onMouseMove = () => {
    const now = performance.now();
    if (lastMoveRef.current > 0) {
      const dt = now - lastMoveRef.current;
      if (dt > 0.2 && dt < 200) {
        setPollingHz(Math.round(1000 / dt));
      }
    }
    lastMoveRef.current = now;
  };

  const reset = () => {
    setActiveBtns(new Set());
    setCounts({});
    setScrollUp(0);
    setScrollDown(0);
    setPollingHz(0);
    setFaults([]);
    setCpsClicks(0);
    setCpsStart(null);
    setCpsRate(0);
  };

  return (
    <div className="space-y-4">
      <StatGrid
        columns={4}
        items={[
          { label: msg("Left clicks"), value: String(counts[0] ?? 0) },
          { label: msg("Right / Middle"), value: `${counts[2] ?? 0} / ${counts[1] ?? 0}` },
          { label: msg("Scroll ↑ / ↓"), value: `${scrollUp} / ${scrollDown}` },
          { label: msg("Est. polling / CPS"), value: `${pollingHz} Hz · ${cpsRate.toFixed(1)} CPS` },
        ]}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title={msg("Interactive mouse click & scroll pad")} actions={<SecondaryButton onClick={reset}>{t("Reset")}</SecondaryButton>}>
          <div
            onMouseDown={onMouseDown}
            onMouseUp={onMouseUp}
            onMouseMove={onMouseMove}
            onWheel={onWheel}
            onContextMenu={(e) => e.preventDefault()}
            className="flex h-64 cursor-crosshair flex-col items-center justify-center rounded-xl border-2 border-ink bg-cream p-6 text-center select-none"
          >
            <p className="font-display text-lg font-extrabold text-ink">{t("Click, right-click, wheel-scroll, or press side buttons here")}</p>
            <p className="mt-2 text-xs text-ink-soft">{t("Context menu is disabled inside this pad so you can test right clicks cleanly.")}</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {[0, 1, 2, 3, 4].map((btn) => (
                <span
                  key={btn}
                  className={`rounded-lg border-2 border-ink px-3 py-1 font-mono text-xs font-bold ${
                    activeBtns.has(btn) ? "bg-violet text-white" : (counts[btn] ?? 0) > 0 ? "bg-mint text-ink" : "bg-white text-ink"
                  }`}
                >
                  {t(BUTTON_NAMES[btn])}: {counts[btn] ?? 0}
                </span>
              ))}
            </div>
          </div>
        </Panel>

        <Panel title={msg("Switch & sensor diagnostics")}>
          <div className="space-y-3 text-sm">
            <p className="text-ink-soft">
              {t("Move your mouse in smooth circles inside the pad to sample polling frequency ({hz} Hz) and click rapidly to check switches for unintended double-click chatter (< 80 ms).", { hz: String(pollingHz) })}
            </p>
            {faults.length > 0 ? (
              <Notice tone="warning">{t("Double-click switch faults detected: {list}", { list: faults.map((ms) => t("Unintended fast double-click ({ms} ms)", { ms })).join(" · ") })}</Notice>
            ) : (
              <Notice tone="info">{t("No double-click switch faults detected yet.")}</Notice>
            )}
          </div>
        </Panel>
      </div>
    </div>
  );
}
