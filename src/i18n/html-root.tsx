"use client";

import { useSelectedLayoutSegments } from "next/navigation";
import { DEFAULT_LOCALE, getLocale, INTERNAL_PREFIX } from "./locales";

/**
 * The <html> element with the right `lang`.
 *
 * There is one root layout for the whole site, and a root layout cannot see
 * which page is below it. The route segments can: localized pages live under
 * `i18n/<code>/…`, everything else is English. Reading them here keeps the
 * value correct in the prerendered HTML and across client-side navigation.
 */
export function HtmlRoot({ children, ...rest }: React.HTMLAttributes<HTMLHtmlElement>) {
  const [first, second] = useSelectedLayoutSegments();
  const lang = (first === INTERNAL_PREFIX.slice(1) && getLocale(second)?.htmlLang) || DEFAULT_LOCALE;
  return (
    <html {...rest} lang={lang}>
      {children}
    </html>
  );
}
