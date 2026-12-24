"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Eraser } from "lucide-react";
import { Checkbox } from "@/features/tools/core/ui";
import { CopyButton, Panel } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { LINE_STYLES, isLineStyle, lineStyle, removeLineStyles, type LineStyle } from "./flip-core";
import { InputPanel, OptionsBar, StatusLine, paneHeight, smallBtn, useUndoableText } from "./shell";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = "This price is wrong";

/** Strikethrough, underline, overline and slashed text made of Unicode combining marks. */
export default function StrikethroughText({ style = "strike" }: { style?: string }) {
  const t = useT();
  const input = useUndoableText();
  const [active, setActive] = useState<LineStyle>(isLineStyle(style) ? style : "strike");
  // The page's own style is listed first (e.g. underline on /underline-text).
  const order = useMemo(() => [...LINE_STYLES].sort((a, b) => Number(b.value === style) - Number(a.value === style)), [style]);
  const [spaces, setSpaces] = useState(true);
  const deferred = useDeferredValue(input.text);
  const results = useMemo(() => order.map((s) => ({ ...s, out: deferred ? lineStyle(deferred, s.value, spaces) : "" })), [deferred, spaces, order]);
  const preview = (s: (typeof LINE_STYLES)[number]) => lineStyle(t("Sample text"), s.value, spaces);

  return (
    <div className="w-full space-y-3 text-left">
      <OptionsBar className="items-center">
        <Checkbox id="st-spaces" label={msg("Continue the line across spaces")} checked={spaces} onChange={setSpaces} />
        <button type="button" onClick={() => input.replace(removeLineStyles(input.text))} disabled={!input.text} className={`${smallBtn} ml-auto border-2 border-ink bg-white py-1.5 shadow-chunky-sm`}>
          <Eraser size={13} aria-hidden="true" />{" "}{t("Remove lines from my text")}
        </button>
      </OptionsBar>
      <div className="grid gap-3 lg:grid-cols-2">
        <InputPanel value={input.text} onChange={input.set} sample={SAMPLE} canUndo={input.canUndo} onUndo={input.undo} placeholder={msg("Type the words to cross out or underline…")} id="st-input" />
        <Panel title={msg("Styles")} bodyClassName="p-0" className={paneHeight}>
          <ul className="kp-scroll h-full divide-y-2 divide-ink/10 overflow-auto" aria-label={t("Line styles")}>
            {results.map((s) => (
              <li key={s.value} className={cn("flex items-center gap-2 px-3 py-2", s.value === active && "bg-butter-soft")}>
                <button type="button" onClick={() => setActive(s.value)} aria-pressed={s.value === active} className="min-w-0 flex-1 text-left">
                  <span className="block font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-ink-muted">{t(s.label)}</span>
                  <span className={cn("block truncate text-[17px]", s.out ? "text-ink" : "text-ink-muted")}>{s.out ? s.out.split("\n")[0] : preview(s)}</span>
                </button>
                <CopyButton text={s.out} size="icon" label={t("Copy {label}", { label: t(s.label) })} />
              </li>
            ))}
          </ul>
        </Panel>
      </div>
      <StatusLine>
        {t("Selected: {style} · each character gets a combining mark (U+{code}) · looks best in apps that render combining marks", { style: t(LINE_STYLES.find((s) => s.value === active)!.label), code: LINE_STYLES.find((s) => s.value === active)!.mark.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0") })}
      </StatusLine>
    </div>
  );
}
