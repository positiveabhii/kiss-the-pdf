"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Checkbox, Field, NumberInput, Select, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { DEFAULT_LINE_NUMBERS, NUMBER_FORMATS, addLineNumbers, removeLineNumbers, type LineNumberOptions, type NumberFormat } from "./lines-core";
import { InputPanel, Notice, OptionsBar, OutputPanel, StatusLine, useUndoableText } from "./shell";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = `function greet(name) {
  const message = "Hello, " + name;

  console.log(message);
  return message;
}`;

const FORMATS: { value: NumberFormat; label: string }[] = [...NUMBER_FORMATS.map((f) => ({ value: f.value, label: f.label })), { value: "custom", label: msg("Custom…") }];

/** Add line numbers (any format, start, step, padding) or strip them again. */
export default function AddLineNumbers({ mode = "add" }: { mode?: string }) {
  const t = useT();
  const input = useUndoableText();
  const [action, setAction] = useState<"add" | "remove">(mode === "remove" ? "remove" : "add");
  const [o, setO] = useState<LineNumberOptions>(DEFAULT_LINE_NUMBERS);
  const set = <K extends keyof LineNumberOptions>(k: K, v: LineNumberOptions[K]) => setO((p) => ({ ...p, [k]: v }));
  const deferred = useDeferredValue(input.text);
  const result = useMemo(() => (action === "add" ? { output: deferred ? addLineNumbers(deferred, o) : "", removed: 0 } : removeLineNumbers(deferred)), [deferred, o, action]);

  return (
    <div className="w-full space-y-3 text-left">
      <OptionsBar>
        <SegmentedControl
          label={msg("Action")}
          size="sm"
          value={action}
          onChange={setAction}
          options={[
            { value: "add", label: msg("Add numbers") },
            { value: "remove", label: msg("Remove numbers") },
          ]}
        />
        {action === "add" && (
          <>
            <Field label={msg("Format")} htmlFor="ln-format">
              <Select id="ln-format" value={o.format} onChange={(v) => set("format", v)} options={FORMATS} />
            </Field>
            {o.format === "custom" && (
              <Field label={msg("Template")} htmlFor="ln-template" hint={msg("# is the number")}>
                <TextInput id="ln-template" value={o.template} onChange={(e) => set("template", e.target.value)} className="w-28 font-mono" />
              </Field>
            )}
            <Field label={msg("Start at")} htmlFor="ln-start">
              <div className="w-24">
                <NumberInput id="ln-start" value={o.start} onChange={(v) => set("start", v)} step={1} />
              </div>
            </Field>
            <Field label={msg("Step")} htmlFor="ln-step">
              <div className="w-20">
                <NumberInput id="ln-step" value={o.step} onChange={(v) => set("step", v)} step={1} />
              </div>
            </Field>
            <Field label={msg("Padding")} htmlFor="ln-pad">
              <Select
                id="ln-pad"
                value={o.pad}
                onChange={(v) => set("pad", v)}
                options={[
                  { value: "none", label: msg("None (9, 10)") },
                  { value: "zeros", label: msg("Zeros (09, 10)") },
                  { value: "spaces", label: msg("Spaces ( 9, 10)") },
                ]}
              />
            </Field>
            <div className="pb-2">
              <Checkbox id="ln-skip" label={msg("Skip empty lines")} checked={o.skipEmpty} onChange={(v) => set("skipEmpty", v)} />
            </div>
          </>
        )}
      </OptionsBar>

      <div className="grid gap-3 lg:grid-cols-2">
        <InputPanel value={input.text} onChange={input.set} sample={action === "add" ? SAMPLE : addLineNumbers(SAMPLE, DEFAULT_LINE_NUMBERS)} canUndo={input.canUndo} onUndo={input.undo} mono id="ln-input" />
        <OutputPanel title={action === "add" ? msg("Numbered") : msg("Without numbers")} value={result.output} fileName={action === "add" ? "numbered.txt" : "text.txt"} onUseAsInput={() => input.replace(result.output)} mono />
      </div>
      {action === "remove" && deferred && <Notice>{result.removed ? t("Removed numbers from {count} lines.", { count: result.removed.toLocaleString() }) : t("No line numbers found at the start of the lines.")}</Notice>}
      <StatusLine>{t("{count} lines", { count: input.text ? input.text.split("\n").length.toLocaleString() : 0 })}</StatusLine>
    </div>
  );
}
