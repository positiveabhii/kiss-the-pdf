"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { Checkbox, Field, RangeInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CodeOutput } from "@/features/tools/kit/ui";
import { num } from "@/features/tools/kit/format";
import { cryptoRng } from "./random-core";
import { lorem, textStats, type LoremOptions } from "./text-core";
import { ActionButton } from "./shared";
import { AiAssist } from "../ai-kit/AiAssist";
import { placeholderAction } from "./text-ai";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const MAX: Record<LoremOptions["unit"], number> = { paragraphs: 50, sentences: 100, words: 2000, list: 50 };

const HOW_MANY: Record<LoremOptions["unit"], string> = { paragraphs: msg("How many paragraphs"), sentences: msg("How many sentences"), words: msg("How many words"), list: msg("How many items") };

/** Lorem Ipsum placeholder text: paragraphs, sentences, words or list items, plain or HTML. */
export default function LoremIpsumGenerator() {
  const t = useT();
  const [o, setO] = useState<LoremOptions>({ unit: "paragraphs", count: 3, classicStart: true, html: false });
  const [text, setText] = useState("");
  const set = <K extends keyof LoremOptions>(k: K, v: LoremOptions[K]) => setO((p) => ({ ...p, [k]: v }));

  const make = useCallback(() => setText(lorem(o, cryptoRng)), [o]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- regenerate when options change
    make();
  }, [make]);

  const stats = textStats(text.replace(/<[^>]+>/g, ""));

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]">
      <div className="min-w-0 space-y-4 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
        <SegmentedControl
          size="sm"
          label={msg("Generate")}
          value={o.unit}
          onChange={(u) => setO((p) => ({ ...p, unit: u, count: Math.min(p.count, MAX[u]) || 1 }))}
          options={[
            { value: "paragraphs", label: msg("Paragraphs") },
            { value: "sentences", label: msg("Sentences") },
            { value: "words", label: msg("Words") },
            { value: "list", label: msg("List items") },
          ]}
        />
        <Field label={HOW_MANY[o.unit]} htmlFor="li-count">
          <RangeInput id="li-count" min={1} max={MAX[o.unit]} value={Math.min(o.count, MAX[o.unit])} onChange={(v) => set("count", v)} />
        </Field>
        <div className="flex flex-col gap-2">
          <Checkbox id="li-classic" label={msg("Start with “Lorem ipsum dolor sit amet…”")} checked={o.classicStart} onChange={(v) => set("classicStart", v)} />
          <Checkbox id="li-html" label={o.unit === "list" ? msg("HTML (<ul><li>)") : msg("HTML (<p> tags)")} checked={o.html} onChange={(v) => set("html", v)} />
        </div>
        <ActionButton onClick={make} className="w-full">
          <RefreshCw size={16} />{" "}{t("Regenerate")}
        </ActionButton>
        <div className="flex items-center justify-between gap-2 rounded-lg border-2 border-dashed border-ink/30 px-3 py-2">
          <span className="text-xs text-ink-soft">{t("Want real-sounding copy for a topic?")}</span>
          <AiAssist title={msg("Placeholder copy with AI")} label={msg("Write with AI")} actions={[placeholderAction(o, setText, t)]} />
        </div>
        <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted">
          {t("{words} words · {characters} characters · {paragraphs} paragraphs", { words: num(stats.words, 0), characters: num(stats.characters, 0), paragraphs: num(stats.paragraphs, 0) })}
        </p>
      </div>
      <CodeOutput code={text} title={msg("Placeholder text")} fileName={o.html ? "lorem-ipsum.html" : "lorem-ipsum.txt"} mime={o.html ? "text/html;charset=utf-8" : undefined} wrap className="[&_pre]:max-h-[calc(100dvh-240px)] [&_pre]:font-sans [&_pre]:text-[14px]" />
    </div>
  );
}
