import type { ToolCategory } from "@/types";
import { tools } from "./tools";
import { toolVariants } from "./tool-variants";
import { PROMPTS } from "@/features/tools/prompts/prompt-library-data";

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

let cached: ToolIndex | undefined;

export function buildToolIndex(): ToolIndex {
  cached ??= {
    tools: tools.map((t) => ({
      id: t.id,
      name: t.name,
      category: t.category,
      href: t.href,
      icon: t.icon,
    })),
    variantPaths: toolVariants.map((v) => `/${v.slug}`),
    prompts: PROMPTS.map((p) => ({ id: p.id, title: p.title })),
  };
  return cached;
}

let cachedSearch: ToolSearchData | undefined;

export function buildToolSearchData(): ToolSearchData {
  cachedSearch ??= Object.fromEntries(
    tools.map((t) => [t.id, { description: t.description, ...(t.keywords?.length ? { keywords: t.keywords.slice(0, 6) } : {}) }])
  );
  return cachedSearch;
}

