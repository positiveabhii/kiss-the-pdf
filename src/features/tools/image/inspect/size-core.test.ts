import { describe, expect, it } from "vitest";
import { aspectRatio, checkTarget, extensionFormat, gcd, megapixels, printSize, sniffFormat, storedDpi, toKb, type Target } from "./size-core";

const bytes = (...parts: (number[] | string)[]) =>
  new Uint8Array(parts.flatMap((p) => (typeof p === "string" ? [...p].map((c) => c.charCodeAt(0)) : p)));

const PNG_SIG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const u32 = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];

describe("aspect ratio", () => {
  it("reduces exact ratios", () => {
    expect(gcd(1920, 1080)).toBe(120);
    expect(aspectRatio(1920, 1080)).toEqual({ exact: "16:9", decimal: 1920 / 1080, nearest: null });
    expect(aspectRatio(3000, 4000).exact).toBe("3:4");
    expect(aspectRatio(500, 500).exact).toBe("1:1");
  });

  it("names the nearest common ratio for odd sizes", () => {
    const r = aspectRatio(1366, 768);
    expect(r.exact).toBe("683:384");
    expect(r.nearest).toBe("16:9");
    expect(aspectRatio(1080, 1349).nearest).toBe("4:5");
    expect(aspectRatio(1000, 137).nearest).toBeNull();
  });
});

describe("sizes", () => {
  it("computes megapixels and print size", () => {
    expect(megapixels(4000, 3000)).toBe(12);
    const p = printSize(2480, 3508, 300);
    expect(p.inW).toBeCloseTo(8.267, 3);
    expect(p.cmW).toBeCloseTo(21.0, 1);
    expect(p.cmH).toBeCloseTo(29.7, 1);
  });

  it("converts bytes to KB in either base", () => {
    expect(toKb(51200)).toBe(50);
    expect(toKb(50000, 1000)).toBe(50);
  });
});

describe("format sniffing", () => {
  it("recognises formats from magic bytes", () => {
    expect(sniffFormat(bytes([0xff, 0xd8, 0xff, 0xe0]))).toBe("JPEG");
    expect(sniffFormat(bytes(PNG_SIG))).toBe("PNG");
    expect(sniffFormat(bytes("GIF89a"))).toBe("GIF");
    expect(sniffFormat(bytes("RIFF", [0, 0, 0, 0], "WEBP"))).toBe("WebP");
    expect(sniffFormat(bytes([0, 0, 0, 0x1c], "ftypheic"))).toBe("HEIC");
    expect(sniffFormat(bytes([0, 0, 0, 0x1c], "ftypavif"))).toBe("AVIF");
    expect(sniffFormat(bytes("  <svg xmlns="))).toBe("SVG");
    expect(sniffFormat(bytes("hello"))).toBeNull();
  });

  it("maps extensions", () => {
    expect(extensionFormat("photo.JPG")).toBe("JPEG");
    expect(extensionFormat("scan.heif")).toBe("HEIC");
    expect(extensionFormat("noext")).toBeNull();
  });
});

describe("stored DPI", () => {
  it("reads JFIF density in dpi and dots per cm", () => {
    const jfif = (units: number, x: number) => bytes([0xff, 0xd8, 0xff, 0xe0, 0, 16], "JFIF", [0, 1, 1, units, x >> 8, x & 255, x >> 8, x & 255, 0, 0]);
    expect(storedDpi(jfif(1, 300))).toBe(300);
    expect(storedDpi(jfif(2, 118))).toBe(300);
    expect(storedDpi(jfif(0, 1))).toBeNull();
  });

  it("reads PNG pHYs in pixels per metre", () => {
    const ihdr = [...u32(13), ..."IHDR".split("").map((c) => c.charCodeAt(0)), ...new Array(13).fill(0), 0, 0, 0, 0];
    const phys = [...u32(9), ..."pHYs".split("").map((c) => c.charCodeAt(0)), ...u32(11811), ...u32(11811), 1, 0, 0, 0, 0];
    expect(storedDpi(bytes(PNG_SIG, ihdr, phys))).toBe(300);
    expect(storedDpi(bytes(PNG_SIG, ihdr))).toBeNull();
  });
});

describe("checkTarget", () => {
  const none: Target = { maxKb: 0, minKb: 0, width: 0, height: 0, dimMode: "exact", formats: [], base: 1024 };

  it("is inactive without limits", () => {
    expect(checkTarget({ bytes: 10_000, width: 10, height: 10, format: "PNG" }, none)).toEqual({ pass: true, issues: [], active: false });
  });

  it("flags size, dimensions and format", () => {
    const t: Target = { ...none, maxKb: 50, minKb: 10, width: 200, height: 230, formats: ["JPEG"] };
    const v = checkTarget({ bytes: 60 * 1024, width: 200, height: 240, format: "PNG" }, t);
    expect(v.pass).toBe(false);
    expect(v.issues).toEqual(["60 KB is over the 50 KB limit", "Height is 240 px, needs exactly 230 px", "PNG is not JPEG"]);
    expect(checkTarget({ bytes: 5 * 1024, width: 200, height: 230, format: "JPEG" }, t).issues).toEqual(["5 KB is under the 10 KB minimum"]);
    expect(checkTarget({ bytes: 30 * 1024, width: 200, height: 230, format: "JPEG" }, t)).toEqual({ pass: true, issues: [], active: true });
  });

  it("supports max and min dimension modes and 1000-byte KB", () => {
    expect(checkTarget({ bytes: 1, width: 900, height: 500, format: "PNG" }, { ...none, width: 800, dimMode: "max" }).issues).toEqual(["Width is 900 px, at most 800 px allowed"]);
    expect(checkTarget({ bytes: 1, width: 300, height: 500, format: "PNG" }, { ...none, height: 600, dimMode: "min" }).pass).toBe(false);
    // 50,500 bytes is 49.3 KB (1024) but 50.5 KB (1000).
    expect(checkTarget({ bytes: 50_500, format: "JPEG" }, { ...none, maxKb: 50 }).pass).toBe(true);
    expect(checkTarget({ bytes: 50_500, format: "JPEG" }, { ...none, maxKb: 50, base: 1000 }).pass).toBe(false);
  });
});
