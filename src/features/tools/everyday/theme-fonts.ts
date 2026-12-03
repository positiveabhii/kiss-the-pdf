import { FALLBACKS, FONT_BY_SLUG } from "@/features/tools/fonts/catalog";
import { previewFamily } from "@/features/tools/fonts/font-loader";

/** CSS font-family for a bundled library font (loaded with loadFamily), with its category fallback. */
export const familyFor = (slug: string) => {
  const f = FONT_BY_SLUG.get(slug);
  return f ? `${previewFamily(f)}, ${FALLBACKS[f.cat]}` : FALLBACKS.sans;
};
