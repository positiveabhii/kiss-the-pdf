"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Shuffle } from "lucide-react";
import { Checkbox, Field, Select } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { AiAssist } from "@/features/tools/ai-kit/AiAssist";
import { DEFAULT_SORT, sortLines, type SortMode, type SortOptions } from "./sort-core";
import { InputPanel, OptionsBar, OutputPanel, StatusLine, smallBtn, useUndoableText } from "./shell";
import { orderLinesAction } from "./text-ai";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = `The Hobbit
file10.txt
file2.txt
banana
Apple
apple
2. Second chapter
10. Tenth chapter
1. First chapter
cherry
A Tale of Two Cities`;

const MODES: { value: SortMode; label: string }[] = [
  { value: "alpha", label: "A–Z" },
  { value: "natural", label: msg("Natural (2 before 10)") },
  { value: "numeric", label: msg("By number") },
  { value: "length", label: msg("By length") },
  { value: "words", label: msg("By word count") },
  { value: "reverse", label: msg("Reverse order") },
  { value: "shuffle", label: msg("Shuffle (random)") },
  { value: "none", label: msg("Keep order") },
];

const isMode = (v: string): v is SortMode => MODES.some((m) => m.value === v);

/** Sort, reverse or shuffle lines, with dedupe and cleanup options. */
export default function SortLines({ mode = "alpha" }: { mode?: string }) {
  const t = useT();
  const input = useUndoableText();
  const [o, setO] = useState<SortOptions>({ ...DEFAULT_SORT, mode: isMode(mode) ? mode : "alpha" });
  const [seed, setSeed] = useState(0);
  const set = <K extends keyof SortOptions>(k: K, v: SortOptions[K]) => setO((p) => ({ ...p, [k]: v }));
  const deferred = useDeferredValue(input.text);
  const result = useMemo(() => {
    void seed; // a new seed reshuffles
    return sortLines(deferred, o);
  }, [deferred, o, seed]);
  const directional = !["reverse", "shuffle", "none"].includes(o.mode);
  const sourceLines = input.text.split("\n").filter((l) => l.trim());

  return (
    <div className="w-full space-y-3 text-left">
      <OptionsBar>
        <Field label={msg("Sort")} htmlFor="sl-mode">
          <Select id="sl-mode" value={o.mode} onChange={(v) => set("mode", v)} options={MODES} />
        </Field>
        {directional && (
          <SegmentedControl
            label={msg("Direction")}
            size="sm"
            value={o.descending ? "desc" : "asc"}
            onChange={(v) => set("descending", v === "desc")}
            options={[
              { value: "asc", label: o.mode === "length" || o.mode === "words" ? msg("Shortest first") : o.mode === "numeric" ? msg("Smallest first") : "A → Z" },
              { value: "desc", label: o.mode === "length" || o.mode === "words" ? msg("Longest first") : o.mode === "numeric" ? msg("Largest first") : "Z → A" },
            ]}
          />
        )}
        {o.mode === "shuffle" && (
          <button type="button" onClick={() => setSeed((s) => s + 1)} className={`${smallBtn} border-2 border-ink bg-white py-1.5 shadow-chunky-sm`}>
            <Shuffle size={13} aria-hidden="true" />{" "}{t("Shuffle again")}
          </button>
        )}
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          <Checkbox id="sl-dedupe" label={msg("Remove duplicates")} checked={o.dedupe} onChange={(v) => set("dedupe", v)} />
          <Checkbox id="sl-empty" label={msg("Remove empty lines")} checked={o.removeEmpty} onChange={(v) => set("removeEmpty", v)} />
          <Checkbox id="sl-trim" label={msg("Trim spaces")} checked={o.trim} onChange={(v) => set("trim", v)} />
          <Checkbox id="sl-case" label={msg("Case sensitive")} checked={o.caseSensitive} onChange={(v) => set("caseSensitive", v)} />
          {(o.mode === "alpha" || o.mode === "natural") && <Checkbox id="sl-articles" label={msg("Ignore The / A / An")} checked={o.ignoreArticles} onChange={(v) => set("ignoreArticles", v)} />}
        </div>
        <AiAssist
          className="ml-auto"
          title={msg("AI ordering")}
          actions={[
            orderLinesAction(sourceLines, (lines) => {
              input.replace(lines.join("\n"));
              set("mode", "none");
            }, t),
          ]}
        />
      </OptionsBar>

      <div className="grid gap-3 lg:grid-cols-2">
        <InputPanel title={msg("Lines")} value={input.text} onChange={input.set} sample={SAMPLE} canUndo={input.canUndo} onUndo={input.undo} placeholder={msg("One item per line…")} id="sl-input" />
        <OutputPanel title={msg("Sorted")} value={result.output} fileName="sorted.txt" onUseAsInput={() => input.replace(result.output)} />
      </div>
      <StatusLine>
        {t("{count} lines", { count: result.count.toLocaleString() })}
        {result.removed ? ` · ${t("{count} removed (empty or duplicate)", { count: result.removed.toLocaleString() })}` : ""}
      </StatusLine>
    </div>
  );
}
