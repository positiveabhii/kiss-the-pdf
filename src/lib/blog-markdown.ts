import type { BlogBlock, BlogPost } from "@/content/blog/types";

/**
 * A blog post as portable Markdown, for cross-posting (dev.to, Hashnode,
 * Medium import, etc.). Every link is absolute so it still points at
 * KissThePDF once pasted elsewhere, and the post opens with an
 * "Originally published at" line linking back to the canonical URL.
 *
 * Inline text already uses Markdown syntax ([label](href), **bold**), so only
 * the links need rewriting.
 */

/** Relative links ("/merge-pdf", "#faq") become absolute URLs on the site. */
function inline(text: string, siteUrl: string, pageUrl: string): string {
  return text.replace(/\]\(([^)\s]+)\)/g, (_m, href: string) => {
    if (href.startsWith("/")) return `](${siteUrl}${href})`;
    if (href.startsWith("#")) return `](${pageUrl}${href})`;
    return `](${href})`;
  });
}

/** Table cells cannot contain a raw pipe or a newline. */
const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/\n+/g, " ");

function block(b: BlogBlock, fix: (s: string) => string): string {
  switch (b.type) {
    case "p":
      return fix(b.text);
    case "h3":
      return `### ${fix(b.text)}`;
    case "list":
      return b.items.map((item) => `- ${fix(item)}`).join("\n");
    case "steps":
      return b.items.map((s, i) => `${i + 1}. **${fix(s.title)}**: ${fix(s.text)}`).join("\n");
    case "tip":
      return `> **Tip:** ${fix(b.text)}`;
    case "table": {
      const head = `| ${b.headers.map((h) => cell(fix(h))).join(" | ")} |`;
      const rule = `| ${b.headers.map(() => "---").join(" | ")} |`;
      const rows = b.rows.map((r) => `| ${r.map((c) => cell(fix(c))).join(" | ")} |`);
      return [...(b.caption ? [`*${fix(b.caption)}*`, ""] : []), head, rule, ...rows].join("\n");
    }
    case "proscons":
      return [
        `**${fix(b.title)}**`,
        "",
        "Pros:",
        ...b.pros.map((p) => `- ${fix(p)}`),
        "",
        "Cons:",
        ...b.cons.map((c) => `- ${fix(c)}`),
      ].join("\n");
  }
}

export function postToMarkdown(
  post: BlogPost,
  { siteUrl, siteName, tools = [] }: { siteUrl: string; siteName: string; tools?: { name: string; href: string }[] }
): string {
  const pageUrl = `${siteUrl}/blog/${post.slug}`;
  const fix = (s: string) => inline(s, siteUrl, pageUrl);
  const out: string[] = [
    `# ${post.title}`,
    "",
    `*Originally published at [${siteName}](${pageUrl}).*`,
    "",
    `![${post.title}: ${post.coverLine}](${pageUrl}/cover.png)`,
    "",
    `> ${fix(post.summary)}`,
  ];

  for (const s of post.sections) {
    out.push("", `## ${fix(s.heading)}`);
    for (const b of s.blocks) out.push("", block(b, fix));
  }

  if (post.faqs.length > 0) {
    out.push("", "## Frequently asked questions");
    for (const f of post.faqs) out.push("", `### ${fix(f.question)}`, "", fix(f.answer));
  }

  if (tools.length > 0) {
    out.push("", "## Try it free", "", "These tools run in your browser, with no upload and no sign-up:", "");
    for (const t of tools) out.push(`- [${t.name}](${siteUrl}${t.href})`);
  }

  out.push("", "---", "", `*This article first appeared on [${siteName}](${pageUrl}), free PDF tools that run entirely in your browser.*`, "");
  return out.join("\n");
}
