"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { useToolIndex } from "@/components/tool-index-provider";
import { categoryStyle } from "@/config/category-style";
import { cn } from "@/lib/utils";
import { toolIcon } from "./tool-icon";
import { useI18n } from "@/i18n/client";
import type { MessageKey } from "@/i18n/messages/en";

const OPEN_EVENT = "kp:open-search";

/** Open the tool search from anywhere (sidebar button, top bar, home page). */
export function openSearch() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

/** ⌘K / Ctrl+K tool search. Mounted once by the app shell. */
export function SearchModal() {
  const { tools } = useToolIndex();
  const router = useRouter();
  const i18n = useI18n();
  const { t } = i18n;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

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
    const t = setTimeout(() => inputRef.current?.focus(), 30);
    return () => clearTimeout(t);
  }, [open]);

  if (!open) return null;

  const q = query.trim().toLowerCase();
  // Each tool in the page's language; the English name stays searchable too.
  const localized = tools.map((source) => ({ source, tool: i18n.tool(source) }));
  const results = (q
    ? localized.filter(
        ({ source, tool }) =>
          tool.name.toLowerCase().includes(q) ||
          tool.description.toLowerCase().includes(q) ||
          source.name.toLowerCase().includes(q) ||
          source.description.toLowerCase().includes(q) ||
          source.category.toLowerCase().includes(q) ||
          source.keywords?.some((k) => k.toLowerCase().includes(q))
      )
    : localized
  )
    .slice(0, 60)
    .map(({ tool }) => tool);

  const go = (href: string) => {
    close();
    router.push(href);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center bg-ink/40 px-4 pt-[12vh]">
      <div className="fixed inset-0" onClick={close} aria-hidden="true" />
      <div role="dialog" aria-modal="true" aria-label={t("sidebar.searchTools")} className="relative z-10 flex max-h-[70vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border-2 border-ink bg-cream shadow-chunky-lg">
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
            placeholder={t("search.placeholder", { count: tools.length })}
            aria-label={t("sidebar.searchTools")}
            className="w-full bg-transparent text-base font-medium text-ink outline-none placeholder:text-ink-muted"
          />
          <button onClick={close} className="kp-kbd" aria-label={t("search.close")}>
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
                      <span className="block truncate text-xs text-ink-muted">{tool.description}</span>
                    </span>
                    <span className="hidden font-mono text-[10px] font-bold uppercase tracking-wider text-ink-muted sm:block">{t(`categoryLabel.${tool.category}` as MessageKey)}</span>
                  </button>
                </li>
              );
            })
          ) : (
            <li className="p-8 text-center text-sm text-ink-muted">{t("search.empty", { query })}</li>
          )}
        </ul>
        <div className="flex items-center justify-between border-t-2 border-ink bg-white px-4 py-2 font-mono text-[11px] text-ink-muted">
          <span>{t("search.hint")}</span>
          <span>{t("search.count", { count: results.length })}</span>
        </div>
      </div>
    </div>
  );
}
