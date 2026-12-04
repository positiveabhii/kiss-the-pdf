"use client";

import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import { useToolIndex } from "@/components/tool-index-provider";
import { categoryStyle } from "@/config/category-style";
import { ToolIcon } from "@/components/layout/tool-icon";
import { clearRecentTools, useToolPrefs } from "@/lib/tool-prefs";
import { cn } from "@/lib/utils";
import type { ToolIndexEntry } from "@/config/tool-index";
import { useI18n } from "@/i18n/client";
import type { MessageKey } from "@/i18n/messages/en";


function SectionTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-center gap-4">
      <h2 className="font-display text-[28px] font-extrabold uppercase leading-none tracking-[-0.03em] text-ink">{children}</h2>
      <span className="h-0.5 flex-1 bg-ink" aria-hidden="true" />
      {action}
    </div>
  );
}

function ToolChip({ tool: source }: { tool: ToolIndexEntry }) {
  const i18n = useI18n();
  const tool = i18n.tool(source);
  return (
    <Link href={tool.href} className="kp-card kp-card-hover flex items-center gap-3 p-3">
      <span className={cn("kp-tile h-10 w-10 shrink-0", categoryStyle(tool.category).tile)}>
        <ToolIcon name={tool.icon} size={17} strokeWidth={2.2} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-display text-[15px] font-extrabold text-ink">{tool.name}</span>
        <span className="block truncate text-xs font-semibold text-ink-muted">{i18n.t(`categoryLabel.${tool.category}` as MessageKey)}</span>
      </span>
      <ArrowRight size={15} className="shrink-0 text-ink" aria-hidden="true" />
    </Link>
  );
}

/** "Recent" and "Your tools", from this browser only (tool ids, never files). */
export function RecentAndFavorites() {
  const { tools } = useToolIndex();
  const byId = new Map(tools.map((t) => [t.id, t]));
    const { recent, favorites } = useToolPrefs();
  const { t } = useI18n();
  const recentTools = recent.map((id) => byId.get(id)).filter((t): t is ToolIndexEntry => !!t);
  const favoriteTools = favorites.map((id) => byId.get(id)).filter((t): t is ToolIndexEntry => !!t);

  return (
    <section className="grid gap-8 px-4 py-12 sm:px-8 lg:grid-cols-[1.6fr_1fr]">
      <div id="recent" className="scroll-mt-20">
        <SectionTitle
          action={
            recentTools.length > 0 && (
              <button type="button" onClick={clearRecentTools} className="font-mono text-[12px] font-bold uppercase tracking-wider text-ink hover:text-violet">
                {"Clear"}
              </button>
            )
          }
        >
          {"Recent tools"}
        </SectionTitle>
        {recentTools.length ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {recentTools.slice(0, 6).map((t) => (
              <ToolChip key={t.id} tool={t} />
            ))}
          </div>
        ) : (
          <div className="kp-stripes rounded-2xl border-2 border-dashed border-ink p-7">
            <p className="font-display text-xl font-extrabold uppercase tracking-tight text-ink">{"Nothing here yet"}</p>
            <p className="mt-2 max-w-md text-[15px] text-ink-soft">
              {"Tools you open show up here so you can pick up where you left off. Only the tool names are kept, in this browser."}
            </p>
          </div>
        )}
      </div>

      <div id="favorites" className="scroll-mt-20">
        <SectionTitle>{"Your tools"}</SectionTitle>
        {favoriteTools.length ? (
          <div className="grid gap-3">
            {favoriteTools.slice(0, 6).map((t) => (
              <ToolChip key={t.id} tool={t} />
            ))}
          </div>
        ) : (
          <div className="kp-card p-7">
            <Star size={26} strokeWidth={2.2} className="text-ink" aria-hidden="true" />
            <p className="mt-3 font-display text-xl font-extrabold uppercase tracking-tight text-ink">{"Pin your favorites"}</p>
            <p className="mt-2 text-[15px] text-ink-soft">{"Tap the star on any tool to keep it here. Favorites are stored in this browser."}</p>
          </div>
        )}
      </div>
    </section>
  );
}
