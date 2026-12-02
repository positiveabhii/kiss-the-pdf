import { it } from "vitest";
import * as lucide from "lucide-react";
import { tools } from "@/config/tools";
import { toolVariants } from "@/config/tool-variants";
import { developerTools } from "@/config/toolsets/developer";
import { developerVariants } from "@/config/toolsets/developer.variants";
import { developerTools as registry } from "./registry";
it("seo", () => {
  const ids = new Set(tools.map((t) => t.id));
  const vslugs = new Set((toolVariants as { slug: string }[]).map((v) => v.slug));
  const all = [...ids, ...vslugs];
  const dupes = all.filter((x, i) => all.indexOf(x) !== i);
  const out: string[] = [];
  if (dupes.length) out.push("DUPES " + dupes.join(","));
  const words = (s?: string) => (s ?? "").split(/\s+/).filter(Boolean).length;
  const check = (name: string, d: any, isVariant: boolean) => {
    const p: string[] = [];
    if (d.seoTitle.length > 48) p.push(`title ${d.seoTitle.length}`);
    if (d.seoDescription.length < 140 || d.seoDescription.length > 160) p.push(`desc ${d.seoDescription.length}`);
    const w = words(d.introParagraph);
    if (w < 130 || w > 200) p.push(`intro ${w}`);
    if (d.keywords.length < 6 || d.keywords.length > 10) p.push(`kw ${d.keywords.length}`);
    if (d.faqs.length < 4 || d.faqs.length > 6) p.push(`faqs ${d.faqs.length}`);
    for (const f of d.faqs) for (const m of f.answer.matchAll(/\]\(\/([a-z0-9-]+)\)/g)) if (!ids.has(m[1]) && !vslugs.has(m[1])) p.push(`link ${m[1]}`);
    if (!isVariant) {
      if (!(lucide as any)[d.icon]) p.push(`icon ${d.icon}`);
      for (const r of d.relatedTools ?? []) if (!ids.has(r)) p.push(`related ${r}`);
      if (!registry[d.id]) p.push("no registry");
      if (d.relatedTools.length < 3 || d.relatedTools.length > 5) p.push("related count");
    }
    if (p.length) out.push(`${name}: ${p.join("; ")}`);
  };
  for (const d of developerTools) check(d.id, d, false);
  for (const v of developerVariants) { check(v.slug, v.definition, true); if (!ids.has(v.baseToolId)) out.push(`${v.slug}: bad base`); }
  require("fs").writeFileSync("/private/tmp/claude-501/-Users-abhijain-Desktop-kiss-the-pdf/1b7a6081-54b2-4072-b4ab-bcdbad92068f/scratchpad/seo.txt", `CHECKED ${developerTools.length} ${developerVariants.length}\n${out.join("\n")}`);
});
