"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import * as LucideIcons from "lucide-react";
import { Menu, Search, ShieldCheck, ChevronRight, X, BookOpen, Mail } from "lucide-react";
import { tools } from "@/config/tools";
import { toolVariants } from "@/config/tool-variants";
import { categoryStyle } from "@/config/category-style";
import { cn } from "@/lib/utils";

interface HeaderProps {
  onOpenMobile: () => void;
}

export function Header({ onOpenMobile }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const variant = toolVariants.find((v) => `/${v.slug}` === pathname);
  const activeTool = tools.find((t) => t.href === pathname || t.id === variant?.baseToolId);
  const inGuides = pathname === "/guides" || pathname.startsWith("/guides/");

  // Opening and closing go through these so the query resets without an effect.
  const openSearch = () => setSearchOpen(true);
  const closeSearch = () => {
    setSearchOpen(false);
    setSearchQuery("");
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen((prev) => {
          if (prev) setSearchQuery("");
          return !prev;
        });
      } else if (e.key === "Escape") {
        setSearchOpen(false);
        setSearchQuery("");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      const t = setTimeout(() => inputRef.current?.focus(), 50);
      return () => clearTimeout(t);
    }
  }, [searchOpen]);

  const filteredTools = searchQuery.trim()
    ? tools.filter(
        (t) =>
          t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : tools;

  const handleSelectTool = (href: string) => {
    closeSearch();
    router.push(href);
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex h-[58px] shrink-0 items-center justify-between border-b-2 border-ink bg-cream px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            onClick={onOpenMobile}
            className="-ml-1 rounded-lg border-2 border-ink bg-white p-1.5 text-ink shadow-chunky-sm md:hidden"
            aria-label="Open sidebar"
          >
            <Menu size={17} />
          </button>

          {/* Breadcrumb Navigation */}
          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 truncate font-display text-[13px] font-semibold text-ink-muted">
            <Link href="/" className="shrink-0 font-bold text-ink transition-colors hover:text-violet">
              KissThePDF
            </Link>
            {activeTool ? (
              <>
                <ChevronRight size={13} className="shrink-0 text-ink-muted" aria-hidden="true" />
                <span className="hidden shrink-0 sm:inline">{activeTool.category}</span>
                <ChevronRight size={13} className="hidden shrink-0 text-ink-muted sm:inline" aria-hidden="true" />
                <span className="truncate font-bold text-ink">{variant ? variant.definition.name : activeTool.name}</span>
              </>
            ) : inGuides ? (
              <>
                <ChevronRight size={13} className="shrink-0 text-ink-muted" aria-hidden="true" />
                <Link href="/guides" className="truncate font-bold text-ink hover:underline">
                  Guides
                </Link>
              </>
            ) : (
              <>
                <ChevronRight size={13} className="shrink-0 text-ink-muted" aria-hidden="true" />
                <span className="truncate font-bold text-ink">All Tools</span>
              </>
            )}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {/* Quick Tool Search Command Button */}
          <button
            onClick={openSearch}
            className="group hidden h-9 items-center gap-2 rounded-lg border-2 border-ink bg-white px-3 text-[13px] font-medium text-ink-soft shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px sm:flex"
          >
            <Search size={14} className="text-ink-muted" aria-hidden="true" />
            <span>Search tools...</span>
            <span className="ml-3 flex items-center gap-0.5" aria-hidden="true">
              <kbd className="kp-kbd">⌘</kbd>
              <kbd className="kp-kbd">K</kbd>
            </span>
          </button>

          <button
            onClick={openSearch}
            className="rounded-lg border-2 border-ink bg-white p-1.5 text-ink shadow-chunky-sm sm:hidden"
            aria-label="Search tools"
          >
            <Search size={17} />
          </button>

          {/* Docs Link */}
          <Link
            href="/docs"
            className="flex h-9 items-center gap-1.5 rounded-lg border-2 border-ink bg-butter px-3 font-display text-[13px] font-bold text-ink shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px"
          >
            <BookOpen size={14} aria-hidden="true" />
            <span>Docs</span>
          </Link>

          {/* Status Indicator */}
          <div className="hidden h-9 items-center gap-1.5 rounded-lg border-2 border-ink bg-mint px-3 font-display text-[12px] font-bold text-ink lg:flex">
            <span className="h-2 w-2 animate-pulse rounded-full bg-ink" aria-hidden="true" />
            <ShieldCheck size={13} aria-hidden="true" />
            <span>100% Client-Side Engine</span>
          </div>

          {/* Contact link */}
          <Link
            href="/contact"
            className="flex h-9 items-center gap-1.5 rounded-lg border-2 border-transparent px-2.5 text-[13px] font-semibold text-ink-soft transition-colors hover:border-ink hover:bg-white hover:text-ink"
          >
            <Mail size={15} aria-hidden="true" />
            <span className="hidden sm:inline">Contact</span>
          </Link>
        </div>
      </header>

      {/* Quick Search Modal */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-ink/40 px-4 pt-16">
          <div className="fixed inset-0" onClick={closeSearch} aria-hidden="true" />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Search tools"
            className="relative z-10 flex max-h-[80vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border-2 border-ink bg-cream shadow-chunky-lg"
          >
            <div className="flex items-center border-b-2 border-ink bg-white px-4 py-3">
              <Search size={17} className="mr-2.5 shrink-0 text-ink-muted" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search PDF tools by name or description..."
                className="w-full border-none bg-transparent text-sm text-ink outline-none placeholder:text-ink-muted"
              />
              <button onClick={closeSearch} className="shrink-0 rounded-md p-1 text-ink-muted hover:text-ink" aria-label="Close search">
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 space-y-1 overflow-y-auto p-2">
              {filteredTools.length > 0 ? (
                filteredTools.map((t) => {
                  const style = categoryStyle(t.category);
                  const Icon = ((t.icon && (LucideIcons[t.icon as keyof typeof LucideIcons] as React.ElementType)) || LucideIcons.File) as React.ElementType;
                  return (
                    <button
                      key={t.id}
                      onClick={() => handleSelectTool(t.href)}
                      className="group flex w-full items-start gap-3 rounded-xl border-2 border-transparent p-2.5 text-left transition-colors hover:border-ink hover:bg-white"
                    >
                      <span className={cn("kp-tile h-8 w-8 shrink-0", style.tile)}>
                        <Icon size={15} strokeWidth={2} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className="font-display text-[13px] font-bold text-ink">{t.name}</span>
                          <span className="rounded-full border border-ink/20 bg-white px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                            {t.category}
                          </span>
                        </span>
                        <span className="mt-0.5 block truncate text-xs text-ink-muted">{t.description}</span>
                      </span>
                    </button>
                  );
                })
              ) : (
                <div className="p-8 text-center text-xs text-ink-muted">No tools found matching &quot;{searchQuery}&quot;</div>
              )}
            </div>

            <div className="flex items-center justify-between border-t-2 border-ink bg-white px-3 py-2 text-[11px] text-ink-muted">
              <span>Click a tool to open it</span>
              <span className="flex items-center gap-1">
                <kbd className="kp-kbd">Esc</kbd> to close
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
