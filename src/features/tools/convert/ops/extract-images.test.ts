import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { PDFDocument, PDFName, PDFNumber, PDFRawStream } from "pdf-lib";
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

const cmykFixture = readFileSync(new URL("./__fixtures__/jpeg-cmyk.pdf", import.meta.url));

it("keeps identical CMYK JPEGs with opposite Decode arrays distinct", async () => {
  // The same four bands appear on both pages, with every ink reversed on page 2.
  const doc = await PDFDocument.load(cmykFixture);
  const result = await extractImages(doc);
  expect(result.images.map((im) => im.pages)).toEqual([[0], [1], [2]]);
  expect(result.images.map((im) => im.ext)).toEqual(["png", "png", "png"]);
  const pixels = await Promise.all(result.images.map(async (im) => {
    const png = await doc.embedPng(im.data);
    expect([png.width, png.height]).toEqual([64, 32]);
    await png.embed();
    const rgb = doc.context.lookup(png.ref);
    if (!(rgb instanceof PDFRawStream)) throw new Error("Missing PNG stream");
    const mask = doc.context.lookup(rgb.dict.get(PDFName.of("SMask")));
    const data = inflateSync(rgb.contents);
    return {
      pixel: (x: number) => [...data.subarray(x * 3, x * 3 + 3)],
      alpha: mask instanceof PDFRawStream ? inflateSync(mask.contents) : undefined,
    };
  }));

  const [plain, inverted, ycck] = pixels;
  expect(plain.pixel(8)).toEqual([255, 255, 255]);
  expect(plain.pixel(24)).toEqual([0, 255, 255]);
  expect(plain.pixel(40)).toEqual([255, 0, 255]);
  expect(plain.pixel(56)).toEqual([0, 0, 0]);
  expect(inverted.pixel(8)).toEqual([0, 0, 0]);
  expect(inverted.pixel(56)).toEqual([255, 255, 255]);

  // Page 3 stores the first page as Adobe YCCK with a separate soft mask.
  for (const x of [8, 24, 40, 56]) {
    ycck.pixel(x).forEach((v, i) => expect(Math.abs(v - plain.pixel(x)[i])).toBeLessThan(3));
  }
  expect([ycck.alpha?.[0], ycck.alpha?.[16 * 64]]).toEqual([255, 80]);
});

it("still merges copies with the same CMYK samples and decoding", async () => {
  const doc = await PDFDocument.load(cmykFixture);
  findImages(doc)[1].stream.dict.delete(PDFName.of("Decode"));
  const result = await extractImages(doc);
  expect(result.duplicates).toBe(1);
  expect(result.images.map((im) => im.pages)).toEqual([[0, 1], [2]]);
});

it("keeps the JPEG bytes and warns if a CMYK image cannot be decoded", async () => {
  const doc = await PDFDocument.load(cmykFixture);
  const [first] = findImages(doc);
  first.stream.dict.set(PDFName.of("Width"), PDFNumber.of(100));
  const { images } = await extractImages(doc);
  expect(images[0].ext).toBe("jpg");
  expect(images[0].data).toEqual(first.stream.contents);
  expect(images[0].note).toContain("CMYK");
});
