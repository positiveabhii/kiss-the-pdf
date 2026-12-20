import { describe, expect, it } from "vitest";
import { isLossy, kbLabel, limitSide, outputFormat, outputName, saving, searchTarget, type Encode } from "./compress-core";

/** A stand-in encoder: bytes grow with pixel count and quality, like a real JPEG roughly does. */
const model =
  (fullBytes: number, calls: Array<[number, number]> = []): Encode =>
  async (scale, quality) => {
    calls.push([scale, quality]);
    return Math.round(fullBytes * scale * scale * (0.15 + quality));
  };

describe("outputFormat", () => {
  it("keeps JPG, PNG and WebP, and turns GIF into PNG", () => {
    expect(outputFormat("image/jpeg", "keep", true)).toBe("image/jpeg");
    expect(outputFormat("image/png", "keep", true)).toBe("image/png");
    expect(outputFormat("image/webp", "keep", true)).toBe("image/webp");
    expect(outputFormat("image/gif", "keep", true)).toBe("image/png");
  });
  it("writes formats a browser can't encode as WebP, or JPG without WebP support", () => {
    expect(outputFormat("image/avif", "keep", true)).toBe("image/webp");
    expect(outputFormat("image/heic", "keep", false)).toBe("image/jpeg");
    expect(outputFormat("image/png", "image/webp", false)).toBe("image/jpeg");
  });
  it("honours an explicit choice", () => {
    expect(outputFormat("image/png", "image/jpeg", true)).toBe("image/jpeg");
    expect(isLossy("image/png")).toBe(false);
    expect(isLossy("image/webp")).toBe(true);
  });
});

describe("limitSide", () => {
  it("scales the longer side down and never up", () => {
    expect(limitSide(4000, 3000, 1920)).toEqual({ width: 1920, height: 1440 });
    expect(limitSide(800, 600, 1920)).toEqual({ width: 800, height: 600 });
    expect(limitSide(800, 600, 0)).toEqual({ width: 800, height: 600 });
  });
});

describe("searchTarget", () => {
  it("returns top quality when it already fits", async () => {
    const r = await searchTarget(model(50_000), 200_000, { lossy: true, allowResize: true });
    expect(r).toMatchObject({ scale: 1, quality: 0.92, fits: true });
  });

  it("lowers quality only as far as needed", async () => {
    // At scale 1: bytes = 1e6 * (0.15 + q). Target 700 KB → q ≈ 0.55.
    const r = await searchTarget(model(1_000_000), 700_000, { lossy: true, allowResize: true });
    expect(r.fits).toBe(true);
    expect(r.scale).toBe(1);
    expect(r.bytes).toBeLessThanOrEqual(700_000);
    expect(r.quality).toBeGreaterThan(0.5);
    expect(r.quality).toBeLessThan(0.56);
  });

  it("shrinks the image when quality alone can't reach the target", async () => {
    const r = await searchTarget(model(5_000_000), 50_000, { lossy: true, allowResize: true });
    expect(r.fits).toBe(true);
    expect(r.bytes).toBeLessThanOrEqual(50_000);
    expect(r.scale).toBeLessThan(1);
    expect(r.quality).toBeGreaterThanOrEqual(0.45);
  });

  it("reports the smallest result when resizing is off", async () => {
    const r = await searchTarget(model(5_000_000), 50_000, { lossy: true, allowResize: false });
    expect(r).toMatchObject({ scale: 1, quality: 0.45, fits: false });
  });

  it("resizes lossless PNG to fit", async () => {
    const calls: Array<[number, number]> = [];
    const r = await searchTarget(model(2_000_000, calls), 100_000, { lossy: false, allowResize: true });
    expect(r.fits).toBe(true);
    expect(r.bytes).toBeLessThanOrEqual(100_000);
    expect(calls.every(([, q]) => q === 1)).toBe(true);
  });

  it("stops at the smallest scale and says it didn't fit", async () => {
    const r = await searchTarget(model(1e12), 1_000, { lossy: true, allowResize: true, minScale: 0.1 });
    expect(r.fits).toBe(false);
    expect(r.scale).toBeCloseTo(0.1);
  });
});

describe("names and numbers", () => {
  it("makes unique output names", () => {
    const taken = new Set<string>();
    expect(outputName("Holiday.PNG", "image/webp", taken)).toBe("Holiday-compressed.webp");
    expect(outputName("holiday.png", "image/webp", taken)).toBe("holiday-compressed-2.webp");
    expect(outputName("no-extension", "image/jpeg", taken)).toBe("no-extension-compressed.jpg");
  });
  it("computes savings and labels", () => {
    expect(saving(1000, 250)).toBe(0.75);
    expect(saving(0, 10)).toBe(0);
    expect(kbLabel(100)).toBe("100 KB");
    expect(kbLabel(1024)).toBe("1 MB");
  });
});
