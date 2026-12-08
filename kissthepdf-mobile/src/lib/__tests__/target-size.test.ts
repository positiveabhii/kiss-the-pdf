import { describe, expect, it } from "vitest";
import { kbToBytes, MIN_GOOD_QUALITY, searchTargetSize, type EncodeAttempt } from "../target-size";

/** A fake JPEG encoder: size grows with quality and with pixel count. */
const fake = (full: number) => async ({ quality, scale }: EncodeAttempt) => ({ bytes: Math.round(full * scale * scale * (0.15 + quality)) });

describe("searchTargetSize", () => {
  it("keeps full size when a good quality fits", async () => {
    const r = await searchTargetSize(fake(100_000), 80_000, { minSide: 100, longestSide: 2000, allowScale: true });
    expect(r!.scale).toBe(1);
    expect(r!.bytes).toBeLessThanOrEqual(80_000);
    expect(r!.quality).toBeGreaterThanOrEqual(MIN_GOOD_QUALITY);
  });

  it("shrinks pixels before dropping quality too far", async () => {
    const r = await searchTargetSize(fake(1_000_000), 50_000, { minSide: 100, longestSide: 3000, allowScale: true });
    expect(r!.scale).toBeLessThan(1);
    expect(r!.bytes).toBeLessThanOrEqual(50_000);
    expect(r!.quality).toBeGreaterThanOrEqual(MIN_GOOD_QUALITY);
  });

  it("never returns a result over the target, and returns null when impossible", async () => {
    expect(await searchTargetSize(fake(1_000_000), 10, { minSide: 100, longestSide: 3000, allowScale: true })).toBeNull();
    expect(await searchTargetSize(fake(1_000_000), 50_000, { minSide: 100, longestSide: 3000, allowScale: false })).toBeNull();
  });

  it("respects the minimum side", async () => {
    const r = await searchTargetSize(fake(1_000_000), 5_000, { minSide: 1500, longestSide: 3000, allowScale: true });
    if (r) expect(r.scale * 3000).toBeGreaterThanOrEqual(1500);
  });

  it("uses 1 KB = 1024 bytes", () => {
    expect(kbToBytes(50)).toBe(51_200);
  });
});
