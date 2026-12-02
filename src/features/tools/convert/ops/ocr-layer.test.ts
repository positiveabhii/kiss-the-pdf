import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { degrees, PDFDocument, StandardFonts } from "pdf-lib";
import { describe, expect, it } from "vitest";

import type { OcrPageGeometry } from "./ocr-geometry";
import { addTextLayers } from "./ocr-layer";

/**
 * A real text-only layer written by Tesseract (eng+hin) for a 2480 × 3507 px
 * image of an A4 page. On that image, at 300 DPI:
 *   "Scanned English heading"  baseline starts at pixel (240, 400)
 *   "नमस्ते दुनिया"               baseline starts at pixel (240, 1000)
 *   "भारत एक विशाल देश है"        baseline starts at pixel (240, 1600)
 */
const LAYER = new Uint8Array(
  readFileSync(fileURLToPath(new URL("./__fixtures__/tesseract-layer-eng-hin.pdf", import.meta.url)))
);
const IMAGE = { width: 2480, height: 3507 };
const A4 = { width: 595.28, height: 841.89 };
const SCALE = IMAGE.width / A4.width;

interface Item {
  str: string;
  x: number;
  y: number;
  /** Direction the text runs in, in page coordinates. */
  dir: [number, number];
}

async function textItems(bytes: Uint8Array, pageNumber: number): Promise<Item[]> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const doc = await pdfjs.getDocument({ data: bytes.slice(), verbosity: 0 }).promise;
  try {
    const page = await doc.getPage(pageNumber);
    const content = await page.getTextContent();
    const out: Item[] = [];
    for (const it of content.items) {
      if (!("str" in it) || !it.str.trim()) continue;
      const [a, b, , , x, y] = it.transform as number[];
      const len = Math.hypot(a, b) || 1;
      out.push({ str: it.str, x, y, dir: [a / len, b / len] });
    }
    return out;
  } finally {
    await doc.loadingTask.destroy();
  }
}

const find = (items: Item[], str: string) => {
  const hit = items.find((i) => i.str === str);
  if (!hit) throw new Error(`"${str}" not found among: ${items.map((i) => i.str).join(" | ")}`);
  return hit;
};

/** Within 3 pt: the engine's own estimate of where a word's box starts. */
function near(actual: number, expected: number) {
  expect(Math.abs(actual - expected)).toBeLessThan(3);
}

describe("addTextLayers", () => {
  it("puts the words where they were read on an unrotated page, in any script", async () => {
    const src = await PDFDocument.create();
    src.addPage([A4.width, A4.height]);
    const geometry: OcrPageGeometry = { view: [0, 0, A4.width, A4.height], rotation: 0, scale: SCALE };
    const out = await addTextLayers(await src.save(), [{ pageIndex: 0, layerPdf: LAYER, geometry, image: IMAGE }]);

    const items = await textItems(out, 1);
    const all = items.map((i) => i.str).join(" ");
    expect(all).toContain("Scanned English heading");
    // Devanagari comes back as the same Unicode text, not dropped or mangled.
    expect(all).toContain("नमस्ते दुनिया");
    expect(all).toContain("विशाल");

    const scanned = find(items, "Scanned");
    near(scanned.x, 240 / SCALE);
    near(scanned.y, A4.height - 400 / SCALE);
    expect(scanned.dir[0]).toBeCloseTo(1, 3);

    const namaste = find(items, "नमस्ते");
    near(namaste.x, 240 / SCALE);
    near(namaste.y, A4.height - 1000 / SCALE);
  });

  it("follows /Rotate 90 and a crop box that doesn't start at 0,0", async () => {
    const src = await PDFDocument.create();
    const page = src.addPage([1000, 1000]);
    // Visible box 841.89 wide × 595.28 high; shown turned 90°, so it reads as A4 portrait.
    page.setCropBox(100, 50, A4.height, A4.width);
    page.setRotation(degrees(90));
    const geometry: OcrPageGeometry = {
      view: [100, 50, 100 + A4.height, 50 + A4.width],
      rotation: 90,
      scale: SCALE,
    };
    const out = await addTextLayers(await src.save(), [{ pageIndex: 0, layerPdf: LAYER, geometry, image: IMAGE }]);

    const scanned = find(await textItems(out, 1), "Scanned");
    // Image pixel (X, Y) → user space (x0 + Y/scale, y0 + X/scale).
    near(scanned.x, 100 + 400 / SCALE);
    near(scanned.y, 50 + 240 / SCALE);
    // Text that reads left to right on screen runs up the unrotated page.
    expect(scanned.dir[0]).toBeCloseTo(0, 3);
    expect(scanned.dir[1]).toBeCloseTo(1, 3);
  });

  it("follows /Rotate 180 and 270", async () => {
    const src = await PDFDocument.create();
    src.addPage([A4.width, A4.height]).setRotation(degrees(180));
    src.addPage([A4.height, A4.width]).setRotation(degrees(270));
    const out = await addTextLayers(await src.save(), [
      { pageIndex: 0, layerPdf: LAYER, geometry: { view: [0, 0, A4.width, A4.height], rotation: 180, scale: SCALE }, image: IMAGE },
      { pageIndex: 1, layerPdf: LAYER, geometry: { view: [0, 0, A4.height, A4.width], rotation: 270, scale: SCALE }, image: IMAGE },
    ]);

    const flipped = find(await textItems(out, 1), "Scanned");
    near(flipped.x, A4.width - 240 / SCALE);
    near(flipped.y, 400 / SCALE);
    expect(flipped.dir[0]).toBeCloseTo(-1, 3);

    const turned = find(await textItems(out, 2), "Scanned");
    near(turned.x, A4.height - 400 / SCALE);
    near(turned.y, A4.width - 240 / SCALE);
    expect(turned.dir[1]).toBeCloseTo(-1, 3);
  });

  it("leaves the page's own content and the other pages alone", async () => {
    const src = await PDFDocument.create();
    const font = await src.embedFont(StandardFonts.Helvetica);
    const first = src.addPage([A4.width, A4.height]);
    // Content that ends with a changed transform: the layer must not inherit it.
    first.drawText("Original", { x: 300, y: 300, size: 12, font });
    src.addPage([A4.width, A4.height]).drawText("Untouched", { x: 72, y: 72, size: 12, font });
    const bytes = await src.save();
    const geometry: OcrPageGeometry = { view: [0, 0, A4.width, A4.height], rotation: 0, scale: SCALE };
    const out = await addTextLayers(bytes, [{ pageIndex: 0, layerPdf: LAYER, geometry, image: IMAGE }]);

    const one = await textItems(out, 1);
    const original = find(one, "Original");
    near(original.x, 300);
    near(original.y, 300);
    near(find(one, "Scanned").x, 240 / SCALE);

    expect((await textItems(out, 2)).map((i) => i.str)).toEqual(["Untouched"]);
    expect((await PDFDocument.load(out)).getPageCount()).toBe(2);
  });
});
