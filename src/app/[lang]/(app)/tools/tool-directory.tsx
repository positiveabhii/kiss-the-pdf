"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "@/i18n/link";
import { toolIcon } from "@/components/layout/tool-icon";
import { useToolIndex } from "@/components/tool-index-provider";
import type { ToolSearchData } from "@/config/tool-index";
import { matchesToolQuery } from "@/lib/tool-search";
import { ToolCategory } from "@/types";
import { Search, ShieldCheck } from "lucide-react";
import { categoryStyle } from "@/config/category-style";
import { CATEGORIES } from "@/config/categories";
import { cn } from "@/lib/utils";
import { categoryName } from "@/config/category-copy";
import { OfflineSaveCard } from "@/components/pwa/offline-save-card";
import { NEW_TAB } from "@/lib/new-tab";
import { rich } from "@/i18n/rich";
import { useT } from "@/i18n/client";
import { SpriteIcon } from "@/components/icons/sprite-icon";

const CATEGORY_IDS: ToolCategory[] = CATEGORIES;

const iconFor = toolIcon;

export function ToolDirectory({ searchData }: { searchData: ToolSearchData }) {
  const { tools } = useToolIndex();
  const t = useT();
  const [selectedCategory, setSelectedCategory] = useState<ToolCategory | "All">("All");
  const [searchQuery, setSearchQuery] = useState("");
  // /tools?q=merge (the WebSite SearchAction target) opens with that search filled in.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the URL after hydration
    if (q) setSearchQuery(q);
  }, []);

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tools.filter((tool) => {
      if (selectedCategory !== "All" && tool.category !== selectedCategory) return false;
      if (!q) return true;
      return matchesToolQuery(tool, q, searchData[tool.id]);
    });
  }, [tools, selectedCategory, searchQuery, searchData]);

  const countIn = (c: ToolCategory) => tools.filter((tool) => tool.category === c).length;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      {/* Header */}
      <div className="space-y-3">
        <span className="kp-eyebrow">
          <ShieldCheck size={12} aria-hidden="true" />
          {t("{count} browser-local tools", { count: tools.length })}
        </span>
        <h1 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-5xl">
          {rich(t("Free Online PDF & Web <h>Tool Directory</h>"), { h: (c) => <span className="kp-highlight">{c}</span> })}
        </h1>
        <p className="max-w-2xl text-sm text-ink-soft sm:text-base">
          {rich(
            t(
              "Browse all {count} free browser-local PDF editors, converters, invoice makers, font tools and developer utilities. No uploads, no sign-up, no watermarks. They can work offline too: <a>save them for offline use</a>.",
              { count: tools.length },
            ),
            {
              a: (c) => (
                <Link href="/offline-pdf-tools" className="font-semibold text-violet-deep underline decoration-2 decoration-violet/40 underline-offset-[3px] hover:decoration-violet">
                  {c}
                </Link>
              ),
            },
          )}
        </p>
      </div>

      {/* Offline use (production only; renders nothing without service worker support) */}
      <OfflineSaveCard />

      {/* Search */}
      <div className="flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
        <div className="relative max-w-md flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("Search {count} tools by name, action or category...", { count: tools.length })}
            aria-label={t("Search tools")}
            className="h-11 w-full rounded-xl border-2 border-ink bg-white pl-10 pr-3 text-sm text-ink shadow-chunky-sm outline-none placeholder:text-ink-muted focus-visible:ring-2 focus-visible:ring-violet"
          />
        </div>
        <span className="self-center font-mono text-xs font-semibold text-ink-muted">
          {t("Showing {shown} of {count} tools", { shown: filteredTools.length, count: tools.length })}
        </span>
      </div>

      {/* Category chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin" role="group" aria-label={t("Filter by category")}>
        <button
          onClick={() => setSelectedCategory("All")}
          aria-pressed={selectedCategory === "All"}
          className={cn(
            "whitespace-nowrap rounded-full border-2 border-ink px-3.5 py-1.5 font-display text-xs font-bold transition-colors",
            selectedCategory === "All" ? "bg-ink text-white shadow-chunky-sm" : "bg-white text-ink hover:bg-butter-soft"
          )}
        >
          {t("All {count}", { count: tools.length })}
        </button>
        {CATEGORY_IDS.map((id) => {
          const style = categoryStyle(id);
          const Icon = iconFor(style.icon);
          const isSelected = selectedCategory === id;
          return (
            <button
              key={id}
              onClick={() => setSelectedCategory(id)}
              aria-pressed={isSelected}
              className={cn(
                "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-ink py-1 pl-1 pr-3 font-display text-xs font-bold transition-colors",
                isSelected ? "bg-ink text-white shadow-chunky-sm" : "bg-white text-ink hover:bg-butter-soft"
              )}
            >
              <span className={cn("kp-tile h-6 w-6 rounded-full shadow-none", style.tile)}>
                <Icon size={12} strokeWidth={2.25} aria-hidden="true" />
              </span>
              {t(categoryName(id))}
              <span className={cn("font-mono text-[10px]", isSelected ? "text-white/70" : "text-ink-muted")}>{countIn(id)}</span>
            </button>
          );
        })}
      </div>

      {/* Tools grid (the sr-only heading keeps the heading order: H1 → H2 → each tool's H3) */}
      <h2 className="sr-only">
        {selectedCategory === "All"
          ? t("All {count} tools", { count: filteredTools.length })
          : t("{category}: {count} tools", { category: t(categoryName(selectedCategory)), count: filteredTools.length })}
      </h2>
      <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2 lg:grid-cols-3">
        {filteredTools.map((tool) => {
          const Icon = iconFor(tool.icon);
          const style = categoryStyle(tool.category);
          return (
            <Link
              key={tool.id}
              href={tool.href}
              {...NEW_TAB}
              className="kp-card kp-card-hover group flex flex-col justify-between p-4 focus:outline-none focus-visible:ring-4 focus-visible:ring-lilac"
            >
              <div className="flex items-start gap-3">
                <span className={cn("kp-tile h-10 w-10 shrink-0", style.tile)}>
                  <Icon size={18} strokeWidth={2} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate font-display text-[15px] font-extrabold tracking-tight text-ink">{tool.name}</h3>
                    <SpriteIcon name="ArrowUpRight" size={16} className="shrink-0 text-ink-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden="true" />
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-soft">{searchData[tool.id]?.description}</p>
                </div>
              </div>
              <p className="mt-2.5 pl-[52px] font-display text-[10px] font-bold uppercase tracking-wider text-ink-muted">{t(categoryName(tool.category))}</p>
            </Link>
          );
        })}
      </div>
      {filteredTools.length === 0 && (
        <div className="rounded-2xl border-2 border-dashed border-ink/40 p-10 text-center text-sm text-ink-muted">{t("No tools match \"{query}\"", { query: searchQuery })}</div>
      )}
    </div>
  );
}
