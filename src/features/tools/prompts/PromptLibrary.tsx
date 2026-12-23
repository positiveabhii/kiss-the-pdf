"use client";

import { useDeferredValue, useMemo, useRef, useState } from "react";
import Link from "@/i18n/link";
import { ExternalLink, Paperclip, RotateCcw, Search } from "lucide-react";
import { Notice } from "@/features/tools/core/ui";
import { CopyButton, Panel, Workbench } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/client";
import { rich } from "@/i18n/rich";
import {
  blankLabel,
  fillPrompt,
  isLongBlank,
  openInClaudeUrl,
  promptBlanks,
} from "./prompt-core";
import { PromptText } from "./prompt-text";
import { msg } from "@/i18n/msg";
import {
  PROMPT_CATEGORIES,
  PROMPTS,
  type ClaudePrompt,
  type PromptCategory,
} from "./prompt-library-data";

const PANEL_HEIGHT = "h-[clamp(360px,calc(100dvh-290px),760px)]";

/** The prompt id in the URL hash (#tailor-resume-to-job), so a prompt can be linked to. */
function idFromHash(): string | null {
  if (typeof window === "undefined") return null;
  const id = decodeURIComponent(window.location.hash.slice(1));
  return PROMPTS.some((p) => p.id === id) ? id : null;
}

/** Searchable library of Claude prompts: fill in the blanks, then copy or open in Claude. */
export default function PromptLibrary() {
  const t = useT();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<PromptCategory | "All">("All");
  const [selectedId, setSelectedId] = useState(
    () => idFromHash() ?? PROMPTS[0].id,
  );
  // Answers per prompt, kept while the page is open only (nothing is stored).
  const [answers, setAnswers] = useState<
    Record<string, Record<string, string>>
  >({});
  const dQuery = useDeferredValue(query);
  const detailRef = useRef<HTMLDivElement>(null);

  const list = useMemo(() => {
    const words = dQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return PROMPTS.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      const hay =
        `${p.title} ${p.summary} ${p.category} ${p.prompt}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }, [dQuery, category]);

  const selected = PROMPTS.find((p) => p.id === selectedId) ?? PROMPTS[0];
  const values = answers[selected.id] ?? {};
  const blanks = useMemo(() => promptBlanks(selected.prompt), [selected]);
  const filled = fillPrompt(selected.prompt, values);
  const filledCount = blanks.filter((b) => values[b]?.trim()).length;
  const claudeUrl = openInClaudeUrl(filled);

  const select = (id: string) => {
    setSelectedId(id);
    window.history.replaceState(null, "", `#${id}`);
    // On phones the prompt sits below the list: bring it into view.
    if (window.matchMedia("(max-width: 1023px)").matches)
      detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const setValue = (name: string, v: string) =>
    setAnswers((a) => ({
      ...a,
      [selected.id]: { ...a[selected.id], [name]: v },
    }));
  const reset = () => setAnswers((a) => ({ ...a, [selected.id]: {} }));

  return (
    <Workbench className="space-y-0">
      <div className="grid gap-3 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)]">
        <Panel
          title={t("Prompts · {count}", { count: list.length })}
          bodyClassName="p-0 flex flex-col"
          className={cn(PANEL_HEIGHT, "max-lg:h-[380px]")}
        >
          <div className="space-y-2 border-b-2 border-ink/10 p-2.5">
            <label htmlFor="pl-search" className="sr-only">
              {t("Search prompts")}
            </label>
            <div className="flex items-center gap-2 rounded-lg border-2 border-ink bg-white px-2.5 focus-within:ring-2 focus-within:ring-violet">
              <Search
                size={14}
                className="shrink-0 text-ink-muted"
                aria-hidden="true"
              />
              <input
                id="pl-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("Search: resume, SQL, budget…")}
                className="min-w-0 flex-1 bg-transparent py-1.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none"
              />
            </div>
            <div
              className="flex flex-wrap gap-1"
              role="group"
              aria-label={t("Category")}
            >
              {(["All", ...PROMPT_CATEGORIES] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={category === c}
                  onClick={() => setCategory(c)}
                  className={cn(
                    "rounded-full border border-ink px-2 py-0.5 text-[11px] font-bold",
                    category === c
                      ? "bg-ink text-white"
                      : "bg-white text-ink hover:bg-butter-soft",
                  )}
                >
                  {c === "All" ? t("All") : t(c)}
                </button>
              ))}
            </div>
          </div>
          <ul
            className="kp-scroll min-h-0 flex-1 overflow-auto"
            aria-label={t("Prompts")}
          >
            {list.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => select(p.id)}
                  aria-current={p.id === selected.id || undefined}
                  className={cn(
                    "block w-full border-b border-ink/10 px-3 py-2 text-left hover:bg-butter-soft",
                    p.id === selected.id && "bg-clay-soft",
                  )}
                >
                  <span className="block text-[13px] font-bold leading-snug text-ink">
                    {p.title}
                  </span>
                  <span className="block font-mono text-[10.5px] uppercase tracking-wider text-ink-muted">
                    {t(p.category)}
                  </span>
                </button>
              </li>
            ))}
            {!list.length && (
              <li className="p-3 text-sm text-ink-muted">
                {t("No prompt matches “{query}”. Try another word or the All category.", { query })}
              </li>
            )}
          </ul>
        </Panel>

        <div ref={detailRef} className="scroll-mt-20">
          <Panel
            title={selected.title}
            bodyClassName="kp-scroll overflow-auto space-y-4"
            className={cn(PANEL_HEIGHT, "max-lg:h-auto")}
            actions={<CopyButton text={filled} label={msg("Copy prompt")} />}
          >
            <p className="text-sm text-ink-soft">{selected.summary}</p>

            {selected.attach && (
              <p className="flex items-start gap-2 rounded-lg border-2 border-ink/15 bg-cream px-3 py-2 text-[13px] text-ink">
                <Paperclip
                  size={14}
                  className="mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{selected.attach}</span>
              </p>
            )}

            {blanks.length > 0 && (
              <fieldset className="space-y-2">
                <legend className="flex w-full items-center gap-2 font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">
                  {t("Fill in the blanks")} · {filledCount}/{blanks.length}
                  {filledCount > 0 && (
                    <button
                      type="button"
                      onClick={reset}
                      className="ml-auto inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 normal-case tracking-normal text-ink hover:bg-butter-soft"
                    >
                      <RotateCcw size={12} aria-hidden="true" /> {t("Clear")}
                    </button>
                  )}
                </legend>
                <p className="text-[12px] text-ink-muted">
                  {t("Optional: anything you leave empty stays as a [BLANK] you can fill in inside Claude.")}
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {blanks.map((name, i) => {
                    const id = `pl-${selected.id}-${i}`;
                    const long = isLongBlank(name);
                    const cls =
                      "w-full rounded-lg border-2 border-ink bg-white px-2.5 py-1.5 text-[13px] text-ink placeholder:text-ink-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-violet";
                    return (
                      <div
                        key={id}
                        className={cn("space-y-1", long && "sm:col-span-2")}
                      >
                        <label
                          htmlFor={id}
                          className="block text-[12px] font-bold text-ink"
                        >
                          {blankLabel(name)}
                        </label>
                        {long ? (
                          <textarea
                            id={id}
                            rows={4}
                            value={values[name] ?? ""}
                            onChange={(e) => setValue(name, e.target.value)}
                            className={cn(cls, "kp-scroll resize-y")}
                          />
                        ) : (
                          <input
                            id={id}
                            value={values[name] ?? ""}
                            onChange={(e) => setValue(name, e.target.value)}
                            className={cls}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </fieldset>
            )}

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">
                  {t("Prompt")}
                </h3>
                <span className="font-mono text-[11px] text-ink-muted">
                  {t("{count} characters", { count: filled.length })}
                </span>
                <span className="ml-auto flex flex-wrap gap-1.5">
                  <CopyButton text={filled} label={msg("Copy prompt")} />
                  {claudeUrl && (
                    <a
                      href={claudeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-clay px-2.5 py-1 text-xs font-bold text-ink shadow-chunky-sm hover:bg-clay-soft"
                    >
                      {t("Open in Claude")}{" "}
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  )}
                </span>
              </div>
              <PromptText text={filled} className="max-h-[420px]" />
              {!claudeUrl && (
                <Notice tone="info">
                  {t("This prompt is too long to send as a link. Copy it and paste it into a new Claude chat.")}
                </Notice>
              )}
            </div>

            {selected.followUp && (
              <div className="space-y-1">
                <h3 className="font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">
                  {t("Good follow-up")}
                </h3>
                <div className="flex items-start gap-2 rounded-lg border-2 border-ink/15 bg-white px-3 py-2">
                  <p className="min-w-0 flex-1 text-[13px] text-ink">
                    {selected.followUp}
                  </p>
                  <CopyButton
                    text={selected.followUp}
                    size="icon"
                    label={msg("Copy follow-up")}
                  />
                </div>
              </div>
            )}

            <Tips prompt={selected} />
          </Panel>
        </div>
      </div>
    </Workbench>
  );
}

function Tips({ prompt }: { prompt: ClaudePrompt }) {
  const t = useT();
  return (
    <ul className="space-y-1 border-t-2 border-ink/10 pt-3 text-[12.5px] text-ink-soft">
      <li>
        {t("Paste into a new chat so earlier messages do not steer the answer.")}
      </li>
      <li>
        {t("Not quite right? Reply with what to change (“shorter”, “more formal”, “use my numbers only”) rather than starting over.")}
      </li>
      {prompt.tool && (
        <li>
          {rich(t("Helpful here: <a>{tool}</a>, free in your browser."), {
            a: () => (
              <Link href={`/${prompt.tool!.id}`} className="font-bold text-ink underline decoration-2 underline-offset-2 hover:text-violet">
                {t(prompt.tool!.label)}
              </Link>
            ),
          })}
        </li>
      )}
    </ul>
  );
}
