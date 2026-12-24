"use client";

import { useLocale, useT } from "@/i18n/client";
import { DEFAULT_LOCALE, LOCALE_INFO } from "@/i18n/locales";
import { formatDate } from "@/lib/format-date";
import { GST_RATES_CHECKED, GST_SOURCES, gstRatesAsOf, gstRatesCheckedLabel } from "./gst-rates";

const LINKS = [GST_SOURCES.rates, GST_SOURCES.bricks, GST_SOURCES.tobacco] as const;

/** "GST rates as of <date>" line with links to the official notifications. */
export function GstRatesSource() {
  const t = useT();
  const locale = useLocale();
  const date = locale === DEFAULT_LOCALE ? gstRatesCheckedLabel() : formatDate(GST_RATES_CHECKED, LOCALE_INFO[locale].tag);
  return (
    <p className="text-[11px] leading-relaxed text-ink-muted">
      {gstRatesAsOf(t, date)} {t("Sources:")}{" "}
      {LINKS.map((s, i) => (
        <span key={s.url}>
          {i > 0 && "; "}
          <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-ink">
            {s.label}
          </a>
        </span>
      ))}
      .
    </p>
  );
}
