"use client";

import Link from "next/link";
import { ChevronDown, ChevronRight } from "lucide-react";
import type { ToolIndexEntry } from "@/config/tool-index";
import { CATEGORY_STYLE, categoryStyle } from "@/config/category-style";
import { categoryHref, categorySlug } from "@/config/categories";
import { cn } from "@/lib/utils";
import { toolIcon } from "./tool-icon";
import { useAppPathname, useI18n } from "@/i18n/client";
import type { MessageKey } from "@/i18n/messages/en";

interface SidebarGroupProps {
  title: string;
  tools: ToolIndexEntry[];
  isCollapsed: boolean;
  /** Whether this is the one expanded category (the parent keeps a single one open). */
  isOpen: boolean;
  /** Ask the parent to expand this category (closing the others) or fold it. */
  onOpenChange: (open: boolean) => void;
  /** Keep the group expanded regardless of its toggle state (e.g. while filtering). */
  forceOpen?: boolean;
  onNavigate?: () => void;
}

const FALLBACK_ICON = toolIcon();
const CATEGORY_ICONS: Record<string, React.ElementType> = Object.fromEntries(
  Object.entries(CATEGORY_STYLE).map(([category, style]) => [category, toolIcon(style.icon)])
);

/** How many tools to list when a category is expanded; the rest sit behind "All N →". */
const PREVIEW = 3;

export function SidebarGroup({ title, tools, isCollapsed, isOpen, onOpenChange, forceOpen, onNavigate }: SidebarGroupProps) {
  const pathname = useAppPathname();
  const i18n = useI18n();
  const { t } = i18n;
  /** The category's name in the page's language ("Organization" in English). */
  const name = t(`category.${title}` as MessageKey);
  const activeIndex = tools.findIndex((t) => t.href === pathname);
  const hasActiveTool = activeIndex >= 0;
  const style = categoryStyle(title);
  const CategoryIcon = CATEGORY_ICONS[title] ?? FALLBACK_ICON;

  const slug = categorySlug(title);
  const allHref = categoryHref(title);
  /** On the category's own page (/tools/convert) or on one of its tools. */
  const onCategoryPage = pathname === allHref;
  const isCurrent = hasActiveTool || onCategoryPage;

  const panelId = `sidebar-group-${slug}`;

  // Icon-only rail: one tile per category, linking to the category page.
  if (isCollapsed) {
    return (
      <Link
        href={allHref}
        title={t("sidebar.groupTitle", { category: name, count: tools.length })}
        aria-label={t("sidebar.groupLabel", { category: name })}
        className={cn("kp-tile mx-auto my-1 flex h-10 w-10", style.tile, isCurrent && "ring-2 ring-violet ring-offset-2 ring-offset-cream")}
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
      {/* The row opens the category page (and its list here); the chevron only folds the list. */}
      <div
        className={cn(
          "flex w-full items-center rounded-lg border-2 transition-colors",
          // Open: filled with the category's colour (a light island in dark mode; violet takes white text).
          expanded && !forceOpen ? cn("border-ink shadow-chunky-sm", style.band, title === "AI" ? "text-white" : "text-ink") : "border-transparent text-ink hover:border-ink hover:bg-white"
        )}
      >
        <Link
          href={allHref}
          onClick={() => {
            onOpenChange(true);
            onNavigate?.();
          }}
          aria-current={onCategoryPage ? "page" : undefined}
          className="flex min-w-0 flex-1 items-center gap-2.5 rounded-md py-1 pl-1.5 text-left"
        >
          <span className={cn("kp-tile h-6 w-6 shrink-0 !rounded-md !shadow-none", style.tile)}>
            <CategoryIcon size={13} strokeWidth={2.2} aria-hidden="true" />
          </span>
          <span className="flex-1 truncate font-display text-[14px] font-extrabold tracking-tight">{style.label === "AI" ? "AI" : name}</span>
          <span className="font-mono text-[11px] font-bold tabular-nums opacity-70">{tools.length}</span>
        </Link>
        <button
          type="button"
          onClick={() => onOpenChange(!isOpen)}
          disabled={forceOpen}
          aria-expanded={expanded}
          aria-controls={panelId}
          aria-label={t("sidebar.groupLabel", { category: name })}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md"
        >
          {expanded ? <ChevronDown size={14} aria-hidden="true" /> : <ChevronRight size={14} aria-hidden="true" />}
        </button>
      </div>

      {expanded && (
        <ul id={panelId} className="mb-1.5 ml-[18px] mt-1 border-l-2 border-ink pl-2">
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
                    "block truncate px-2 py-1 text-[13px] transition-colors",
                    active ? "font-extrabold text-ink underline decoration-violet decoration-2 underline-offset-4" : "font-semibold text-ink-soft hover:text-ink"
                  )}
                >
                  {tool.name}
                </Link>
              </li>
            );
          })}
          {!forceOpen && tools.length > visible.length && (
            <li>
              <Link href={allHref} onClick={onNavigate} className="block px-2 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-ink hover:text-violet">
                {t("sidebar.allCount", { count: tools.length })}
              </Link>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
