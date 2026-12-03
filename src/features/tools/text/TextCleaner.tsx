"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Checkbox, Field, Select, TextInput } from "@/features/tools/core/ui";
import { AiAssist } from "@/features/tools/ai-kit/AiAssist";
import { cleanText, presetOptions, type CleanOptions, type EmptyMode, type JoinMode, type TrimMode } from "./clean-core";
import { InputPanel, Notice, OptionsBar, OutputPanel, StatusLine, useUndoableText } from "./shell";
import { tidyTextAction } from "./text-ai";

const SAMPLE = `<p>Meeting notes&nbsp;&ndash; “Q3 plan”</p>
Action items:
  - Send   the deck to Priya
  - Send   the deck to Priya

  - Book the venue…
This line was copied from a PDF and is
broken in the middle of the sentence.



Thanks​ everyone!   `;

const EMPTY_OPTIONS: { value: EmptyMode; label: string }[] = [
  { value: "keep", label: "Keep" },
  { value: "collapse", label: "Max one in a row" },
  { value: "remove", label: "Remove all" },
];
const TRIM_OPTIONS: { value: TrimMode; label: string }[] = [
  { value: "none", label: "Don't trim" },
  { value: "end", label: "Trailing spaces" },
  { value: "start", label: "Leading spaces" },
  { value: "both", label: "Both ends" },
];
const JOIN_OPTIONS: { value: JoinMode; label: string }[] = [
  { value: "keep", label: "Keep line breaks" },
  { value: "paragraphs", label: "Join lines in paragraphs" },
  { value: "all", label: "Join everything" },
];

/** Tidy pasted text: duplicates, blank lines, spaces, line breaks, quotes, HTML, invisible characters. */
export default function TextCleaner({ preset = "default" }: { preset?: string }) {
  const input = useUndoableText();
  const [o, setO] = useState<CleanOptions>(() => presetOptions(preset));
  const set = <K extends keyof CleanOptions>(k: K, v: CleanOptions[K]) => setO((p) => ({ ...p, [k]: v }));
  const deferred = useDeferredValue(input.text);
  const result = useMemo(() => cleanText(deferred, o), [deferred, o]);
  const lines = (s: string) => (s ? s.split("\n").length : 0);

  return (
    <div className="w-full space-y-3 text-left">
      <OptionsBar>
        <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4 lg:w-auto lg:flex-1">
          <Field label="Empty lines" htmlFor="tc-empty">
            <Select id="tc-empty" value={o.empty} onChange={(v) => set("empty", v)} options={EMPTY_OPTIONS} />
          </Field>
          <Field label="Trim" htmlFor="tc-trim">
            <Select id="tc-trim" value={o.trim} onChange={(v) => set("trim", v)} options={TRIM_OPTIONS} />
          </Field>
          <Field label="Line breaks" htmlFor="tc-join">
            <Select id="tc-join" value={o.join} onChange={(v) => set("join", v)} options={JOIN_OPTIONS} />
          </Field>
          {o.join !== "keep" ? (
            <Field label="Join with" htmlFor="tc-joinwith" hint="\n = new line, \t = tab">
              <TextInput id="tc-joinwith" value={o.joinWith} onChange={(e) => set("joinWith", e.target.value)} className="font-mono" />
            </Field>
          ) : (
            <div className="hidden sm:block" />
          )}
        </div>
        <div className="flex w-full flex-wrap gap-x-4 gap-y-2">
          <Checkbox id="tc-dedupe" label="Remove duplicate lines" checked={o.dedupe} onChange={(v) => set("dedupe", v)} />
          {o.dedupe && <Checkbox id="tc-dedupe-case" label="Ignore case" checked={o.dedupeIgnoreCase} onChange={(v) => set("dedupeIgnoreCase", v)} />}
          <Checkbox id="tc-spaces" label="Collapse extra spaces" checked={o.collapseSpaces} onChange={(v) => set("collapseSpaces", v)} />
          <Checkbox id="tc-html" label="Strip HTML tags" checked={o.stripHtml} onChange={(v) => set("stripHtml", v)} />
          <Checkbox id="tc-quotes" label="Straighten quotes" checked={o.smartQuotes} onChange={(v) => set("smartQuotes", v)} />
          <Checkbox id="tc-typo" label="Dashes and … to ASCII" checked={o.typography} onChange={(v) => set("typography", v)} />
          <Checkbox id="tc-invisible" label="Remove invisible characters" checked={o.invisible} onChange={(v) => set("invisible", v)} />
          <Checkbox id="tc-nbsp" label="Normalise odd spaces" checked={o.unicodeSpaces} onChange={(v) => set("unicodeSpaces", v)} />
          <AiAssist className="ml-auto" title="AI text fix" actions={[tidyTextAction(input.text, input.replace)]} />
        </div>
      </OptionsBar>

      <div className="grid gap-3 lg:grid-cols-2">
        <InputPanel value={input.text} onChange={input.set} sample={SAMPLE} canUndo={input.canUndo} onUndo={input.undo} id="tc-input" />
        <OutputPanel title="Cleaned text" value={result.output} fileName="cleaned.txt" onUseAsInput={() => input.replace(result.output)} />
      </div>

      <div className="space-y-2">
        {deferred && (result.changes.length ? <Notice>{result.changes.join(" · ")}</Notice> : <Notice>Nothing to clean with these options.</Notice>)}
        <StatusLine>
          {lines(input.text).toLocaleString()} lines → {lines(result.output).toLocaleString()} lines · {input.text.length.toLocaleString()} → {result.output.length.toLocaleString()} characters
        </StatusLine>
      </div>
    </div>
  );
}
