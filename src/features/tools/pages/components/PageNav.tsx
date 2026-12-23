"use client";

import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** "‹ Page 3 of 12 ›" for choosing which page a preview shows. */
export function PageNav({
  page,
  count,
  onChange,
  label = msg("Preview page"),
}: {
  page: number;
  count: number;
  onChange: (p: number) => void;
  label?: string;
}) {
  const t = useT();
  if (count < 2) return null;
  const btn =
    "p-1.5 rounded border-2 border-ink bg-white text-ink-soft hover:bg-cream disabled:opacity-40 disabled:cursor-not-allowed";
  return (
    <div className="flex items-center gap-2 text-xs text-ink-soft">
      <span className="font-semibold uppercase tracking-wider text-ink-muted">{t(label)}</span>
      <button type="button" className={btn} disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label={t("Previous page")}>
        <ChevronLeft size={14} />
      </button>
      <span className="font-mono">
        {page} / {count}
      </span>
      <button type="button" className={btn} disabled={page >= count} onClick={() => onChange(page + 1)} aria-label={t("Next page")}>
        <ChevronRight size={14} />
      </button>
    </div>
  );
}
