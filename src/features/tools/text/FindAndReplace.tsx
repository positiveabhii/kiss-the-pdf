"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Checkbox } from "@/features/tools/core/ui";
import { AiAssist } from "@/features/tools/ai-kit/AiAssist";
import { DEFAULT_REPLACE_OPTIONS, previewMatches, replaceAll, type ReplaceOptions, type ReplaceRule } from "./replace-core";
import { InputPanel, Notice, OptionsBar, OutputPanel, StatusLine, smallBtn, useUndoableText } from "./shell";
import { writeFindPatternAction } from "./text-ai";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = `Dear Customer,

Your order #4521 was shipped on 2026-12-01 and will arrive by 2026-12-05.
Contact: Sharma, Priya — priya@example.com
Colour options: grey, Grey, GREY.
Thank you for shopping with us, dear customer.`;

const inputCls = "w-full min-w-0 rounded-lg border-2 border-ink bg-white px-2.5 py-1.5 font-mono text-[13px] text-ink placeholder:text-ink-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-violet";

let nextId = 2;

/** Find and replace with several rules, regex, whole words, match case and case-preserving replacement. */
export default function FindAndReplace({ regex = false }: { regex?: boolean }) {
  const t = useT();
  const input = useUndoableText();
  const [rules, setRules] = useState<ReplaceRule[]>([{ id: 1, find: "", replace: "" }]);
  const [o, setO] = useState<ReplaceOptions>({ ...DEFAULT_REPLACE_OPTIONS, regex });
  const deferred = useDeferredValue(input.text);
  const deferredRules = useDeferredValue(rules);
  const result = useMemo(() => replaceAll(deferred, deferredRules, o), [deferred, deferredRules, o]);
  const preview = useMemo(() => {
    const first = deferredRules.find((r) => r.find);
    if (!first) return [];
    try {
      return previewMatches(deferred, first.find, o, 100);
    } catch {
      return [];
    }
  }, [deferred, deferredRules, o]);
  const setOpt = <K extends keyof ReplaceOptions>(k: K, v: ReplaceOptions[K]) => setO((p) => ({ ...p, [k]: v }));
  const update = (id: number, patch: Partial<ReplaceRule>) => setRules((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const errors = result.results.filter((r) => r.error);

  return (
    <div className="w-full space-y-3 text-left">
      <OptionsBar className="items-start">
        <div className="kp-scroll max-h-[148px] w-full space-y-2 overflow-auto pr-1 lg:w-auto lg:flex-1">
          {rules.map((r, i) => {
            const res = result.results.find((x) => x.id === r.id);
            return (
              <div key={r.id} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_4.5rem_auto]">
                <input aria-label={t("Find (rule {number})", { number: i + 1 })} placeholder={o.regex ? t("Find (regex)") : t("Find")} value={r.find} onChange={(e) => update(r.id, { find: e.target.value })} className={inputCls} />
                <input aria-label={t("Replace with (rule {number})", { number: i + 1 })} placeholder={t("Replace with")} value={r.replace} onChange={(e) => update(r.id, { replace: e.target.value })} className={inputCls} />
                <span className="hidden text-right font-mono text-[11px] font-bold text-ink-muted sm:block" aria-live="polite">
                  {r.find ? (res?.error ? t("error") : res?.count === 1 ? t("1 hit") : t("{count} hits", { count: res?.count ?? 0 })) : ""}
                </span>
                <button type="button" onClick={() => setRules((rs) => (rs.length > 1 ? rs.filter((x) => x.id !== r.id) : [{ id: r.id, find: "", replace: "" }]))} aria-label={t("Remove rule {number}", { number: i + 1 })} className="rounded-md p-1.5 text-ink hover:bg-coral-soft">
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
        <div className="flex w-full flex-wrap items-center gap-x-4 gap-y-2 lg:w-[300px]">
          <button type="button" onClick={() => setRules((rs) => [...rs, { id: nextId++, find: "", replace: "" }])} className={`${smallBtn} border-2 border-ink bg-white py-1.5 shadow-chunky-sm`}>
            <Plus size={13} aria-hidden="true" />{" "}{t("Add rule")}
          </button>
          <AiAssist
            className="ml-auto"
            title={msg("AI find rule")}
            actions={[
              writeFindPatternAction(input.text, (s) => {
                setO((p) => ({ ...p, regex: true }));
                setRules((rs) => {
                  const empty = rs.find((r) => !r.find);
                  return empty ? rs.map((r) => (r.id === empty.id ? { ...r, find: s.find, replace: s.replace } : r)) : [...rs, { id: nextId++, find: s.find, replace: s.replace }];
                });
              }, t),
            ]}
          />
          <Checkbox id="fr-regex" label={msg("Regex")} checked={o.regex} onChange={(v) => setOpt("regex", v)} />
          <Checkbox id="fr-case" label={msg("Match case")} checked={o.caseSensitive} onChange={(v) => setOpt("caseSensitive", v)} />
          <Checkbox id="fr-word" label={msg("Whole words")} checked={o.wholeWord} onChange={(v) => setOpt("wholeWord", v)} />
          <Checkbox id="fr-preserve" label={msg("Keep case (cat → Dog → DOG)")} checked={o.preserveCase} onChange={(v) => setOpt("preserveCase", v)} />
        </div>
      </OptionsBar>

      <div className="grid gap-3 lg:grid-cols-2">
        <InputPanel value={input.text} onChange={input.set} sample={SAMPLE} canUndo={input.canUndo} onUndo={input.undo} id="fr-input" />
        <OutputPanel title={msg("Result")} value={deferred ? result.output : ""} fileName="replaced.txt" onUseAsInput={() => input.replace(result.output)} />
      </div>

      <div className="space-y-2">
        {errors.map((e) => (
          <Notice key={e.id} tone="error">
            {e.error}
          </Notice>
        ))}
        {preview.length > 0 && (
          <details className="rounded-lg border-2 border-ink bg-white px-3 py-2 text-sm">
            <summary className="cursor-pointer font-bold text-ink">{t("Matches of rule 1 ({count})", { count: `${preview.length}${preview.length === 100 ? "+" : ""}` })}</summary>
            <ul className="kp-scroll mt-2 max-h-40 space-y-1 overflow-auto font-mono text-[12px]">
              {preview.map((m) => (
                <li key={m.index} className="break-words [overflow-wrap:anywhere] text-ink-soft">
                  <span className="mr-2 text-ink-muted">L{m.line}</span>
                  {m.before}
                  <mark className="rounded bg-butter px-0.5 text-ink">{m.match}</mark>
                  {m.after}
                </li>
              ))}
            </ul>
          </details>
        )}
        <StatusLine>
          {result.total === 1 ? t("1 replacement") : t("{count} replacements", { count: result.total.toLocaleString() })}
          {o.regex ? t(" · regex: $1, $<name> and \\n work in replacements") : ""}
        </StatusLine>
      </div>
    </div>
  );
}
