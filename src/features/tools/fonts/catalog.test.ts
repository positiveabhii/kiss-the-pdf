import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { tools } from "@/config/tools";
import { toolVariants } from "@/config/tool-variants";
import { fontsTools } from "@/config/toolsets/fonts";
import { fontsVariants } from "@/config/toolsets/fonts.variants";
import { EDITORIAL, FAMILY_COPY, FONTS, FONT_BY_SLUG } from "./catalog";
import { PREMIUM_FONTS } from "./premium-data";
import { CURATED_PAIRS } from "./pairing";
import { fontsTools as registry } from "./registry";

const LIB = join(process.cwd(), "public", "fonts", "library");
const words = (s: string) => s.trim().split(/\s+/).length;
const ALLOWED_LICENCES = ["OFL", "APACHE2", "UFL"];

describe("font library catalogue", () => {
  it("ships a large, balanced library", () => {
    expect(FONTS.length).toBeGreaterThanOrEqual(80);
    for (const cat of ["sans", "serif", "display", "handwriting", "mono"]) expect(FONTS.filter((f) => f.cat === cat).length).toBeGreaterThanOrEqual(8);
    expect(FONTS.filter((f) => f.subsets.includes("devanagari")).length).toBeGreaterThanOrEqual(6);
  });

  it("has unique slugs and families", () => {
    expect(new Set(FONTS.map((f) => f.slug)).size).toBe(FONTS.length);
    expect(new Set(FONTS.map((f) => f.family)).size).toBe(FONTS.length);
  });

  it("only contains redistributable licences, with the licence text on disk", () => {
    for (const f of FONTS) {
      expect(ALLOWED_LICENCES, f.family).toContain(f.license);
      const lic = join(LIB, f.slug, f.licenseFile);
      expect(existsSync(lic), lic).toBe(true);
      const text = readFileSync(lic, "utf8");
      if (f.license === "OFL") expect(text).toMatch(/SIL OPEN FONT LICENSE/i);
      if (f.license === "APACHE2") expect(text).toMatch(/Apache License/i);
      if (f.license === "UFL") expect(text).toMatch(/UBUNTU FONT LICENCE/i);
    }
  });

  it("has every preview WOFF2 and download TTF on disk", () => {
    for (const f of FONTS) {
      expect(f.preview.length, f.family).toBeGreaterThan(0);
      expect(f.ttf.length, f.family).toBeGreaterThan(0);
      expect(f.preview.some((p) => p.subset === "latin" || p.subset === "all"), f.family).toBe(true);
      for (const p of f.preview) {
        const file = join(LIB, f.slug, p.file);
        expect(existsSync(file), file).toBe(true);
        expect(readFileSync(file).subarray(0, 4).toString("latin1")).toBe("wOF2");
      }
      for (const t of f.ttf) {
        const file = join(LIB, f.slug, t.file);
        expect(statSync(file).size, file).toBe(t.bytes);
        expect(readFileSync(file).readUInt32BE(0), file).toBe(0x00010000); // TrueType sfnt version
      }
      if (f.nativeScript) expect(f.preview.some((p) => p.subset === f.nativeScript), `${f.family} ${f.nativeScript}`).toBe(true);
    }
  });

  it("keeps the self-hosted library under the size budget", () => {
    const total = FONTS.reduce((s, f) => s + f.ttf.reduce((a, t) => a + t.bytes, 0) + f.preview.reduce((a, p) => a + statSync(join(LIB, f.slug, p.file)).size, 0), 0);
    expect(total / 1048576).toBeLessThan(45);
  });

  it("has editorial data whose pairings point at real families", () => {
    for (const f of FONTS) {
      expect(EDITORIAL[f.slug], f.slug).toBeDefined();
      expect(f.pairs.length).toBeGreaterThan(0);
      for (const p of f.pairs) {
        expect(FONT_BY_SLUG.has(p), `${f.slug} → ${p}`).toBe(true);
        expect(p).not.toBe(f.slug);
      }
    }
    expect(Object.keys(EDITORIAL).filter((s) => !FONT_BY_SLUG.has(s))).toEqual([]);
  });

  it("never points the site at a third-party font host", () => {
    const generated = readFileSync(join(process.cwd(), "src/features/tools/fonts/library.generated.ts"), "utf8");
    expect(generated).not.toMatch(/gstatic|googleapis/);
  });
});

describe("curated pairings", () => {
  it("has 30+ valid, distinct pairs", () => {
    expect(CURATED_PAIRS.length).toBeGreaterThanOrEqual(30);
    for (const p of CURATED_PAIRS) {
      expect(FONT_BY_SLUG.has(p.heading), p.heading).toBe(true);
      expect(FONT_BY_SLUG.has(p.body), p.body).toBe(true);
      expect(p.heading).not.toBe(p.body);
    }
    expect(new Set(CURATED_PAIRS.map((p) => `${p.heading}/${p.body}`)).size).toBe(CURATED_PAIRS.length);
  });
});

describe("premium alternatives", () => {
  it("only recommends library fonts, 2–4 per paid font, with unique ids and slugs", () => {
    expect(PREMIUM_FONTS.length).toBeGreaterThanOrEqual(30);
    expect(new Set(PREMIUM_FONTS.map((p) => p.id)).size).toBe(PREMIUM_FONTS.length);
    expect(new Set(PREMIUM_FONTS.map((p) => p.slug)).size).toBe(PREMIUM_FONTS.length);
    for (const p of PREMIUM_FONTS) {
      expect(p.alternatives.length, p.name).toBeGreaterThanOrEqual(2);
      expect(p.alternatives.length, p.name).toBeLessThanOrEqual(4);
      for (const a of p.alternatives) expect(FONT_BY_SLUG.has(a.slug), `${p.name} → ${a.slug}`).toBe(true);
      expect(new Set(p.alternatives.map((a) => a.slug)).size).toBe(p.alternatives.length);
    }
  });

  it("never offers a paid font for download", () => {
    for (const p of PREMIUM_FONTS) {
      const copy = [p.seoTitle, p.seoDescription, p.intro, ...p.faqs.map((f) => f.answer)].join(" ").toLowerCase();
      expect(copy, p.name).not.toMatch(new RegExp(`download ${p.name.toLowerCase()} (for )?free`));
      expect(FONTS.some((f) => f.family.toLowerCase() === p.name.toLowerCase()), p.name).toBe(false);
    }
  });
});

describe("tool definitions and pages", () => {
  const pages = [...fontsTools.map((t) => ({ ...t })), ...fontsVariants.map((v) => ({ id: v.slug, ...v.definition }))];

  it("registers a component for every tool and points every variant at one", () => {
    for (const t of fontsTools) expect(registry[t.id], t.id).toBeDefined();
    for (const v of fontsVariants) expect(registry[v.baseToolId], v.slug).toBeDefined();
  });

  it("has one family page per family and one page per paid font", () => {
    expect(fontsVariants.filter((v) => v.baseToolId === "free-fonts").length).toBe(FONTS.length);
    for (const f of FONTS) expect(FAMILY_COPY[f.slug], f.slug).toBeDefined();
    expect(fontsVariants.filter((v) => v.baseToolId === "premium-font-alternatives").length).toBe(PREMIUM_FONTS.length);
  });

  it("uses ids that are unique across the whole site", () => {
    const all = [...tools.map((t) => t.id), ...toolVariants.map((v) => v.slug)];
    for (const p of pages) expect(all.filter((id) => id === p.id).length, p.id).toBe(1);
  });

  it("meets the SEO length rules", () => {
    for (const p of pages) {
      // The /free-fonts hub drops the site name to fit "117 Licence-Checked Families"; every other page keeps it.
      if (p.id === "free-fonts") expect(p.seoTitle.length, `${p.id} title`).toBeLessThanOrEqual(60);
      else expect(p.seoTitle.length, `${p.id} title`).toBeLessThanOrEqual(47);
      expect(p.seoDescription.length, `${p.id} description`).toBeGreaterThanOrEqual(110);
      expect(p.seoDescription.length, `${p.id} description`).toBeLessThanOrEqual(140);
      expect(words(p.introParagraph!), `${p.id} intro`).toBeGreaterThanOrEqual(130);
      expect(words(p.introParagraph!), `${p.id} intro`).toBeLessThanOrEqual(200);
      expect(p.faqs!.length, `${p.id} faqs`).toBeGreaterThanOrEqual(3);
    }
    const intros = pages.map((p) => p.introParagraph);
    expect(new Set(intros).size).toBe(intros.length);
  });

  it("only links to pages that exist", () => {
    const known = new Set([...tools.map((t) => t.id), ...toolVariants.map((v) => v.slug)]);
    for (const p of pages) {
      const text = [p.introParagraph, ...p.faqs!.map((f) => f.answer)].join(" ");
      for (const [, href] of text.matchAll(/\]\(\/([^)]+)\)/g)) expect(known.has(href), `${p.id} → /${href}`).toBe(true);
    }
  });
});
