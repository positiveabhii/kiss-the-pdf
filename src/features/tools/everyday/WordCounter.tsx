"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Eraser, FileUp, Sparkles, Undo2 } from "lucide-react";
import { AiAssist } from "../ai-kit/AiAssist";
import { rewriteAction, summarizeAction } from "./text-ai";
import { Checkbox, Notice, Select } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, Panel } from "@/features/tools/kit/ui";
import { num } from "@/features/tools/kit/format";
import { cn } from "@/lib/utils";
import { fleschLabel, graphemeCount, keywordDensity, LIMITS, smsInfo, textStats, words } from "./text-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import type { Translate } from "@/i18n/format";

const SAMPLE = `Writing for the web is different from writing for print. Readers scan before they read, so the first sentence of every paragraph has to earn the next one.

Keep sentences short. Use plain words. Put the most important idea first, and cut anything that doesn't help the reader decide or act.

A word counter helps you hit a brief: a 300-word product description, a 150-character meta description, or a 2,000-word article. It also shows which words you repeat too often, so the text reads naturally instead of sounding stuffed with keywords.`;

const STORE_KEY = "kp-word-counter-draft";

function minutesLabel(min: number, t: Translate): string {
  if (min <= 0) return t("0 sec");
  const s = Math.round(min * 60);
  if (s < 60) return t("{seconds} sec", { seconds: String(s) });
  const m = Math.floor(s / 60);
  const r = s % 60;
  if (m >= 60) return t("{hours} h {minutes} min", { hours: String(Math.floor(m / 60)), minutes: String(m % 60) });
  return `${t("{minutes} min", { minutes: String(m) })}${r ? ` ${t("{seconds} sec", { seconds: String(r) })}` : ""}`;
}

type Tab = "keywords" | "limits" | "details";

/** Word, character, sentence and paragraph counter with reading time, keyword density and platform limits. */
export default function WordCounter({ mode = "words" }: { mode?: string }) {
  const t = useT();
  const charMode = mode === "chars";
  const [text, setText] = useState("");
  const [loaded, setLoaded] = useState(false);
  const deferred = useDeferredValue(text);
  const [tab, setTab] = useState<Tab>(charMode ? "limits" : "keywords");
  const [gram, setGram] = useState<1 | 2 | 3>(1);
  const [skipStop, setSkipStop] = useState(true);
  const [wpm, setWpm] = useState("238");
  const [target, setTarget] = useState(charMode ? "x" : "meta-desc");
  const [selection, setSelection] = useState("");
  // The text before an AI rewrite was applied, so it can be put back.
  const [beforeAi, setBeforeAi] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // Restore the visitor's own draft (kept only in this browser).
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restoring a local draft after mount
      if (saved) setText(saved);
    } catch {
      /* storage blocked */
    }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    const timer = setTimeout(() => {
      try {
        if (text) localStorage.setItem(STORE_KEY, text);
        else localStorage.removeItem(STORE_KEY);
      } catch {
        /* storage blocked or full */
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [text, loaded]);

  const stats = useMemo(() => textStats(deferred, Number(wpm)), [deferred, wpm]);
  const keywords = useMemo(() => (tab === "keywords" ? keywordDensity(deferred, gram, { skipStopWords: skipStop, limit: 20 }) : []), [deferred, gram, skipStop, tab]);
  const sms = useMemo(() => smsInfo(deferred), [deferred]);
  const selStats = useMemo(() => (selection ? { words: words(selection).length, chars: graphemeCount(selection) } : null), [selection]);
  const targetDef = LIMITS.find((l) => l.id === target) ?? LIMITS[0];
  const targetCount = targetDef.count(deferred);

  const primary = charMode
    ? [
        { label: msg("Characters"), value: stats.characters },
        { label: msg("Without spaces"), value: stats.charactersNoSpaces },
        { label: msg("Words"), value: stats.words },
        { label: msg("Lines"), value: stats.lines },
      ]
    : [
        { label: msg("Words"), value: stats.words },
        { label: msg("Characters"), value: stats.characters },
        { label: msg("Sentences"), value: stats.sentences },
        { label: msg("Paragraphs"), value: stats.paragraphs },
      ];

  const onSelect = (e: React.SyntheticEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    setSelection(el.selectionEnd > el.selectionStart ? el.value.slice(el.selectionStart, el.selectionEnd) : "");
  };

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
      <Panel
        title={msg("Your text")}
        bodyClassName="p-0 flex flex-col"
        className="h-[clamp(320px,calc(100dvh-190px),720px)]"
        actions={
          <>
            <button type="button" onClick={() => setText(SAMPLE)} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
              <Sparkles size={13} /> <span className="max-sm:sr-only">{t("Sample")}</span>
            </button>
            <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
              <FileUp size={13} /> <span className="max-sm:sr-only">{t("Open")}</span>
            </button>
            <CopyButton text={text} />
            {beforeAi !== null && (
              <button
                type="button"
                onClick={() => {
                  setText(beforeAi);
                  setBeforeAi(null);
                }}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft"
              >
                <Undo2 size={13} />{" "}{t("Undo AI")}
              </button>
            )}
            <AiAssist
              className="!px-2.5 !py-1 !text-xs"
              title={msg("Rewrite with AI")}
              actions={[
                rewriteAction(text, (next) => {
                  setBeforeAi(text);
                  setText(next);
                }),
                summarizeAction(text),
              ]}
            />
            <button type="button" onClick={() => setText("")} disabled={!text} aria-label={t("Clear text")} className="rounded-md p-1.5 text-ink hover:bg-butter-soft disabled:opacity-30">
              <Eraser size={14} />
            </button>
          </>
        }
      >
        <textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setBeforeAi(null);
          }}
          onSelect={onSelect}
          onDragOver={(e) => e.preventDefault()}
          onDrop={async (e) => {
            const f = e.dataTransfer.files?.[0];
            if (f) {
              e.preventDefault();
              setText(await f.text());
            }
          }}
          placeholder={t("Start typing or paste your text here. Counts update as you type.")}
          aria-label={t("Text to count")}
          spellCheck
          className="kp-scroll min-h-0 w-full flex-1 resize-none bg-white p-4 text-[15px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none"
        />
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t-2 border-ink bg-cream px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-ink-soft" aria-live="polite">
          <span>{t("{count} words", { count: num(stats.words, 0) })}</span>
          <span>{t("{count} chars", { count: num(stats.characters, 0) })}</span>
          {selStats && (
            <span className="rounded bg-butter px-1.5 text-ink">
              {t("Selected: {words} words · {chars} chars", { words: num(selStats.words, 0), chars: num(selStats.chars, 0) })}
            </span>
          )}
          <span className="ml-auto normal-case tracking-normal text-ink-muted">{t("Draft saved in this browser only")}</span>
        </div>
      </Panel>

      <div className="kp-scroll min-w-0 space-y-3 lg:max-h-[clamp(320px,calc(100dvh-190px),720px)] lg:overflow-auto lg:pr-1">
        <div className="grid grid-cols-2 gap-2">
          {primary.map((p, i) => (
            <div key={p.label} className={cn("rounded-xl border-2 border-ink px-3 py-2.5 shadow-chunky-sm", i === 0 ? "bg-butter" : "bg-white")}>
              <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-ink-soft">{t(p.label)}</p>
              <p className="font-display text-[clamp(1.4rem,3vw,2rem)] font-extrabold leading-tight text-ink" aria-live="polite">
                {num(p.value, 0)}
              </p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
          <div>
            <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-ink-muted">{t("Reading time")}</p>
            <p className="font-display text-lg font-extrabold text-ink">{minutesLabel(stats.readingMinutes, t)}</p>
          </div>
          <div>
            <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-ink-muted">{t("Speaking time")}</p>
            <p className="font-display text-lg font-extrabold text-ink">{minutesLabel(stats.speakingMinutes, t)}</p>
          </div>
          <div className="col-span-2 flex items-center gap-2">
            <label htmlFor="wc-wpm" className="text-[11px] font-semibold text-ink-soft">
              {t("Reading speed")}
            </label>
            <Select
              id="wc-wpm"
              value={wpm}
              onChange={setWpm}
              options={[
                { value: "180", label: msg("Slow · 180 wpm") },
                { value: "238", label: msg("Average adult · 238 wpm") },
                { value: "300", label: msg("Fast · 300 wpm") },
              ]}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1" role="tablist" aria-label={t("Analysis")}>
          {(
            [
              ["keywords", msg("Keyword density")],
              ["limits", msg("Limits")],
              ["details", msg("Details")],
            ] as [Tab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={cn("rounded-lg border-2 border-ink px-3 py-1 text-xs font-bold", tab === id ? "bg-ink text-white" : "bg-white text-ink hover:bg-butter-soft")}
            >
              {t(label)}
            </button>
          ))}
        </div>

        {tab === "keywords" && (
          <Panel title={msg("Most used")} bodyClassName="p-0" actions={<Checkbox id="wc-stop" label={msg("Skip common words")} checked={skipStop} onChange={setSkipStop} />}>
            <div className="border-b-2 border-ink/10 p-2">
              <SegmentedControl
                size="sm"
                value={gram}
                onChange={setGram}
                options={[
                  { value: 1, label: msg("1 word") },
                  { value: 2, label: msg("2 words") },
                  { value: 3, label: msg("3 words") },
                ]}
              />
            </div>
            {keywords.length ? (
              <ul className="divide-y divide-ink/10">
                {keywords.map((k) => (
                  <li key={k.phrase} className="flex items-center gap-3 px-3 py-1.5 text-sm">
                    <span className="min-w-0 flex-1 truncate font-semibold text-ink">{k.phrase}</span>
                    <span className="h-2 w-20 overflow-hidden rounded-full border border-ink bg-cream" aria-hidden="true">
                      <span className="block h-full bg-violet" style={{ width: `${Math.min(100, (k.count / keywords[0].count) * 100)}%` }} />
                    </span>
                    <span className="w-8 text-right font-mono text-xs text-ink">{k.count}×</span>
                    <span className="w-14 text-right font-mono text-xs text-ink-soft">{num(k.density * 100, 1)}%</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="p-3 text-sm text-ink-muted">{gram > 1 ? t("Phrases that appear at least twice show here.") : t("Type or paste text to see which words you use most.")}</p>
            )}
          </Panel>
        )}

        {tab === "limits" && (
          <div className="space-y-3">
            <div className="rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="wc-target" className="font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">
                  {t("Check against")}
                </label>
                <Select id="wc-target" value={target} onChange={setTarget} options={LIMITS.map((l) => ({ value: l.id, label: `${t(l.label)} (${num(l.limit, 0)})` }))} />
              </div>
              <p className={cn("mt-2 font-display text-2xl font-extrabold", targetCount > targetDef.limit ? "text-coral" : "text-ink")}>
                {num(targetCount, 0)} <span className="text-base text-ink-muted">/ {num(targetDef.limit, 0)}</span>
              </p>
              <div className="mt-1 h-3 overflow-hidden rounded-full border-2 border-ink bg-cream">
                <div className={cn("h-full", targetCount > targetDef.limit ? "bg-coral" : targetCount > targetDef.limit * 0.9 ? "bg-butter" : "bg-mint")} style={{ width: `${Math.min(100, (targetCount / targetDef.limit) * 100)}%` }} />
              </div>
              <p className="mt-1.5 text-xs text-ink-soft">
                {targetCount > targetDef.limit ? t("{count} over the limit.", { count: num(targetCount - targetDef.limit, 0) }) : t("{count} left.", { count: num(targetDef.limit - targetCount, 0) })}{" "}
                {t(targetDef.note)}
              </p>
            </div>
            <ul className="space-y-1.5 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
              {LIMITS.map((l) => {
                const c = l.count(deferred);
                const over = c > l.limit;
                return (
                  <li key={l.id} className="flex items-center gap-2 text-xs">
                    <span className="w-36 shrink-0 truncate font-semibold text-ink">{t(l.label)}</span>
                    <span className="h-2 min-w-0 flex-1 overflow-hidden rounded-full border border-ink bg-cream" aria-hidden="true">
                      <span className={cn("block h-full", over ? "bg-coral" : "bg-violet")} style={{ width: `${Math.min(100, (c / l.limit) * 100)}%` }} />
                    </span>
                    <span className={cn("w-24 text-right font-mono", over ? "font-bold text-coral" : "text-ink-soft")}>
                      {num(c, 0)}/{num(l.limit, 0)}
                    </span>
                  </li>
                );
              })}
              <li className="flex items-center gap-2 border-t border-ink/10 pt-1.5 text-xs">
                <span className="w-36 shrink-0 font-semibold text-ink">SMS</span>
                <span className="min-w-0 flex-1 text-ink-soft">
                  {sms.segments === 1 ? t("1 message") : t("{count} messages", { count: sms.segments || 0 })} · {sms.encoding} · {t("{units} / {perSegment} per part", { units: sms.units, perSegment: sms.perSegment })}
                </span>
              </li>
            </ul>
            {sms.encoding === "Unicode" && sms.units > 0 && (
              <Notice>
                {t("SMS switched to Unicode (70 characters per message) because of: {characters}. Replace curly quotes or emoji to fit 160.", { characters: `${sms.nonGsm.slice(0, 8).join(" ")}${sms.nonGsm.length > 8 ? " …" : ""}` })}
              </Notice>
            )}
          </div>
        )}

        {tab === "details" && (
          <dl className="grid grid-cols-2 gap-2">
            {[
              [msg("Unique words"), num(stats.uniqueWords, 0)],
              [msg("Characters (no spaces)"), num(stats.charactersNoSpaces, 0)],
              [msg("Lines"), num(stats.lines, 0)],
              [msg("Avg word length"), t("{count} chars", { count: num(stats.avgWordLength, 1) })],
              [msg("Avg sentence"), t("{count} words", { count: num(stats.avgSentenceWords, 1) })],
              [msg("Size (UTF-8)"), t("{count} bytes", { count: num(stats.bytesUtf8, 0) })],
              [msg("Longest word"), stats.longestWord || "—"],
              [msg("Readability"), stats.flesch === null ? t("Add more text") : `${num(stats.flesch, 0)} · ${t(fleschLabel(stats.flesch))}`],
            ].map(([k, v]) => (
              <div key={k} className="min-w-0 rounded-lg border-2 border-ink bg-white px-3 py-2">
                <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-ink-muted">{t(k)}</dt>
                <dd className="mt-0.5 break-words font-display text-[15px] font-extrabold text-ink">{v}</dd>
              </div>
            ))}
            <p className="col-span-2 text-[11px] text-ink-muted">{t("Readability is the Flesch Reading Ease score (0–100, higher is easier). It is designed for English.")}</p>
          </dl>
        )}
      </div>

      <input
        ref={fileRef}
        type="file"
        accept=".txt,.md,.csv,.html,.srt,text/*"
        className="sr-only"
        tabIndex={-1}
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) setText(await f.text());
          e.target.value = "";
        }}
      />
    </div>
  );
}
