"use client";

import Link from "@/i18n/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Info, Menu, Shuffle, Star } from "lucide-react";
import { ToolIcon } from "@/components/layout/tool-icon";
import { LanguageMenu } from "@/components/i18n/language-menu";
import { AiButton } from "@/features/tools/ai-kit/AiButton";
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

/**
 * The tool page's top bar. One client component (rather than one per control)
 * so the page carries a single client reference for it; the server passes the
 * translated labels in.
 */
export function ToolTopbar({
  toolId,
  name,
  icon,
  tileClass,
  categoryLabel,
  related,
  labels,
}: {
  toolId: string;
  name: string;
  icon?: string;
  tileClass: string;
  categoryLabel: string;
  related: { name: string; href: string }[];
  labels: { about: string; aboutFaq: string; local: string; localTitle: string };
}) {
  return (
    <div className="sticky top-0 z-20 flex h-[62px] shrink-0 items-center gap-3 border-b-2 border-ink bg-white px-3 sm:px-5">
      <MobileNavButton />
      <span className={`kp-tile hidden h-11 w-11 shrink-0 rounded-xl sm:inline-flex ${tileClass}`}>
        <ToolIcon name={icon} size={20} strokeWidth={2.2} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="font-mono text-[11px] font-bold uppercase leading-none tracking-[0.14em] text-ink-muted">{categoryLabel}</p>
        <p className="mt-1 truncate font-display text-[17px] font-extrabold uppercase leading-none tracking-tight text-ink sm:text-[19px]">{name}</p>
      </div>
      <FavoriteStar toolId={toolId} name={name} />
      <div className="hidden sm:block">
        <RelatedMenu related={related} />
      </div>
      <div className="ml-auto flex items-center gap-2">
        <LanguageMenu className="hidden sm:block" />
        <a
          href="#about-tool"
          className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-1.5 py-1.5 text-sm font-semibold text-ink-soft underline-offset-4 hover:text-ink hover:underline"
        >
          <Info size={16} aria-hidden="true" />
          <span className="sm:hidden">{labels.about}</span>
          <span className="hidden sm:inline">{labels.aboutFaq}</span>
        </a>
        <span
          className="hidden h-9 items-center gap-2 rounded-lg border-2 border-ink bg-mint px-3 font-mono text-[12px] font-bold uppercase tracking-wider text-ink shadow-chunky-sm lg:flex"
          title={labels.localTitle}
        >
          <span className="h-2.5 w-2.5 rounded-full border-2 border-ink" aria-hidden="true" />
          {labels.local}
        </span>
        <AiButton />
      </div>
    </div>
  );
}
