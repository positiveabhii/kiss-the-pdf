"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BookOpen, ChevronDown, Menu, Shuffle, Star } from "lucide-react";
import { recordRecentTool, toggleFavoriteTool, useToolPrefs } from "@/lib/tool-prefs";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n/client";

export function MobileNavButton() {
  const { t } = useI18n();
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event("kp:open-mobile-nav"))}
      className="kp-tile h-9 w-9 shrink-0 bg-white md:hidden"
      aria-label={t("shell.openSidebar")}
    >
      <Menu size={17} />
    </button>
  );
}

/** Star to pin the tool to "Your tools" on the dashboard; also records the visit under "Recent". */
export function FavoriteStar({ toolId, name }: { toolId: string; name: string }) {
  const { favorites } = useToolPrefs();
  const { t } = useI18n();
  const on = favorites.includes(toolId);
  useEffect(() => recordRecentTool(toolId), [toolId]);
  return (
    <button
      type="button"
      onClick={() => toggleFavoriteTool(toolId)}
      aria-pressed={on}
      aria-label={on ? t("tool.favRemove", { name }) : t("tool.favAdd", { name })}
      title={on ? t("tool.favRemoveTitle") : t("tool.favAddTitle")}
      className="rounded-lg p-1.5 text-ink transition-colors hover:bg-cream"
    >
      <Star size={20} strokeWidth={2.2} className={cn(on && "fill-butter")} />
    </button>
  );
}

/** "Related" menu: related tools plus the step-by-step guide. */
export function RelatedMenu({ related, guide }: { related: { name: string; href: string }[]; guide?: { title: string; href: string } }) {
  const [open, setOpen] = useState(false);
  const { t } = useI18n();
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  if (!related.length && !guide) return null;

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 font-mono text-[12px] font-bold uppercase tracking-[0.12em] text-ink hover:bg-cream"
      >
        <Shuffle size={15} aria-hidden="true" /> {t("tool.relatedMenu")} <ChevronDown size={13} aria-hidden="true" />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-30 mt-2 w-72 overflow-hidden rounded-xl border-2 border-ink bg-white shadow-chunky">
          {guide && (
            <Link href={guide.href} onClick={() => setOpen(false)} className="flex items-start gap-2.5 border-b-2 border-ink bg-butter-soft px-3 py-2.5 text-sm font-semibold text-ink hover:bg-butter">
              <BookOpen size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
              <span>
                <span className="block font-mono text-[10px] font-bold uppercase tracking-wider text-ink-muted">{t("tool.guide")}</span>
                {guide.title}
              </span>
            </Link>
          )}
          <ul className="max-h-72 overflow-y-auto p-1.5">
            {related.map((r) => (
              <li key={r.href}>
                <Link href={r.href} onClick={() => setOpen(false)} className="block rounded-lg px-2.5 py-1.5 text-sm font-semibold text-ink-soft hover:bg-cream hover:text-ink">
                  {r.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
