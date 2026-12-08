import { describe, expect, it } from "vitest";
import { PDFDocument } from "@cantoo/pdf-lib";
import { addQrCode } from "@web/features/tools/reading/ops/qr";
import { decodePng } from "../png-decode";
import { qrPng } from "../qr-png";

describe("qrPng", () => {
  it("draws modules with a quiet zone in the chosen colours", async () => {
    const { png, modules } = await qrPng("https://kissthepdf.space", { level: "M", dark: "#0b2545", light: "#ffffff", margin: 2, scale: 4 });
    const img = await decodePng(png);
    expect(img.width).toBe((modules + 4) * 4);
    const at = (x: number, y: number) => Array.from(img.data.slice((y * img.width + x) * 4, (y * img.width + x) * 4 + 3));
    expect(at(0, 0)).toEqual([255, 255, 255]); // quiet zone
    expect(at(8, 8)).toEqual([0x0b, 0x25, 0x45]); // finder pattern corner
  });

  it("stamps onto PDF pages", async () => {
    const doc = await PDFDocument.create();
    doc.addPage([595, 842]);
    doc.addPage([842, 595]);
    const { png } = await qrPng("hello", { level: "L", dark: "#000000", light: "#ffffff", margin: 2 });
    const out = await addQrCode(await doc.save(), { png, placement: { left: 0.8, top: 0.8, size: 72 }, pages: [1, 2] });
    const loaded = await PDFDocument.load(out);
    expect(loaded.getPageCount()).toBe(2);
    expect(Buffer.from(out).toString("latin1")).toContain("/QR");
  });
});
