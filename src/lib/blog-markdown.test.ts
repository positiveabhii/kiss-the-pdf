import { describe, expect, it } from "vitest";
import { posts } from "@/content/blog";
import { postToMarkdown } from "./blog-markdown";
import type { BlogPost } from "@/content/blog/types";

const SITE = "https://www.kissthepdf.space";
const opts = { siteUrl: SITE, siteName: "KissThePDF" };

const sample: BlogPost = {
  slug: "sample",
  category: "How-To",
  title: "Sample post",
  seoTitle: "Sample",
  description: "d",
  summary: "Use [Merge PDF](/merge-pdf) for **this**.",
  coverLine: "Cover",
  tags: ["pdf"],
  keywords: [],
  published: "2026-01-01",
  sections: [
    {
      heading: "Section one",
      blocks: [
        { type: "p", text: "See [the FAQ](#faq) and [MDN](https://developer.mozilla.org)." },
        { type: "h3", text: "Sub" },
        { type: "list", items: ["a", "b"] },
        { type: "steps", items: [{ title: "Open", text: "Open it." }] },
        { type: "tip", text: "Be careful." },
        { type: "table", headers: ["Tool", "Price"], rows: [["A | B", "Free"]] },
        { type: "proscons", title: "Thing", pros: ["fast"], cons: ["none"] },
      ],
    },
  ],
  faqs: [{ question: "Is it free?", answer: "Yes, see [pricing](/tools)." }],
  relatedTools: [],
  relatedPosts: [],
};

describe("postToMarkdown", () => {
  const md = postToMarkdown(sample, { ...opts, tools: [{ name: "Merge PDF", href: "/merge-pdf" }] });

  it("links back to the original and the cover", () => {
    expect(md.startsWith("# Sample post\n")).toBe(true);
    expect(md).toContain(`*Originally published at [KissThePDF](${SITE}/blog/sample).*`);
    expect(md).toContain(`(${SITE}/blog/sample/cover.png)`);
  });

  it("makes every link absolute and keeps external ones", () => {
    expect(md).toContain(`[Merge PDF](${SITE}/merge-pdf)`);
    expect(md).toContain(`[the FAQ](${SITE}/blog/sample#faq)`);
    expect(md).toContain("[MDN](https://developer.mozilla.org)");
    expect(md).toContain(`[pricing](${SITE}/tools)`);
    expect(md).not.toMatch(/\]\(\//);
  });

  it("renders every block type", () => {
    expect(md).toContain("## Section one");
    expect(md).toContain("### Sub");
    expect(md).toContain("- a\n- b");
    expect(md).toContain("1. **Open**: Open it.");
    expect(md).toContain("> **Tip:** Be careful.");
    expect(md).toContain("| Tool | Price |\n| --- | --- |\n| A \\| B | Free |");
    expect(md).toContain("**Thing**\n\nPros:\n- fast\n\nCons:\n- none");
    expect(md).toContain("### Is it free?");
    expect(md).toContain(`- [Merge PDF](${SITE}/merge-pdf)`);
  });

  it.each(posts.map((p) => [p.slug, p] as const))("converts %s with no relative links left", (_slug, post) => {
    const out = postToMarkdown(post, opts);
    expect(out).toContain(`# ${post.title}`);
    expect(out).not.toMatch(/\]\(\//);
    for (const s of post.sections) expect(out).toContain(`## ${s.heading.split("](")[0]}`);
  });
});
