import type { BlogBlock, BlogCategory, BlogPost } from "./types";
import { openSourcePosts } from "./open-source";
import { comparisonsPosts } from "./comparisons";
import { howToPosts } from "./how-to";
import { explainersPosts } from "./explainers";
import { businessPosts } from "./business";
import { fontsDesignPosts } from "./fonts-design";
import { developerDataPosts } from "./developer-data";
import { everydayPosts } from "./everyday";
import { privacySecurityPosts } from "./privacy-security";

export type { BlogBlock, BlogCategory, BlogPost, BlogSection } from "./types";
export { BLOG_CATEGORIES } from "./types";

/** Newest first; ties keep authoring order. */
export const posts: BlogPost[] = [
  ...openSourcePosts,
  ...comparisonsPosts,
  ...howToPosts,
  ...explainersPosts,
  ...businessPosts,
  ...fontsDesignPosts,
  ...developerDataPosts,
  ...everydayPosts,
  ...privacySecurityPosts,
]
  .map((p, i) => ({ p, i }))
  .sort((a, b) => (b.p.updated ?? b.p.published).localeCompare(a.p.updated ?? a.p.published) || a.i - b.i)
  .map(({ p }) => p);

const bySlug = new Map(posts.map((p) => [p.slug, p]));

export function getPost(slug: string): BlogPost | undefined {
  return bySlug.get(slug);
}

/** Display names for tag slugs. Tags not listed fall back to title case. */
const TAG_LABELS: Record<string, string> = {
  "open-source": "Open Source",
  "pdf-editor": "PDF Editor",
  "free-tools": "Free Tools",
  "e-signature": "E-Signature",
  "pdf-basics": "PDF Basics",
  "self-hosting": "Self-Hosting",
  ai: "AI",
  mac: "Mac",
  gst: "GST",
  csv: "CSV",
  json: "JSON",
  css: "CSS",
  "qr-codes": "QR Codes",
};

export function tagLabel(tag: string): string {
  return TAG_LABELS[tag] ?? tag.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

/** Tags with their post counts, most used first. */
export function allTags(): { tag: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const p of posts) for (const t of p.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts].map(([tag, count]) => ({ tag, count })).sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

/**
 * A tag page is indexed (and linked) only once it lists enough posts to be a
 * useful hub. Thinner tag pages stay reachable but are noindex and unlinked,
 * so crawlers don't spend time on near-duplicate list pages.
 */
export const MIN_TAG_POSTS = 3;

export function isIndexableTag(tag: string): boolean {
  return postsWithTag(tag).length >= MIN_TAG_POSTS;
}

export function postsWithTag(tag: string): BlogPost[] {
  return posts.filter((p) => p.tags.includes(tag));
}

function blockText(b: BlogBlock): string[] {
  switch (b.type) {
    case "steps":
      return b.items.flatMap((i) => [i.title, i.text]);
    case "list":
      return b.items;
    case "table":
      return [...b.headers, ...b.rows.flat()];
    case "proscons":
      return [b.title, ...b.pros, ...b.cons];
    default:
      return [b.text];
  }
}

/** Rough reading time at ~220 words per minute. */
export function readingMinutes(post: BlogPost): number {
  const text = [
    post.summary,
    ...post.sections.flatMap((s) => s.blocks.flatMap(blockText)),
    ...post.faqs.flatMap((f) => [f.question, f.answer]),
  ].join(" ");
  return Math.max(3, Math.round(text.split(/\s+/).length / 220));
}

/**
 * Visual identity per blog category, shared by cards, the post header and the
 * generated cover image. Pastels from the site palette (see globals.css):
 * `hex` for the cover image, `band`/`soft` as Tailwind background classes.
 */
export const CATEGORY_STYLE: Record<BlogCategory, { hex: string; softHex: string; band: string; soft: string; glyph: string }> = {
  "Tools & Privacy": { hex: "#9BEBC2", softHex: "#DDF8EA", band: "bg-mint", soft: "bg-mint-soft", glyph: "0 B" },
  Comparisons: { hex: "#C8BCFF", softHex: "#EDE8FF", band: "bg-lilac", soft: "bg-lilac-soft", glyph: "A vs B" },
  "How-To": { hex: "#FFD45C", softHex: "#FFF1C2", band: "bg-butter", soft: "bg-butter-soft", glyph: "1 · 2 · 3" },
  Explainers: { hex: "#A9C8FF", softHex: "#E3EDFF", band: "bg-sky", soft: "bg-sky-soft", glyph: "¶" },
};
