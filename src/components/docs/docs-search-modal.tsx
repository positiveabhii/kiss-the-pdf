"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X, BookOpen, Layers, ArrowRight, CornerDownLeft } from "lucide-react";
import { getDocSearchResults } from "@/lib/docs-utils";
import { useToolIndex } from "@/components/tool-index-provider";

interface DocsSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/** Mounts the dialog only while open, so its query and selection start fresh each time. */
export function DocsSearchModal({ isOpen, onClose }: DocsSearchModalProps) {
  if (!isOpen) return null;
  return <SearchDialog onClose={onClose} />;
}

function SearchDialog({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const router = useRouter();
  const { tools } = useToolIndex();

  const results = getDocSearchResults(query, tools);

  const handleSelect = useCallback(
    (href: string) => {
      onClose();
      router.push(href);
    },
    [onClose, router]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : prev));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : 0));
      } else if (e.key === "Enter" && results[selectedIndex]) {
        e.preventDefault();
        handleSelect(results[selectedIndex].href);
      } else if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [results, selectedIndex, handleSelect, onClose]);


  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-ink/50 px-4 pt-16" role="dialog" aria-modal="true" aria-label="Search documentation">
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative z-10 flex max-h-[80vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border-2 border-ink bg-cream shadow-chunky-lg">
        <div className="flex items-center gap-3 border-b-2 border-ink bg-white px-4 py-3">
          <Search size={18} className="shrink-0 text-ink" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Search docs, guides and tools…"
            aria-label="Search query"
            className="w-full border-none bg-transparent text-[15px] font-medium text-ink outline-none placeholder:text-ink-muted"
          />
          <button type="button" onClick={onClose} className="shrink-0 rounded-md p-1 text-ink-muted hover:bg-butter-soft hover:text-ink" aria-label="Close search">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 space-y-1.5 overflow-y-auto p-2.5">
          {query.trim() === "" ? (
            <div className="space-y-2 p-8 text-center text-[13px] text-ink-soft">
              <span className="kp-tile mx-auto h-11 w-11 bg-butter">
                <BookOpen size={20} />
              </span>
              <p className="font-display text-base font-extrabold text-ink">Search the KissThePDF docs</p>
              <p className="mx-auto max-w-xs">Type a tool name (e.g. &quot;Merge PDF&quot;), a category or a technical topic.</p>
            </div>
          ) : results.length > 0 ? (
            results.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  type="button"
                  key={item.href}
                  onClick={() => handleSelect(item.href)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex w-full items-start gap-3 rounded-xl border-2 p-3 text-left transition-colors ${
                    isSelected ? "border-ink bg-white shadow-chunky-sm" : "border-transparent hover:bg-white"
                  }`}
                >
                  <span className={`kp-tile mt-0.5 h-8 w-8 shadow-none ${isSelected ? "bg-violet text-white" : "bg-butter-soft"}`}>
                    {item.type === "tool" ? <Layers size={15} /> : <BookOpen size={15} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-bold text-ink">{item.title}</span>
                      {item.category && (
                        <span className="shrink-0 rounded-full border-2 border-ink bg-white px-1.5 font-display text-[10px] font-bold uppercase tracking-wide">
                          {item.category}
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 line-clamp-2 block text-[12px] text-ink-soft">{item.excerpt}</span>
                  </span>
                  <ArrowRight size={15} className={`shrink-0 self-center ${isSelected ? "text-violet" : "text-ink-muted"}`} />
                </button>
              );
            })
          ) : (
            <p className="p-8 text-center text-[13px] text-ink-soft">No docs pages or tools match &quot;{query}&quot;.</p>
          )}
        </div>

        <div className="flex items-center justify-between border-t-2 border-ink bg-white px-4 py-2 text-[11px] text-ink-soft">
          <span className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="kp-kbd">↑↓</kbd> Navigate
            </span>
            <span className="flex items-center gap-1">
              <kbd className="kp-kbd">
                <CornerDownLeft size={10} />
              </kbd>
              Select
            </span>
          </span>
          <span className="flex items-center gap-1">
            <kbd className="kp-kbd">Esc</kbd> Close
          </span>
        </div>
      </div>
    </div>
  );
}
