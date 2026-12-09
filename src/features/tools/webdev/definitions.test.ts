import { describe, expect, it } from "vitest";
import * as Lucide from "lucide-react";
import { tools } from "@/config/tools";
import { toolVariants } from "@/config/tool-variants";
import { developerWebTools } from "@/config/toolsets/developer-web";
import { developerWebVariants } from "@/config/toolsets/developer-web.variants";
import { webdevTools } from "./registry";

const words = (s: string) => s.trim().split(/\s+/).length;

/** Checks every webdev page against the SEO rules in kit/README.md. */
describe("webdev definitions", () => {
  const pages = [...developerWebTools, ...developerWebVariants.map((v) => ({ id: v.slug, ...v.definition }))];

  it.each(pages.map((p) => [p.id, p] as const))("%s has SEO copy within limits", (_id, p) => {
    expect(p.seoTitle.length).toBeLessThanOrEqual(48);
    expect(p.seoDescription.length).toBeGreaterThanOrEqual(110);
    expect(p.seoDescription.length).toBeLessThanOrEqual(140);
    expect(p.keywords!.length).toBeGreaterThanOrEqual(6);
    expect(p.keywords!.length).toBeLessThanOrEqual(10);
    expect(words(p.introParagraph!)).toBeGreaterThanOrEqual(130);
    expect(words(p.introParagraph!)).toBeLessThanOrEqual(200);
    expect(p.howTo!.steps.length).toBeGreaterThanOrEqual(3);
    expect(p.howTo!.steps.length).toBeLessThanOrEqual(4);
    expect(p.faqs!.length).toBeGreaterThanOrEqual(4);
    expect(p.faqs!.length).toBeLessThanOrEqual(6);
  });

  it("has a component, a valid icon and existing related tools for every tool", () => {
    const allIds = new Set(tools.map((t) => t.id));
    for (const d of developerWebTools) {
      expect(webdevTools[d.id], d.id).toBeTypeOf("function");
      expect(d.href).toBe(`/${d.id}`);
      expect(d.category).toBe("Developer");
      expect((Lucide as Record<string, unknown>)[d.icon], `${d.id} icon ${d.icon}`).toBeTruthy();
      for (const r of d.relatedTools ?? []) expect(allIds.has(r), `${d.id} → ${r}`).toBe(true);
    }
    for (const v of developerWebVariants) expect(developerWebTools.some((d) => d.id === v.baseToolId), v.slug).toBe(true);
  });

  it("uses ids that are unique across the whole site", () => {
    const ids = [...tools.map((t) => t.id), ...toolVariants.map((v) => v.slug)];
    const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
    expect(dupes).toEqual([]);
  });

  it("links FAQ answers only to existing tools", () => {
    const allIds = new Set([...tools.map((t) => t.id), ...toolVariants.map((v) => v.slug)]);
    for (const p of pages) {
      for (const f of p.faqs ?? []) {
        for (const m of f.answer.matchAll(/\]\(\/([a-z0-9-]+)\)/g)) expect(allIds.has(m[1]), `${p.id}: ${m[1]}`).toBe(true);
      }
    }
  });
});
