import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { PDFDocument } from "@cantoo/pdf-lib";
import { encodePngRaw } from "@web/features/tools/convert/ops/png-encode";
import { extractImages, nameExtracted } from "@web/features/tools/convert/ops/extract-images";
import { decodePng } from "../png-decode";

describe("extract images (web code on the pdf-lib zlib used in the app)", () => {
  it("returns JPEGs byte-for-byte and decodes Flate images to PNG with alpha", async () => {
    const jpg = new Uint8Array(readFileSync(join(__dirname, "fixtures/photo-small.jpg")));
    const px = new Uint8Array(8 * 6 * 4);
    for (let i = 0; i < 8 * 6; i++) px.set([200, 10, 10, i % 2 ? 255 : 0], i * 4);
    const png = await encodePngRaw(px, 8, 6, 4);
    const doc = await PDFDocument.create();
    const p1 = doc.addPage([300, 300]);
    p1.drawImage(await doc.embedJpg(jpg), { x: 10, y: 10, width: 100, height: 100 });
    const p2 = doc.addPage([300, 300]);
    p2.drawImage(await doc.embedPng(png), { x: 10, y: 10, width: 80, height: 60 });
    const loaded = await PDFDocument.load(await doc.save());
    const r = await extractImages(loaded);
    expect(r.found).toBe(2);
    expect(r.pending).toHaveLength(0);
    const named = nameExtracted(r.images);
    expect(named.map((i) => i.fileName).sort()).toEqual(["page-1-image-1.jpg", "page-2-image-1.png"]);
    expect(r.images.find((i) => i.ext === "jpg")!.data).toEqual(jpg);
    const out = await decodePng(r.images.find((i) => i.ext === "png")!.data);
    expect([out.width, out.height]).toEqual([8, 6]);
    expect(Array.from(out.data.slice(0, 8))).toEqual([200, 10, 10, 0, 200, 10, 10, 255]);
  });
});
