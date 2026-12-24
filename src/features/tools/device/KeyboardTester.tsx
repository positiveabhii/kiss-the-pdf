"use client";

import { useEffect, useRef, useState } from "react";
import { Notice, SecondaryButton } from "@/features/tools/core/ui";
import { Panel, StatGrid } from "@/features/tools/kit/ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const ROWS: { code: string; label: string; w?: string }[][] = [
  [
    { code: "Escape", label: msg("Esc") },
    { code: "F1", label: "F1" }, { code: "F2", label: "F2" }, { code: "F3", label: "F3" }, { code: "F4", label: "F4" },
    { code: "F5", label: "F5" }, { code: "F6", label: "F6" }, { code: "F7", label: "F7" }, { code: "F8", label: "F8" },
    { code: "F9", label: "F9" }, { code: "F10", label: "F10" }, { code: "F11", label: "F11" }, { code: "F12", label: "F12" },
  ],
  [
    { code: "Backquote", label: "`" }, { code: "Digit1", label: "1" }, { code: "Digit2", label: "2" },
    { code: "Digit3", label: "3" }, { code: "Digit4", label: "4" }, { code: "Digit5", label: "5" },
    { code: "Digit6", label: "6" }, { code: "Digit7", label: "7" }, { code: "Digit8", label: "8" },
    { code: "Digit9", label: "9" }, { code: "Digit0", label: "0" }, { code: "Minus", label: "-" },
    { code: "Equal", label: "=" }, { code: "Backspace", label: msg("Backspace"), w: "flex-1" },
  ],
  [
    { code: "Tab", label: msg("Tab"), w: "w-14" }, { code: "KeyQ", label: "Q" }, { code: "KeyW", label: "W" },
    { code: "KeyE", label: "E" }, { code: "KeyR", label: "R" }, { code: "KeyT", label: "T" },
    { code: "KeyY", label: "Y" }, { code: "KeyU", label: "U" }, { code: "KeyI", label: "I" },
    { code: "KeyO", label: "O" }, { code: "KeyP", label: "P" }, { code: "BracketLeft", label: "[" },
    { code: "BracketRight", label: "]" }, { code: "Backslash", label: "\\", w: "flex-1" },
  ],
  [
    { code: "CapsLock", label: msg("Caps"), w: "w-16" }, { code: "KeyA", label: "A" }, { code: "KeyS", label: "S" },
    { code: "KeyD", label: "D" }, { code: "KeyF", label: "F" }, { code: "KeyG", label: "G" },
    { code: "KeyH", label: "H" }, { code: "KeyJ", label: "J" }, { code: "KeyK", label: "K" },
    { code: "KeyL", label: "L" }, { code: "Semicolon", label: ";" }, { code: "Quote", label: "'" },
    { code: "Enter", label: msg("Enter"), w: "flex-1" },
  ],
  [
    { code: "ShiftLeft", label: msg("Shift"), w: "w-20" }, { code: "KeyZ", label: "Z" }, { code: "KeyX", label: "X" },
    { code: "KeyC", label: "C" }, { code: "KeyV", label: "V" }, { code: "KeyB", label: "B" },
    { code: "KeyN", label: "N" }, { code: "KeyM", label: "M" }, { code: "Comma", label: "," },
    { code: "Period", label: "." }, { code: "Slash", label: "/" }, { code: "ShiftRight", label: msg("Shift"), w: "flex-1" },
  ],
  [
    { code: "ControlLeft", label: msg("Ctrl"), w: "w-14" },
    { code: "AltLeft", label: msg("Alt"), w: "w-14" },
    { code: "MetaLeft", label: msg("Win/Cmd"), w: "w-16" },
    { code: "Space", label: msg("Space"), w: "flex-1" },
    { code: "MetaRight", label: msg("Cmd"), w: "w-14" },
    { code: "AltRight", label: msg("Alt"), w: "w-14" },
    { code: "ControlRight", label: msg("Ctrl"), w: "w-14" },
  ],
];

export default function KeyboardTester() {
  const t = useT();
  const [pressed, setPressed] = useState<Set<string>>(() => new Set());
  const [tested, setTested] = useState<Set<string>>(() => new Set());
  const [maxNkro, setMaxNkro] = useState(0);
  const [lastEvent, setLastEvent] = useState<{ key: string; code: string; keyCode: number } | null>(null);
  const [chatterWarnings, setChatterWarnings] = useState<{ code: string; ms: string }[]>([]);
  const lastDownRef = useRef<Record<string, number>>({});

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      if (!e.repeat) {
        const now = performance.now();
        const prev = lastDownRef.current[e.code];
        if (prev && now - prev < 15) {
          setChatterWarnings((w) => [{ code: e.code, ms: (now - prev).toFixed(1) }, ...w].slice(0, 6));
        }
        lastDownRef.current[e.code] = now;
      }

      setLastEvent({ key: e.key === " " ? "Space" : e.key, code: e.code, keyCode: e.keyCode });
      setTested((prev) => {
        const next = new Set(prev);
        next.add(e.code);
        return next;
      });
      setPressed((prev) => {
        const next = new Set(prev);
        next.add(e.code);
        setMaxNkro((m) => Math.max(m, next.size));
        return next;
      });
    };

    const onUp = (e: KeyboardEvent) => {
      setPressed((prev) => {
        const next = new Set(prev);
        next.delete(e.code);
        return next;
      });
    };

    const onBlur = () => setPressed(new Set());

    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  const reset = () => {
    setPressed(new Set());
    setTested(new Set());
    setMaxNkro(0);
    setLastEvent(null);
    setChatterWarnings([]);
    lastDownRef.current = {};
  };

  return (
    <div className="space-y-4">
      <StatGrid
        columns={4}
        items={[
          { label: msg("Last key / code"), value: lastEvent ? `${lastEvent.key} (${lastEvent.code})` : t("Press any key") },
          { label: msg("Keys held now"), value: String(pressed.size) },
          { label: msg("Max simultaneous (NKRO)"), value: String(maxNkro) },
          { label: msg("Distinct keys tested"), value: String(tested.size) },
        ]}
      />

      <Panel title={msg("Interactive ANSI keyboard tester")} actions={<SecondaryButton onClick={reset}>{t("Reset test")}</SecondaryButton>}>
        <div className="kp-scroll space-y-1.5 overflow-x-auto pb-1">
          {ROWS.map((row, idx) => (
            <div key={idx} className="flex min-w-[660px] gap-1.5">
              {row.map((k) => {
                const isDown = pressed.has(k.code);
                const wasTested = tested.has(k.code);
                return (
                  <div
                    key={k.code}
                    className={`flex h-10 items-center justify-center rounded-md border-2 border-ink px-2 font-mono text-xs font-bold transition-colors ${
                      k.w ?? "w-11"
                    } ${
                      isDown
                        ? "bg-violet text-white translate-y-0.5"
                        : wasTested
                          ? "bg-mint text-ink"
                          : "bg-white text-ink shadow-chunky-sm"
                    }`}
                  >
                    {k.label}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </Panel>

      {chatterWarnings.length > 0 ? (
        <Notice tone="warning">{t("Possible switch chatter (< 15 ms bounce): {list}", { list: chatterWarnings.map((w) => t("{code}: rapid bounce ({ms} ms)", { code: w.code, ms: w.ms })).join(" · ") })}</Notice>
      ) : (
        <Notice tone="info">{t("Press multiple keys together to verify N-Key Rollover (NKRO), or tap keys individually to detect double-typing chatter.")}</Notice>
      )}
    </div>
  );
}
