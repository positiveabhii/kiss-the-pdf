"use client";

import { useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, LayoutGrid, Search } from "lucide-react";
import { categoryStyle } from "@/config/category-style";
import type { ToolIndexEntry } from "@/config/tool-index";
import { useToolIndex } from "@/components/tool-index-provider";
import { ToolIcon } from "@/components/layout/tool-icon";
import { openSearch } from "@/components/layout/search-modal";
import { useToolPrefs } from "@/lib/tool-prefs";
import { cn } from "@/lib/utils";
import { categoryLabel } from "@/config/category-copy";
import { NEW_TAB, openInNewTab } from "@/lib/new-tab";

/** The jobs people start with most, across the whole toolbox: PDF first, then the main tools beyond it. */
const START_TILES = [
  "compress-pdf",
  "merge-pdf",
  "invoice-generator",
  "edit-pdf",
  "json-formatter",
  "draw-signature",
  "free-fonts",
  "qr-code-generator",
  "pdf-to-word",
  "resume-maker",
  "password-generator",
  "jpg-to-pdf",
  "word-counter",
  "exif-remover",
  "emi-calculator",
  "gradient-generator",
];

const TABS = [
  { key: "Browse all tools", href: "/tools" },
  { key: "Send a file (P2P)", href: "/p2p-file-transfer" },
  { key: "AI tools", href: "/ai-tools" },
  { key: "Exam & ID PDFs", href: "/government-exam-pdf-tools" },
] as const;

/** What every tool has in common, stated once under the headline. */
const PROMISES = ["No upload", "No sign-up", "No watermark", "Free"];

/** One kind of tool the site offers, linked to where its tools are listed. */
export type HomeArea = { label: string; count: number; href: string; tile: string; icon: string };

function matches(tool: ToolIndexEntry, q: string): number {
  const name = tool.name.toLowerCase();
  if (name.startsWith(q)) return 3;
  if (name.includes(q)) return 2;
  if (tool.description.toLowerCase().includes(q) || tool.keywords?.some((k) => k.toLowerCase().includes(q))) return 1;
  return 0;
}

/**
 * The top of the home page: the H1 and what the site offers (`areas`: one chip
 * per kind of tool), search as the primary action, the file drop strip (passed
 * in as `drop`), shortcuts to the most-used tools across categories, and the
 * visitor's recent tools and favorites once they have some.
 */
export function HomeStart({ toolCount, areas, drop }: { toolCount: number; areas: HomeArea[]; drop?: ReactNode }) {
  const { tools } = useToolIndex();
  const { recent, favorites } = useToolPrefs();
  const byId = useMemo(() => new Map(tools.map((tool) => [tool.id, tool])), [tools]);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const rowRef = useRef<HTMLDivElement>(null);

  const q = query.trim().toLowerCase();
  const results = useMemo(() => {
    if (!q) return [];
    return tools
      .map((tool) => ({ tool, score: matches(tool, q) }))
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 7)
      .map((r) => r.tool);
  }, [q, tools]);

  const tiles = START_TILES.map((id) => byId.get(id)).filter((tool): tool is ToolIndexEntry => !!tool);
  const recentTools = recent.map((id) => byId.get(id)).filter((tool): tool is ToolIndexEntry => !!tool);
  const favoriteTools = favorites.map((id) => byId.get(id)).filter((tool): tool is ToolIndexEntry => !!tool);
  const scrollRow = (dir: 1 | -1) => rowRef.current?.scrollBy({ left: dir * 480, behavior: "smooth" });

  return (
    <div className="space-y-8 px-4 pb-4 pt-6 sm:px-8 sm:pt-8">
      {/* Headline, what's inside, search, file drop */}
      <section aria-labelledby="home-title" className="relative rounded-3xl border-2 border-ink bg-[linear-gradient(120deg,var(--color-sky-soft),var(--color-lilac-soft)_45%,var(--color-butter-soft))] px-4 py-7 shadow-chunky sm:px-10 sm:py-9">
        <div className="kp-dot-grid pointer-events-none absolute inset-0 rounded-3xl" aria-hidden="true" />
        <div className="relative mx-auto max-w-3xl text-center">
          <h1 id="home-title" className="font-display text-[clamp(2rem,4.6vw,3.5rem)] font-extrabold leading-[1] tracking-[-0.04em] text-ink">
            {"Free online PDF editor & tools that"}{" "}
            <span className="inline-block -rotate-1 border-[3px] border-ink bg-butter px-2 shadow-chunky">{"never upload"}</span>{" "}
            {"your files"}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-[16px] leading-relaxed text-ink-soft sm:text-[17px]">
            {`Merge, compress, edit, sign, convert and view PDFs free on Mac, Windows, Chromebook & mobile — plus GST invoices, fonts, code and data tools (${toolCount} total) on your own device.`}
          </p>
          <ul className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-ink">
            {PROMISES.map((promise) => (
              <li key={promise} className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full border-2 border-ink bg-mint" aria-hidden="true" />
                {promise}
              </li>
            ))}
          </ul>

          <div className="relative mx-auto mt-6 max-w-2xl text-left">
            <label htmlFor="home-search" className="sr-only">
              {"Search all tools"}
            </label>
            <div className="flex items-center gap-3 rounded-2xl border-2 border-ink bg-white px-4 shadow-chunky focus-within:ring-4 focus-within:ring-lilac">
              <Search size={20} className="shrink-0 text-ink" aria-hidden="true" />
              <input
                id="home-search"
                type="search"
                role="combobox"
                aria-expanded={results.length > 0}
                aria-controls="home-search-results"
                aria-autocomplete="list"
                autoComplete="off"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setActive((a) => Math.min(a + 1, results.length - 1));
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setActive((a) => Math.max(a - 1, 0));
                  } else if (e.key === "Enter" && results[active]) {
                    e.preventDefault();
                    openInNewTab(results[active].href);
                  } else if (e.key === "Escape") {
                    setQuery("");
                  }
                }}
                placeholder={`Search ${toolCount} tools: merge PDF, GST invoice, JSON…`}
                className="h-14 min-w-0 flex-1 bg-transparent text-[16px] text-ink placeholder:text-ink-muted focus:outline-none sm:text-[17px]"
              />
              <button type="button" onClick={openSearch} className="hidden shrink-0 items-center gap-1 sm:flex" aria-label={"Search all tools"}>
                <kbd className="kp-kbd">⌘</kbd>
                <kbd className="kp-kbd">K</kbd>
              </button>
            </div>
            {q && (
              <ul
                id="home-search-results"
                role="listbox"
                className="absolute inset-x-0 top-full z-30 mt-2 max-h-[min(60vh,420px)] overflow-auto rounded-2xl border-2 border-ink bg-white p-1.5 shadow-chunky"
              >
                {results.length === 0 ? (
                  <li className="px-3 py-3 text-sm text-ink-soft">{`No tool matches “${query.trim()}”. Try a shorter word.`}</li>
                ) : (
                  results.map((tool, i) => (
                    <li key={tool.id} role="option" aria-selected={i === active}>
                      <Link
                        href={tool.href}
                        {...NEW_TAB}
                        onMouseEnter={() => setActive(i)}
                        className={cn("flex items-center gap-3 rounded-xl px-2.5 py-2", i === active && "bg-butter-soft")}
                      >
                        <span className={cn("kp-tile h-9 w-9 shrink-0", categoryStyle(tool.category).tile)}>
                          <ToolIcon name={tool.icon} size={16} strokeWidth={2.2} aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-display text-[15px] font-extrabold text-ink">{tool.name}</span>
                          <span className="block truncate text-xs text-ink-muted">{tool.description}</span>
                        </span>
                        <ArrowRight size={15} className="shrink-0 text-ink" aria-hidden="true" />
                      </Link>
                    </li>
                  ))
                )}
              </ul>
            )}
          </div>

          {/* What's inside: one chip per kind of tool. */}
          <nav className="mt-5 flex flex-wrap justify-center gap-2" aria-label={"Browse tools by kind"}>
            {areas.map((area) => (
              <Link
                key={area.href}
                href={area.href}
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-white py-1 pl-1 pr-3 font-display text-[13px] font-extrabold text-ink shadow-chunky-sm transition-transform hover:-translate-y-px"
              >
                <span className={cn("kp-tile h-6 w-6 rounded-full !shadow-none", area.tile)}>
                  <ToolIcon name={area.icon} size={12} strokeWidth={2.4} aria-hidden="true" />
                </span>
                {area.label}
                <span className="font-mono text-[11px] font-bold text-ink-muted">{area.count}</span>
              </Link>
            ))}
          </nav>

          {/* Already holding a file: drop it and pick a tool. */}
          {drop && <div className="mx-auto mt-5 max-w-2xl text-left">{drop}</div>}

          <nav className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm font-bold" aria-label={"More ways in"}>
            {TABS.map((tab, i) => (
              <Link key={tab.href} href={tab.href} {...(tab.href === "/p2p-file-transfer" ? NEW_TAB : {})} className="inline-flex items-center gap-1.5 text-ink underline decoration-2 decoration-ink/30 underline-offset-4 hover:decoration-violet">
                {i === 0 && <LayoutGrid size={14} aria-hidden="true" />}
                {tab.key}
              </Link>
            ))}
          </nav>
        </div>
      </section>

      {/* Round shortcuts */}
      <section aria-labelledby="home-start-here" className="relative">
        <div className="mb-3 flex items-center justify-between gap-4">
          <h2 id="home-start-here" className="font-display text-[26px] font-extrabold tracking-[-0.03em] text-ink sm:text-[30px]">
            {"Most-used PDF & online tools"}
          </h2>
          <div className="hidden gap-2 lg:flex">
            <button type="button" onClick={() => scrollRow(-1)} aria-label={"Scroll left"} className="kp-tile h-9 w-9 rounded-full bg-white">
              <ChevronLeft size={18} />
            </button>
            <button type="button" onClick={() => scrollRow(1)} aria-label={"Scroll right"} className="kp-tile h-9 w-9 rounded-full bg-white">
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
        <div ref={rowRef} className="kp-scroll flex snap-x gap-3 overflow-x-auto px-1 pb-3 pt-1 sm:gap-5">
          {tiles.map((tool) => (
            <Link key={tool.id} href={tool.href} {...NEW_TAB} className="group flex w-[88px] shrink-0 snap-start flex-col items-center gap-2 text-center sm:w-[104px]">
              <span
                className={cn(
                  "kp-tile h-16 w-16 rounded-2xl shadow-chunky-sm transition-transform group-hover:-translate-y-1 sm:h-[76px] sm:w-[76px]",
                  categoryStyle(tool.category).tile
                )}
              >
                <ToolIcon name={tool.icon} size={28} strokeWidth={2} aria-hidden="true" />
              </span>
              <span className="line-clamp-2 text-[13px] font-bold leading-tight text-ink">{tool.name}</span>
            </Link>
          ))}
          <Link href={"/tools"} className="group flex w-[88px] shrink-0 snap-start flex-col items-center gap-2 text-center sm:w-[104px]">
            <span className="kp-tile h-16 w-16 rounded-2xl bg-white shadow-chunky-sm transition-transform group-hover:-translate-y-1 sm:h-[76px] sm:w-[76px]">
              <LayoutGrid size={28} strokeWidth={2} aria-hidden="true" />
            </span>
            <span className="text-[13px] font-bold leading-tight text-ink">{"More"}</span>
          </Link>
        </div>
      </section>

      {/* The visitor's own tools, once they have some */}
      {recentTools.length > 0 && (
        <ToolRow id="recent" title={"Pick up where you left off"} meta={"Opened recently"} tools={recentTools.slice(0, 6)} seeAllHref={"/tools"} seeAllLabel={"See all tools"} />
      )}
      {favoriteTools.length > 0 && (
        <ToolRow id="favorites" title={"Your favorites"} tools={favoriteTools.slice(0, 6)} />
      )}
    </div>
  );
}

function ToolRow({
  id,
  title,
  meta,
  tools,
  seeAllHref,
  seeAllLabel,
}: {
  id: string;
  title: string;
  meta?: string;
  tools: ToolIndexEntry[];
  seeAllHref?: string;
  seeAllLabel?: string;
}) {
  return (
    <section id={id} className="scroll-mt-20">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="font-display text-[26px] font-extrabold tracking-[-0.03em] text-ink sm:text-[30px]">{title}</h2>
        {seeAllHref && (
          <Link href={seeAllHref} className="shrink-0 text-sm font-bold text-ink underline-offset-4 hover:underline">
            {seeAllLabel}
          </Link>
        )}
      </div>
      <div className="kp-scroll -mx-1 flex snap-x gap-4 overflow-x-auto px-1 pb-3 lg:grid lg:grid-cols-6 lg:overflow-visible">
        {tools.map((tool) => {
          const style = categoryStyle(tool.category);
          return (
            <Link key={tool.id} href={tool.href} {...NEW_TAB} className="kp-card kp-card-hover group w-[220px] shrink-0 snap-start overflow-hidden lg:w-auto">
              <div className={cn("relative flex h-32 items-center justify-center border-b-2 border-ink", style.soft)}>
                <div className="kp-dot-grid pointer-events-none absolute inset-0" aria-hidden="true" />
                <span className={cn("kp-tile relative h-16 w-16 rounded-2xl shadow-chunky transition-transform group-hover:-rotate-3", style.tile)}>
                  <ToolIcon name={tool.icon} size={28} strokeWidth={2} aria-hidden="true" />
                </span>
              </div>
              <div className="p-3">
                <p className="truncate font-display text-[15px] font-extrabold text-ink">{tool.name}</p>
                <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs font-semibold text-ink-muted">
                  <span className={cn("h-2.5 w-2.5 shrink-0 rounded-full border-2 border-ink", style.tile)} aria-hidden="true" />
                  {categoryLabel(tool.category)}
                  {meta && <span aria-hidden="true">·</span>}
                  {meta}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
