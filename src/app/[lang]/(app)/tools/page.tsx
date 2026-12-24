import Link from "@/i18n/link";
import { siteConfig } from "@/config/site";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";
import { tools } from "@/config/tools";
import { CATEGORIES, categoryHref } from "@/config/categories";
import { categoryName } from "@/config/category-copy";
import { toolVariants } from "@/config/tool-variants";
import { casePath, useCases } from "@/content/use-cases";
import { PAGE_SEO } from "@/config/seo/pages";
import { jsonLd as toJsonLd } from "@/lib/json-ld";
import { publisherRef } from "@/lib/schema";
import { ToolDirectory } from "./tool-directory";
import { buildToolSearchData } from "@/config/tool-index";
import { NEW_TAB } from "@/lib/new-tab";

import { localizedMetadata } from "@/i18n/page-meta";
import { getLocale, getT } from "@/i18n/server";
import { I18nExtend } from "@/i18n/client";
import { pageCatalog } from "@/i18n/scoped";
import { localizePath } from "@/i18n/locales";
import { loadToolTranslations } from "@/i18n/tool-content";

export function generateMetadata() {
  return localizedMetadata({ ...PAGE_SEO.tools, path: "/tools" });
}

/** /tools: the searchable directory (client) plus SSR links to every category hub, exam page and preset so all pages stay <= 2 clicks from /. */
export default async function AllToolsPage() {
  const locale = await getLocale();
  const t = await getT(locale);
  const trs = await loadToolTranslations(locale);
  const byToolId = new Map(tools.map((t) => [t.id, t]));
  const presetGroups = CATEGORIES.map((category) => ({
    category,
    presets: toolVariants.filter((v) => byToolId.get(v.baseToolId)?.category === category),
  })).filter((g) => g.presets.length > 0);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: t("All free tools"),
    url: `${siteConfig.url}${localizePath("/tools", locale)}`,
    publisher: publisherRef(),
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: tools.length,
      itemListElement: tools.map((tool, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: trs[tool.id]?.name || tool.name,
        url: `${siteConfig.url}${localizePath(tool.href, locale)}`,
      })),
    },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(jsonLd) }} />
      <BreadcrumbJsonLd trail={[{ name: t("All tools"), path: "/tools" }]} />
      <I18nExtend catalog={await pageCatalog(locale, "[lang]/(app)/tools/tool-directory")}>
        <ToolDirectory searchData={await buildToolSearchData(locale)} />
      </I18nExtend>

      <section aria-labelledby="directory-index" className="mx-auto mt-12 w-full max-w-6xl space-y-8 border-t-2 border-ink pt-10">
        <div>
          <h2 id="directory-index" className="font-display text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl">
            {t("Browse by Category, Exam Rules & Presets")}
          </h2>
          <p className="mt-1 text-sm text-ink-soft">
            {t("Direct links to all {hubs} category hubs, {cases} exam and ID upload presets, and {presets} ready-made tool shortcuts.", {
              hubs: CATEGORIES.length,
              cases: useCases.length,
              presets: toolVariants.length,
            })}
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="font-display text-lg font-extrabold text-ink">{t("Category Hubs")}</h3>
          <ul className="flex flex-wrap gap-2">
            {CATEGORIES.map((category) => (
              <li key={category}>
                <Link href={categoryHref(category)} className="inline-block rounded-full border-2 border-ink bg-white px-3 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
                  {t(categoryName(category))}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="font-display text-lg font-extrabold text-ink">
            <Link href={casePath()} className="underline decoration-2 decoration-ink/30 underline-offset-4 hover:decoration-violet">
              {t("Government Exam & ID PDF Presets")}
            </Link>
          </h3>
          <ul className="flex flex-wrap gap-2">
            {useCases.map((u) => (
              <li key={u.slug}>
                <Link href={casePath(u.slug)} className="inline-block rounded-full border-2 border-ink bg-sky-soft px-3 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
                  {u.copy.h1}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-5">
          {presetGroups.map(({ category, presets }) => (
            <div key={category} className="space-y-2">
              <h3 className="font-display text-base font-extrabold text-ink">
                {t("{category} Presets ({count})", { category: t(categoryName(category)), count: presets.length })}
              </h3>
              <ul className="flex flex-wrap gap-1.5">
                {presets.map((v) => (
                  <li key={v.slug}>
                    <Link href={`/${v.slug}`} {...NEW_TAB} className="inline-block rounded-full border border-ink/40 bg-cream px-2.5 py-0.5 text-xs font-semibold text-ink hover:border-ink hover:bg-butter-soft">
                      {v.definition.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
