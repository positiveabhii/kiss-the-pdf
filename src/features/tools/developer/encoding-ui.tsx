"use client";

import { useCallback, useRef, useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

/** Shared bits for the encoder/decoder tools (Base64, URL, HTML entities, text codecs). */

export type Direction = "encode" | "decode";

export const asDirection = (v: string | undefined): Direction => (v === "decode" ? "decode" : "encode");

/**
 * Lets an encoder flip direction and move its last output into the input.
 * Render `<TextTransformTool key={seed.key} initialInput={seed.input} …>` and
 * call `record(output)` from the transform.
 */
export function useSwap(initialDirection: Direction) {
  const [dir, setDir] = useState<Direction>(initialDirection);
  const last = useRef("");
  const [seed, setSeed] = useState({ key: 0, input: "" });
  const record = useCallback((out: string) => {
    last.current = out;
    return out;
  }, []);
  const swap = useCallback(() => {
    setDir((d) => (d === "encode" ? "decode" : "encode"));
    setSeed((s) => ({ key: s.key + 1, input: last.current }));
  }, []);
  return { dir, setDir, seed, record, swap };
}

export function SwapButton({ onClick, label = msg("Swap") }: { onClick: () => void; label?: string }) {
  const t = useT();
  return (
    <button
      type="button"
      onClick={onClick}
      title={t("Reverse the direction and use the output as the new input")}
      className="inline-flex items-center gap-1.5 self-end rounded-lg border-2 border-ink bg-white px-2.5 py-1.5 text-xs font-bold text-ink shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
    >
      <ArrowLeftRight size={13} aria-hidden="true" /> {t(label)}
    </button>
  );
}

/** Same frame as TextTransformTool's options row, for tools that lay out their own panes. */
export function OptionsBar({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-wrap items-end gap-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">{children}</div>;
}

/** Height shared with TextTransformTool's panes so file and text modes line up. */
export const PANE_HEIGHT = "h-[clamp(220px,calc(100dvh-360px),620px)]";

/** Shows at most `max` characters of a long string (the copy button still copies everything). */
export function clip(s: string, max = 20000): { shown: string; clipped: boolean } {
  return s.length > max ? { shown: s.slice(0, max), clipped: true } : { shown: s, clipped: false };
}
