"use client";

import { useMemo, useRef, type ReactNode } from "react";
import Link from "@/i18n/link";
import { ChevronLeft, GitPullRequest, LayoutGrid, Search, Star } from "lucide-react";
import { categoryStyle } from "@/config/category-style";
import type { ToolIndexEntry } from "@/config/tool-index";
import { useToolIndex } from "@/components/tool-index-provider";
import { ToolIcon } from "@/components/layout/tool-icon";
import { openSearch } from "@/components/layout/search-modal";
import { useToolPrefs } from "@/lib/tool-prefs";
import { cn } from "@/lib/utils";
import { categoryLabel } from "@/config/category-copy";
import { NEW_TAB } from "@/lib/new-tab";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";
import { SpriteIcon } from "@/components/icons/sprite-icon";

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
  { key: msg("Browse all tools"), href: "/tools" },
  { key: msg("Excel & Sheets Templates"), href: "/templates" },
  { key: msg("All Free Assets"), href: "/assets" },
  { key: msg("Exam & ID PDFs"), href: "/government-exam-pdf-tools" },
] as const;

/** What every tool has in common, stated once under the headline. */
const PROMISES = [msg("No upload"), msg("No sign-up"), msg("No watermark"), msg("MIT licensed")];

/** One kind of tool the site offers, linked to where its tools are listed. */
export type HomeArea = { label: string; count: number; href: string; tile: string; icon: string };

/** Public repo facts for the hero's secondary actions (from the GitHub snapshot). */
export type HeroRepo = { url: string; stars: number; contributors: number };

/**
 * The top of the home page: the H1 and the one-line promise, the file drop
 * strip (passed in as `drop`) as the main action, then search, GitHub and
 * contribute as secondary actions, shortcuts to the most-used tools, and the
 * visitor's recent tools and favorites once they have some.
 */
export function HomeStart({ toolCount, toolCountLabel, repo, drop }: { toolCount: number; toolCountLabel: string; repo: HeroRepo; drop?: ReactNode }) {
  const { tools } = useToolIndex();
  const { recent, favorites } = useToolPrefs();
  const byId = useMemo(() => new Map(tools.map((tool) => [tool.id, tool])), [tools]);
  const rowRef = useRef<HTMLDivElement>(null);
  const t = useT();

  const tiles = START_TILES.map((id) => byId.get(id)).filter((tool): tool is ToolIndexEntry => !!tool);
  const recentTools = recent.map((id) => byId.get(id)).filter((tool): tool is ToolIndexEntry => !!tool);
  const favoriteTools = favorites.map((id) => byId.get(id)).filter((tool): tool is ToolIndexEntry => !!tool);
  const scrollRow = (dir: 1 | -1) => rowRef.current?.scrollBy({ left: dir * 480, behavior: "smooth" });

  return (
    <div className="space-y-10 px-4 pb-4 pt-6 sm:px-8 sm:pt-8">
      {/* Headline, promise, file drop, secondary actions */}
      <section aria-labelledby="home-title" className="relative rounded-3xl border-2 border-ink bg-[linear-gradient(120deg,var(--color-sky-soft),var(--color-lilac-soft)_45%,var(--color-butter-soft))] px-4 py-8 shadow-chunky sm:px-10 sm:py-10">
        <div className="kp-dot-grid pointer-events-none absolute inset-0 rounded-3xl" aria-hidden="true" />
        <div className="relative mx-auto max-w-3xl text-center">
          <a
            href={repo.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex max-w-full items-center gap-2 rounded-full border-2 border-ink bg-white py-1 pl-1 pr-3 text-[12.5px] font-bold text-ink shadow-chunky-sm transition-transform hover:-translate-y-px"
          >
            <span className="shrink-0 rounded-full border-2 border-ink bg-mint px-2 font-mono text-[10.5px] uppercase tracking-[0.12em]">{t("Open source")}</span>
            <span className="truncate">
              {t("{tools} tools · {contributors} contributors", { tools: toolCountLabel, contributors: repo.contributors })}
              <span className="hidden sm:inline"> · {t("still building")}</span>
            </span>
          </a>
          <h1 id="home-title" className="mt-5 font-display text-[clamp(2.1rem,5vw,3.75rem)] font-extrabold leading-[1] tracking-[-0.04em] text-ink">
            {rich(t("Free, open-source PDF & file tools that <m>never upload</m> your files"), {
              m: (c) => <span className="inline-block -rotate-1 border-[3px] border-ink bg-butter px-2 shadow-chunky">{c}</span>,
            })}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-[17px] leading-relaxed text-ink-soft sm:text-[18px]">
            {t("PDFs, invoices, fonts, design, code and data tools that run on your own device.")}
          </p>
          <ul className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-ink">
            {PROMISES.map((promise) => (
              <li key={promise} className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full border-2 border-ink bg-mint" aria-hidden="true" />
                {t(promise)}
              </li>
            ))}
          </ul>

          {/* Main action: drop a file and pick a tool. */}
          {drop && <div className="mx-auto mt-6 max-w-2xl text-left">{drop}</div>}

          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={openSearch} className="kp-btn-secondary !rounded-xl !px-4 !py-2.5 text-sm">
              <Search size={16} aria-hidden="true" /> {t("Search {count} tools", { count: toolCount })}
              <span className="hidden items-center gap-1 sm:flex" aria-hidden="true">
                <kbd className="kp-kbd">⌘</kbd>
                <kbd className="kp-kbd">K</kbd>
              </span>
            </button>
            <a href={repo.url} target="_blank" rel="noopener noreferrer" className="kp-btn-secondary !rounded-xl !px-4 !py-2.5 text-sm">
              <Star size={16} aria-hidden="true" /> {t("Star on GitHub")} <span className="font-mono text-[12px] text-ink-muted">{repo.stars}</span>
            </a>
            <Link href={"/#open-source"} className="kp-btn-secondary !rounded-xl !px-4 !py-2.5 text-sm">
              <GitPullRequest size={16} aria-hidden="true" /> {t("Contribute")}
            </Link>
          </div>

          <nav className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm font-bold" aria-label={t("More ways in")}>
            {TABS.map((tab, i) => (
              <Link key={tab.href} href={tab.href} className="inline-flex items-center gap-1.5 text-ink underline decoration-2 decoration-ink/30 underline-offset-4 hover:decoration-violet">
                {i === 0 && <LayoutGrid size={14} aria-hidden="true" />}
                {t(tab.key)}
              </Link>
            ))}
          </nav>
        </div>
      </section>

      {/* Round shortcuts */}
      <section aria-labelledby="home-start-here" className="relative">
        <div className="mb-3 flex items-center justify-between gap-4">
          <h2 id="home-start-here" className="font-display text-[26px] font-extrabold tracking-[-0.03em] text-ink sm:text-[30px]">
            {t("Most-used PDF & online tools")}
          </h2>
          <div className="hidden gap-2 lg:flex">
            <button type="button" onClick={() => scrollRow(-1)} aria-label={t("Scroll left")} className="kp-tile h-9 w-9 rounded-full bg-white">
              <ChevronLeft size={18} />
            </button>
            <button type="button" onClick={() => scrollRow(1)} aria-label={t("Scroll right")} className="kp-tile h-9 w-9 rounded-full bg-white">
              <SpriteIcon name="ChevronRight" size={18} />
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
            <span className="line-clamp-2 text-[13px] font-bold leading-tight text-ink">{t("See all {count} tools", { count: toolCountLabel })}</span>
          </Link>
        </div>
      </section>

      {/* The visitor's own tools, once they have some */}
      {recentTools.length > 0 && (
        <ToolRow id="recent" title={t("Pick up where you left off")} meta={t("Opened recently")} tools={recentTools.slice(0, 6)} seeAllHref={"/tools"} seeAllLabel={t("See all tools")} />
      )}
      {favoriteTools.length > 0 && (
        <ToolRow id="favorites" title={t("Your favorites")} tools={favoriteTools.slice(0, 6)} />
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
  const t = useT();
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
                  {t(categoryLabel(tool.category))}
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
