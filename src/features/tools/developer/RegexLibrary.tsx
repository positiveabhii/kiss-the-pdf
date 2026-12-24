"use client";

import { useDeferredValue, useMemo, useState } from "react";
import Link from "@/i18n/link";
import { Check, Search, X } from "lucide-react";
import { Field, Notice } from "@/features/tools/core/ui";
import { Chip, CopyButton, Panel, Workbench } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { findMatches, patternSnippet, type SnippetLang } from "./regex-core";
import { LIBRARY, LIBRARY_CATEGORIES, type LibraryCategory, type LibraryPattern } from "./regex-library-data";
import { HighlightTextarea } from "./regex-ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const LANGS: [SnippetLang, string][] = [
  ["js", msg("JS literal")],
  ["js-new", "new RegExp"],
  ["python", "Python"],
  ["php", "PHP"],
  ["java", "Java"],
];

function testOne(p: LibraryPattern, s: string): boolean {
  return new RegExp(p.pattern, p.flags.replace(/[gy]/g, "")).test(s);
}

/** Searchable library of tested regex patterns with an inline tester. */
export default function RegexLibrary() {
  const t = useT();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<LibraryCategory | "All">("All");
  const [selectedId, setSelectedId] = useState(LIBRARY[0].id);
  const [lang, setLang] = useState<SnippetLang>("js");
  const [tries, setTries] = useState<Record<string, string>>({});
  const dQuery = useDeferredValue(query);

  const list = useMemo(() => {
    const q = dQuery.trim().toLowerCase();
    return LIBRARY.filter(
      (p) =>
        (category === "All" || p.category === category) &&
        (!q || `${p.name} ${p.description} ${p.category} ${p.id}`.toLowerCase().includes(q))
    );
  }, [dQuery, category]);

  const selected = LIBRARY.find((p) => p.id === selectedId) ?? LIBRARY[0];
  const tryText = tries[selected.id] ?? (selected.kind === "find" ? selected.valid.join("\n") : [...selected.valid, ...selected.invalid].join("\n"));
  const setTryText = (v: string) => setTries((all) => ({ ...all, [selected.id]: v }));
  const snippet = patternSnippet(selected.pattern, selected.flags, lang);

  // React Compiler memoizes this; a manual useMemo here can't be preserved.
  const findResult =
    selected.kind === "find" ? findMatches(selected.pattern, selected.flags.includes("g") ? selected.flags : `${selected.flags}g`, tryText, 5000).matches : null;
  const lineResults = selected.kind === "validate" ? tryText.split("\n").map((line) => ({ line, ok: testOne(selected, line) })) : [];

  return (
    <Workbench className="space-y-0">
      <div className="grid gap-3 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)]">
        <Panel title={t("Patterns · {count}", { count: list.length })} bodyClassName="p-0 flex flex-col" className="h-[clamp(320px,calc(100dvh-290px),720px)] max-lg:h-[380px]">
          <div className="space-y-2 border-b-2 border-ink/10 p-2.5">
            <label htmlFor="rxl-search" className="sr-only">
              {t("Search patterns")}
            </label>
            <div className="flex items-center gap-2 rounded-lg border-2 border-ink bg-white px-2.5 focus-within:ring-2 focus-within:ring-violet">
              <Search size={14} className="shrink-0 text-ink-muted" aria-hidden="true" />
              <input
                id="rxl-search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("Search: email, PAN, date…")}
                className="min-w-0 flex-1 bg-transparent py-1.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-1" role="group" aria-label={t("Category")}>
              {([msg("All"), ...LIBRARY_CATEGORIES] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={category === c}
                  onClick={() => setCategory(c)}
                  className={cn("rounded-full border border-ink px-2 py-0.5 text-[11px] font-bold", category === c ? "bg-ink text-white" : "bg-white text-ink hover:bg-butter-soft")}
                >
                  {t(c)}
                </button>
              ))}
            </div>
          </div>
          <ul className="kp-scroll min-h-0 flex-1 overflow-auto" aria-label={t("Patterns")}>
            {list.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(p.id)}
                  aria-current={p.id === selected.id || undefined}
                  className={cn("block w-full border-b border-ink/10 px-3 py-2 text-left hover:bg-butter-soft", p.id === selected.id && "bg-lilac-soft")}
                >
                  <span className="block text-[13px] font-bold text-ink">{p.name}</span>
                  <span className="block font-mono text-[10.5px] uppercase tracking-wider text-ink-muted">
                    {t(p.category)} · {p.kind === "find" ? t("find in text") : t("validate")}
                  </span>
                </button>
              </li>
            ))}
            {!list.length && <li className="p-3 text-sm text-ink-muted">{t("No pattern matches “{query}”. Try another word or the All category.", { query })}</li>}
          </ul>
        </Panel>

        <Panel
          title={selected.name}
          bodyClassName="kp-scroll overflow-auto space-y-3"
          className="h-[clamp(320px,calc(100dvh-290px),720px)] max-lg:h-auto"
          actions={
            <Link href="/regex-tester" className="rounded-md px-2 py-1 text-xs font-bold text-ink underline-offset-2 hover:bg-butter-soft hover:underline">
              {t("Full tester")}
            </Link>
          }
        >
          <p className="text-sm text-ink-soft">{selected.description}</p>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t("Code syntax")}>
              {LANGS.map(([l, label]) => (
                <Chip key={l} active={lang === l} onClick={() => setLang(l)}>
                  {t(label)}
                </Chip>
              ))}
              <CopyButton text={snippet.code} label={msg("Copy code")} className="ml-auto" />
              <CopyButton text={selected.pattern} label={msg("Copy pattern")} />
            </div>
            <pre className="kp-scroll overflow-x-auto whitespace-pre rounded-lg border-2 border-ink bg-cream p-2.5 font-mono text-[12.5px] text-ink">{snippet.code}</pre>
            {snippet.caveat && <p className="text-[11.5px] text-ink-muted">{t(snippet.caveat)}</p>}
          </div>

          {selected.note && <Notice tone="warning">{selected.note}</Notice>}

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <h3 className="mb-1 font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{selected.kind === "find" ? t("Finds something in") : t("Matches")}</h3>
              <ul className="space-y-1">
                {selected.valid.map((v) => (
                  <ExampleRow key={v} value={v} ok={testOne(selected, v)} expect />
                ))}
              </ul>
            </div>
            <div>
              <h3 className="mb-1 font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{selected.kind === "find" ? t("Finds nothing in") : t("Rejects")}</h3>
              <ul className="space-y-1">
                {selected.invalid.map((v) => (
                  <ExampleRow key={v} value={v} ok={testOne(selected, v)} expect={false} />
                ))}
              </ul>
            </div>
          </div>

          <Field label={selected.kind === "find" ? msg("Try it: text to search") : msg("Try it: one value per line")} htmlFor="rxl-try">
            {selected.kind === "find" ? (
              <div className="h-[140px] overflow-hidden rounded-lg border-2 border-ink">
                <HighlightTextarea id="rxl-try" value={tryText} onChange={setTryText} matches={findResult} label={t("Text to search")} />
              </div>
            ) : (
              <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                <textarea
                  id="rxl-try"
                  value={tryText}
                  onChange={(e) => setTryText(e.target.value)}
                  spellCheck={false}
                  rows={6}
                  className="kp-scroll w-full resize-none whitespace-pre rounded-lg border-2 border-ink bg-white p-2.5 font-mono text-[12.5px] leading-[1.6] text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
                />
                <ul className="kp-scroll max-h-[154px] overflow-auto rounded-lg border-2 border-ink bg-white p-1.5 text-[12.5px]" aria-label={t("Results")} aria-live="polite">
                  {lineResults.map((r, i) => (
                    <li key={i} className="flex items-center gap-1.5 px-1 font-mono leading-[1.6]">
                      {r.ok ? <Check size={13} className="shrink-0 text-teal" aria-label={t("valid")} /> : <X size={13} className="shrink-0 text-coral" aria-label={t("invalid")} />}
                      <span className={cn("truncate", !r.line && "italic text-ink-muted")}>{r.line || t("empty line")}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Field>
          {findResult && (
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted" aria-live="polite">
              {findResult.length === 1 ? t("{count} match found", { count: findResult.length }) : t("{count} matches found", { count: findResult.length })}
            </p>
          )}
        </Panel>
      </div>
    </Workbench>
  );
}

function ExampleRow({ value, ok, expect }: { value: string; ok: boolean; expect: boolean }) {
  const t = useT();
  const pass = ok === expect;
  return (
    <li className="flex min-w-0 items-center gap-1.5 rounded-md border border-ink/15 bg-cream/60 px-2 py-1">
      {ok ? <Check size={13} className="shrink-0 text-teal" aria-label={t("matches")} /> : <X size={13} className="shrink-0 text-coral" aria-label={t("no match")} />}
      <code className="min-w-0 flex-1 truncate font-mono text-[12px] text-ink" title={value}>
        {value.replace(/\n/g, "↵").replace(/\u00A0/g, "⍽")}
      </code>
      {!pass && <span className="text-[10px] font-bold text-coral">{t("unexpected")}</span>}
    </li>
  );
}
