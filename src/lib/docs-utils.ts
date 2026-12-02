import { CATEGORY_DETAILS, DOCS_NAV_GROUPS } from "@/config/docs";
import type { ToolIndexEntry } from "@/config/tool-index";

export interface SearchResultItem {
  type: "doc" | "tool" | "category";
  title: string;
  category?: string;
  excerpt: string;
  href: string;
  icon?: string;
  status?: string;
}

export interface TocItem {
  id: string;
  title: string;
  level: number;
}

export function slugifyCategory(categoryName: string): string {
  return categoryName.toLowerCase().trim().replace(/\s+/g, "-");
}

export function findCategoryBySlug(slug: string) {
  const normalized = slug.toLowerCase().trim();
  return Object.values(CATEGORY_DETAILS).find(
    (cat) => cat.slug === normalized || cat.name.toLowerCase() === normalized
  );
}

/**
 * Searches the docs pages and the tool list. Runs in the docs search modal (a
 * client component), so the tools come from `useToolIndex()` rather than
 * `@/config/tools`, which would ship every tool's SEO copy to the browser.
 */
export function getDocSearchResults(query: string, tools: readonly ToolIndexEntry[]): SearchResultItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const results: SearchResultItem[] = [];

  // Search static documentation pages
  DOCS_NAV_GROUPS.forEach((group) => {
    group.items.forEach((item) => {
      if (
        item.title.toLowerCase().includes(q) ||
        (item.description && item.description.toLowerCase().includes(q))
      ) {
        results.push({
          type: item.isCategory ? "category" : "doc",
          title: item.title,
          category: group.groupName,
          excerpt: item.description || `Documentation guide for ${item.title}`,
          href: item.href,
        });
      }
    });
  });

  // Search tools
  tools.forEach((tool) => {
    const keywords = tool.keywords || [];
    if (
      tool.name.toLowerCase().includes(q) ||
      tool.description.toLowerCase().includes(q) ||
      tool.category.toLowerCase().includes(q) ||
      keywords.some((k) => k.toLowerCase().includes(q))
    ) {
      results.push({
        type: "tool",
        title: tool.name,
        category: tool.category,
        excerpt: tool.description,
        href: `/docs/tools/${tool.id}`,
        icon: tool.icon,
      });
    }
  });

  // Remove duplicates by href
  const seen = new Set<string>();
  return results.filter((item) => {
    if (seen.has(item.href)) return false;
    seen.add(item.href);
    return true;
  });
}
