"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Chip } from "@/features/tools/kit/ui";
import { FLIP_MODES, flipText, isFlipMode, unflip, untransformed, type FlipMode } from "./flip-core";
import { InputPanel, Notice, OptionsBar, OutputPanel, StatusLine, useUndoableText } from "./shell";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = "Hello world! Can you read this?";

type Mode = FlipMode | "unflip";

/** Upside-down, mirrored, backwards and word-reversed text to copy and paste anywhere. */
export default function UpsideDownText({ mode = "upside-down" }: { mode?: string }) {
  const t = useT();
  const input = useUndoableText();
  const [m, setM] = useState<Mode>(mode === "unflip" ? "unflip" : isFlipMode(mode) ? mode : "upside-down");
  const deferred = useDeferredValue(input.text);
  const output = useMemo(() => (m === "unflip" ? unflip(deferred) : flipText(deferred, m)), [deferred, m]);
  const missing = m === "unflip" ? [] : untransformed(deferred, m);
  const hint = m === "unflip" ? msg("Turns upside-down text back to normal") : FLIP_MODES.find((x) => x.value === m)!.hint;

  return (
    <div className="w-full space-y-3 text-left">
      <OptionsBar className="items-center">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={t("Effect")}>
          {FLIP_MODES.map((x) => (
            <Chip key={x.value} active={m === x.value} onClick={() => setM(x.value)}>
              {t(x.label)}
            </Chip>
          ))}
          <Chip active={m === "unflip"} onClick={() => setM("unflip")}>
            {t("Flip back to normal")}
          </Chip>
        </div>
        <p className="text-xs text-ink-soft">{t(hint)}</p>
      </OptionsBar>
      <div className="grid gap-3 lg:grid-cols-2">
        <InputPanel value={input.text} onChange={input.set} sample={m === "unflip" ? flipText(SAMPLE, "upside-down") : SAMPLE} canUndo={input.canUndo} onUndo={input.undo} placeholder={msg("Type something to flip…")} id="ud-input" />
        <OutputPanel title={msg("Result")} value={output} fileName="flipped.txt" onUseAsInput={() => input.replace(output)}>
          <textarea readOnly value={output} aria-label={t("Result")} placeholder={t("Your flipped text appears here.")} className="kp-scroll h-full w-full resize-none bg-white p-3 text-[20px] leading-snug text-ink placeholder:text-[13px] placeholder:text-ink-muted focus:outline-none" />
        </OutputPanel>
      </div>
      {missing.length > 0 && (
        <Notice tone="warning">
          {missing.length === 1
            ? t("No flipped look-alike exists for {list}, so it stays as typed.", { list: missing[0] })
            : t("No flipped look-alike exists for {list}, so they stay as typed.", { list: missing.slice(0, 12).join(" ") })}
        </Notice>
      )}
      <StatusLine>{t("Made of ordinary Unicode characters · works in Instagram, WhatsApp, X, Discord and most apps")}</StatusLine>
    </div>
  );
}
