"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Mail, Menu, Search } from "lucide-react";

import { useToolIndex } from "@/components/tool-index-provider";
import { CATEGORY_DETAILS } from "@/config/docs";
import { ThemeToggle } from "@/components/theme/theme-toggle";

interface DocsHeaderProps {
  onOpenMobileSidebar: () => void;
  onOpenSearch: () => void;
}

export function DocsHeader({ onOpenMobileSidebar, onOpenSearch }: DocsHeaderProps) {
  const { tools } = useToolIndex();
  const pathname = usePathname();

  const getBreadcrumbs = () => {
    const parts = pathname.split("/").filter(Boolean);
    const crumbs = [{ label: "Docs", href: "/docs" }];
    if (parts.length === 1) return crumbs;

    if (parts[1] === "tools") {
      crumbs.push({ label: "Tools", href: "/docs/tools" });
      if (parts[2]) {
        const cat = CATEGORY_DETAILS[parts[2]];
        if (cat) {
          crumbs.push({ label: cat.name, href: `/docs/tools/${cat.slug}` });
        } else {
          const tool = tools.find((t) => t.id === parts[2]);
          if (tool) {
            crumbs.push({ label: tool.category, href: `/docs/tools/${tool.category.toLowerCase()}` });
            crumbs.push({ label: tool.name, href: `/docs/tools/${tool.id}` });
          } else {
            crumbs.push({ label: parts[2], href: pathname });
          }
        }
      }
    } else {
      const formatted = parts[1]
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
      crumbs.push({ label: formatted, href: pathname });
    }
    return crumbs;
  };

  const crumbs = getBreadcrumbs();

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b-2 border-ink bg-cream/95 px-4 backdrop-blur-sm sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="rounded-lg border-2 border-ink bg-white p-1.5 shadow-chunky-sm md:hidden"
          aria-label="Open documentation sidebar"
        >
          <Menu size={17} />
        </button>

        <Link href="/" className="hidden shrink-0 items-center gap-2 sm:flex" aria-label="KissThePDF home">
          <span className="kp-tile h-8 w-8 bg-butter font-display text-[12px] font-extrabold">KP</span>
          <span className="font-display text-lg font-extrabold tracking-tight">KissThePDF</span>
          <span className="rounded-full border-2 border-ink bg-violet px-2 py-0.5 font-display text-[10px] font-bold uppercase tracking-wider text-white">
            Docs
          </span>
        </Link>

        <nav aria-label="Documentation breadcrumbs" className="flex min-w-0 items-center gap-1.5 truncate text-[13px] font-medium text-ink-muted sm:ml-3">
          {crumbs.map((crumb, idx) => {
            const isLast = idx === crumbs.length - 1;
            return (
              <span key={crumb.href} className="flex min-w-0 items-center gap-1.5">
                {idx > 0 && <ChevronRight size={13} className="shrink-0" />}
                {isLast ? (
                  <span className="truncate font-semibold text-ink">{crumb.label}</span>
                ) : (
                  <Link href={crumb.href} className="shrink-0 hover:text-ink hover:underline">
                    {crumb.label}
                  </Link>
                )}
              </span>
            );
          })}
        </nav>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onOpenSearch}
          className="flex h-9 items-center gap-2 rounded-lg border-2 border-ink bg-white px-2.5 text-[13px] text-ink-muted shadow-chunky-sm transition-transform hover:-translate-y-0.5"
          aria-label="Search documentation"
        >
          <Search size={15} className="text-ink" />
          <span className="hidden lg:inline">Search docs & tools…</span>
          <span className="hidden items-center gap-0.5 sm:flex">
            <kbd className="kp-kbd">⌘</kbd>
            <kbd className="kp-kbd">K</kbd>
          </span>
        </button>
        <ThemeToggle />
        <Link
          href="/contact"
          className="flex h-9 items-center gap-1.5 rounded-lg border-2 border-ink bg-ink px-2.5 text-[13px] font-semibold text-white shadow-chunky-sm transition-transform hover:-translate-y-0.5"
        >
          <Mail size={15} />
          <span className="hidden sm:inline">Contact</span>
        </Link>
      </div>
    </header>
  );
}
