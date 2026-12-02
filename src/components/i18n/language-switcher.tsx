"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { Check, Languages, X } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { DEFAULT_LOCALE, DEFAULT_LOCALE_LABEL, getLocale, isTranslatedPath, localizePath, LOCALES, splitLocale } from "@/i18n/locales";
import { cn } from "@/lib/utils";

const COOKIE = "kp-locale";
const DISMISSED_KEY = "kp-locale-suggestion-dismissed";

/** Remembers the language the visitor picked. Never used to redirect: only to offer it again. */
function rememberLocale(code: string) {
  document.cookie = `${COOKIE}=${code}; path=/; max-age=31536000; samesite=lax`;
}

function storedLocale(): string | undefined {
  return document.cookie.match(new RegExp(`(?:^|; )${COOKIE}=([^;]+)`))?.[1];
}

/** The same page in every language (or that language's home when this page has no translation). */
function useLanguageLinks() {
  const { locale } = useI18n();
  const pathname = usePathname();
  // Behind the rewrite the server sees /i18n/hi/…, the browser /hi/…; both give the same English path.
  const path = locale === DEFAULT_LOCALE ? pathname : splitLocale(pathname).path;
  const translated = isTranslatedPath(path);
  return {
    locale,
    translated,
    links: [
      { code: DEFAULT_LOCALE, htmlLang: DEFAULT_LOCALE, label: DEFAULT_LOCALE_LABEL, href: path },
      ...LOCALES.map((l) => ({ code: l.code, htmlLang: l.htmlLang, label: l.label, href: translated ? localizePath(l.code, path) : `/${l.code}` })),
    ],
  };
}

/** Language menu for the top bars. `compact` shows only the icon. */
export function LanguageSwitcher({ compact = false, className }: { compact?: boolean; className?: string }) {
  const { t } = useI18n();
  const { locale, links } = useLanguageLinks();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const current = links.find((l) => l.code === locale) ?? links[0];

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
    <div ref={root} className={cn("relative shrink-0", className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${t("lang.label")}: ${current.label}`}
        title={t("lang.label")}
        className={cn("kp-tile h-9 gap-1.5 bg-white text-[12px] font-bold text-ink", compact ? "w-9" : "w-9 sm:w-auto sm:px-2.5")}
      >
        <Languages size={16} aria-hidden="true" />
        {!compact && <span className="hidden sm:inline">{current.label}</span>}
      </button>
      {open && (
        <ul role="menu" className="absolute right-0 top-full z-40 mt-2 w-44 overflow-hidden rounded-xl border-2 border-ink bg-white p-1.5 shadow-chunky">
          {links.map((l) => (
            <li key={l.code} role="none">
              <Link
                role="menuitem"
                href={l.href}
                hrefLang={l.htmlLang}
                lang={l.htmlLang}
                aria-current={l.code === locale ? "true" : undefined}
                onClick={() => {
                  rememberLocale(l.code);
                  setOpen(false);
                }}
                className={cn(
                  "flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-sm font-semibold",
                  l.code === locale ? "bg-butter-soft text-ink" : "text-ink-soft hover:bg-cream hover:text-ink"
                )}
              >
                {l.label}
                {l.code === locale && <Check size={14} aria-hidden="true" />}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const noSubscribe = () => () => {};

/** The language to offer on an English page: the one picked before, else the browser's, if we have it. */
function preferredLocale(): string {
  try {
    if (window.localStorage.getItem(DISMISSED_KEY)) return "";
    const stored = storedLocale();
    if (stored) return getLocale(stored) ? stored : "";
    for (const tag of navigator.languages ?? []) {
      const base = tag.toLowerCase().split("-")[0];
      if (base === DEFAULT_LOCALE) return "";
      if (getLocale(base)) return base;
    }
  } catch {
    /* storage blocked: no suggestion */
  }
  return "";
}

/**
 * A dismissible "this page is available in …" note on English pages that have
 * a translation. English URLs are never redirected by language: that would
 * hide them from search engines and from people who want English.
 */
export function LanguageSuggestion() {
  const { t } = useI18n();
  const { translated, locale, links } = useLanguageLinks();
  const preferred = useSyncExternalStore(noSubscribe, preferredLocale, () => "");
  const [dismissed, setDismissed] = useState(false);
  const target = links.find((l) => l.code === preferred);
  if (locale !== DEFAULT_LOCALE || !translated || !target || dismissed) return null;

  const dismiss = () => {
    try {
      window.localStorage.setItem(DISMISSED_KEY, "1");
    } catch {
      /* storage blocked */
    }
    setDismissed(true);
  };

  return (
    <div role="status" className="fixed bottom-4 right-4 z-40 flex max-w-[calc(100vw-2rem)] items-center gap-3 rounded-xl border-2 border-ink bg-white py-2 pl-3.5 pr-2 text-sm font-semibold text-ink shadow-chunky">
      <Languages size={16} className="shrink-0" aria-hidden="true" />
      <span className="min-w-0">
        {t("lang.available", { language: target.label })}{" "}
        <Link href={target.href} hrefLang={target.htmlLang} onClick={() => rememberLocale(target.code)} className="whitespace-nowrap underline decoration-2 underline-offset-4 hover:text-violet">
          {t("lang.view", { language: target.label })}
        </Link>
      </span>
      <button type="button" onClick={dismiss} aria-label={t("lang.dismiss")} className="rounded-lg p-1 text-ink hover:bg-cream">
        <X size={15} />
      </button>
    </div>
  );
}
