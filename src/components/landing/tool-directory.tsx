"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  BrainCircuit,
  FileStack,
  FilePen,
  Files,
  ImageIcon,
  LayoutTemplate,
  MonitorPlay,
  Search,
  ShieldCheck,
  Sparkles,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  LANDING_CATEGORIES,
  LANDING_TOOLS,
  searchLandingTools,
  type LandingToolCategoryId,
} from "@/config/landing-tools";
import { Reveal } from "./reveal";
import { cn } from "@/lib/utils";

const CATEGORY_ICON: Record<LandingToolCategoryId, LucideIcon> = {
  organization: Files,
  "page-manipulation": LayoutTemplate,
  convert: ImageIcon,
  editing: FilePen,
  security: ShieldCheck,
  "forms-signatures": FileStack,
  enhancement: Sparkles,
  reading: MonitorPlay,
  ai: BrainCircuit,
};

/** Category colours, matching src/config/category-style.ts. */
const CATEGORY_TILE: Record<LandingToolCategoryId, string> = {
  organization: "bg-sky",
  "page-manipulation": "bg-mint",
  convert: "bg-coral",
  editing: "bg-butter",
  security: "bg-lilac",
  "forms-signatures": "bg-pink",
  enhancement: "bg-peach",
  reading: "bg-teal",
  ai: "bg-violet text-white",
};

const FILTERS: { id: LandingToolCategoryId | "all"; label: string }[] = [
  { id: "all", label: "All" },
  ...LANDING_CATEGORIES.map((c) => ({ id: c.id, label: c.label })),
];

interface ToolDirectoryProps {
  searchInputRef?: React.RefObject<HTMLInputElement | null>;
}

/**
 * The full tool index. Default view is an editorial index: every category as a
 * column of plain links (compact, and every tool is one crawlable link).
 * Searching or filtering switches to a list of matching tools with descriptions.
 */
export function ToolDirectory({ searchInputRef }: ToolDirectoryProps) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<LandingToolCategoryId | "all">("all");
  const internalRef = useRef<HTMLInputElement>(null);
  const inputRef = searchInputRef ?? internalRef;

  const results = useMemo(() => searchLandingTools(query, filter), [query, filter]);
  const isFiltering = Boolean(query.trim()) || filter !== "all";

  return (
    <section id="tools" className="relative scroll-mt-24 border-b-2 border-ink bg-white py-24">
      <div className="kp-dot-grid pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <span className="kp-eyebrow">The toolbox</span>
              <h2 className="kp-heading mt-5 text-ink">
                Every PDF tool, <span className="kp-highlight">one page.</span>
              </h2>
              <p className="mt-3 text-ink-soft">
                {LANDING_TOOLS.length} tools for pages, conversion, editing, forms, security and AI. Pick one and drop in your file.
              </p>
            </div>
            <div className="relative w-full max-w-sm">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink" aria-hidden="true" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tools, e.g. “compress”"
                aria-label="Search PDF tools"
                className="w-full rounded-full border-2 border-ink bg-white py-3 pl-11 pr-11 text-sm font-medium shadow-chunky transition-shadow placeholder:text-ink-muted focus:outline-none focus:ring-4 focus:ring-lilac"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    inputRef.current?.focus();
                  }}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-ink hover:bg-cream"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : (
                <kbd className="kp-kbd pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 sm:inline-flex">/</kbd>
              )}
            </div>
          </div>
        </Reveal>

        <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              aria-pressed={filter === f.id}
              className={cn(
                "rounded-full border-2 border-ink px-3.5 py-1.5 text-[13px] font-semibold transition-transform focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-lilac",
                filter === f.id ? "bg-ink text-white" : "bg-white text-ink shadow-chunky-sm hover:-translate-y-0.5"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="mt-10" aria-live="polite">
          {!isFiltering ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {LANDING_CATEGORIES.map((cat) => {
                const Icon = CATEGORY_ICON[cat.id];
                const items = LANDING_TOOLS.filter((t) => t.category === cat.id);
                return (
                  <div key={cat.id} id={cat.id} className="kp-card scroll-mt-28 overflow-hidden">
                    <div className={cn("flex items-center gap-3 border-b-2 border-ink px-4 py-3", CATEGORY_TILE[cat.id])}>
                      <span className="kp-tile h-9 w-9 bg-white text-ink">
                        <Icon size={17} strokeWidth={2.2} aria-hidden="true" />
                      </span>
                      <h3 className="font-display text-base font-extrabold tracking-tight">{cat.heading}</h3>
                      <span className="ml-auto rounded-full border-2 border-ink bg-white px-2 font-display text-xs font-extrabold tabular-nums text-ink">{items.length}</span>
                    </div>
                    <ul className="grid grid-cols-1 p-2">
                      {items.map((t) => (
                        <li key={t.id}>
                          <Link
                            href={t.route ?? "#"}
                            title={t.description}
                            className="group flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[14px] font-medium text-ink-soft transition-colors hover:bg-cream hover:text-ink"
                          >
                            {t.name}
                            <ArrowUpRight size={14} className="text-violet opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          ) : results.length > 0 ? (
            <>
              <p className="mb-4 text-sm text-ink-muted">
                <span className="font-display font-extrabold text-ink">{results.length}</span> {results.length === 1 ? "tool" : "tools"}
              </p>
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {results.map((t) => {
                  const Icon = CATEGORY_ICON[t.category];
                  return (
                    <li key={t.id}>
                      <Link href={t.route ?? "#"} className="kp-card kp-card-hover flex h-full gap-3.5 p-4">
                        <span className={cn("kp-tile h-10 w-10 shrink-0", CATEGORY_TILE[t.category])}>
                          <Icon size={17} strokeWidth={2.2} aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                          <span className="block font-display text-sm font-extrabold text-ink">{t.name}</span>
                          <span className="mt-0.5 line-clamp-2 block text-[13px] leading-relaxed text-ink-muted">{t.description}</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : (
            <div className="kp-card px-4 py-16 text-center">
              <p className="font-display text-lg font-extrabold text-ink">No tools match “{query}”.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setFilter("all");
                }}
                className="kp-btn-secondary mt-4 !px-4 !py-2 text-sm"
              >
                Clear search
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
