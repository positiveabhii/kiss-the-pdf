"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, Search } from "lucide-react";
import { CopyButton } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { GIT_SECTIONS, searchRecipes, searchSections, type GitCommand } from "./git-commands";
import { AiAssist } from "@/features/tools/ai-kit/AiAssist";
import { gitHowToAction, type GitAnswer } from "./git-ai";

const aiActions = [
  {
    ...gitHowToAction(),
    render: (a: GitAnswer) => (
      <div className="space-y-2">
        <ol className="overflow-hidden rounded-lg border-2 border-ink bg-white">
          {a.steps.map((s, i) => (
            <CommandRow key={`${i}-${s.cmd}`} c={s} />
          ))}
        </ol>
        {a.note && <p className="text-[12px] text-ink-soft">{a.note}</p>}
      </div>
    ),
  },
];

function CommandRow({ c }: { c: GitCommand }) {
  return (
    <li className="group flex items-start gap-2 border-b border-ink/10 px-3 py-2 last:border-0">
      <div className="min-w-0 flex-1">
        <code className="block break-words font-mono text-[13px] font-bold text-ink">{c.cmd}</code>
        <p className="mt-0.5 text-[12.5px] text-ink-soft">{c.desc}</p>
        {c.danger && (
          <p className="mt-1 flex items-start gap-1 text-[11.5px] font-semibold text-ink">
            <AlertTriangle size={12} className="mt-0.5 shrink-0 text-coral" aria-hidden="true" />
            <span>
              <span className="sr-only">Warning: </span>
              {c.danger}
            </span>
          </p>
        )}
      </div>
      <CopyButton text={c.cmd} size="icon" label={`Copy ${c.cmd}`} className="opacity-60 group-hover:opacity-100" />
    </li>
  );
}

/** Searchable git command reference with undo recipes. */
export default function GitCheatSheet() {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<string>("all");
  const sections = useMemo(() => searchSections(query), [query]);
  const recipes = useMemo(() => searchRecipes(query), [query]);

  const showUndo = active === "all" || active === "undo";
  const shownSections = sections.filter((s) => active === "all" || s.id === active);
  const total = (showUndo ? recipes.length : 0) + shownSections.reduce((n, s) => n + s.commands.length, 0);

  const nav = [{ id: "all", title: "All" }, { id: "undo", title: "Undo recipes" }, ...GIT_SECTIONS.map((s) => ({ id: s.id, title: s.title }))];

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[220px_minmax(0,1fr)]">
      <div className="space-y-3">
        <div className="relative">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search: undo commit, stash, rename branch…"
            aria-label="Search git commands"
            className="w-full rounded-lg border-2 border-ink bg-white py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
          />
        </div>
        <AiAssist actions={aiActions} title="Find the git command" label="Ask AI" className="w-full justify-center" />
        <nav aria-label="Sections" className="flex flex-wrap gap-1.5 lg:flex-col lg:flex-nowrap lg:gap-0.5">
          {nav.map((n) => (
            <button
              key={n.id}
              type="button"
              aria-pressed={active === n.id}
              onClick={() => setActive(n.id)}
              className={cn(
                "rounded-lg border-2 px-2.5 py-1 text-left text-xs font-bold lg:border-transparent lg:py-1.5",
                active === n.id ? "border-ink bg-ink text-white lg:border-ink" : "border-ink bg-white text-ink hover:bg-butter-soft lg:bg-transparent",
                n.id === "undo" && active !== n.id && "lg:text-violet"
              )}
            >
              {n.title}
            </button>
          ))}
        </nav>
      </div>

      <div className="kp-scroll min-w-0 space-y-4 overflow-auto rounded-xl border-2 border-ink bg-cream p-3 shadow-chunky-sm lg:h-[calc(100dvh-190px)]">
        <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted" aria-live="polite">
          {total} result{total === 1 ? "" : "s"}
          {query && ` for “${query}”`}
        </p>

        {showUndo && recipes.length > 0 && (
          <section aria-labelledby="git-undo" className="overflow-hidden rounded-xl border-2 border-ink bg-white">
            <h2 id="git-undo" className="border-b-2 border-ink bg-violet px-3 py-2 font-display text-[12px] font-bold uppercase tracking-[0.1em] text-white">
              Undo recipes
            </h2>
            <div className="divide-y-2 divide-ink/10">
              {recipes.map((r) => (
                <div key={r.id} className="py-1">
                  <h3 className="px-3 pt-1.5 font-display text-[13.5px] font-bold text-ink">{r.problem}</h3>
                  <ol className="list-none">
                    {r.steps.map((s) => (
                      <CommandRow key={s.cmd} c={s} />
                    ))}
                  </ol>
                  {r.note && <p className="px-3 pb-1.5 text-[11.5px] text-ink-muted">{r.note}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {shownSections.map((s) => (
          <section key={s.id} aria-labelledby={`git-${s.id}`} className="overflow-hidden rounded-xl border-2 border-ink bg-white">
            <h2 id={`git-${s.id}`} className="border-b-2 border-ink bg-butter-soft px-3 py-2 font-display text-[12px] font-bold uppercase tracking-[0.1em] text-ink">
              {s.title}
            </h2>
            <ul>
              {s.commands.map((c) => (
                <CommandRow key={c.cmd} c={c} />
              ))}
            </ul>
          </section>
        ))}

        {total === 0 && <p className="py-8 text-center text-sm text-ink-muted">No command matches “{query}”. Try a shorter word such as “reset” or “branch”.</p>}
      </div>
    </div>
  );
}
