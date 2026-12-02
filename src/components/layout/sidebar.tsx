"use client";

import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { BrandMark } from "./brand-mark";
import { SidebarContent } from "./sidebar-content";
import { useI18n } from "@/i18n/client";

interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
}

/** Desktop sidebar: brand row, search, Home/Recent/Favorites, tool categories, footer links. */
export function Sidebar({ isCollapsed, setIsCollapsed }: SidebarProps) {
  const { t, href } = useI18n();
  return (
    <aside
      className={cn(
        "z-20 hidden shrink-0 select-none flex-col border-r-2 border-ink bg-paper transition-[width] duration-200 ease-out md:flex",
        isCollapsed ? "w-[72px]" : "w-[17.5rem]"
      )}
    >
      <div className={cn("flex h-[62px] shrink-0 items-center border-b-2 border-ink px-4", isCollapsed ? "justify-center px-2" : "justify-between")}>
        {!isCollapsed && <BrandMark href={href("/")} />}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="rounded-lg border-2 border-transparent p-1.5 text-ink transition-colors hover:border-ink hover:bg-white"
          aria-label={isCollapsed ? t("shell.expandSidebar") : t("shell.collapseSidebar")}
        >
          {isCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>
      </div>
      <SidebarContent isCollapsed={isCollapsed} />
    </aside>
  );
}
