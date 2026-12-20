import { describe, expect, it } from "vitest";
import { binarize, confidenceLabel, joinResults, otsuThreshold, tidyOcrText, toGrayscale, txtName, upscaleFactor } from "./ocr-core";

const buf = (...px: [number, number, number, number][]) => new Uint8ClampedArray(px.flat());

describe("preprocessing", () => {
  it("converts to greyscale with Rec. 601 weights and flattens transparency on white", () => {
    const d = buf([255, 0, 0, 255], [0, 0, 0, 0]);
    toGrayscale(d);
    expect([...d]).toEqual([76, 76, 76, 255, 255, 255, 255, 255]);
  });

  it("finds a threshold between two tone groups", () => {
    const d = buf(...Array.from({ length: 50 }, () => [20, 20, 20, 255] as [number, number, number, number]), ...Array.from({ length: 50 }, () => [230, 230, 230, 255] as [number, number, number, number]));
    const t = otsuThreshold(d);
    expect(t).toBeGreaterThanOrEqual(20);
    expect(t).toBeLessThan(230);
  });

  it("binarizes and flips light-on-dark text to dark-on-light", () => {
    // Mostly dark background with a little light text.
    const d = buf([10, 10, 10, 255], [10, 10, 10, 255], [10, 10, 10, 255], [240, 240, 240, 255]);
    binarize(d);
    expect([d[0], d[4], d[8], d[12]]).toEqual([255, 255, 255, 0]);
    const light = buf([250, 250, 250, 255], [250, 250, 250, 255], [250, 250, 250, 255], [5, 5, 5, 255]);
    binarize(light);
    expect([light[0], light[12]]).toEqual([255, 0]);
  });

  it("enlarges small images and caps the size", () => {
    expect(upscaleFactor(400, 300)).toBe(3);
    expect(upscaleFactor(1280, 720)).toBe(2);
    expect(upscaleFactor(3000, 2000)).toBe(1);
    expect(upscaleFactor(600, 100, 1000)).toBe(1);
    expect(upscaleFactor(0, 0)).toBe(1);
  });
});

describe("results", () => {
  it("tidies OCR output", () => {
    expect(tidyOcrText("  Hello  \n\n\n\nWorld\t\n\f")).toBe("Hello\n\nWorld");
  });

  it("joins several images with headers, one without", () => {
    expect(joinResults([{ name: "a.png", text: "One" }])).toBe("One");
    expect(joinResults([{ name: "a.png", text: "One" }, { name: "b.png", text: " " }])).toBe("One");
    expect(joinResults([{ name: "a.png", text: "One" }, { name: "b.png", text: "Two" }])).toBe("----- a.png -----\nOne\n\n----- b.png -----\nTwo");
    expect(joinResults([])).toBe("");
  });

  it("labels confidence", () => {
    expect(confidenceLabel(92.4)).toEqual({ label: "92% confidence: clear text", low: false });
    expect(confidenceLabel(70).low).toBe(false);
    expect(confidenceLabel(41).low).toBe(true);
  });

  it("names the text file", () => {
    expect(txtName(["Screen Shot 2026.png"])).toBe("Screen-Shot-2026-text.txt");
    expect(txtName(["a.png", "b.png"])).toBe("image-text.txt");
  });
});
