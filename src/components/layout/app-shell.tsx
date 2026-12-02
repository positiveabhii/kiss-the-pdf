"use client";

import { useEffect, useMemo, useState } from "react";
import { useToolIndex } from "@/components/tool-index-provider";
import { Sidebar } from "./sidebar";
import { MobileSidebar } from "./mobile-sidebar";
import { Header } from "./header";
import { SearchModal } from "./search-modal";
import { LanguageSuggestion } from "@/components/i18n/language-switcher";
import { AiSettingsDialog } from "@/features/tools/ai-kit/AiSettingsDialog";
import { useAppPathname } from "@/i18n/client";


/** The visible file input in the main area (the current tool's or the home drop card's). */
function mainFileInput(): HTMLInputElement | null {
  return document.querySelector<HTMLInputElement>("main input[type=file]:not(:disabled)");
}

/** ⌘O opens the page's file picker; pasting a copied file drops it into the page's file input. */
function useFileShortcuts() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "o") {
        const input = mainFileInput();
        if (input) {
          e.preventDefault();
          input.click();
        }
      }
    };
    const onPaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
      const files = e.clipboardData?.files;
      const input = mainFileInput();
      if (!files?.length || !input) return;
      e.preventDefault();
      const dt = new DataTransfer();
      for (const f of Array.from(files)) dt.items.add(f);
      input.files = dt.files;
      input.dispatchEvent(new Event("change", { bubbles: true }));
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("paste", onPaste);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("paste", onPaste);
    };
  }, []);
}

export function AppShell({ children }: { children: React.ReactNode }) {
  // The English-equivalent path, so /hi/merge-pdf is laid out like /merge-pdf.
  const pathname = useAppPathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  useFileShortcuts();
  const index = useToolIndex();
  const toolPaths = useMemo(() => new Set([...index.tools.map((t) => t.href), ...index.variantPaths]), [index]);

  const isTool = toolPaths.has(pathname);
  const isHome = pathname === "/";

  return (
    <div className="flex h-dvh overflow-hidden bg-cream text-ink antialiased">
      <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />
      <MobileSidebar isOpen={isMobileOpen} setIsOpen={setIsMobileOpen} />
      <SearchModal />
      <LanguageSuggestion />
      <AiSettingsDialog />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Tool pages render their own top bar (with the tool name, favorite and related links). */}
        {!isTool && <Header onOpenMobile={() => setIsMobileOpen(true)} />}
        <main id="main" className="relative flex-1 overflow-y-auto">
          {isTool ? (
            <ToolChrome onOpenMobile={() => setIsMobileOpen(true)}>{children}</ToolChrome>
          ) : isHome ? (
            children
          ) : (
            <div className="mx-auto min-h-full max-w-6xl px-4 py-6 sm:px-6 md:py-8 lg:px-8">{children}</div>
          )}
        </main>
      </div>
    </div>
  );
}

/** Tool pages fill the canvas; the mobile menu button lives in their top bar via this context-free prop. */
function ToolChrome({ children, onOpenMobile }: { children: React.ReactNode; onOpenMobile: () => void }) {
  useEffect(() => {
    const onOpen = () => onOpenMobile();
    window.addEventListener("kp:open-mobile-nav", onOpen);
    return () => window.removeEventListener("kp:open-mobile-nav", onOpen);
  }, [onOpenMobile]);
  return <div className="flex min-h-full flex-col">{children}</div>;
}
