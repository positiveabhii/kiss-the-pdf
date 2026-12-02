"use client";

import { useState, useMemo, useEffect } from "react";
import { X, ShieldCheck, Search } from "lucide-react";
import { tools } from "@/config/tools";
import { ToolDefinition } from "@/types";
import { SidebarGroup } from "./sidebar-group";
import { BrandMark } from "./brand-mark";

interface MobileSidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export function MobileSidebar({ isOpen, setIsOpen }: MobileSidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  const filteredToolsByCategory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const result: Record<string, ToolDefinition[]> = {};

    for (const tool of tools) {
      if (
        !q ||
        tool.name.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q)
      ) {
        if (!result[tool.category]) {
          result[tool.category] = [];
        }
        result[tool.category].push(tool);
      }
    }
    return result;
  }, [searchQuery]);

  if (!isOpen) return null;

  return (
    <div className="relative z-50 md:hidden">
      <div className="fixed inset-0 bg-ink/40" onClick={() => setIsOpen(false)} />

      <div className="fixed inset-y-0 left-0 z-10 flex w-[19rem] max-w-[85vw] flex-col border-r-2 border-ink bg-cream">
        <div className="flex h-[58px] items-center justify-between border-b-2 border-ink px-4">
          <BrandMark subtitle={`${tools.length} free tools`} onClick={() => setIsOpen(false)} />
          <button
            onClick={() => setIsOpen(false)}
            className="rounded-lg border-2 border-ink bg-white p-1.5 text-ink shadow-chunky-sm"
            aria-label="Close sidebar"
          >
            <X size={16} />
          </button>
        </div>

        <div className="border-b-2 border-ink/10 p-3">
          <div className="relative flex items-center">
            <Search size={14} className="pointer-events-none absolute left-3 text-ink-muted" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${tools.length} tools…`}
              aria-label="Search tools"
              className="h-10 w-full rounded-lg border-2 border-ink bg-white pl-8 pr-3 text-sm text-ink shadow-chunky-sm outline-none placeholder:text-ink-muted focus-visible:ring-2 focus-visible:ring-violet"
            />
          </div>
        </div>

        <div className="flex-1 space-y-0.5 overflow-y-auto py-2.5 scrollbar-thin">
          {Object.entries(filteredToolsByCategory).map(([category, toolsList]) => (
            <SidebarGroup
              key={category}
              title={category}
              tools={toolsList}
              isCollapsed={false}
              forceOpen={searchQuery.trim().length > 0}
              onNavigate={() => setIsOpen(false)}
            />
          ))}
        </div>

        <div className="flex items-center justify-between border-t-2 border-ink p-3 text-[11px]">
          <span className="flex items-center gap-1.5 font-semibold text-ink">
            <ShieldCheck size={14} className="text-violet" aria-hidden="true" />
            Runs in your browser
          </span>
          <span className="font-mono text-[10px] text-ink-muted">{tools.length} tools</span>
        </div>
      </div>
    </div>
  );
}
