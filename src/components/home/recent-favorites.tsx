"use client";

import Link from "@/i18n/link";
import { Star } from "lucide-react";
import { useToolIndex } from "@/components/tool-index-provider";
import { categoryStyle } from "@/config/category-style";
import { ToolIcon } from "@/components/layout/tool-icon";
import { clearRecentTools, useToolPrefs } from "@/lib/tool-prefs";
import { cn } from "@/lib/utils";
import type { ToolIndexEntry } from "@/config/tool-index";
import { categoryLabel } from "@/config/category-copy";
import { NEW_TAB } from "@/lib/new-tab";
import { useT } from "@/i18n/client";
import { SpriteIcon } from "@/components/icons/sprite-icon";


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
  const tool = source;
  const t = useT();
  return (
    <Link href={tool.href} {...NEW_TAB} className="kp-card kp-card-hover flex items-center gap-3 p-3">
      <span className={cn("kp-tile h-10 w-10 shrink-0", categoryStyle(tool.category).tile)}>
        <ToolIcon name={tool.icon} size={17} strokeWidth={2.2} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-display text-[15px] font-extrabold text-ink">{tool.name}</span>
        <span className="block truncate text-xs font-semibold text-ink-muted">{t(categoryLabel(tool.category))}</span>
      </span>
      <SpriteIcon name="ArrowRight" size={15} className="shrink-0 text-ink" />
    </Link>
  );
}

/** "Recent" and "Your tools", from this browser only (tool ids, never files). */
export function RecentAndFavorites() {
  const { tools } = useToolIndex();
  const byId = new Map(tools.map((tool) => [tool.id, tool]));
    const { recent, favorites } = useToolPrefs();
  const t = useT();
  const recentTools = recent.map((id) => byId.get(id)).filter((tool): tool is ToolIndexEntry => !!tool);
  const favoriteTools = favorites.map((id) => byId.get(id)).filter((tool): tool is ToolIndexEntry => !!tool);

  return (
    <section className="grid gap-8 px-4 py-12 sm:px-8 lg:grid-cols-[1.6fr_1fr]">
      <div id="recent" className="scroll-mt-20">
        <SectionTitle
          action={
            recentTools.length > 0 && (
              <button type="button" onClick={clearRecentTools} className="font-mono text-[12px] font-bold uppercase tracking-wider text-ink hover:text-violet">
                {t("Clear")}
              </button>
            )
          }
        >
          {t("Recent tools")}
        </SectionTitle>
        {recentTools.length ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {recentTools.slice(0, 6).map((tool) => (
              <ToolChip key={tool.id} tool={tool} />
            ))}
          </div>
        ) : (
          <div className="kp-stripes rounded-2xl border-2 border-dashed border-ink p-7">
            <p className="font-display text-xl font-extrabold uppercase tracking-tight text-ink">{t("Nothing here yet")}</p>
            <p className="mt-2 max-w-md text-[15px] text-ink-soft">
              {t("Tools you open show up here so you can pick up where you left off. Only the tool names are kept, in this browser.")}
            </p>
          </div>
        )}
      </div>

      <div id="favorites" className="scroll-mt-20">
        <SectionTitle>{t("Your tools")}</SectionTitle>
        {favoriteTools.length ? (
          <div className="grid gap-3">
            {favoriteTools.slice(0, 6).map((tool) => (
              <ToolChip key={tool.id} tool={tool} />
            ))}
          </div>
        ) : (
          <div className="kp-card p-7">
            <Star size={26} strokeWidth={2.2} className="text-ink" aria-hidden="true" />
            <p className="mt-3 font-display text-xl font-extrabold uppercase tracking-tight text-ink">{t("Pin your favorites")}</p>
            <p className="mt-2 text-[15px] text-ink-soft">{t("Tap the star on any tool to keep it here. Favorites are stored in this browser.")}</p>
          </div>
        )}
      </div>
    </section>
  );
}
