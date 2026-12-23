import type { ToolCategory } from "@/types";
import { tools } from "./tools";
import { toolVariants } from "./tool-variants";
import { PROMPTS } from "@/features/tools/prompts/prompt-library-data";
import type { Locale } from "@/i18n/locales";
import { loadToolTranslations } from "@/i18n/tool-content";

/**
 * The few fields client components need about every tool (sidebar, search,
 * recent/favorites, the all-tools page). Built on the server and handed to the
 * client through ToolIndexProvider, so the full definitions — hundreds of KB of
 * SEO copy for 400+ tools and their variants — never ship in client JS.
 *
 * Client components must use `useToolIndex()` (and only `import type` from this file) instead of importing
 * `@/config/tools` or `@/config/tool-variants`.
 */
export type ToolIndexEntry = {
  id: string;
  name: string;
  category: ToolCategory;
  href: string;
  icon: string;
};

/**
 * Each tool's description and a few search phrases, keyed by tool id. Too
 * heavy to inline in every page, so search fetches it from /tool-search.json
 * on first use; the /tools page gets it as a prop.
 */
export type ToolSearchData = Record<string, { description: string; keywords?: string[] }>;

export type ToolIndex = {
  tools: ToolIndexEntry[];
  /** Paths of preset variant pages ("/json-minifier"), which also render the tool chrome. */
  variantPaths: string[];
  /** The Claude prompt library's prompts (titles only), listed under the Prompts category in the sidebar. */
  prompts: { id: string; title: string }[];
};

const cached = new Map<Locale, ToolIndex>();

/** The index with tool names in the page's language (English where a name is not translated). */
export async function buildToolIndex(locale: Locale = "en"): Promise<ToolIndex> {
  const hit = cached.get(locale);
  if (hit) return hit;
  const tr = await loadToolTranslations(locale);
  const index: ToolIndex = {
    tools: tools.map((t) => ({
      id: t.id,
      name: tr[t.id]?.name || t.name,
      category: t.category,
      href: t.href,
      icon: t.icon,
    })),
    variantPaths: toolVariants.map((v) => `/${v.slug}`),
    prompts: PROMPTS.map((p) => ({ id: p.id, title: p.title })),
  };
  cached.set(locale, index);
  return index;
}

const cachedSearch = new Map<Locale, ToolSearchData>();

/** For other languages the description is translated and the translated search phrases come first; English phrases stay so either language finds a tool. */
export async function buildToolSearchData(locale: Locale = "en"): Promise<ToolSearchData> {
  const hit = cachedSearch.get(locale);
  if (hit) return hit;
  const tr = await loadToolTranslations(locale);
  const data: ToolSearchData = Object.fromEntries(
    tools.map((t) => {
      const local = tr[t.id];
      // The index shows translated names, so the English name is kept as a phrase too.
      const keywords = [
        ...(locale === "en" ? [] : [t.name]),
        ...(local?.keywords ?? []).slice(0, 4),
        ...(t.keywords ?? []).slice(0, 6),
      ];
      return [t.id, { description: local?.description || t.description, ...(keywords.length ? { keywords } : {}) }];
    })
  );
  cachedSearch.set(locale, data);
  return data;
}
