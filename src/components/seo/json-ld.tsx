import { breadcrumbJsonLd, type Crumb } from "@/lib/seo";
import { getLocale, getT } from "@/i18n/server";
import { localizePath } from "@/i18n/locales";

/** Emits a JSON-LD block. `<` is escaped so page copy can never close the script tag. */
export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

/**
 * BreadcrumbList for the trail below Home, ending at the current page.
 * Names are shown as given (callers translate them); paths get the page's language prefix.
 */
export async function BreadcrumbJsonLd({ trail }: { trail: Crumb[] }) {
  const locale = await getLocale();
  const t = await getT(locale);
  const home = { name: t("Home"), path: localizePath("/", locale) };
  return <JsonLd data={breadcrumbJsonLd(trail.map((c) => ({ ...c, path: localizePath(c.path, locale) })), home)} />;
}
