import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PDFDocument, StandardFonts } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";
import { compressPdf, verdict, type Recompress } from "../pdf-compress";

const big = new Uint8Array(readFileSync(join(__dirname, "fixtures/photo-q95.jpg")));
const small = new Uint8Array(readFileSync(join(__dirname, "fixtures/photo-small.jpg")));
const fake: Recompress = async () => ({ bytes: small, width: 400, height: 300 });

async function photoPdf() {
  const d = await PDFDocument.create();
  const img = await d.embedJpg(big);
  d.addPage([600, 450]).drawImage(img, { x: 0, y: 0, width: 600, height: 450 });
  return d.save();
}

describe("compressPdf", () => {
  it("re-encodes JPEG images and reports real sizes", async () => {
    const src = await photoPdf();
    const r = await compressPdf(src, "balanced", fake);
    expect(r.images).toEqual({ found: 1, recompressed: 1, skipped: 0 });
    expect(r.after).toBeLessThan(r.before);
    const out = await PDFDocument.load(r.data);
    expect(out.getPageCount()).toBe(1);
    expect(verdict(r).summary).toMatch(/% smaller/);
  });

  it("refuses to pretend when nothing can shrink", async () => {
    const d = await PDFDocument.create();
    const f = await d.embedFont(StandardFonts.Helvetica);
    d.addPage().drawText("Just text", { font: f, x: 50, y: 700 });
    const r = await compressPdf(await d.save({ useObjectStreams: true }), "strong", fake);
    expect(() => verdict(r)).toThrow(/couldn't be made meaningfully smaller/);
  });

  it("keeps an image when re-encoding doesn't help", async () => {
    const src = await photoPdf();
    const r = await compressPdf(src, "light", async (b) => ({ bytes: b, width: 800, height: 600 }));
    expect(r.images.recompressed).toBe(0);
  });
});
