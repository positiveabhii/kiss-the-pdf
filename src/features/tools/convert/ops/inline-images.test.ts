import { readFileSync } from "node:fs";
import { PDFDocument, PDFName } from "pdf-lib";
import { expect, it } from "vitest";

import { extractImages, findImages } from "./extract-images";

const fixture = readFileSync(new URL("./__fixtures__/inline-images.pdf", import.meta.url));

it("extracts inline RGB, a Flate image in a form and an untouched inline JPEG", async () => {
  const doc = await PDFDocument.load(fixture);
  const { images, skippedTiny, found } = await extractImages(doc, { minSize: 16 });
  expect(images.map(({ ext, pages, width, height }) => [ext, pages, width, height])).toEqual([
    ["png", [0], 16, 16],
    ["png", [1], 18, 18],
    ["jpg", [2], 32, 24],
  ]);
  expect([found, skippedTiny]).toEqual([4, 1]);
  const ordinary = await PDFDocument.load(readFileSync(new URL("./__fixtures__/jpeg-masks.pdf", import.meta.url)));
  expect(images[2].data).toEqual(new Uint8Array(findImages(ordinary)[0].stream.contents));
  const [rgb, , , tiny] = findImages(doc);
  // The first row contains a space-delimited EI in the pixels. The last pixel ends in a space.
  expect(rgb.stream.contents).toHaveLength(16 * 16 * 3);
  expect([...rgb.stream.contents.slice(-3)]).toEqual([255, 255, 32]);
  expect([...tiny.stream.contents]).toEqual([10]);
});

it("ignores BI inside text and comments and merges actual copies across pages", async () => {
  const doc = await PDFDocument.create();
  for (const text of ["(BI /W 1 /H 1 ID A EI) Tj\n% BI /W 1 /H 1 ID A EI\n", "", ""]) {
    const content = text || "BI /W 1 /H 1 /BPC 8 /CS /G ID Z EI";
    doc.addPage().node.set(PDFName.of("Contents"), doc.context.register(doc.context.stream(content)));
  }
  const result = await extractImages(doc);
  expect(result.images.map((im) => im.pages)).toEqual([[1, 2]]);
  expect(result.duplicates).toBe(1);
});

it("reads ASCII-wrapped inline data without losing ordinary images in another stream", async () => {
  const doc = await PDFDocument.create();
  const page = doc.addPage();
  const fixture = readFileSync(new URL("./__fixtures__/jpeg-masks.pdf", import.meta.url));
  const original = findImages(await PDFDocument.load(fixture))[0].stream.contents;
  const jpeg = await doc.embedJpg(new Uint8Array(original));
  await jpeg.embed();
  page.drawImage(jpeg);
  const { context } = doc;
  page.node.addContentStream(context.register(context.stream("BI /W 1 /H 1 /BPC 8 /CS /RGB /F /AHx ID FF0000> EI")));
  page.node.addContentStream(context.register(context.stream("BI /W 1 /H 1 ID broken")));
  const result = await extractImages(doc);
  expect(result.images.map((im) => im.ext)).toEqual(["jpg", "png"]);
  expect(result.images[0].data).toEqual(new Uint8Array(original));
});
