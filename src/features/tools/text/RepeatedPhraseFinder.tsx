"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Wand2 } from "lucide-react";
import { Checkbox, Field, Select } from "@/features/tools/core/ui";
import { Chip, CopyButton, Panel } from "@/features/tools/kit/ui";
import { pct } from "@/features/tools/kit/format";
import { AiAssist } from "@/features/tools/ai-kit/AiAssist";
import { OFTEN_INTENDED, doubledWords, echoes, fixDoubled, overusedWords, repeatedPhrases, tokenize } from "./repeat-core";
import { InputPanel, OptionsBar, StatusLine, paneHeight, smallBtn, useUndoableText } from "./shell";
import { synonymsAction, varyWordingAction } from "./text-ai";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = `At the end of the day, our team delivered the project on time. The the client was happy with the results, and the results showed a clear improvement.

At the end of the day, what matters is that the client trusts the team. We really really want to keep that trust. Our team will keep improving the process, because a better process means better results for the client.`;

type Tab = "phrases" | "doubled" | "words" | "echoes";
const RANGE_WORDS = [2, 3, 4, 5, 6, 8, 10];

const context = (text: string, start: number, end: number) => ({
  before: text.slice(Math.max(0, start - 30), start).replace(/\s+/g, " "),
  match: text.slice(start, end).replace(/\s+/g, " "),
  after: text.slice(end, end + 30).replace(/\s+/g, " "),
});

/** Find repeated phrases, doubled words ("the the"), overused words and words echoed close together. */
export default function RepeatedPhraseFinder({ focus = "phrases" }: { focus?: string }) {
  const t = useT();
  const input = useUndoableText();
  const RANGE = RANGE_WORDS.map((n) => ({ value: String(n), label: t("{count} words", { count: n }) }));
  const [tab, setTab] = useState<Tab>(["phrases", "doubled", "words", "echoes"].includes(focus) ? (focus as Tab) : "phrases");
  const [min, setMin] = useState(2);
  const [max, setMax] = useState(6);
  const [skipStop, setSkipStop] = useState(true);
  const deferred = useDeferredValue(input.text);

  const tokens = useMemo(() => tokenize(deferred), [deferred]);
  const doubled = useMemo(() => doubledWords(deferred), [deferred]);
  const words = useMemo(() => overusedWords(tokens, { skipStopWords: skipStop, minLength: 3, minCount: 2 }), [tokens, skipStop]);
  const phrases = useMemo(() => repeatedPhrases(tokens, { min, max, skipStopOnly: skipStop }), [tokens, min, max, skipStop]);
  const echo = useMemo(() => echoes(tokens, 12), [tokens]);
  const top = [...phrases.slice(0, 8).map((p) => p.phrase), ...words.slice(0, 8).map((w) => w.word)];
  const fixable = doubled.filter((d) => !OFTEN_INTENDED.has(d.word.split(/\s+/)[0].toLowerCase())).length;

  const TABS: { value: Tab; label: string; n: number }[] = [
    { value: "phrases", label: msg("Repeated phrases"), n: phrases.length },
    { value: "doubled", label: msg("Doubled words"), n: doubled.length },
    { value: "words", label: msg("Overused words"), n: words.length },
    { value: "echoes", label: msg("Close repeats"), n: echo.length },
  ];

  const list = (() => {
    if (!deferred.trim()) return <p className="p-3 text-sm text-ink-muted">{t("Paste a draft to see what it repeats.")}</p>;
    if (tab === "phrases")
      return phrases.length ? (
        <ul className="divide-y-2 divide-ink/10">
          {phrases.map((p) => (
            <li key={p.phrase} className="flex items-center gap-3 px-3 py-2">
              <span className="min-w-0 flex-1 break-words text-sm text-ink">“{p.phrase}”</span>
              <span className="shrink-0 font-mono text-xs font-bold text-ink-soft">×{p.count}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="p-3 text-sm text-ink-muted">{t("No phrase of {min}–{max} words is used twice.", { min, max })}</p>
      );
    if (tab === "doubled")
      return doubled.length ? (
        <ul className="divide-y-2 divide-ink/10">
          {doubled.map((d) => {
            const c = context(deferred, d.index, d.index + d.length);
            const maybe = OFTEN_INTENDED.has(d.word.split(/\s+/)[0].toLowerCase());
            return (
              <li key={d.index} className="px-3 py-2 text-sm">
                <span className="mr-2 font-mono text-[11px] font-bold text-ink-muted">L{d.line}</span>
                <span className="text-ink-soft">…{c.before}</span>
                <mark className="rounded bg-coral-soft px-0.5 font-bold text-ink">{c.match}</mark>
                <span className="text-ink-soft">{c.after}…</span>
                {maybe && <span className="ml-2 text-xs font-bold text-ink-muted">{t("(often correct, check)")}</span>}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="p-3 text-sm text-ink-muted">{t("No doubled words found.")}</p>
      );
    if (tab === "words")
      return words.length ? (
        <ul className="divide-y-2 divide-ink/10">
          {words.slice(0, 200).map((w) => (
            <li key={w.word} className="flex items-center gap-3 px-3 py-2">
              <span className="min-w-0 flex-1 truncate text-sm text-ink">{w.word}</span>
              <span className="shrink-0 font-mono text-xs text-ink-muted">{pct(w.density, 1)}</span>
              <span className="w-10 shrink-0 text-right font-mono text-xs font-bold text-ink-soft">×{w.count}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="p-3 text-sm text-ink-muted">{skipStop ? t("No word is used more than once (common words skipped).") : t("No word is used more than once.")}</p>
      );
    return echo.length ? (
      <ul className="divide-y-2 divide-ink/10">
        {echo.slice(0, 200).map((e) => {
          const c = context(deferred, e.first, e.second + e.word.length);
          return (
            <li key={`${e.first}-${e.second}`} className="px-3 py-2 text-sm">
              <span className="font-bold text-ink">{e.word}</span> <span className="text-xs text-ink-muted">{t("again after {count} words", { count: e.gap })}</span>
              <p className="break-words text-[12px] text-ink-soft">“{c.match.length > 140 ? `${c.match.slice(0, 140)}…` : c.match}”</p>
            </li>
          );
        })}
      </ul>
    ) : (
      <p className="p-3 text-sm text-ink-muted">{t("No word is repeated within 12 words of itself.")}</p>
    );
  })();

  const copyText =
    tab === "phrases" ? phrases.map((p) => `${p.phrase}\t${p.count}`).join("\n") : tab === "words" ? words.map((w) => `${w.word}\t${w.count}`).join("\n") : tab === "doubled" ? doubled.map((d) => `L${d.line}\t${d.word}`).join("\n") : echo.map((e) => e.word).join("\n");

  return (
    <div className="w-full space-y-3 text-left">
      <OptionsBar>
        <Field label={msg("Shortest phrase")} htmlFor="rp-min">
          <Select id="rp-min" value={String(min)} onChange={(v) => setMin(Math.min(Number(v), max))} options={RANGE.filter((r) => Number(r.value) <= 6)} />
        </Field>
        <Field label={msg("Longest phrase")} htmlFor="rp-max">
          <Select id="rp-max" value={String(max)} onChange={(v) => setMax(Math.max(Number(v), min))} options={RANGE} />
        </Field>
        <div className="pb-2">
          <Checkbox id="rp-stop" label={msg("Skip common words (the, and, of…)")} checked={skipStop} onChange={setSkipStop} />
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => input.replace(fixDoubled(input.text))} disabled={!fixable} className={`${smallBtn} border-2 border-ink bg-white py-1.5 shadow-chunky-sm`}>
            <Wand2 size={13} aria-hidden="true" /> {fixable === 1 ? t("Fix 1 doubled word") : fixable ? t("Fix {count} doubled words", { count: fixable }) : t("Fix doubled words")}
          </button>
          <AiAssist title={msg("AI editing")} actions={[varyWordingAction(input.text, top, input.replace), synonymsAction(top, input.text)]} />
        </div>
      </OptionsBar>
      <div className="grid gap-3 lg:grid-cols-2">
        <InputPanel title={msg("Your text")} value={input.text} onChange={input.set} sample={SAMPLE} canUndo={input.canUndo} onUndo={input.undo} id="rp-input" />
        <Panel title={msg("Repetition")} bodyClassName="p-0 flex flex-col" className={paneHeight} actions={<CopyButton text={copyText} label={msg("Copy list")} />}>
          <div className="flex flex-wrap gap-1.5 border-b-2 border-ink/10 p-2" role="group" aria-label={t("Show")}>
            {TABS.map((tb) => (
              <Chip key={tb.value} active={tab === tb.value} onClick={() => setTab(tb.value)}>
                {t(tb.label)} {deferred && <span className="opacity-70">{tb.n}</span>}
              </Chip>
            ))}
          </div>
          <div className="kp-scroll min-h-0 flex-1 overflow-auto">{list}</div>
        </Panel>
      </div>
      <StatusLine>
        {t("{words} words · {phrases} repeated phrases · {doubled} doubled · {repeated} words used 2+ times", { words: tokens.length.toLocaleString(), phrases: phrases.length, doubled: doubled.length, repeated: words.length })}
      </StatusLine>
    </div>
  );
}
