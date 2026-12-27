import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { PDFDocument, PDFName, PDFRawStream } from "pdf-lib";
import { expect, it } from "vitest";

import { extractImages, findImages } from "./extract-images";

const fixture = readFileSync(new URL("./__fixtures__/jpeg-masks.pdf", import.meta.url));

it("keeps an original JPEG and its two different soft masks separate", async () => {
  const doc = await PDFDocument.load(fixture);
  const original = findImages(doc)[0].stream.contents;
  const result = await extractImages(doc, {
    decodeJpeg: async () => new Uint8Array(32 * 24 * 4).fill(255),
  });
  expect(result.images.map((image) => image.ext)).toEqual(["jpg", "png", "png"]);
  expect(result.images[0].data).toEqual(original);
  for (const [index, firstAlpha] of [[1, 0], [2, 255]]) {
    const image = await doc.embedPng(result.images[index].data);
    await image.embed();
    const stream = doc.context.lookup(image.ref);
    if (!(stream instanceof PDFRawStream)) throw new Error("Missing PNG stream");
    const mask = doc.context.lookup(stream.dict.get(PDFName.of("SMask")));
    if (!(mask instanceof PDFRawStream)) throw new Error("Missing PNG alpha channel");
    const alpha = inflateSync(mask.contents);
    expect([alpha[0], alpha[16]]).toEqual([firstAlpha, 128]);
  }
  expect(result.images.map((image) => image.pages)).toEqual([[0], [1], [2]]);
});

it("warns and keeps the JPEG if decoding fails", async () => {
  const doc = await PDFDocument.load(fixture);
  const result = await extractImages(doc, {
    decodeJpeg: async () => { throw new Error("Unsupported JPEG"); },
  });
  expect(result.images[1].ext).toBe("jpg");
  expect(result.images[1].note).toContain("transparency mask not included");
  expect(result.images[1].data).toEqual(result.images[0].data);
});
