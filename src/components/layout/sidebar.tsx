"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { PanelLeftClose, PanelLeftOpen, Search, X, BookOpen, GraduationCap, Newspaper, Mail, Coffee } from "lucide-react";
import { tools } from "@/config/tools";
import { siteConfig } from "@/config/site";
import { ToolDefinition } from "@/types";
import { cn } from "@/lib/utils";
import { SidebarGroup } from "./sidebar-group";
import { BrandMark } from "./brand-mark";

interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
}

export function Sidebar({ isCollapsed, setIsCollapsed }: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredToolsByCategory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const result: Record<string, ToolDefinition[]> = {};

    for (const tool of tools) {
      if (
        !q ||
        tool.name.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q) ||
        tool.keywords?.some((k) => k.toLowerCase().includes(q))
      ) {
        if (!result[tool.category]) {
          result[tool.category] = [];
        }
        result[tool.category].push(tool);
      }
    }
    return result;
  }, [searchQuery]);

  const totalFilteredCount = useMemo(() => {
    return Object.values(filteredToolsByCategory).reduce((acc, list) => acc + list.length, 0);
  }, [filteredToolsByCategory]);

  return (
    <aside
      className={cn(
        "z-20 hidden shrink-0 select-none flex-col border-r-2 border-ink bg-cream transition-all duration-200 ease-out md:flex",
        isCollapsed ? "w-[68px]" : "w-64"
      )}
    >
      {/* Brand */}
      <div className="flex h-[58px] shrink-0 items-center justify-between border-b-2 border-ink px-3.5">
        {!isCollapsed && <BrandMark subtitle={`${tools.length} free tools`} />}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={cn(
            "rounded-lg border-2 border-transparent p-1.5 text-ink-soft transition-colors hover:border-ink hover:bg-white hover:text-ink",
            isCollapsed && "mx-auto"
          )}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCollapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
        </button>
      </div>

      {/* Tool filter */}
      {!isCollapsed && (
        <div className="border-b-2 border-ink/10 p-3">
          <div className="relative flex items-center">
            <Search size={14} className="pointer-events-none absolute left-3 text-ink-muted" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Filter ${tools.length} tools…`}
              aria-label="Filter tools"
              className="h-9 w-full rounded-lg border-2 border-ink bg-white pl-8 pr-8 text-[13px] text-ink shadow-chunky-sm outline-none placeholder:text-ink-muted focus-visible:ring-2 focus-visible:ring-violet"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2 rounded p-0.5 text-ink-muted hover:text-ink"
                aria-label="Clear filter"
              >
                <X size={13} />
              </button>
            )}
          </div>
          {searchQuery && (
            <p className="mt-1.5 px-1 font-mono text-[10px] text-ink-muted">
              Showing {totalFilteredCount} of {tools.length} tools
            </p>
          )}
        </div>
      )}

      {/* Navigation */}
      <div className="flex-1 space-y-0.5 overflow-y-auto py-2.5 scrollbar-thin">
        {Object.keys(filteredToolsByCategory).length > 0 ? (
          Object.entries(filteredToolsByCategory).map(([category, toolsList]) => (
            <SidebarGroup
              key={category}
              title={category}
              tools={toolsList}
              isCollapsed={isCollapsed}
              forceOpen={searchQuery.trim().length > 0}
            />
          ))
        ) : (
          <div className="p-4 text-center text-xs text-ink-muted">No tools match &quot;{searchQuery}&quot;</div>
        )}
      </div>

      {/* Footer */}
      {!isCollapsed ? (
        <div className="space-y-1.5 border-t-2 border-ink p-3 text-[12px]">
          <Link
            href="/docs"
            className="flex items-center justify-between rounded-lg border-2 border-ink bg-butter px-2.5 py-2 font-display font-bold text-ink shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px"
          >
            <span className="flex items-center gap-2">
              <BookOpen size={14} aria-hidden="true" />
              Documentation
            </span>
            <span className="kp-kbd">/docs</span>
          </Link>
          <div className="grid grid-cols-2 gap-1.5">
            <Link href="/guides" className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 font-semibold text-ink-soft hover:bg-white hover:text-ink">
              <GraduationCap size={14} aria-hidden="true" />
              Guides
            </Link>
            <Link href="/blog" className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 font-semibold text-ink-soft hover:bg-white hover:text-ink">
              <Newspaper size={14} aria-hidden="true" />
              Blog
            </Link>
          </div>
          <a
            href={siteConfig.contact.buyMeACoffee}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 font-semibold text-ink-soft hover:bg-white hover:text-ink"
          >
            <Coffee size={14} aria-hidden="true" />
            Buy me a coffee
          </a>
          <div className="flex items-center justify-between border-t border-ink/10 px-1 pt-2 text-[11px] font-medium text-ink-muted">
            <span>Runs in your browser</span>
            <Link href="/contact" className="flex items-center gap-1 hover:text-ink">
              <Mail size={12} aria-hidden="true" /> Contact
            </Link>
          </div>
        </div>
      ) : (
        <div className="flex justify-center border-t-2 border-ink p-2">
          <Link href="/docs" className="kp-tile h-9 w-9 bg-butter" title="Documentation (/docs)" aria-label="Documentation">
            <BookOpen size={16} />
          </Link>
        </div>
      )}
    </aside>
  );
}
