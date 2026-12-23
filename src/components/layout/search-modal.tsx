"use client";

import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { useToolIndex, useToolSearchData } from "@/components/tool-index-provider";
import { matchesToolQuery } from "@/lib/tool-search";
import { categoryStyle } from "@/config/category-style";
import { cn } from "@/lib/utils";
import { toolIcon } from "./tool-icon";
import { categoryLabel } from "@/config/category-copy";
import { openInNewTab } from "@/lib/new-tab";
import { useLocalizePath, useT } from "@/i18n/client";

const OPEN_EVENT = "kp:open-search";

/** Open the tool search from anywhere (sidebar button, top bar, home page). */
export function openSearch() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

/** ⌘K / Ctrl+K tool search. Mounted once by the app shell. */
export function SearchModal() {
  const { tools } = useToolIndex();
  const [open, setOpen] = useState(false);
  const searchData = useToolSearchData(open);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const t = useT();
  const localize = useLocalizePath();

  const close = () => {
    setOpen(false);
    setQuery("");
    setActive(0);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_EVENT, onOpen);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 30);
    return () => clearTimeout(timer);
  }, [open]);

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const results = (q
    ? tools.filter((tool) => matchesToolQuery(tool, q, searchData[tool.id]))
    : tools
  ).slice(0, 60);

  const go = (href: string) => {
    close();
    openInNewTab(localize(href));
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center bg-ink/40 px-4 pt-[12vh]">
      <div className="fixed inset-0" onClick={close} aria-hidden="true" />
      <div role="dialog" aria-modal="true" aria-label={t("Search tools")} className="relative z-10 flex max-h-[70vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border-2 border-ink bg-cream shadow-chunky-lg">
        <div className="flex items-center gap-2.5 border-b-2 border-ink bg-white px-4 py-3.5">
          <Search size={18} className="shrink-0 text-ink" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(a + 1, results.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(a - 1, 0));
              } else if (e.key === "Enter" && results[active]) {
                go(results[active].href);
              }
            }}
            placeholder={t("Search {count} tools…", { count: tools.length })}
            aria-label={t("Search tools")}
            className="w-full bg-transparent text-base font-medium text-ink outline-none placeholder:text-ink-muted"
          />
          <button onClick={close} className="kp-kbd" aria-label={t("Close search")}>
            esc
          </button>
        </div>
        <ul className="flex-1 overflow-y-auto p-2" role="listbox">
          {results.length ? (
            results.map((tool, i) => {
              const style = categoryStyle(tool.category);
              const Icon = toolIcon(tool.icon);
              return (
                <li key={tool.id} role="option" aria-selected={i === active}>
                  <button
                    onMouseEnter={() => setActive(i)}
                    onClick={() => go(tool.href)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl border-2 p-2.5 text-left",
                      i === active ? "border-ink bg-white shadow-chunky-sm" : "border-transparent"
                    )}
                  >
                    <span className={cn("kp-tile h-9 w-9 shrink-0", style.tile)}>
                      <Icon size={16} strokeWidth={2.2} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-sm font-extrabold text-ink">{tool.name}</span>
                      <span className="block truncate text-xs text-ink-muted">{searchData[tool.id]?.description ?? ""}</span>
                    </span>
                    <span className="hidden font-mono text-[10px] font-bold uppercase tracking-wider text-ink-muted sm:block">{t(categoryLabel(tool.category))}</span>
                  </button>
                </li>
              );
            })
          ) : (
            <li className="p-8 text-center text-sm text-ink-muted">{t("No tools match “{query}”.", { query })}</li>
          )}
        </ul>
        <div className="flex items-center justify-between border-t-2 border-ink bg-white px-4 py-2 font-mono text-[11px] text-ink-muted">
          <span>{t("↑↓ to move · ↵ to open")}</span>
          <span>{t("{count} tools", { count: results.length })}</span>
        </div>
      </div>
    </div>
  );
}
