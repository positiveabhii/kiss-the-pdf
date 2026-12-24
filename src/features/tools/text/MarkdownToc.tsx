"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Checkbox, Field, Select } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { DEFAULT_TOC, buildToc, insertToc, type TocOptions } from "./md-tools";
import { InputPanel, Notice, OptionsBar, OutputPanel, StatusLine, useUndoableText } from "./shell";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = `# My Library

A small library for formatting dates.

## Installation

### npm

### Yarn

## Usage

### Formatting
### Parsing

## FAQ

### What's the licence?

## Contributing
`;

const LEVELS = [1, 2, 3, 4, 5, 6].map((n) => ({ value: String(n), label: `H${n}` }));

/** Generate a Markdown table of contents with GitHub-style anchor links. */
export default function MarkdownToc() {
  const t = useT();
  const input = useUndoableText();
  const [o, setO] = useState<TocOptions>(DEFAULT_TOC);
  const [out, setOut] = useState<"toc" | "doc">("toc");
  const set = <K extends keyof TocOptions>(k: K, v: TocOptions[K]) => setO((p) => ({ ...p, [k]: v }));
  const deferred = useDeferredValue(input.text);
  const { toc, count } = useMemo(() => buildToc(deferred, o), [deferred, o]);
  const output = out === "toc" ? toc : toc ? insertToc(deferred, toc) : "";

  return (
    <div className="w-full space-y-3 text-left">
      <OptionsBar>
        <Field label={msg("From")} htmlFor="toc-min">
          <Select id="toc-min" value={String(o.minLevel)} onChange={(v) => set("minLevel", Math.min(Number(v), o.maxLevel))} options={LEVELS} />
        </Field>
        <Field label={msg("To")} htmlFor="toc-max">
          <Select id="toc-max" value={String(o.maxLevel)} onChange={(v) => set("maxLevel", Math.max(Number(v), o.minLevel))} options={LEVELS} />
        </Field>
        <SegmentedControl
          label={msg("List")}
          size="sm"
          value={o.ordered ? "ol" : "ul"}
          onChange={(v) => set("ordered", v === "ol")}
          options={[
            { value: "ul", label: msg("- Bullets") },
            { value: "ol", label: msg("1. Numbers") },
          ]}
        />
        <SegmentedControl
          label={msg("Output")}
          size="sm"
          value={out}
          onChange={setOut}
          options={[
            { value: "toc", label: msg("TOC only") },
            { value: "doc", label: msg("Document with TOC") },
          ]}
        />
        <div className="flex flex-wrap gap-x-4 gap-y-2 pb-2">
          <Checkbox id="toc-links" label={msg("Anchor links")} checked={o.links} onChange={(v) => set("links", v)} />
          <Checkbox id="toc-title" label={msg("Skip the title (H1)")} checked={o.skipTitle} onChange={(v) => set("skipTitle", v)} />
          {!o.ordered && <Checkbox id="toc-indent" label={msg("4-space indent")} checked={o.indent === 4} onChange={(v) => set("indent", v ? 4 : 2)} />}
        </div>
      </OptionsBar>
      <div className="grid gap-3 lg:grid-cols-2">
        <InputPanel title="Markdown" value={input.text} onChange={input.set} sample={SAMPLE} canUndo={input.canUndo} onUndo={input.undo} mono accept=".md,.markdown,.txt,text/markdown" id="toc-input" />
        <OutputPanel title={out === "toc" ? msg("Table of contents") : msg("Document with TOC")} value={output} fileName={out === "toc" ? "toc.md" : "README.md"} mime="text/markdown;charset=utf-8" mono onUseAsInput={out === "doc" ? () => input.replace(output) : undefined} />
      </div>
      {deferred && !count && <Notice>{t("No headings between H{min} and H{max} were found. Headings need a space after the # (## Title), and headings inside code blocks are ignored.", { min: String(o.minLevel), max: String(o.maxLevel) })}</Notice>}
      <StatusLine>
        {t("{count} headings · anchors follow GitHub\'s rules · re-running replaces the TOC between {marker} markers", { count, marker: "<!-- toc -->" })}
      </StatusLine>
    </div>
  );
}
