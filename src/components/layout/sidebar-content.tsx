"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Clock, Coffee, GraduationCap, Home, Mail, Newspaper, Search, Star } from "lucide-react";
import { tools } from "@/config/tools";
import { siteConfig } from "@/config/site";
import type { ToolDefinition } from "@/types";
import { cn } from "@/lib/utils";
import { SidebarGroup } from "./sidebar-group";
import { openSearch } from "./search-modal";

/** Tools grouped by category, in config order. */
const GROUPS: [string, ToolDefinition[]][] = (() => {
  const map = new Map<string, ToolDefinition[]>();
  for (const t of tools) map.set(t.category, [...(map.get(t.category) ?? []), t]);
  return [...map];
})();

const NAV = [
  { label: "Home", href: "/", icon: Home },
  { label: "Recent", href: "/#recent", icon: Clock },
  { label: "Favorites", href: "/#favorites", icon: Star },
];

/** Body of the sidebar, shared by the desktop rail and the mobile drawer. */
export function SidebarContent({ isCollapsed = false, onNavigate }: { isCollapsed?: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <>
      <div className={cn("shrink-0 space-y-1 px-3 pt-3", isCollapsed && "px-2")}>
        {isCollapsed ? (
          <button type="button" onClick={openSearch} className="kp-tile mx-auto mb-2 flex h-10 w-10 bg-white" aria-label="Search tools" title="Search (⌘K)">
            <Search size={17} />
          </button>
        ) : (
          <button
            type="button"
            onClick={openSearch}
            className="mb-2 flex h-11 w-full items-center gap-2.5 rounded-xl border-2 border-ink bg-white px-3 text-left text-[14px] font-semibold text-ink shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px"
          >
            <Search size={16} aria-hidden="true" />
            <span className="flex-1">Search everything</span>
            <span className="flex gap-0.5" aria-hidden="true">
              <kbd className="kp-kbd">⌘</kbd>
              <kbd className="kp-kbd">K</kbd>
            </span>
          </button>
        )}

        {NAV.map(({ label, href, icon: Icon }) => {
          const active = href === "/" && pathname === "/";
          return isCollapsed ? (
            <Link key={href} href={href} onClick={onNavigate} title={label} aria-label={label} className={cn("kp-tile mx-auto my-1 flex h-10 w-10", active ? "bg-ink text-white" : "bg-white")}>
              <Icon size={17} />
            </Link>
          ) : (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2 text-[14.5px] font-bold transition-colors",
                active ? "bg-ink text-white" : "text-ink hover:bg-white"
              )}
            >
              <Icon size={17} aria-hidden="true" />
              {label}
            </Link>
          );
        })}
      </div>

      {!isCollapsed && <p className="px-6 pb-1 pt-4 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-ink-muted">Tools</p>}

      <nav aria-label="Tool categories" className={cn("min-h-0 flex-1 space-y-1 overflow-y-auto pb-3", isCollapsed && "pt-2")}>
        {GROUPS.map(([category, list]) => (
          <SidebarGroup key={category} title={category} tools={list} isCollapsed={isCollapsed} onNavigate={onNavigate} />
        ))}
      </nav>

      <div className={cn("shrink-0 space-y-1 border-t-2 border-ink p-3", isCollapsed && "px-2")}>
        {isCollapsed ? (
          <>
            <a href={siteConfig.contact.buyMeACoffee} target="_blank" rel="noopener noreferrer" className="kp-tile mx-auto flex h-10 w-10 bg-butter" title="Buy me a coffee" aria-label="Buy me a coffee">
              <Coffee size={17} />
            </a>
            <Link href="/contact" onClick={onNavigate} className="kp-tile mx-auto mt-2 flex h-10 w-10 bg-white" title="Contact" aria-label="Contact">
              <Mail size={17} />
            </Link>
          </>
        ) : (
          <>
            <a
              href={siteConfig.contact.buyMeACoffee}
              target="_blank"
              rel="noopener noreferrer"
              className="mb-2 flex items-center gap-2.5 rounded-xl border-2 border-ink bg-butter px-3 py-2.5 font-display text-[14.5px] font-extrabold text-ink shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px"
            >
              <Coffee size={17} aria-hidden="true" /> Buy me a coffee
            </a>
            {[
              { label: "Contact", href: "/contact", icon: Mail },
              { label: "Blog", href: "/blog", icon: Newspaper },
              { label: "Guides", href: "/guides", icon: GraduationCap },
              { label: "Docs", href: "/docs", icon: BookOpen },
            ].map(({ label, href, icon: Icon }) => (
              <Link key={href} href={href} onClick={onNavigate} className="flex items-center gap-3 rounded-xl px-3 py-1.5 text-[14px] font-bold text-ink hover:bg-white">
                <Icon size={16} aria-hidden="true" /> {label}
              </Link>
            ))}
          </>
        )}
      </div>
    </>
  );
}
