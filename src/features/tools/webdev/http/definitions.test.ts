import { describe, expect, it } from "vitest";
import { httpDefinitions, httpVariants } from "./definitions";
import { httpLoaders } from "./registry";

const words = (s: string) => s.trim().split(/\s+/).length;

describe("http definitions", () => {
  const pages = [
    ...httpDefinitions.map((d) => ({ id: d.id, ...d })),
    ...httpVariants.map((v) => ({ id: v.slug, ...v.definition })),
  ];

  it.each(pages.map((p) => [p.id, p] as const))("%s has SEO copy within limits", (_id, p) => {
    expect(p.seoTitle.length).toBeLessThanOrEqual(48);
    expect(p.seoDescription.length).toBeGreaterThanOrEqual(140);
    expect(p.seoDescription.length).toBeLessThanOrEqual(160);
    expect(p.keywords!.length).toBeGreaterThanOrEqual(6);
    expect(p.keywords!.length).toBeLessThanOrEqual(10);
    expect(words(p.introParagraph!)).toBeGreaterThanOrEqual(130);
    expect(words(p.introParagraph!)).toBeLessThanOrEqual(200);
    expect(p.howTo!.steps.length).toBeGreaterThanOrEqual(3);
    expect(p.howTo!.steps.length).toBeLessThanOrEqual(4);
    expect(p.faqs!.length).toBeGreaterThanOrEqual(4);
    expect(p.faqs!.length).toBeLessThanOrEqual(6);
  });

  it("registers a component for every tool and variant base", () => {
    for (const d of httpDefinitions) expect(httpLoaders[d.id], d.id).toBeTypeOf("function");
    for (const v of httpVariants) expect(httpDefinitions.some((d) => d.id === v.baseToolId)).toBe(true);
  });

  it("uses unique ids", () => {
    const ids = pages.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
