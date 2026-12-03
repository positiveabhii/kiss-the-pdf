"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Checkbox, Field, Select } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { DEFAULT_FORMAT, formatMarkdown, type FormatOptions } from "./md-tools";
import { InputPanel, OptionsBar, OutputPanel, StatusLine, useUndoableText } from "./shell";

const SAMPLE = `Getting Started
===============
#Not a heading (no space)
##   Install   ##
* Download the app
+ Run the installer
    * Pick a folder



3. Open it
7. Sign in
|Plan|Price|Users|
|-|-:|:-:|
|Free|$0|1|
|Team|$12|10|
Some __bold__ and _italic_ text.
~~~bash
npm   install   example
~~~
***
`;

/** Normalise Markdown: headings, bullets, numbering, blank lines, tables and code fences. */
export default function MarkdownFormatter() {
  const input = useUndoableText();
  const [o, setO] = useState<FormatOptions>(DEFAULT_FORMAT);
  const set = <K extends keyof FormatOptions>(k: K, v: FormatOptions[K]) => setO((p) => ({ ...p, [k]: v }));
  const deferred = useDeferredValue(input.text);
  const output = useMemo(() => (deferred.trim() ? formatMarkdown(deferred, o) : ""), [deferred, o]);

  return (
    <div className="w-full space-y-3 text-left">
      <OptionsBar>
        <SegmentedControl
          label="Bullets"
          size="sm"
          value={o.bullet}
          onChange={(v) => set("bullet", v)}
          options={[
            { value: "-", label: "-" },
            { value: "*", label: "*" },
            { value: "+", label: "+" },
          ]}
        />
        <Field label="Numbered lists" htmlFor="mf-num">
          <Select
            id="mf-num"
            value={o.numbering}
            onChange={(v) => set("numbering", v)}
            options={[
              { value: "sequential", label: "Renumber 1, 2, 3" },
              { value: "ones", label: "All 1." },
              { value: "keep", label: "Keep numbers" },
            ]}
          />
        </Field>
        <Field label="Emphasis" htmlFor="mf-em">
          <Select
            id="mf-em"
            value={o.emphasis}
            onChange={(v) => set("emphasis", v)}
            options={[
              { value: "keep", label: "Keep as written" },
              { value: "asterisk", label: "**bold** *italic*" },
              { value: "underscore", label: "__bold__ _italic_" },
            ]}
          />
        </Field>
        <div className="flex flex-wrap gap-x-4 gap-y-2 pb-2">
          <Checkbox id="mf-atx" label="# headings" checked={o.atxHeadings} onChange={(v) => set("atxHeadings", v)} />
          <Checkbox id="mf-tables" label="Align tables" checked={o.alignTables} onChange={(v) => set("alignTables", v)} />
          <Checkbox id="mf-fences" label="``` fences" checked={o.backtickFences} onChange={(v) => set("backtickFences", v)} />
          <Checkbox id="mf-nl" label="Final newline" checked={o.finalNewline} onChange={(v) => set("finalNewline", v)} />
        </div>
      </OptionsBar>
      <div className="grid gap-3 lg:grid-cols-2">
        <InputPanel title="Markdown" value={input.text} onChange={input.set} sample={SAMPLE} canUndo={input.canUndo} onUndo={input.undo} mono accept=".md,.markdown,.txt,text/markdown" id="mf-input" />
        <OutputPanel title="Formatted" value={output} fileName="formatted.md" mime="text/markdown;charset=utf-8" mono onUseAsInput={() => input.replace(output)} />
      </div>
      <StatusLine>Code blocks are copied unchanged · one blank line between blocks · trailing spaces removed (hard line breaks kept)</StatusLine>
    </div>
  );
}
