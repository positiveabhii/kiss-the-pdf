"use client";

import { useState } from "react";
import { Sidebar } from "./sidebar";
import { MobileSidebar } from "./mobile-sidebar";
import { Header } from "./header";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-cream text-ink antialiased">
      {/* Desktop Sidebar */}
      <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />

      {/* Mobile Sidebar */}
      <MobileSidebar isOpen={isMobileOpen} setIsOpen={setIsMobileOpen} />

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header onOpenMobile={() => setIsMobileOpen(true)} />
        <main className="kp-dot-grid flex-1 overflow-y-auto">
          <div className="mx-auto min-h-full max-w-6xl px-4 py-6 sm:px-6 md:py-7 lg:px-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
