"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronRight } from "lucide-react";
import { ToolDefinition } from "@/types";
import { CATEGORY_STYLE, categoryStyle } from "@/config/category-style";
import { cn } from "@/lib/utils";
import { toolIcon } from "./tool-icon";
import { useAppPathname, useI18n } from "@/i18n/client";
import type { MessageKey } from "@/i18n/messages/en";

interface SidebarGroupProps {
  title: string;
  tools: ToolDefinition[];
  isCollapsed: boolean;
  /** Keep the group expanded regardless of its toggle state (e.g. while filtering). */
  forceOpen?: boolean;
  onNavigate?: () => void;
}

const FALLBACK_ICON = toolIcon();
const CATEGORY_ICONS: Record<string, React.ElementType> = Object.fromEntries(
  Object.entries(CATEGORY_STYLE).map(([category, style]) => [category, toolIcon(style.icon)])
);

/** How many tools to list when a category is expanded; the rest sit behind "All N →". */
const PREVIEW = 6;

export function SidebarGroup({ title, tools, isCollapsed, forceOpen, onNavigate }: SidebarGroupProps) {
  const pathname = useAppPathname();
  const i18n = useI18n();
  const { t } = i18n;
  /** The category's name in the page's language ("Organization" in English). */
  const name = t(`category.${title}` as MessageKey);
  const activeIndex = tools.findIndex((t) => t.href === pathname);
  const hasActiveTool = activeIndex >= 0;
  const style = categoryStyle(title);
  const CategoryIcon = CATEGORY_ICONS[title] ?? FALLBACK_ICON;

  const [isOpen, setIsOpen] = useState(hasActiveTool);
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    if (hasActiveTool) setIsOpen(true);
  }

  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const panelId = `sidebar-group-${slug}`;

  // Icon-only rail: one tile per category, linking to its section of /tools.
  if (isCollapsed) {
    return (
      <Link
        href={`/tools#${slug}`}
        title={t("sidebar.groupTitle", { category: name, count: tools.length })}
        aria-label={t("sidebar.groupLabel", { category: name })}
        className={cn("kp-tile mx-auto my-1 flex h-10 w-10", style.tile, hasActiveTool && "ring-2 ring-violet ring-offset-2 ring-offset-cream")}
      >
        <CategoryIcon size={17} strokeWidth={2.2} />
      </Link>
    );
  }

  const expanded = forceOpen || isOpen;
  // While expanded, show the first few tools plus the active one if it's further down.
  const visible = forceOpen ? tools : tools.filter((_, i) => i < PREVIEW || i === activeIndex);

  return (
    <div className="px-3">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        disabled={forceOpen}
        aria-expanded={expanded}
        aria-controls={panelId}
        className={cn(
          "group flex w-full items-center gap-3 rounded-xl border-2 px-2 py-1.5 text-left transition-colors",
          expanded && !forceOpen ? "border-ink bg-white shadow-chunky-sm" : "border-transparent hover:border-ink hover:bg-white"
        )}
      >
        <span className={cn("kp-tile h-8 w-8 shrink-0 !rounded-lg !shadow-none", style.tile)}>
          <CategoryIcon size={15} strokeWidth={2.2} aria-hidden="true" />
        </span>
        <span className="flex-1 font-display text-[15px] font-extrabold tracking-tight text-ink">{style.label === "AI" ? "AI" : name}</span>
        <span className="font-mono text-[11px] font-bold tabular-nums text-ink-muted">{tools.length}</span>
        {expanded ? <ChevronDown size={15} className="text-ink" aria-hidden="true" /> : <ChevronRight size={15} className="text-ink" aria-hidden="true" />}
      </button>

      {expanded && (
        <ul id={panelId} className="mb-2 ml-[22px] mt-1 space-y-0.5 border-l-2 border-ink pl-2.5">
          {visible.map((source) => {
            const active = source.href === pathname;
            const tool = i18n.tool(source);
            return (
              <li key={tool.id}>
                <Link
                  href={tool.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "block truncate rounded-lg px-2.5 py-1.5 text-[13.5px] font-semibold transition-colors",
                    active ? "bg-ink text-white" : "text-ink-soft hover:bg-white hover:text-ink"
                  )}
                >
                  {tool.name}
                </Link>
              </li>
            );
          })}
          {!forceOpen && tools.length > visible.length && (
            <li>
              <Link href={`/tools#${slug}`} onClick={onNavigate} className="block px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-ink hover:text-violet">
                {t("sidebar.allCount", { count: tools.length })}
              </Link>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
