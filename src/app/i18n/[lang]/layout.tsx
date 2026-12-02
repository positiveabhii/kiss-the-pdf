import { notFound } from "next/navigation";
import { Noto_Sans_Devanagari } from "next/font/google";
import { AppShell } from "@/components/layout/app-shell";
import { I18nProvider } from "@/i18n/client";
import { LOCALES } from "@/i18n/locales";
import { loadLocale } from "@/i18n/server";
import "../i18n.css";

// Devanagari fallback for Hindi. Not preloaded: the browser only fetches it on
// pages that actually contain Devanagari text, so Portuguese never pays for it.
const devanagari = Noto_Sans_Devanagari({ subsets: ["devanagari"], variable: "--font-deva", display: "swap", preload: false });

// Only the registered locales exist; anything else under this segment is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((l) => ({ lang: l.code }));
}

/**
 * Localized pages: the same app shell as English, with the locale's strings
 * provided to client components. <html lang> is set by HtmlRoot in the root
 * layout, which reads this route segment.
 */
export default async function LocaleLayout({ children, params }: LayoutProps<"/i18n/[lang]">) {
  const { lang } = await params;
  const bundle = await loadLocale(lang);
  if (!bundle) notFound();

  return (
    <I18nProvider locale={lang} messages={bundle.pack.messages} toolLabels={bundle.toolLabels}>
      <div className={`kp-locale-${lang} ${devanagari.variable} contents`}>
        <AppShell>{children}</AppShell>
      </div>
    </I18nProvider>
  );
}
