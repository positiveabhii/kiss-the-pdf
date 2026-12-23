"use client";

import {
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "@/i18n/link";
import {
  ArrowRight,
  ExternalLink,
  Paperclip,
  PenLine,
  Search,
  X,
} from "lucide-react";
import { CopyButton } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/client";
import { rich } from "@/i18n/rich";
import { openInClaudeUrl, promptBlanks } from "./prompt-core";
import { PromptText } from "./prompt-text";
import { msg } from "@/i18n/msg";
import {
  PROMPT_CATEGORIES,
  PROMPTS,
  type ClaudePrompt,
  type PromptCategory,
} from "./prompt-library-data";

/*
 * The open prompt lives in the URL hash (#tailor-resume-to-job), so a prompt
 * can be shared as a link. Opening and closing change the hash without
 * scrolling, then tell subscribers.
 */
const HASH_EVENT = "kp-prompt-hash";
function subscribe(cb: () => void) {
  window.addEventListener("hashchange", cb);
  window.addEventListener(HASH_EVENT, cb);
  return () => {
    window.removeEventListener("hashchange", cb);
    window.removeEventListener(HASH_EVENT, cb);
  };
}
const readHash = () => decodeURIComponent(window.location.hash.slice(1));
const setHash = (id: string | null) => {
  const { pathname, search } = window.location;
  window.history.replaceState(null, "", id ? `#${id}` : `${pathname}${search}`);
  window.dispatchEvent(new Event(HASH_EVENT));
};

/** Every library prompt as a card; a card opens the full prompt with copy buttons. */
export function PromptGallery() {
  const t = useT();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<PromptCategory | "All">("All");
  const dQuery = useDeferredValue(query);
  const hash = useSyncExternalStore(subscribe, readHash, () => "");
  const open = PROMPTS.find((p) => p.id === hash) ?? null;

  const list = useMemo(() => {
    const words = dQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return PROMPTS.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      const hay =
        `${p.title} ${p.summary} ${p.category} ${p.prompt}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }, [dQuery, category]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <label htmlFor="pg-search" className="sr-only">
          {t("Search prompts")}
        </label>
        <div className="flex items-center gap-2 rounded-xl border-2 border-ink bg-white px-3 shadow-chunky-sm focus-within:ring-2 focus-within:ring-violet lg:w-80">
          <Search
            size={16}
            className="shrink-0 text-ink-muted"
            aria-hidden="true"
          />
          <input
            id="pg-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("Search: resume, SQL, budget…")}
            className="min-w-0 flex-1 bg-transparent py-2 text-sm text-ink placeholder:text-ink-muted focus:outline-none"
          />
        </div>
        <div
          className="flex flex-wrap gap-1.5"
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
                "rounded-full border-2 border-ink px-3 py-1 text-xs font-bold transition-colors",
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

      <p
        className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-ink-muted"
        aria-live="polite"
      >
        {t("{count} of {total} prompts", { count: list.length, total: PROMPTS.length })}
      </p>

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((p) => (
          <li key={p.id}>
            <PromptCard prompt={p} onOpen={() => setHash(p.id)} />
          </li>
        ))}
      </ul>
      {!list.length && (
        <p className="text-sm text-ink-muted">
          {t("No prompt matches “{query}”. Try another word or the All category.", { query })}
        </p>
      )}

      <PromptDialog prompt={open} onClose={() => setHash(null)} />
    </div>
  );
}

function PromptCard({
  prompt: p,
  onOpen,
}: {
  prompt: ClaudePrompt;
  onOpen: () => void;
}) {
  const t = useT();
  const blanks = promptBlanks(p.prompt).length;
  return (
    <article className="kp-card kp-card-hover group relative flex h-full flex-col gap-3 p-4">
      <div className="flex items-start justify-between gap-2">
        <span className="rounded-full border-2 border-ink bg-clay-soft px-2 py-0.5 font-mono text-[10.5px] font-bold uppercase tracking-wider text-ink">
          {t(p.category)}
        </span>
        {/* Above the card's full-size button, so it copies without opening. */}
        <CopyButton
          text={p.prompt}
          size="icon"
          label={t("Copy “{title}”", { title: p.title })}
          className="relative z-10 -m-1"
        />
      </div>
      <h3 className="font-display text-[17px] font-extrabold leading-snug tracking-tight text-ink">
        <button
          type="button"
          onClick={onOpen}
          className="text-left after:absolute after:inset-0 after:rounded-[inherit] focus:outline-none focus-visible:after:ring-2 focus-visible:after:ring-violet"
        >
          {p.title}
        </button>
      </h3>
      <p className="text-[13.5px] leading-relaxed text-ink-soft">{p.summary}</p>
      {/* Padding sits on the wrapper: on the clamped element it would show a sliver of the 4th line. */}
      <div className="rounded-lg border border-ink/15 bg-cream px-2.5 py-2">
        <p className="line-clamp-3 font-mono text-[11.5px] leading-[1.55] text-ink-muted">{p.prompt}</p>
      </div>
      <p className="mt-auto flex items-center justify-between gap-2 pt-1 font-mono text-[11px] font-bold uppercase tracking-wider text-ink">
        <span className="text-ink-muted">
          {blanks === 1 ? t("1 blank · {chars} chars", { chars: p.prompt.length }) : t("{count} blanks · {chars} chars", { count: blanks, chars: p.prompt.length })}
        </span>
        <span className="flex items-center gap-1">
          {t("View prompt")}{" "}
          <ArrowRight
            size={13}
            className="transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </span>
      </p>
    </article>
  );
}

function PromptDialog({
  prompt: p,
  onClose,
}: {
  prompt: ClaudePrompt | null;
  onClose: () => void;
}) {
  const t = useT();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (p && !d.open) d.showModal();
    if (!p && d.open) d.close();
  }, [p]);

  const claudeUrl = p ? openInClaudeUrl(p.prompt) : null;

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      // A click on the backdrop (the dialog element itself, outside the panel) closes it.
      onClick={(e) => e.target === e.currentTarget && onClose()}
      aria-labelledby="pg-dialog-title"
      className="m-auto max-h-[min(90dvh,900px)] w-[min(100vw-1.5rem,860px)] overflow-hidden rounded-2xl border-2 border-ink bg-white p-0 text-ink shadow-chunky-lg backdrop:bg-ink/50"
    >
      {p && (
        <div className="flex max-h-[min(90dvh,900px)] flex-col">
          <header className="flex items-start gap-3 border-b-2 border-ink bg-clay-soft px-5 py-4">
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-ink-muted">
                {t(p.category)}
              </p>
              <h2
                id="pg-dialog-title"
                className="mt-1 font-display text-xl font-extrabold leading-tight tracking-tight sm:text-2xl"
              >
                {p.title}
              </h2>
              <p className="mt-1.5 text-sm text-ink-soft">{p.summary}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t("Close")}
              className="rounded-lg border-2 border-ink bg-white p-1.5 hover:bg-butter-soft"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </header>

          <div className="kp-scroll min-h-0 flex-1 space-y-4 overflow-auto px-5 py-4">
            {p.attach && (
              <p className="flex items-start gap-2 rounded-lg border-2 border-ink/15 bg-cream px-3 py-2 text-[13px]">
                <Paperclip
                  size={14}
                  className="mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{p.attach}</span>
              </p>
            )}
            <PromptText text={p.prompt} />
            <p className="text-[12.5px] text-ink-muted">
              {rich(t("Replace the highlighted <mark>[BLANKS]</mark> with your details after pasting, or fill them in on the <a>prompt library page</a>."), {
                mark: (c) => <mark className="rounded bg-butter px-0.5 text-ink">{c}</mark>,
                a: (c) => (
                  <Link href={`/claude-prompts#${p.id}`} className="font-bold text-ink underline decoration-2 underline-offset-2 hover:text-violet">
                    {c}
                  </Link>
                ),
              })}
            </p>
            {p.followUp && (
              <div className="space-y-1">
                <h3 className="font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">
                  {t("Good follow-up")}
                </h3>
                <div className="flex items-start gap-2 rounded-lg border-2 border-ink/15 px-3 py-2">
                  <p className="min-w-0 flex-1 text-[13px]">{p.followUp}</p>
                  <CopyButton
                    text={p.followUp}
                    size="icon"
                    label={msg("Copy follow-up")}
                  />
                </div>
              </div>
            )}
            {p.tool && (
              <p className="text-[12.5px] text-ink-soft">
                {rich(t("Helpful here: <a>{tool}</a>, free in your browser."), {
                  a: () => (
                    <Link href={`/${p.tool!.id}`} className="font-bold text-ink underline decoration-2 underline-offset-2 hover:text-violet">
                      {t(p.tool!.label)}
                    </Link>
                  ),
                })}
              </p>
            )}
          </div>

          <footer className="flex flex-wrap items-center gap-2 border-t-2 border-ink bg-cream px-5 py-3">
            <CopyButton
              text={p.prompt}
              label={msg("Copy prompt")}
              className="!px-3 !py-1.5 !text-sm"
            />
            {claudeUrl && (
              <a
                href={claudeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-clay px-3 py-1.5 text-sm font-bold text-ink shadow-chunky-sm hover:bg-clay-soft"
              >
                {t("Open in Claude")} <ExternalLink size={13} aria-hidden="true" />
              </a>
            )}
            <Link
              href={`/claude-prompts#${p.id}`}
              className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-bold text-ink hover:bg-butter-soft"
            >
              <PenLine size={14} aria-hidden="true" /> {t("Fill in the blanks")}
            </Link>
          </footer>
        </div>
      )}
    </dialog>
  );
}
