import type { ToolCategory } from "@/types";
import { CATEGORY_STYLE } from "./category-style";

/** Every tool category, in display order. */
export const CATEGORIES = Object.keys(CATEGORY_STYLE) as ToolCategory[];

/** The categories that hold PDF tools (the PDF toolkit), in display order. Every other category is general. */
export const PDF_CATEGORIES: readonly ToolCategory[] = ["Organization", "Pages", "Convert", "Edit", "Security", "Forms", "Enhancement", "Reading"];

export function isPdfCategory(category: string): boolean {
  return (PDF_CATEGORIES as readonly string[]).includes(category);
}

/** URL slug of a category ("Organization" → "organization"); matches the keys of CATEGORY_DETAILS. */
export function categorySlug(category: string): string {
  return category.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

/** The category's own page, listing all of its tools. */
export function categoryHref(category: string): string {
  return `/tools/${categorySlug(category)}`;
}

export function categoryFromSlug(slug: string): ToolCategory | undefined {
  return CATEGORIES.find((c) => categorySlug(c) === slug);
}
