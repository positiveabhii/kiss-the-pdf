import { describe, expect, it } from "vitest";
import { FONT_BY_SLUG, FONTS } from "./catalog";
import { fontFaceCss, fontStack, kb, quoteFamily, readmeText } from "./font-css";
import { headingFirst, suggestBodies } from "./pairing";
import { filterFonts } from "./search";

const get = (s: string) => FONT_BY_SLUG.get(s)!;

describe("font CSS", () => {
  it("quotes family names and adds fallbacks", () => {
    expect(quoteFamily("Inter")).toBe("Inter");
    expect(quoteFamily("Playfair Display")).toBe('"Playfair Display"');
    expect(fontStack(get("jetbrains-mono"))).toMatch(/^"JetBrains Mono", ui-monospace.*monospace$/);
    expect(fontStack(get("lora"))).toMatch(/serif$/);
  });

  it("writes one @font-face per web font, pointing at the ZIP's webfonts folder", () => {
    const f = get("playfair-display");
    const css = fontFaceCss(f);
    expect(css.match(/@font-face/g)!.length).toBe(f.preview.length);
    expect(css).toContain('font-family: "Playfair Display";');
    expect(css).toContain("font-weight: 400 900;");
    expect(css).toContain("font-style: italic;");
    expect(css).toMatch(/src: url\("webfonts\/playfair-display-latin-normal-400-900\.woff2"\) format\("woff2"\);/);
    expect(css).toContain("unicode-range: U+0000-00FF");
    expect(css).not.toMatch(/googleapis|gstatic/);
  });

  it("writes a README that names the licence and every TTF", () => {
    const f = get("roboto-slab");
    const txt = readmeText(f);
    expect(txt).toContain("Apache License");
    for (const t of f.ttf) expect(txt).toContain(`static/${t.file}`);
    expect(readmeText(get("inter"))).toContain("Reserved Font Name");
  });

  it("formats sizes", () => {
    expect(kb(500)).toBe("1 KB");
    expect(kb(123_456)).toBe("121 KB");
    expect(kb(3 * 1048576)).toBe("3.0 MB");
  });
});

describe("pairing rules", () => {
  it("puts the more expressive face first", () => {
    expect(headingFirst(get("lato"), get("playfair-display")).map((f) => f.slug)).toEqual(["playfair-display", "lato"]);
    expect(headingFirst(get("bebas-neue"), get("inter"))[0].slug).toBe("bebas-neue");
  });

  it("suggests readable bodies with contrast", () => {
    const s = suggestBodies(get("playfair-display"));
    expect(s.length).toBe(6);
    for (const x of s) expect(["display", "handwriting"]).not.toContain(x.body.cat);
    expect(s[0].body.cat).toBe("sans");
    expect(s.map((x) => x.body.slug)).toContain("lato");
    expect(s.every((x, i) => i === 0 || s[i - 1].score >= x.score)).toBe(true);
  });

  it("keeps Indian-script headings with bodies that cover the script", () => {
    for (const x of suggestBodies(get("rozha-one"))) expect(x.body.subsets).toContain("devanagari");
    for (const x of suggestBodies(get("noto-sans-tamil"))) expect(x.body.subsets).toContain("tamil");
  });
});

describe("library search", () => {
  const base = { q: "", cat: "all" as const, script: "any", weights: "any" as const, popularOnly: false, italicOnly: false, sort: "popular" as const };

  it("finds families by name, designer and the paid font they resemble", () => {
    expect(filterFonts(FONTS, { ...base, q: "montserrat" })[0].slug).toBe("montserrat");
    expect(filterFonts(FONTS, { ...base, q: "ulanovsky" }).map((f) => f.slug)).toContain("montserrat");
    expect(filterFonts(FONTS, { ...base, q: "gotham" }).length).toBeGreaterThanOrEqual(2);
  });

  it("filters by category, script and weights", () => {
    expect(filterFonts(FONTS, { ...base, cat: "mono" }).every((f) => f.cat === "mono")).toBe(true);
    expect(filterFonts(FONTS, { ...base, cat: "indian" }).every((f) => f.subsets.some((s) => ["devanagari", "tamil", "bengali", "gujarati"].includes(s)))).toBe(true);
    expect(filterFonts(FONTS, { ...base, script: "tamil" }).map((f) => f.slug)).toContain("noto-sans-tamil");
    expect(filterFonts(FONTS, { ...base, weights: "single" }).every((f) => f.weights.length === 1)).toBe(true);
    expect(filterFonts(FONTS, { ...base, q: "zzzz-nothing" })).toEqual([]);
  });

  it("sorts by popularity, name and date", () => {
    expect(filterFonts(FONTS, base)[0].slug).toBe("roboto");
    const az = filterFonts(FONTS, { ...base, sort: "name" });
    expect(az[0].family.localeCompare(az[1].family)).toBeLessThan(0);
    const newest = filterFonts(FONTS, { ...base, sort: "newest" });
    expect(newest[0].dateAdded >= newest[newest.length - 1].dateAdded).toBe(true);
  });
});
