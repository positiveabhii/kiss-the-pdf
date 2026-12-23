"use client";

import { usePagePath, useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { useMemo, useState } from "react";
import Link from "@/i18n/link";
import { Clock, Coffee, Home, Info, Mail, Search, Send, ShieldCheck, Sparkles, Star } from "lucide-react";
import { siteConfig } from "@/config/site";
import { categoryHref } from "@/config/categories";
import type { ToolIndexEntry } from "@/config/tool-index";
import { useToolIndex } from "@/components/tool-index-provider";
import { cn } from "@/lib/utils";
import { SidebarGroup } from "./sidebar-group";
import { openSearch } from "./search-modal";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { AiButton } from "@/features/tools/ai-kit/AiButton";
import { NEW_TAB } from "@/lib/new-tab";
import { LanguageMenu } from "@/components/i18n/language-menu";

/** Tools grouped by category, in config order. */
function groupByCategory(tools: ToolIndexEntry[]): [string, ToolIndexEntry[]][] {
  const map = new Map<string, ToolIndexEntry[]>();
  for (const t of tools) map.set(t.category, [...(map.get(t.category) ?? []), t]);
  return [...map];
}

/** The peer-to-peer file sending tool, featured at the top of the sidebar. */
const SEND_FILE_HREF = "/p2p-file-transfer";

const NAV: { label: string; href: string; icon: typeof Home }[] = [
  { label: msg("Home"), href: "/", icon: Home },
  { label: msg("Recent"), href: "/#recent", icon: Clock },
  { label: msg("Favorites"), href: "/#favorites", icon: Star },
];

const FOOTER: { label: string; href: string; icon: typeof Home }[] = [
  { label: msg("AI tools"), href: "/ai-tools", icon: Sparkles },
  { label: msg("About"), href: "/about", icon: Info },
  { label: msg("Privacy"), href: "/privacy", icon: ShieldCheck },
  { label: msg("Contact"), href: "/contact", icon: Mail },
];

/** Small text links under the footer buttons. */
const LEGAL: { label: string; href: string }[] = [
  { label: msg("Security"), href: "/security" },
  { label: msg("Terms"), href: "/terms" },
];

/** Body of the sidebar, shared by the desktop rail and the mobile drawer. */
export function SidebarContent({ isCollapsed = false, onNavigate }: { isCollapsed?: boolean; onNavigate?: () => void }) {
  const { tools, prompts } = useToolIndex();
  const GROUPS = useMemo(() => groupByCategory(tools), [tools]);
  // The Prompts category lists the prompts themselves; each opens its card on the category page.
  const promptEntries = useMemo<ToolIndexEntry[]>(
    () =>
      prompts.map((p) => ({ id: p.id, name: p.title, category: "Prompts", href: `${categoryHref("Prompts")}#${p.id}`, icon: "MessageSquareText" })),
    [prompts]
  );
  const pathname = usePagePath();
  const t = useT();

  // Accordion: one category open at a time. It follows the page you are on
  // (a tool or its category page) until you open or fold one yourself.
  const currentCategory =
    GROUPS.find(([category, list]) => pathname === categoryHref(category) || list.some((tool) => tool.href === pathname))?.[0] ?? null;
  const [openCategory, setOpenCategory] = useState<string | null>(currentCategory);
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    if (currentCategory) setOpenCategory(currentCategory);
  }

  return (
    <>
      <div className={cn("shrink-0 px-3 pt-2", isCollapsed && "space-y-1 px-2 pt-3")}>
        {isCollapsed ? (
          <button type="button" onClick={openSearch} className="kp-tile mx-auto mb-2 flex h-10 w-10 bg-white" aria-label={t("Search tools")} title={t("Search (⌘K)")}>
            <Search size={17} />
          </button>
        ) : (
          <button
            type="button"
            onClick={openSearch}
            className="flex h-9 w-full items-center gap-2.5 rounded-xl border-2 border-ink bg-white px-3 text-left text-[13.5px] font-semibold text-ink shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px"
          >
            <Search size={16} aria-hidden="true" />
            <span className="flex-1">{t("Search everything")}</span>
            <span className="flex gap-0.5" aria-hidden="true">
              <kbd className="kp-kbd">⌘</kbd>
              <kbd className="kp-kbd">K</kbd>
            </span>
          </button>
        )}

        {/* Expanded: Home / Recent / Favorites share one row so the tool list below gets the height. */}
        <div className={cn(!isCollapsed && "mt-2 grid grid-cols-3 gap-1")}>
          {NAV.map(({ label: labelKey, href: path, icon: Icon }) => {
            const active = path === "/" && pathname === "/";
            const label = t(labelKey);
            const href = path;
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
                  "flex min-w-0 flex-col items-center gap-0.5 rounded-lg px-1 py-1.5 text-[11.5px] font-bold leading-tight transition-colors",
                  active ? "bg-ink text-white" : "text-ink hover:bg-white"
                )}
              >
                <Icon size={16} aria-hidden="true" />
                <span className="max-w-full truncate">{label}</span>
              </Link>
            );
          })}
        </div>

        {/* Peer-to-peer file sending: a headline feature, so it sits above the categories. */}
        {isCollapsed ? (
          <Link
            href={SEND_FILE_HREF}
            {...NEW_TAB}
            onClick={onNavigate}
            title={t("Send a file (P2P, no upload)")}
            aria-label={t("Send a file, peer to peer, no upload")}
            className={cn("kp-tile mx-auto my-1 flex h-10 w-10 bg-lilac", pathname === SEND_FILE_HREF && "ring-2 ring-violet ring-offset-2 ring-offset-cream")}
          >
            <Send size={17} />
          </Link>
        ) : (
          <Link
            href={SEND_FILE_HREF}
            {...NEW_TAB}
            onClick={onNavigate}
            aria-current={pathname === SEND_FILE_HREF ? "page" : undefined}
            className={cn(
              "mt-1.5 flex items-center gap-2 rounded-lg px-2 py-1.5 text-[13px] font-bold text-ink transition-colors",
              pathname === SEND_FILE_HREF ? "bg-lilac" : "hover:bg-white"
            )}
          >
            <Send size={15} strokeWidth={2.2} className="shrink-0" aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate">{t("Send a file, no upload")}</span>
            <span className="rounded-full border-2 border-ink bg-butter px-1.5 font-mono text-[9.5px] font-bold uppercase tracking-wider">{t("New")}</span>
          </Link>
        )}
      </div>

      {!isCollapsed && <p className="px-6 pb-1 pt-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-ink-muted">{t("Tools")}</p>}

      <nav aria-label={t("Tool categories")} className={cn("min-h-0 flex-1 space-y-0.5 overflow-y-auto pb-3", isCollapsed && "pt-2")}>
        {GROUPS.map(([category, list]) => (
          <SidebarGroup
            key={category}
            title={category}
            tools={category === "Prompts" ? promptEntries : list}
            isCollapsed={isCollapsed}
            isOpen={openCategory === category}
            onOpenChange={(open) => setOpenCategory(open ? category : null)}
            onNavigate={onNavigate}
          />
        ))}
      </nav>

      <div className={cn("shrink-0 border-t-2 border-ink px-3 py-2", isCollapsed && "px-2")}>
        {isCollapsed ? (
          <>
            <AiButton variant="rail" className="mb-2" />
            <a href={siteConfig.contact.buyMeACoffee} target="_blank" rel="noopener noreferrer" className="kp-tile mx-auto flex h-10 w-10 bg-butter" title={t("Buy me a coffee")} aria-label={t("Buy me a coffee")}>
              <Coffee size={17} />
            </a>
            <Link href="/contact" onClick={onNavigate} className="kp-tile mx-auto mt-2 flex h-10 w-10 bg-white" title={t("Contact")} aria-label={t("Contact")}>
              <Mail size={17} />
            </Link>
          </>
        ) : (
          <>
            <a
              href={siteConfig.contact.buyMeACoffee}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-lg border-2 border-ink bg-butter px-3 py-1.5 font-display text-[13px] font-extrabold text-ink shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px"
            >
              <Coffee size={17} aria-hidden="true" /> {t("Buy me a coffee")}
            </a>
            <AiButton variant="row" className="mt-1.5" />
            <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 px-2 pt-1.5 text-[11.5px] font-semibold text-ink-muted">
              {[...FOOTER, ...LEGAL].map(({ label, href }, i) => (
                <span key={href} className="flex items-center gap-1.5">
                  {i > 0 && <span aria-hidden="true">·</span>}
                  <Link href={href} onClick={onNavigate} className="hover:text-ink hover:underline">
                    {t(label)}
                  </Link>
                </span>
              ))}
            </p>
            {/* The header carries the theme toggle from sm up; keep one here for phones only. */}
            <div className="flex items-center justify-between px-2 pt-1.5 sm:hidden">
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-ink-muted">{t("Theme")}</span>
              <ThemeToggle />
            </div>
            <div className="flex items-center justify-between px-2 pt-1.5 md:hidden">
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-ink-muted">{t("Language")}</span>
              <LanguageMenu />
            </div>
          </>
        )}
      </div>
    </>
  );
}
