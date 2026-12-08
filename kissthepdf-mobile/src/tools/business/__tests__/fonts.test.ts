import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { PDFDocument } from "@cantoo/pdf-lib";
import { computeTotals, createDoc, applyTemplate } from "@web/features/tools/business/doc/model";
import { renderDocument } from "@web/features/tools/business/doc/pdf";
import { sampleDoc } from "@web/features/tools/business/doc/samples";
import { TEMPLATES } from "@web/features/tools/business/doc/templates";
import { FONTS, fontUrl } from "@web/features/tools/resume/fonts";
import { TEMPLATES as RESUME_TEMPLATES } from "@web/features/tools/resume/templates";
import { BUNDLED_RESUME_SLUGS, bundledFontPath, isBundledResumeFont } from "../font-paths";

const root = process.cwd();
const nodeLoader = async (p: string) => {
  const local = bundledFontPath(p);
  if (!local) throw new Error(`not bundled: ${p}`);
  return new Uint8Array(readFileSync(join(root, local)));
};

describe("bundled PDF fonts", () => {
  it("maps website paths to bundled files", () => {
    expect(bundledFontPath("/fonts/NotoSans-Bold.ttf")).toBe("assets/fonts/NotoSans-Bold.ttf");
    expect(bundledFontPath("/fonts/library/inter/Inter-Regular.ttf")).toBe("assets/fonts/pdf/inter/Inter-Regular.ttf");
    expect(bundledFontPath("/fonts/library/lora/Lora-Regular.ttf")).toBeNull();
    expect(bundledFontPath("/fonts/library/../x/Evil.ttf")).toBeNull();
  });

  it("ships every font each resume template uses, with its licence", () => {
    const used = new Set(RESUME_TEMPLATES.flatMap((t) => [t.font, t.headingFont ?? t.font]));
    for (const slug of used) expect(isBundledResumeFont(slug), slug).toBe(true);
    for (const slug of BUNDLED_RESUME_SLUGS) {
      expect(FONTS.some((f) => f.slug === slug), slug).toBe(true);
      for (const w of ["regular", "bold"] as const) expect(existsSync(join(root, bundledFontPath(fontUrl(slug, w))!)), `${slug} ${w}`).toBe(true);
      expect(existsSync(join(root, "assets/fonts/pdf", slug, "OFL.txt")), slug).toBe(true);
    }
  });

  it("font-assets.ts requires exactly files that exist", () => {
    const src = readFileSync(join(root, "src/tools/business/font-assets.ts"), "utf8");
    const keys = [...src.matchAll(/^\s+"(assets\/fonts\/[^"]+)": require\("\.\.\/\.\.\/\.\.\/([^"]+)"\)/gm)];
    expect(keys.length).toBeGreaterThan(40);
    for (const [, key, path] of keys) {
      expect(path).toBe(key);
      expect(existsSync(join(root, key)), key).toBe(true);
    }
  });

  it("renders every document template to a real PDF with the bundled fonts", async () => {
    for (const t of TEMPLATES) {
      const kind = t.kinds[0];
      const d = sampleDoc(applyTemplate(createDoc(kind, { currency: "INR", today: "2026-12-08" }), t.id));
      const r = await renderDocument(d, computeTotals(d), nodeLoader);
      expect(r.missing, t.id).toEqual([]);
      const back = await PDFDocument.load(r.bytes);
      expect(back.getPageCount(), t.id).toBe(r.pages);
    }
  }, 120_000);
});
