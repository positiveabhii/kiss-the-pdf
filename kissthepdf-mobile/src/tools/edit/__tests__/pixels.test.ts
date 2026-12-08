import { PDFDocument, StandardFonts, degrees } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";
import { decodePng, encodePng, type Rgba } from "../png";
import { assembleRedacted, burnBoxes, verifyRedaction } from "../redact-core";
import { alphaBounds, removeLightBackground, trimImage, visibleShare } from "../signature-image";

function noise(width: number, height: number, alpha: boolean): Rgba {
  const data = new Uint8Array(width * height * 4);
  let s = 7;
  for (let i = 0; i < data.length; i++) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    data[i] = (s >> 8) & 255;
    if (!alpha && i % 4 === 3) data[i] = 255;
  }
  return { width, height, data };
}

function solid(width: number, height: number, v: number): Rgba {
  const data = new Uint8Array(width * height * 4).fill(v);
  for (let i = 3; i < data.length; i += 4) data[i] = 255;
  return { width, height, data };
}

describe("PNG codec", () => {
  for (const filter of [0, 1, 2, 3, 4] as const) {
    it(`round-trips RGBA and RGB with filter ${filter}`, () => {
      const a = noise(13, 7, true);
      expect(decodePng(encodePng(a, { filter })).data).toEqual(a.data);
      const b = noise(9, 5, false);
      const back = decodePng(encodePng(b, { alpha: false, filter }));
      expect(back.width).toBe(9);
      expect(back.data).toEqual(b.data);
    });
  }

  it("rejects what it can't read", () => {
    expect(() => decodePng(new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8]))).toThrow(/Not a PNG/);
  });
});

describe("redaction", () => {
  it("burns boxes into the pixels, snapped outward to whole pixels", () => {
    const img = solid(100, 200, 255); // a 50×100 pt page at 2 px/pt
    const n = burnBoxes(img, [{ x: 10.2, y: 20.7, width: 5, height: 5 }], { width: 50, height: 100 }, "black");
    // x: floor(20.4)=20 … ceil(30.4)=31 → 11 px; y: floor(41.4)=41 … ceil(51.4)=52 → 11 px.
    expect(n).toBe(121);
    const px = (x: number, y: number) => img.data[(y * 100 + x) * 4];
    expect(px(20, 41)).toBe(0);
    expect(px(30, 51)).toBe(0);
    expect(px(19, 41)).toBe(255);
    expect(px(31, 51)).toBe(255);
  });

  it("replaces marked pages by an image, keeps the others, and verifies no text is left", async () => {
    const d = await PDFDocument.create();
    const font = await d.embedFont(StandardFonts.Helvetica);
    d.setTitle("Secret report");
    for (let i = 0; i < 3; i++) {
      const p = d.addPage([300, 400]);
      p.drawText(`Account 1234-5678 on page ${i + 1}`, { x: 20, y: 300, size: 12, font });
      if (i === 2) p.setRotation(degrees(90));
    }
    const src = await d.save();

    // Before: the verifier sees the text.
    const before = await verifyRedaction(src, [0, 2]);
    expect(before.ok).toBe(false);
    expect(before.textOperators).toBeGreaterThan(0);
    expect(before.fonts).toBeGreaterThan(0);

    const page = (w: number, h: number) => {
      const img = solid(w, h, 255);
      burnBoxes(img, [{ x: 10, y: 80, width: 200, height: 30 }], { width: w, height: h }, "black");
      return { bytes: encodePng(img, { alpha: false }), kind: "png" as const, width: w, height: h };
    };
    const flat = new Map([
      [0, page(300, 400)],
      [2, page(400, 300)], // displayed size of the turned page
    ]);
    const r = await assembleRedacted(src, flat, { removeMetadata: true });
    expect(r.redactedPages).toEqual([0, 2]);
    expect(r.verification).toEqual({ ok: true, textOperators: 0, fonts: 0, annotations: 0, formObjects: 0 });
    const out = await PDFDocument.load(r.bytes);
    expect(out.getPageCount()).toBe(3);
    expect(out.getPage(2).getSize()).toEqual({ width: 400, height: 300 });
    expect(out.getTitle()).toBeUndefined();
    // The unmarked page still has its text.
    expect((await verifyRedaction(r.bytes, [1])).textOperators).toBeGreaterThan(0);

    const kept = await assembleRedacted(src, flat, { removeMetadata: false });
    expect((await PDFDocument.load(kept.bytes)).getTitle()).toBe("Secret report");
  });

  it("refuses to run without marks", async () => {
    const d = await PDFDocument.create();
    d.addPage();
    await expect(assembleRedacted(await d.save(), new Map(), { removeMetadata: true })).rejects.toThrow(/Mark at least one/);
  });
});

describe("uploaded signature clean-up", () => {
  it("knocks out the paper, keeps the ink and trims to it", () => {
    const img = solid(40, 20, 245); // light paper
    for (let x = 10; x < 30; x++) for (let y = 8; y < 12; y++) img.data.set([20, 20, 60, 255], (y * 40 + x) * 4); // a stroke
    removeLightBackground(img, 200);
    expect(visibleShare(img)).toBeCloseTo((20 * 4) / (40 * 20));
    expect(alphaBounds(img)).toEqual({ x: 10, y: 8, width: 20, height: 4 });
    const t = trimImage(img, 2)!;
    expect([t.width, t.height]).toEqual([24, 8]);
    expect(trimImage(solid(4, 4, 255) && { width: 4, height: 4, data: new Uint8Array(64) })).toBeNull();
  });
});
