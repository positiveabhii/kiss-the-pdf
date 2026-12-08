// Copied from kissthepdf-web/src/features/tools/social/image-core.test.ts by scripts/sync-from-web.mjs (source sha256 5651d76aaf54).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import { captionBarHeight, containRect, coverCrop, exportName, fitQuality, fitWithin, memeText, parseSize, safeRect, sizeError } from "./image-core";
import { IMAGE_SIZES, SIZE_BY_ID, ratioLabel } from "./platforms";

describe("coverCrop", () => {
  it("crops a landscape photo to a centred square", () => {
    expect(coverCrop(4000, 3000, 1080, 1080)).toEqual({ x: 500, y: 0, w: 3000, h: 3000 });
  });

  it("follows the focal point but stays inside the image", () => {
    expect(coverCrop(4000, 3000, 1080, 1080, 0, 0.5)).toEqual({ x: 0, y: 0, w: 3000, h: 3000 });
    expect(coverCrop(4000, 3000, 1080, 1080, 1, 0.5)).toEqual({ x: 1000, y: 0, w: 3000, h: 3000 });
    expect(coverCrop(4000, 3000, 1080, 1080, 0.6, 0.5).x).toBeCloseTo(900);
  });

  it("crops a portrait photo for a 16:9 thumbnail", () => {
    const r = coverCrop(1080, 1920, 1280, 720);
    expect(r.w).toBe(1080);
    expect(r.h).toBeCloseTo(607.5);
    expect(r.y).toBeCloseTo((1920 - 607.5) / 2);
  });

  it("zooms in around the focal point", () => {
    const r = coverCrop(2000, 2000, 1000, 1000, 0.5, 0.5, 2);
    expect(r).toEqual({ x: 500, y: 500, w: 1000, h: 1000 });
  });

  it("treats zoom below 1 as 1", () => {
    expect(coverCrop(2000, 1000, 1000, 1000, 0.5, 0.5, 0.2)).toEqual(coverCrop(2000, 1000, 1000, 1000));
  });
});

describe("containRect", () => {
  it("letterboxes a wide image in a square", () => {
    expect(containRect(2000, 1000, 1000, 1000)).toEqual({ x: 0, y: 250, w: 1000, h: 500 });
  });
  it("keeps padding clear", () => {
    const r = containRect(1000, 1000, 1000, 500, 0.1);
    expect(r).toEqual({ x: 300, y: 50, w: 400, h: 400 });
  });
});

describe("safeRect", () => {
  it("returns the YouTube banner safe area of 1546×423", () => {
    const b = SIZE_BY_ID.get("youtube-banner")!;
    const r = safeRect(b.width, b.height, b.safe!);
    expect(r).toEqual({ x: 507, y: 508, w: 1546, h: 423 });
  });
  it("scales insets for a different output size", () => {
    const r = safeRect(540, 960, { top: 250, right: 60, bottom: 250, left: 60 }, 1080, 1920);
    expect(r).toEqual({ x: 30, y: 125, w: 480, h: 710 });
  });
});

describe("fitQuality", () => {
  // A fake encoder: size grows linearly with quality.
  const enc = async (q: number) => Math.round(1_000_000 * q);
  it("keeps top quality when it already fits", async () => {
    expect(await fitQuality(enc, 2_000_000)).toEqual({ quality: 0.95, bytes: 950_000, fits: true });
  });
  it("finds the highest quality under the cap", async () => {
    const r = await fitQuality(enc, 600_000);
    expect(r.fits).toBe(true);
    expect(r.bytes).toBeLessThanOrEqual(600_000);
    expect(r.quality).toBeGreaterThan(0.58);
  });
  it("reports when nothing fits", async () => {
    expect(await fitQuality(enc, 100_000)).toEqual({ quality: 0.3, bytes: 300_000, fits: false });
  });
});

describe("small helpers", () => {
  it("fits within a box without upscaling", () => {
    expect(fitWithin(4000, 3000, 1024)).toEqual({ width: 1024, height: 768 });
    expect(fitWithin(500, 300, 1024)).toEqual({ width: 500, height: 300 });
  });
  it("parses sizes", () => {
    expect(parseSize("1080x1350")).toEqual({ width: 1080, height: 1350 });
    expect(parseSize(" 1500 × 500 ")).toEqual({ width: 1500, height: 500 });
    expect(parseSize("12 by 0")).toBeNull();
    expect(parseSize("wide")).toBeNull();
  });
  it("validates custom sizes", () => {
    expect(sizeError(1080, 1080)).toBe("");
    expect(sizeError(10, 1080)).toMatch(/at least 16/);
    expect(sizeError(9000, 100)).toMatch(/8,192/);
    expect(sizeError(NaN, 100)).not.toBe("");
  });
  it("uppercases meme text, including accents", () => {
    expect(memeText("when the café opens", true)).toBe("WHEN THE CAFÉ OPENS");
    expect(memeText("keep Case", false)).toBe("keep Case");
  });
  it("sizes caption bars", () => {
    expect(captionBarHeight(2, 40, 1.25, 24)).toBe(148);
    expect(captionBarHeight(0, 40, 1.25, 24)).toBe(0);
  });
  it("names exports", () => {
    expect(exportName("My Photo.JPG", "instagram-story", 1080, 1920, "jpg")).toBe("my-photo-instagram-story-1080x1920.jpg");
    expect(exportName("😀.png", "x-post", 1600, 900, "png")).toBe("image-x-post-1600x900.png");
  });
});

describe("platform data", () => {
  it("has unique ids and sane sizes", () => {
    expect(new Set(IMAGE_SIZES.map((s) => s.id)).size).toBe(IMAGE_SIZES.length);
    for (const s of IMAGE_SIZES) {
      expect(s.width, s.id).toBeGreaterThanOrEqual(128);
      expect(s.height, s.id).toBeGreaterThanOrEqual(128);
      if (s.safe) {
        expect(s.safe.left + s.safe.right, s.id).toBeLessThan(s.width);
        expect(s.safe.top + s.safe.bottom, s.id).toBeLessThan(s.height);
      }
    }
  });
  it("labels ratios", () => {
    expect(ratioLabel(1080, 1350)).toBe("4:5");
    expect(ratioLabel(1280, 720)).toBe("16:9");
    expect(ratioLabel(1200, 630)).toBe("1.9:1");
    expect(ratioLabel(1200, 627)).toBe("1.91:1");
    expect(ratioLabel(1500, 500)).toBe("3:1");
  });
});
