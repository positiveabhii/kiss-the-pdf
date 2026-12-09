import { CATEGORY_LABELS, FONTS, type FontCategory, type FontFamily } from "./catalog";
import { premiumLookalikes } from "./premium";

export type CatFilter = "all" | FontCategory | "indian";
export type Sort = "popular" | "name" | "newest" | "weights";
export type WeightFilter = "any" | "variable" | "multi" | "single";

export const INDIAN = new Set(["devanagari", "tamil", "bengali", "gujarati"]);

/** Lower-case haystack for search: name, designer, style, category and the paid fonts it resembles. */
const HAYSTACK = new Map(
  FONTS.map((f) => [
    f.slug,
    [f.family, f.designer, f.style, CATEGORY_LABELS[f.cat], ...f.subsets, ...premiumLookalikes(f.slug).map((p) => p.premium.name)].join(" ").toLowerCase(),
  ])
);

export function filterFonts(
  fonts: FontFamily[],
  o: { q: string; cat: CatFilter; script: string; weights: WeightFilter; popularOnly: boolean; italicOnly: boolean; sort: Sort }
): FontFamily[] {
  const q = o.q.trim().toLowerCase();
  const list = fonts.filter((f) => {
    if (o.cat === "indian" ? !f.subsets.some((s) => INDIAN.has(s)) : o.cat !== "all" && f.cat !== o.cat) return false;
    if (o.script !== "any" && !f.subsets.includes(o.script)) return false;
    if (o.weights === "variable" && !f.variable) return false;
    if (o.weights === "multi" && f.weights.length < 4) return false;
    if (o.weights === "single" && f.weights.length !== 1) return false;
    if (o.popularOnly && !f.pop) return false;
    if (o.italicOnly && !f.italic) return false;
    return !q || q.split(/\s+/).every((w) => HAYSTACK.get(f.slug)!.includes(w));
  });
  const byName = (a: FontFamily, b: FontFamily) => a.family.localeCompare(b.family);
  const sorters: Record<Sort, (a: FontFamily, b: FontFamily) => number> = {
    popular: (a, b) => (a.pop ?? 999) - (b.pop ?? 999) || byName(a, b),
    name: byName,
    newest: (a, b) => b.dateAdded.localeCompare(a.dateAdded) || byName(a, b),
    weights: (a, b) => b.weights.length - a.weights.length || byName(a, b),
  };
  return list.sort(sorters[o.sort]);
}

