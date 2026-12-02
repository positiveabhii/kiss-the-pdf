"use client";

import { useEffect, useState } from "react";
import { DocsSidebar } from "./docs-sidebar";
import { DocsHeader } from "./docs-header";
import { DocsSearchModal } from "./docs-search-modal";

interface DocsLayoutProps {
  children: React.ReactNode;
}

export function DocsLayout({ children }: DocsLayoutProps) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  // ⌘K / Ctrl+K opens search, matching the shortcut shown in the header.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-cream text-ink antialiased">
      <DocsHeader onOpenMobileSidebar={() => setMobileSidebarOpen(true)} onOpenSearch={() => setSearchOpen(true)} />

      <div className="mx-auto flex w-full max-w-7xl flex-1">
        {/* Desktop sidebar */}
        <div className="sticky top-16 hidden h-[calc(100dvh-4rem)] md:block">
          <DocsSidebar />
        </div>

        {/* Mobile drawer */}
        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <div className="fixed inset-0 bg-ink/50" onClick={() => setMobileSidebarOpen(false)} aria-hidden="true" />
            <div className="relative z-10 h-full w-72 border-r-2 border-ink bg-cream">
              <DocsSidebar onCloseMobile={() => setMobileSidebarOpen(false)} />
            </div>
          </div>
        )}

        <main className="min-w-0 flex-1 px-4 py-8 sm:px-8 md:py-10">
          <div className="mx-auto max-w-4xl">{children}</div>
        </main>
      </div>

      <DocsSearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
