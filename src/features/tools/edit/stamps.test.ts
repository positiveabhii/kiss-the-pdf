import { PDFDocument, StandardFonts, degrees } from "pdf-lib";
import { describe, expect, it } from "vitest";

import { exportEdits } from "./export";
import type { StampObj } from "./model";
import { formatStampDate, lookFromTemplate, resolveStampText, STAMP_TEMPLATES, stampLayout } from "./stamps";

describe("stamp templates", () => {
  it("ships at least 24 stamps with unique ids", () => {
    expect(STAMP_TEMPLATES.length).toBeGreaterThanOrEqual(24);
    expect(new Set(STAMP_TEMPLATES.map((t) => t.id)).size).toBe(STAMP_TEMPLATES.length);
  });

  it("formats the date the same in every locale", () => {
    expect(formatStampDate(new Date(2026, 11, 3))).toBe("03 DEC 2026");
    expect(resolveStampText("PAID {date}", new Date(2026, 0, 9))).toBe("PAID 09 JAN 2026");
  });

  it("keeps every stamp's words inside its frame", async () => {
    const doc = await PDFDocument.create();
    const fonts = {
      Helvetica: await doc.embedFont(StandardFonts.HelveticaBold),
      Times: await doc.embedFont(StandardFonts.TimesRomanBold),
    };
    const now = new Date(2026, 11, 3);
    for (const t of STAMP_TEMPLATES) {
      for (const k of [1, 0.6, 1.8]) {
        const look = { ...lookFromTemplate(t, now), w: t.w * k, h: t.h * k };
        const prims = stampLayout(look, (s, f, size) => fonts[f].widthOfTextAtSize(s, size));
        const texts = prims.filter((p) => p.kind === "text");
        expect(texts.length, t.id).toBe(t.sub ? 2 : 1);
        for (const p of texts) {
          if (p.kind !== "text") continue;
          expect(p.x, `${t.id} left`).toBeGreaterThanOrEqual(0);
          expect(p.x + p.width, `${t.id} right`).toBeLessThanOrEqual(look.w + 0.01);
          expect(p.baseline - p.size * 0.72, `${t.id} top`).toBeGreaterThanOrEqual(0);
          expect(p.baseline, `${t.id} bottom`).toBeLessThanOrEqual(look.h);
          expect(p.size, `${t.id} legible`).toBeGreaterThan(2);
        }
      }
    }
  });
});

describe("stamp export", () => {
  it("draws stamps as vector content on plain and rotated pages", async () => {
    const src = await PDFDocument.create();
    src.addPage([595, 842]);
    src.addPage([595, 842]).setRotation(degrees(90));
    const input = await src.save();
    const now = new Date(2026, 11, 3);
    const make = (id: string, page: number): StampObj => {
      const t = STAMP_TEMPLATES.find((x) => x.id === id)!;
      return { ...lookFromTemplate(t, now), id: `s-${id}`, type: "stamp", page, templateId: id, opacity: 0.9, at: { x: 200, y: 500 }, w: t.w, h: t.h };
    };
    const res = await exportEdits(input, [make("received", 0), make("verified", 0), make("sign-here", 1), make("paid", 1)], {});
    expect(res.drawn).toBe(4);
    expect(res.warnings).toEqual([]);
    const out = await PDFDocument.load(res.bytes);
    expect(out.getPageCount()).toBe(2);
    const fonts = out.context.enumerateIndirectObjects().filter(([, o]) => String(o).includes("/BaseFont"));
    expect(fonts.some(([, o]) => String(o).includes("Helvetica-Bold"))).toBe(true);
  });

  it("replaces characters the stamp font can't draw and warns", async () => {
    const src = await PDFDocument.create();
    src.addPage([300, 300]);
    const t = STAMP_TEMPLATES[0];
    const res = await exportEdits(
      await src.save(),
      [{ ...lookFromTemplate(t, new Date()), label: "OK ✓", id: "x", type: "stamp", page: 0, templateId: t.id, opacity: 1, at: { x: 10, y: 200 }, w: 120, h: 40 }],
      {}
    );
    expect(res.warnings.join(" ")).toContain("✓");
  });
});
