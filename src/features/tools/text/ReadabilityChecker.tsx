"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Chip, Panel } from "@/features/tools/kit/ui";
import { duration, num } from "@/features/tools/kit/format";
import { AiAssist } from "@/features/tools/ai-kit/AiAssist";
import { cn } from "@/lib/utils";
import { analyse, easeLabel, gradeLabel, type Scores, type SentenceInfo } from "./readability-core";
import { InputPanel, OptionsBar, StatusLine, paneHeight, useUndoableText } from "./shell";
import { explainReadabilityAction, simplifyAction } from "./text-ai";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = `Readability matters because people skim. Short sentences help. Notwithstanding the aforementioned considerations, the implementation of comprehensive organisational restructuring necessitates substantial deliberation regarding interdepartmental communication infrastructure, which was described thoroughly by the committee.

Use common words. Put the main point first. Write in the active voice, and cut words that add nothing. Your readers will thank you, and they will actually finish the page.`;

const FORMULAS: { key: keyof Omit<Scores, "averageGrade">; name: string; formula: string }[] = [
  { key: "fleschEase", name: "Flesch Reading Ease", formula: "206.835 − 1.015 × words/sentence − 84.6 × syllables/word" },
  { key: "fleschKincaid", name: "Flesch–Kincaid Grade", formula: "0.39 × words/sentence + 11.8 × syllables/word − 15.59" },
  { key: "gunningFog", name: "Gunning Fog", formula: "0.4 × (words/sentence + 100 × complex words/words)" },
  { key: "smog", name: "SMOG", formula: "1.043 × √(polysyllables × 30/sentences) + 3.1291" },
  { key: "colemanLiau", name: "Coleman–Liau", formula: "0.0588 × letters/100 words − 0.296 × sentences/100 words − 15.8" },
  { key: "ari", name: "Automated Readability", formula: "4.71 × characters/word + 0.5 × words/sentence − 21.43" },
];

const LEVEL: Record<SentenceInfo["level"], string> = { ok: "", hard: "bg-butter-soft", "very-hard": "bg-coral-soft" };

/** Readability scores (Flesch, Flesch–Kincaid, Fog, SMOG, Coleman–Liau, ARI) and a sentence-by-sentence review. */
export default function ReadabilityChecker({ focus = "scores" }: { focus?: string }) {
  const t = useT();
  const input = useUndoableText();
  const [tab, setTab] = useState<"scores" | "sentences">(focus === "sentences" ? "sentences" : "scores");
  const deferred = useDeferredValue(input.text);
  const r = useMemo(() => analyse(deferred), [deferred]);
  const s = r.scores;
  const hardest = [...r.sentenceList].sort((a, b) => b.grade - a.grade).filter((x) => x.level !== "ok").map((x) => x.text);

  return (
    <div className="w-full space-y-3 text-left">
      <OptionsBar className="items-center">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={t("Show")}>
          <Chip active={tab === "scores"} onClick={() => setTab("scores")}>
            {t("Scores")}
          </Chip>
          <Chip active={tab === "sentences"} onClick={() => setTab("sentences")}>
            {t("Sentences")} {deferred && <span className="opacity-70">{r.sentences}</span>}
          </Chip>
        </div>
        <p className="text-xs text-ink-soft">
          <span className="mr-1 inline-block h-3 w-3 rounded-sm border border-ink bg-butter-soft align-middle" aria-hidden="true" /> {t("hard")}
          <span className="ml-3 mr-1 inline-block h-3 w-3 rounded-sm border border-ink bg-coral-soft align-middle" aria-hidden="true" /> {t("very hard")}
        </p>
        <AiAssist className="ml-auto" title={msg("AI readability")} actions={[simplifyAction(input.text, s?.averageGrade ?? null, input.replace), explainReadabilityAction(input.text, hardest, s?.averageGrade ?? null)]} />
      </OptionsBar>
      <div className="grid gap-3 lg:grid-cols-2">
        <InputPanel title={msg("Your text")} value={input.text} onChange={input.set} sample={SAMPLE} canUndo={input.canUndo} onUndo={input.undo} placeholder={msg("Paste at least a few sentences of English text…")} id="rc-input" />
        <Panel title={tab === "scores" ? msg("Readability") : msg("Sentences")} bodyClassName="kp-scroll overflow-auto p-0" className={paneHeight}>
          {!deferred.trim() ? (
            <p className="p-3 text-sm text-ink-muted">{t("Scores appear as you type. They need about 100 words to be meaningful.")}</p>
          ) : tab === "scores" ? (
            !s ? (
              <p className="p-3 text-sm text-ink-muted">{t("Add a little more text: the formulas need at least 10 words.")}</p>
            ) : (
              <div className="space-y-3 p-3">
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-lg border-2 border-ink bg-butter px-3 py-2">
                    <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-ink">{t("Reading ease")}</p>
                    <p className="font-display text-2xl font-extrabold text-ink">{num(s.fleschEase, 1)}</p>
                    <p className="text-xs font-semibold text-ink">{t(easeLabel(s.fleschEase))}</p>
                  </div>
                  <div className="rounded-lg border-2 border-ink bg-mint-soft px-3 py-2">
                    <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-ink">{t("Average grade")}</p>
                    <p className="font-display text-2xl font-extrabold text-ink">{num(s.averageGrade, 1)}</p>
                    <p className="text-xs font-semibold text-ink">{gradeLabel(s.averageGrade, t)}</p>
                  </div>
                </div>
                <ul className="divide-y-2 divide-ink/10 rounded-lg border-2 border-ink">
                  {FORMULAS.map((f) => (
                    <li key={f.key} className="flex items-start gap-3 px-3 py-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-ink">{f.name}</p>
                        <p className="break-words font-mono text-[11px] text-ink-muted">{f.formula}</p>
                      </div>
                      <span className="shrink-0 font-display text-lg font-extrabold text-ink">{num(s[f.key], 1)}</span>
                    </li>
                  ))}
                </ul>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-ink sm:grid-cols-3">
                  {[
                    [msg("Words"), num(r.words, 0)],
                    [msg("Sentences"), num(r.sentences, 0)],
                    [msg("Words / sentence"), num(r.words / Math.max(1, r.sentences), 1)],
                    [msg("Syllables / word"), num(r.syllables / Math.max(1, r.words), 2)],
                    [msg("Complex words"), num(r.complexWords, 0)],
                    [msg("Hard sentences"), t("{count} of {total}", { count: r.hardSentences + r.veryHardSentences, total: r.sentences })],
                    [msg("Passive voice"), num(r.passiveSentences, 0)],
                    [msg("Adverbs (-ly)"), num(r.adverbs, 0)],
                    [msg("Reading time"), duration(r.readingMinutes * 60)],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-2 border-b border-ink/10 py-0.5">
                      <dt className="text-ink-soft">{t(k)}</dt>
                      <dd className="font-bold">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )
          ) : (
            <ol className="divide-y-2 divide-ink/10">
              {r.sentenceList.map((x, i) => (
                <li key={i} className={cn("px-3 py-2", LEVEL[x.level])}>
                  <p className="break-words text-sm text-ink">{x.text}</p>
                  <p className="mt-0.5 font-mono text-[11px] text-ink-muted">
                    {t("{words} words · grade {grade}", { words: x.words, grade: num(x.grade, 1) })}
                    {x.passive ? t(" · passive voice") : ""}
                    {x.adverbs.length ? ` · ${t("adverbs: {list}", { list: x.adverbs.join(", ") })}` : ""}
                    {x.complex.length ? ` · ${t("complex: {list}", { list: x.complex.slice(0, 4).join(", ") })}` : ""}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </Panel>
      </div>
      <StatusLine>{t("Scores are for English text · grade = US school grade · hard = 14+ words at grade 10+, very hard = grade 14+")}</StatusLine>
    </div>
  );
}
