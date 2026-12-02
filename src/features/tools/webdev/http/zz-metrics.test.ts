import { it } from "vitest";
import { httpDefinitions, httpVariants } from "./definitions";
it("m", () => {
  const pages = [...httpDefinitions.map((d) => ({ id: d.id, ...d })), ...httpVariants.map((v) => ({ id: v.slug, ...v.definition }))];
  for (const p of pages) console.log(p.id, "T", p.seoTitle.length, "D", p.seoDescription.length, "K", p.keywords!.length, "I", p.introParagraph!.trim().split(/\s+/).length, "F", p.faqs!.length);
});
