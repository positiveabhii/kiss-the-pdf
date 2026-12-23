"use client";

import NextLink from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, Languages } from "lucide-react";
import { LOCALES, LOCALE_INFO, localizePath } from "@/i18n/locales";
import { useLocale, usePagePath, useT } from "@/i18n/client";
import { cn } from "@/lib/utils";

/** Language picker: the same page in each language (same slug, language prefix). */
export function LanguageMenu({ className, align = "right" }: { className?: string; align?: "left" | "right" }) {
  const locale = useLocale();
  const path = usePagePath();
  const t = useT();
  const [open, setOpen] = useState(false);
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

  return (
    <div ref={root} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={t("Language: {name}", { name: LOCALE_INFO[locale].native })}
        title={t("Change language")}
        className="flex h-9 items-center gap-1.5 rounded-lg border-2 border-ink bg-white px-2 font-mono text-[12px] font-bold uppercase tracking-wider text-ink hover:bg-cream"
      >
        <Languages size={15} aria-hidden="true" />
        <span>{locale}</span>
      </button>
      {open && (
        <div
          className={cn(
            "absolute top-full z-40 mt-2 w-56 overflow-hidden rounded-xl border-2 border-ink bg-white shadow-chunky",
            align === "right" ? "end-0" : "start-0",
          )}
        >
          <ul className="max-h-[70dvh] overflow-y-auto p-1.5">
            {LOCALES.map((l) => (
              <li key={l}>
                <NextLink
                  href={localizePath(path, l)}
                  hrefLang={LOCALE_INFO[l].tag}
                  lang={LOCALE_INFO[l].tag}
                  onClick={() => setOpen(false)}
                  aria-current={l === locale ? "true" : undefined}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-sm font-semibold hover:bg-cream",
                    l === locale ? "text-ink" : "text-ink-soft",
                  )}
                >
                  <span>{LOCALE_INFO[l].native}</span>
                  {l === locale ? <Check size={14} aria-hidden="true" /> : <span className="font-mono text-[11px] uppercase text-ink-muted">{l}</span>}
                </NextLink>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
