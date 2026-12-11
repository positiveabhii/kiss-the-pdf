import { describe, expect, it } from "vitest";
import { buildTarArchive, compareBinaryFiles, compressionStats, downloadSeconds, parseTarArchive } from "./archive-core";

describe("archive-core", () => {
  it("builds and parses POSIX USTAR tar archives round-trip", () => {
    const a = new TextEncoder().encode("Hello archive world");
    const b = new Uint8Array([0, 1, 2, 255, 128]);
    const tar = buildTarArchive([
      { name: "hello.txt", data: a, mtime: 1700000000 },
      { name: "dir/bin.dat", data: b, mtime: 1700000000 },
    ]);
    const parsed = parseTarArchive(tar);
    expect(parsed).toHaveLength(2);
    expect(parsed[0].name).toBe("hello.txt");
    expect(new TextDecoder().decode(parsed[0].data)).toBe("Hello archive world");
    expect(parsed[1].name).toBe("dir/bin.dat");
    expect(Array.from(parsed[1].data)).toEqual([0, 1, 2, 255, 128]);
  });

  it("compares binary buffers accurately", () => {
    const a = new Uint8Array([1, 2, 3, 4]);
    const b = new Uint8Array([1, 9, 3, 4, 5]);
    const diff = compareBinaryFiles(a, b);
    expect(diff.identical).toBe(false);
    expect(diff.firstDiffOffset).toBe(1);
    expect(diff.differingBytesInCommon).toBe(1);
    expect(diff.totalDifferingBytes).toBe(2);
    expect(diff.similarityPct).toBeCloseTo(60, 5);
  });

  it("calculates download time and compression ratio", () => {
    // 100 MB at 100 Mbps = 8 seconds
    expect(downloadSeconds(100 * 1000 ** 2, 100 * 1000 ** 2, 0)).toBeCloseTo(8, 5);
    const c = compressionStats(1000, 250);
    expect(c.ratio).toBe(4);
    expect(c.spaceSavedBytes).toBe(750);
    expect(c.spaceSavedPct).toBe(75);
  });
});
