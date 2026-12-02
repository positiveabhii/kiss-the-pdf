"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ExternalLink, HelpCircle, Layers, ShieldCheck, Terminal, X } from "lucide-react";

import { DOCS_NAV_GROUPS } from "@/config/docs";
import { useToolIndex } from "@/components/tool-index-provider";
import { cn } from "@/lib/utils";
import { CategoryTile } from "./docs-ui";

interface DocsSidebarProps {
  onCloseMobile?: () => void;
}

const GROUP_ICON: Record<string, React.ReactNode> = {
  "GETTING STARTED": <BookOpen size={13} />,
  "TOOLS DIRECTORY": <Layers size={13} />,
  GUIDES: <HelpCircle size={13} />,
  DEVELOPERS: <Terminal size={13} />,
};

export function DocsSidebar({ onCloseMobile }: DocsSidebarProps) {
  const pathname = usePathname();
  const toolCount = useToolIndex().tools.length;

  return (
    <aside className="flex h-full w-64 shrink-0 select-none flex-col border-r-2 border-ink bg-cream">
      {onCloseMobile && (
        <div className="flex items-center justify-between border-b-2 border-ink px-4 py-3">
          <span className="font-display text-base font-extrabold">Docs menu</span>
          <button type="button" onClick={onCloseMobile} className="rounded-md p-1 hover:bg-butter-soft" aria-label="Close menu">
            <X size={18} />
          </button>
        </div>
      )}

      <nav className="flex-1 space-y-6 overflow-y-auto p-3" aria-label="Documentation">
        {DOCS_NAV_GROUPS.map((group) => (
          <div key={group.groupName} className="space-y-1.5">
            <p className="flex items-center gap-1.5 px-2 font-display text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">
              {GROUP_ICON[group.groupName] ?? <ShieldCheck size={13} />}
              {group.groupName}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const isExternal = item.href.startsWith("http");
                const isActive =
                  pathname === item.href || (item.href !== "/docs" && item.href !== "/docs/tools" && pathname.startsWith(item.href));

                if (isExternal) {
                  return (
                    <li key={item.href}>
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-ink-soft hover:bg-butter-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-violet"
                      >
                        <span className="flex items-center gap-2">
                          {item.title}
                        </span>
                        <ExternalLink size={12} />
                      </a>
                    </li>
                  );
                }

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onCloseMobile}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-2 rounded-lg border-2 px-2.5 py-1.5 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-violet",
                        isActive
                          ? "border-ink bg-ink font-semibold text-white shadow-chunky-sm"
                          : "border-transparent text-ink-soft hover:bg-butter-soft hover:text-ink"
                      )}
                    >
                      {item.isCategory && <CategoryTile category={item.title} size="sm" className="shadow-none" />}
                      <span className="flex-1">{item.href === "/docs/tools" ? `${item.title} (${toolCount})` : item.title}</span>
                      {item.badge && (
                        <span className="rounded border border-current px-1.5 font-mono text-[10px]">{item.badge}</span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="m-3 rounded-xl border-2 border-ink bg-mint-soft p-3 text-[12px] shadow-chunky-sm">
        <p className="font-display font-extrabold text-ink">Free · No upload</p>
        <p className="mt-0.5 leading-snug text-ink-soft">Every tool runs in your browser. Your files and data stay on your device.</p>
      </div>
    </aside>
  );
}
