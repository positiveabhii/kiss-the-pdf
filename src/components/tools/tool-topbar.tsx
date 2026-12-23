"use client";

import Link from "@/i18n/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, Shuffle, Star } from "lucide-react";
import { recordRecentTool, toggleFavoriteTool, useToolPrefs } from "@/lib/tool-prefs";
import { cn } from "@/lib/utils";
import { NEW_TAB } from "@/lib/new-tab";
import { useT } from "@/i18n/client";

export function MobileNavButton() {
  const t = useT();
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event("kp:open-mobile-nav"))}
      className="kp-tile h-9 w-9 shrink-0 bg-white md:hidden"
      aria-label={t("Open sidebar")}
    >
      <Menu size={17} />
    </button>
  );
}

/** Star to pin the tool to "Your tools" on the dashboard; also records the visit under "Recent". */
export function FavoriteStar({ toolId, name }: { toolId: string; name: string }) {
  const { favorites } = useToolPrefs();
  const on = favorites.includes(toolId);
  const t = useT();
  useEffect(() => recordRecentTool(toolId), [toolId]);
  return (
    <button
      type="button"
      onClick={() => toggleFavoriteTool(toolId)}
      aria-pressed={on}
      aria-label={on ? t("Remove {name} from favorites", { name }) : t("Add {name} to favorites", { name })}
      title={on ? t("Remove from favorites") : t("Add to favorites")}
      className="rounded-lg p-1.5 text-ink transition-colors hover:bg-cream"
    >
      <Star size={20} strokeWidth={2.2} className={cn(on && "fill-butter")} />
    </button>
  );
}

/** "Related" menu: the tool's related tools. */
export function RelatedMenu({ related }: { related: { name: string; href: string }[] }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const t = useT();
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
  if (!related.length) return null;

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 font-mono text-[12px] font-bold uppercase tracking-[0.12em] text-ink hover:bg-cream"
      >
        <Shuffle size={15} aria-hidden="true" /> {t("Related")} <ChevronDown size={13} aria-hidden="true" />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-30 mt-2 w-72 overflow-hidden rounded-xl border-2 border-ink bg-white shadow-chunky">
          <ul className="max-h-72 overflow-y-auto p-1.5">
            {related.map((r) => (
              <li key={r.href}>
                <Link href={r.href} {...NEW_TAB} onClick={() => setOpen(false)} className="block rounded-lg px-2.5 py-1.5 text-sm font-semibold text-ink-soft hover:bg-cream hover:text-ink">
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
