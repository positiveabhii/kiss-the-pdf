"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Chip } from "@/features/tools/kit/ui";
import { FLIP_MODES, flipText, isFlipMode, unflip, untransformed, type FlipMode } from "./flip-core";
import { InputPanel, Notice, OptionsBar, OutputPanel, StatusLine, useUndoableText } from "./shell";

const SAMPLE = "Hello world! Can you read this?";

type Mode = FlipMode | "unflip";

/** Upside-down, mirrored, backwards and word-reversed text to copy and paste anywhere. */
export default function UpsideDownText({ mode = "upside-down" }: { mode?: string }) {
  const input = useUndoableText();
  const [m, setM] = useState<Mode>(mode === "unflip" ? "unflip" : isFlipMode(mode) ? mode : "upside-down");
  const deferred = useDeferredValue(input.text);
  const output = useMemo(() => (m === "unflip" ? unflip(deferred) : flipText(deferred, m)), [deferred, m]);
  const missing = m === "unflip" ? [] : untransformed(deferred, m);
  const hint = m === "unflip" ? "Turns upside-down text back to normal" : FLIP_MODES.find((x) => x.value === m)!.hint;

  return (
    <div className="w-full space-y-3 text-left">
      <OptionsBar className="items-center">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Effect">
          {FLIP_MODES.map((x) => (
            <Chip key={x.value} active={m === x.value} onClick={() => setM(x.value)}>
              {x.label}
            </Chip>
          ))}
          <Chip active={m === "unflip"} onClick={() => setM("unflip")}>
            Flip back to normal
          </Chip>
        </div>
        <p className="text-xs text-ink-soft">{hint}</p>
      </OptionsBar>
      <div className="grid gap-3 lg:grid-cols-2">
        <InputPanel value={input.text} onChange={input.set} sample={m === "unflip" ? flipText(SAMPLE, "upside-down") : SAMPLE} canUndo={input.canUndo} onUndo={input.undo} placeholder="Type something to flip…" id="ud-input" />
        <OutputPanel title="Result" value={output} fileName="flipped.txt" onUseAsInput={() => input.replace(output)}>
          <textarea readOnly value={output} aria-label="Result" placeholder="Your flipped text appears here." className="kp-scroll h-full w-full resize-none bg-white p-3 text-[20px] leading-snug text-ink placeholder:text-[13px] placeholder:text-ink-muted focus:outline-none" />
        </OutputPanel>
      </div>
      {missing.length > 0 && <Notice tone="warning">No flipped look-alike exists for {missing.slice(0, 12).join(" ")}, so {missing.length === 1 ? "it stays" : "they stay"} as typed.</Notice>}
      <StatusLine>Made of ordinary Unicode characters · works in Instagram, WhatsApp, X, Discord and most apps</StatusLine>
    </div>
  );
}
