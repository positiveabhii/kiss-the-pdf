"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Menu, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useScrolled } from "@/hooks/use-scroll-progress";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";

const NAV_ITEMS = [
  { label: "Tools", href: "/#tools" },
  { label: "Guides", href: "/guides" },
  { label: "Blog", href: "/blog" },
  { label: "Docs", href: "/docs" },
  { label: "Contact", href: "/contact" },
];

interface LandingHeaderProps {
  onSearchFocus?: () => void;
}

/** Wordmark: butter "KP" tile + chunky name. Shared by header and footer. */
export function Wordmark({ dark = false }: { dark?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <span className="kp-tile h-9 w-9 bg-butter font-display text-sm font-extrabold">KP</span>
      <span className={cn("font-display text-xl font-extrabold tracking-tight", dark ? "text-white" : "text-ink")}>
        kissthepdf<span className="text-violet">.</span>
      </span>
    </span>
  );
}

export function LandingHeader({ onSearchFocus }: LandingHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const scrolled = useScrolled(20);
  const searchClass = "hidden items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-ink-soft hover:bg-cream sm:inline-flex";

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-6">
      <div
        className={cn(
          "mx-auto flex h-16 max-w-6xl items-center gap-3 rounded-full border-2 border-ink bg-white pl-3 pr-2 transition-shadow duration-200",
          scrolled ? "shadow-chunky" : "shadow-chunky-sm"
        )}
      >
        <Link href="/" aria-label="KissThePDF home" className="shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-lilac">
          <Wordmark />
        </Link>

        <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label="Main">
          {NAV_ITEMS.map((item) => (
            <Link key={item.href} href={item.href} className="rounded-full px-3 py-2 text-sm font-semibold text-ink-soft transition-colors hover:bg-cream hover:text-ink">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {onSearchFocus ? (
            <button type="button" onClick={onSearchFocus} aria-label="Search PDF tools" className={searchClass}>
              <Search className="h-4 w-4" aria-hidden="true" />
              <span className="hidden md:inline">Search tools</span>
              <kbd className="kp-kbd hidden md:inline-flex">/</kbd>
            </button>
          ) : (
            <Link href="/tools" className={searchClass}>
              <Search className="h-4 w-4" aria-hidden="true" />
              <span className="hidden md:inline">Search tools</span>
            </Link>
          )}
          <ThemeToggle className="!rounded-full !shadow-none [&_button]:rounded-full" />
          <LanguageSwitcher compact className="[&>button]:!rounded-full [&>button]:!shadow-none" />
          <Link href="/#tools" className="kp-btn-primary hidden !px-4 !py-2 text-sm sm:inline-flex">
            Open a tool <ArrowRight size={15} />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="kp-tile h-10 w-10 bg-white lg:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="kp-card mx-auto mt-2 flex max-w-6xl flex-col gap-1 p-3 lg:hidden" aria-label="Mobile">
          {NAV_ITEMS.map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2.5 font-semibold text-ink hover:bg-cream">
              {item.label}
            </Link>
          ))}
          <Link href="/#tools" onClick={() => setMobileOpen(false)} className="kp-btn-primary mt-2">
            Open a tool
          </Link>
        </nav>
      )}
    </header>
  );
}
