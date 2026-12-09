import { describe, expect, it } from "vitest";

import {
  applyMatrix,
  compose,
  imageRectToPdf,
  imageSize,
  imageToPdfMatrix,
  layerToPdfMatrix,
  normalizeRotation,
  ocrRenderScale,
  OCR_RENDER_LIMITS,
  type Matrix,
  type OcrPageGeometry,
} from "./ocr-geometry";

const LETTER: [number, number, number, number] = [0, 0, 612, 792];

function expectPoint(actual: [number, number], expected: [number, number]) {
  expect(actual[0]).toBeCloseTo(expected[0], 6);
  expect(actual[1]).toBeCloseTo(expected[1], 6);
}

function expectMatrix(actual: Matrix, expected: Matrix) {
  actual.forEach((v, i) => expect(v).toBeCloseTo(expected[i], 6));
}

describe("normalizeRotation", () => {
  it("maps any multiple of 90 into 0, 90, 180 or 270", () => {
    expect(normalizeRotation(0)).toBe(0);
    expect(normalizeRotation(360)).toBe(0);
    expect(normalizeRotation(450)).toBe(90);
    expect(normalizeRotation(-90)).toBe(270);
    expect(normalizeRotation(-180)).toBe(180);
  });
});

describe("imageSize", () => {
  it("swaps width and height on quarter turns", () => {
    expect(imageSize({ view: LETTER, rotation: 0, scale: 2 })).toEqual({ width: 1224, height: 1584 });
    expect(imageSize({ view: LETTER, rotation: 90, scale: 2 })).toEqual({ width: 1584, height: 1224 });
    expect(imageSize({ view: LETTER, rotation: 180, scale: 2 })).toEqual({ width: 1224, height: 1584 });
    expect(imageSize({ view: [50, 60, 500, 700], rotation: 270, scale: 1 })).toEqual({ width: 640, height: 450 });
  });
});

describe("imageToPdfMatrix", () => {
  it("unrotated: flips y and divides by the scale", () => {
    const g: OcrPageGeometry = { view: LETTER, rotation: 0, scale: 2 };
    const m = imageToPdfMatrix(g);
    expectPoint(applyMatrix(m, 0, 0), [0, 792]); // image top-left = page top-left
    expectPoint(applyMatrix(m, 1224, 1584), [612, 0]); // image bottom-right = page bottom-right
    expectPoint(applyMatrix(m, 100, 200), [50, 692]);
  });

  it("/Rotate 90: the image's top-left is the page's bottom-left corner", () => {
    const m = imageToPdfMatrix({ view: LETTER, rotation: 90, scale: 1 });
    expectPoint(applyMatrix(m, 0, 0), [0, 0]);
    expectPoint(applyMatrix(m, 792, 0), [0, 792]); // image top-right = page top-left
    expectPoint(applyMatrix(m, 0, 612), [612, 0]); // image bottom-left = page bottom-right
    expectPoint(applyMatrix(m, 792, 612), [612, 792]);
  });

  it("/Rotate 180: the image's top-left is the page's bottom-right corner", () => {
    const m = imageToPdfMatrix({ view: LETTER, rotation: 180, scale: 1 });
    expectPoint(applyMatrix(m, 0, 0), [612, 0]);
    expectPoint(applyMatrix(m, 612, 0), [0, 0]);
    expectPoint(applyMatrix(m, 612, 792), [0, 792]);
  });

  it("/Rotate 270: the image's top-left is the page's top-right corner", () => {
    const m = imageToPdfMatrix({ view: LETTER, rotation: 270, scale: 1 });
    expectPoint(applyMatrix(m, 0, 0), [612, 792]);
    expectPoint(applyMatrix(m, 792, 0), [612, 0]); // image top-right = page bottom-right
    expectPoint(applyMatrix(m, 0, 612), [0, 792]); // image bottom-left = page top-left
  });

  it("keeps a crop box that doesn't start at 0,0 in the page's own coordinates", () => {
    const view: [number, number, number, number] = [50, 60, 500, 700];
    const flat = imageToPdfMatrix({ view, rotation: 0, scale: 2 });
    expectPoint(applyMatrix(flat, 0, 0), [50, 700]);
    expectPoint(applyMatrix(flat, 900, 1280), [500, 60]);

    const turned = imageToPdfMatrix({ view, rotation: 90, scale: 2 });
    expectPoint(applyMatrix(turned, 0, 0), [50, 60]);
    expectPoint(applyMatrix(turned, 1280, 900), [500, 700]);

    const flipped = imageToPdfMatrix({ view, rotation: 180, scale: 2 });
    expectPoint(applyMatrix(flipped, 0, 0), [500, 60]);

    const back = imageToPdfMatrix({ view, rotation: 270, scale: 2 });
    expectPoint(applyMatrix(back, 0, 0), [500, 700]);
    expectPoint(applyMatrix(back, 1280, 900), [50, 60]);
  });

  it("accepts a view box given corner-order reversed", () => {
    expectMatrix(
      imageToPdfMatrix({ view: [612, 792, 0, 0], rotation: 0, scale: 1 }),
      imageToPdfMatrix({ view: LETTER, rotation: 0, scale: 1 })
    );
  });
});

describe("imageRectToPdf", () => {
  const word = { x0: 100, y0: 200, x1: 300, y1: 240 }; // 200 × 40 px

  it("unrotated: a word box becomes a y-up rectangle in points", () => {
    expect(imageRectToPdf({ view: LETTER, rotation: 0, scale: 2 }, word)).toEqual({ x: 50, y: 672, width: 100, height: 20 });
  });

  it("quarter turns: the word runs along the page's y axis", () => {
    expect(imageRectToPdf({ view: LETTER, rotation: 90, scale: 2 }, word)).toEqual({ x: 100, y: 50, width: 20, height: 100 });
    expect(imageRectToPdf({ view: LETTER, rotation: 270, scale: 2 }, word)).toEqual({ x: 492, y: 642, width: 20, height: 100 });
  });

  it("/Rotate 180 with an offset crop box", () => {
    expect(imageRectToPdf({ view: [50, 60, 500, 700], rotation: 180, scale: 2 }, word)).toEqual({
      x: 350,
      y: 160,
      width: 100,
      height: 20,
    });
  });
});

describe("compose", () => {
  it("applies the first matrix, then the second", () => {
    const scale: Matrix = [2, 0, 0, 2, 0, 0];
    const move: Matrix = [1, 0, 0, 1, 10, 20];
    expectPoint(applyMatrix(compose(scale, move), 1, 1), [12, 22]);
    expectPoint(applyMatrix(compose(move, scale), 1, 1), [22, 42]);
  });
});

describe("layerToPdfMatrix", () => {
  // A Letter page rendered at 300 DPI, and the engine's text page for that image.
  const image = { width: 2550, height: 3300 };
  const scale = 2550 / 612;

  it("is the identity when the layer page equals an unrotated page at the origin", () => {
    const m = layerToPdfMatrix({ view: LETTER, rotation: 0, scale }, image, { width: 612, height: 792 });
    expectMatrix(m, [1, 0, 0, 1, 0, 0]);
  });

  it("doesn't depend on the resolution the engine assumed for the image", () => {
    // Same image described as a 70 DPI page: everything scales back down.
    const layer = { width: (2550 * 72) / 70, height: (3300 * 72) / 70 };
    const m = layerToPdfMatrix({ view: LETTER, rotation: 0, scale }, image, layer);
    expectPoint(applyMatrix(m, 0, 0), [0, 0]);
    expectPoint(applyMatrix(m, layer.width, layer.height), [612, 792]);
  });

  it("turns the layer with the page on /Rotate 90, 180 and 270", () => {
    const sideways = { width: 3300, height: 2550 };
    const sidewaysLayer = { width: 792, height: 612 };

    // 90: layer origin (image bottom-left) sits at the page's bottom-right, text runs up the page.
    expectMatrix(layerToPdfMatrix({ view: LETTER, rotation: 90, scale }, sideways, sidewaysLayer), [0, 1, -1, 0, 612, 0]);
    // 180: origin at the top-right, text runs right to left in page coordinates.
    expectMatrix(layerToPdfMatrix({ view: LETTER, rotation: 180, scale }, image, { width: 612, height: 792 }), [-1, 0, 0, -1, 612, 792]);
    // 270: origin at the top-left, text runs down the page.
    expectMatrix(layerToPdfMatrix({ view: LETTER, rotation: 270, scale }, sideways, sidewaysLayer), [0, -1, 1, 0, 0, 792]);
  });

  it("offsets by the crop box origin", () => {
    const view: [number, number, number, number] = [50, 60, 500, 700];
    const m = layerToPdfMatrix({ view, rotation: 0, scale: 2 }, { width: 900, height: 1280 }, { width: 450, height: 640 });
    expectMatrix(m, [1, 0, 0, 1, 50, 60]);
  });
});

describe("ocrRenderScale", () => {
  it("renders ordinary pages at 300 DPI", () => {
    expect(ocrRenderScale({ width: 612, height: 792 })).toBeCloseTo(300 / 72, 6);
    expect(ocrRenderScale({ width: 595.28, height: 841.89 })).toBeCloseTo(300 / 72, 6);
  });

  it("lowers the scale so a huge page stays within the pixel budget", () => {
    const page = { width: 3000, height: 4000 };
    const s = ocrRenderScale(page);
    expect(s).toBeLessThan(300 / 72);
    expect(page.width * s * page.height * s).toBeLessThanOrEqual(OCR_RENDER_LIMITS.maxPixels + 1);
  });

  it("limits the longest side of a very long page", () => {
    const s = ocrRenderScale({ width: 100, height: 20000 });
    expect(20000 * s).toBeCloseTo(OCR_RENDER_LIMITS.maxSide, 6);
  });
});
