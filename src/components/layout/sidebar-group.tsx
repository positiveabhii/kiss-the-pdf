"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as LucideIcons from "lucide-react";
import { ToolDefinition } from "@/types";
import { CATEGORY_STYLE, categoryStyle } from "@/config/category-style";
import { cn } from "@/lib/utils";

interface SidebarGroupProps {
  title: string;
  tools: ToolDefinition[];
  isCollapsed: boolean;
  /** Keep the group expanded regardless of its toggle state (e.g. while filtering). */
  forceOpen?: boolean;
  onNavigate?: () => void;
}

const iconFor = (name?: string) =>
  ((name && (LucideIcons[name as keyof typeof LucideIcons] as React.ElementType)) || LucideIcons.File) as React.ElementType;

/** Category icons resolved once, so render only reads from a table. */
const CATEGORY_ICONS: Record<string, React.ElementType> = Object.fromEntries(
  Object.entries(CATEGORY_STYLE).map(([category, style]) => [category, iconFor(style.icon)])
);

export function SidebarGroup({
  title,
  tools,
  isCollapsed,
  forceOpen,
  onNavigate,
}: SidebarGroupProps) {
  const pathname = usePathname();
  const hasActiveTool = tools.some((tool) => tool.href === pathname);
  const style = categoryStyle(title);
  const CategoryIcon = CATEGORY_ICONS[title] ?? LucideIcons.File;

  const [isOpen, setIsOpen] = useState(hasActiveTool);
  const [lastPathname, setLastPathname] = useState(pathname);

  // Reveal the group when navigation lands on one of its tools.
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    if (hasActiveTool) setIsOpen(true);
  }

  // The icon-only rail has no headers to toggle, so it always shows every tool.
  const expanded = isCollapsed || forceOpen || isOpen;
  const panelId = `sidebar-group-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

  return (
    <div className="px-2.5">
      {!isCollapsed && (
        <h3>
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            disabled={forceOpen}
            aria-expanded={expanded}
            aria-controls={panelId}
            className={cn(
              "group/header flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors",
              !forceOpen && "cursor-pointer hover:bg-white",
            )}
          >
            <span className={cn("kp-tile h-6 w-6 shrink-0 rounded-md", style.tile)}>
              <CategoryIcon size={13} strokeWidth={2.25} aria-hidden="true" />
            </span>
            <span className="flex-1 truncate font-display text-[13px] font-bold text-ink">{title}</span>
            <span className="font-mono text-[10px] font-semibold text-ink-muted">{tools.length}</span>
            <LucideIcons.ChevronRight
              size={13}
              strokeWidth={2.5}
              aria-hidden="true"
              className={cn("shrink-0 text-ink-muted transition-transform duration-200", expanded && "rotate-90")}
            />
          </button>
        </h3>
      )}
      <div
        id={panelId}
        inert={!expanded}
        className={cn(
          "grid transition-[grid-template-rows] duration-200 ease-out",
          expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className={cn("min-h-0 space-y-0.5 overflow-hidden", !isCollapsed && "pb-2 pl-3 pt-0.5")}>
          {tools.map((tool) => {
            const Icon = iconFor(tool.icon);
            const isActive = pathname === tool.href;
            const isPlanned = tool.status === "planned";

            return (
              <Link
                key={tool.id}
                href={tool.href}
                onClick={onNavigate}
                title={isCollapsed ? tool.name : undefined}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "group relative flex items-center gap-2.5 rounded-lg border-2 px-2.5 py-1.5 text-[13px] font-medium transition-colors",
                  isActive
                    ? "border-ink bg-ink font-semibold text-white shadow-chunky-sm"
                    : "border-transparent text-ink-soft hover:border-ink/15 hover:bg-white hover:text-ink",
                  isCollapsed && "justify-center px-0 py-2",
                )}
              >
                <Icon
                  size={15}
                  strokeWidth={isActive ? 2.25 : 1.9}
                  aria-hidden="true"
                  className={cn("shrink-0 transition-colors", isActive ? "text-butter" : "text-ink-muted group-hover:text-ink")}
                />
                {!isCollapsed && (
                  <div className="flex min-w-0 flex-1 items-center justify-between">
                    <span className="truncate">{tool.name}</span>
                    {isPlanned && (
                      <span className="ml-1 shrink-0 rounded-full border border-ink/20 bg-white px-1.5 text-[10px] font-semibold text-ink-muted">
                        Soon
                      </span>
                    )}
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
