"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Checkbox, Field, Select } from "@/features/tools/core/ui";
import { Chip } from "@/features/tools/kit/ui";
import { num } from "@/features/tools/kit/format";
import { AiAssist } from "@/features/tools/ai-kit/AiAssist";
import { EXTRACT_KINDS, JOINERS, domains, extract, isExtractKind, numberStats, type ExtractKind, type ExtractOptions, type JoinStyle } from "./extract-core";
import { InputPanel, Notice, OptionsBar, OutputPanel, StatusLine, useUndoableText } from "./shell";
import { extractWithAiAction } from "./text-ai";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = `Hi team, the launch is on 14 March. Questions go to priya.sharma@example.com or support@kissthepdf.example.
Docs: https://example.com/docs/getting-started and www.example.org/pricing (see the FAQ).
Call +91 98765 43210 or (555) 123-4567. Budget: 12,500 for ads, 3,200.50 for design and 15% contingency.
Follow @kissthepdf and use #FreeTools #NoUpload. Staging server: 10.0.0.12
Repeat contact: Priya.Sharma@example.com`;

const JOIN_OPTIONS: { value: JoinStyle; label: string }[] = [
  { value: "lines", label: msg("One per line") },
  { value: "comma", label: msg("Comma separated") },
  { value: "semicolon", label: msg("Semicolon separated") },
  { value: "space", label: msg("Space separated") },
];

type Active = ExtractKind | "ai";

/** Pull emails, links, phone numbers, numbers, hashtags, mentions and IPs out of any text. */
export default function TextExtractor({ kind = "emails" }: { kind?: string }) {
  const t = useT();
  const input = useUndoableText();
  const [active, setActive] = useState<Active>(isExtractKind(kind) ? kind : "emails");
  const [o, setO] = useState<ExtractOptions>({ unique: true, sort: false, ignoreCase: true });
  const [join, setJoin] = useState<JoinStyle>("lines");
  const [ai, setAi] = useState<{ items: string[]; what: string; source: string } | null>(null);
  const deferred = useDeferredValue(input.text);

  const counts = useMemo(() => Object.fromEntries(EXTRACT_KINDS.map((k) => [k.id, extract(deferred, k.id, { ...o, unique: true }).items.length])) as Record<ExtractKind, number>, [deferred, o]);
  const aiValid = ai && ai.source === input.text ? ai : null;
  const result = useMemo(() => {
    if (active === "ai") return { items: (aiValid?.items ?? []).map((value) => ({ value, count: 1 })), total: aiValid?.items.length ?? 0 };
    return extract(deferred, active, o);
  }, [deferred, active, o, aiValid]);

  const output = result.items.map((i) => i.value).join(JOINERS[join]);
  const stats = active === "numbers" ? numberStats(result.items.map((i) => i.value)) : null;
  const doms = active === "emails" || active === "urls" ? domains(result.items.map((i) => i.value), active) : [];
  const label = active === "ai" ? (aiValid?.what ?? t("AI results")) : t(EXTRACT_KINDS.find((k) => k.id === active)!.label);
  const repeated = result.items.filter((i) => i.count > 1);

  return (
    <div className="w-full space-y-3 text-left">
      <OptionsBar>
        <div className="flex w-full flex-wrap items-center gap-1.5" role="group" aria-label={t("What to extract")}>
          {EXTRACT_KINDS.map((k) => (
            <Chip key={k.id} active={active === k.id} onClick={() => setActive(k.id)}>
              {t(k.label)}
              {deferred && <span className="ml-1 opacity-70">{counts[k.id]}</span>}
            </Chip>
          ))}
          {aiValid && (
            <Chip active={active === "ai"} onClick={() => setActive("ai")}>
              {aiValid.what || "AI"} <span className="ml-1 opacity-70">{aiValid.items.length}</span>
            </Chip>
          )}
          <AiAssist
            className="ml-auto"
            title={msg("AI extract")}
            actions={[
              extractWithAiAction(input.text, (items, what) => {
                setAi({ items, what, source: input.text });
                setActive("ai");
              }, t),
            ]}
          />
        </div>
        <Field label={msg("Output")} htmlFor="ex-join">
          <Select id="ex-join" value={join} onChange={setJoin} options={JOIN_OPTIONS} />
        </Field>
        <div className="flex flex-wrap gap-x-4 gap-y-2 pb-2">
          <Checkbox id="ex-unique" label={msg("Remove duplicates")} checked={o.unique} onChange={(v) => setO((p) => ({ ...p, unique: v }))} />
          <Checkbox id="ex-case" label={msg("Ignore case")} checked={o.ignoreCase} onChange={(v) => setO((p) => ({ ...p, ignoreCase: v }))} />
          <Checkbox id="ex-sort" label={msg("Sort")} checked={o.sort} onChange={(v) => setO((p) => ({ ...p, sort: v }))} />
        </div>
      </OptionsBar>

      <div className="grid gap-3 lg:grid-cols-2">
        <InputPanel value={input.text} onChange={input.set} sample={SAMPLE} canUndo={input.canUndo} onUndo={input.undo} placeholder={msg("Paste text, an email thread, HTML, a CSV or a log file…")} id="ex-input" />
        <OutputPanel title={t("{what} found", { what: label })} value={output} fileName={`${active === "ai" ? "extracted" : active}.txt`} placeholder={msg("Matches appear here as you paste.")} />
      </div>

      <div className="space-y-2">
        {deferred && !result.items.length && <Notice>{t("No {what} found in this text.", { what: label.toLowerCase() })}</Notice>}
        {stats && (
          <Notice>
            {t("Sum {sum} · Average {mean} · Min {min} · Max {max}", { sum: num(stats.sum, 4), mean: num(stats.mean, 4), min: num(stats.min, 4), max: num(stats.max, 4) })}
          </Notice>
        )}
        {doms.length > 1 && (
          <p className="text-xs text-ink-soft">
            <span className="font-bold">{t("Domains:")}</span> {doms.slice(0, 12).map((d) => `${d.value} (${d.count})`).join(" · ")}
          </p>
        )}
        {o.unique && repeated.length > 0 && (
          <p className="text-xs text-ink-soft">
            <span className="font-bold">{t("Repeated:")}</span> {repeated.slice(0, 10).map((d) => `${d.value} ×${d.count}`).join(" · ")}
          </p>
        )}
        <StatusLine>
          {o.unique
            ? t("{count} unique of {total} found", { count: result.items.length.toLocaleString(), total: result.total.toLocaleString() })
            : t("{count} of {total} found", { count: result.items.length.toLocaleString(), total: result.total.toLocaleString() })}
        </StatusLine>
      </div>
    </div>
  );
}
