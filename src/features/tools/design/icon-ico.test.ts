import { describe, expect, it } from "vitest";
import { buildManifest, encodeIco, faviconHtml, iosContentsJson, iosFiles, normalisePath, pngSize } from "./icon-ico";

/** A minimal PNG header (signature + IHDR) with the given size, padded with `extra` bytes. */
function fakePng(w: number, h: number, extra = 10): Uint8Array {
  const b = new Uint8Array(33 + extra);
  b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]);
  const dv = new DataView(b.buffer);
  dv.setUint32(16, w);
  dv.setUint32(20, h);
  return b;
}

describe("encodeIco", () => {
  it("writes a valid ICONDIR header and entries", () => {
    const a = fakePng(16, 16, 5);
    const b = fakePng(32, 32, 7);
    const c = fakePng(256, 256, 1);
    const ico = encodeIco([a, b, c]);
    const dv = new DataView(ico.buffer);
    expect([dv.getUint16(0, true), dv.getUint16(2, true), dv.getUint16(4, true)]).toEqual([0, 1, 3]);
    // Entry 1: 16×16, 1 plane, 32 bpp, size, offset right after the 3 entries (6 + 48 = 54).
    expect([ico[6], ico[7], dv.getUint16(10, true), dv.getUint16(12, true), dv.getUint32(14, true), dv.getUint32(18, true)]).toEqual([16, 16, 1, 32, a.length, 54]);
    // Entry 2 starts after entry 1's data.
    expect(ico[22]).toBe(32);
    expect(dv.getUint32(22 + 12, true)).toBe(54 + a.length);
    // 256 is stored as 0.
    expect([ico[38], ico[39]]).toEqual([0, 0]);
    expect(ico.length).toBe(54 + a.length + b.length + c.length);
    // The PNG bytes are copied verbatim.
    expect(Array.from(ico.slice(54, 54 + 8))).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  });
  it("rejects bad input", () => {
    expect(() => encodeIco([])).toThrow();
    expect(() => encodeIco([new Uint8Array(40)])).toThrow("Not a PNG");
    expect(() => encodeIco([fakePng(512, 512)])).toThrow("256");
  });
  it("reads PNG size", () => {
    expect(pngSize(fakePng(48, 20))).toEqual({ width: 48, height: 20 });
  });
});

describe("manifest and HTML", () => {
  it("normalises paths", () => {
    expect(normalisePath("")).toBe("/");
    expect(normalisePath("icons")).toBe("/icons/");
    expect(normalisePath("https://cdn.x.com/i")).toBe("https://cdn.x.com/i/");
  });
  it("builds a manifest with optional maskable icon", () => {
    const m = JSON.parse(buildManifest({ name: "Acme Docs", shortName: "", themeColor: "#123456", backgroundColor: "#ffffff", maskable: true, path: "/static" }));
    expect(m.short_name).toBe("Acme Docs");
    expect(m.icons).toHaveLength(3);
    expect(m.icons[2]).toMatchObject({ src: "/static/maskable-icon-512x512.png", purpose: "maskable" });
    expect(m.display).toBe("standalone");
  });
  it("HTML snippet includes the SVG link only when there is one", () => {
    expect(faviconHtml({ path: "/", themeColor: "#000", svg: false })).not.toContain("favicon.svg");
    const html = faviconHtml({ path: "/", themeColor: "#000", svg: true });
    expect(html).toContain('<link rel="icon" href="/favicon.svg" type="image/svg+xml">');
    expect(html).toContain('<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">');
  });
});

describe("iOS app icon set", () => {
  it("Contents.json lists every slot with Xcode's keys", () => {
    const c = JSON.parse(iosContentsJson());
    expect(c.info).toEqual({ author: "xcode", version: 1 });
    expect(c.images).toContainEqual({ filename: "Icon-83.5@2x.png", idiom: "ipad", scale: "2x", size: "83.5x83.5" });
    expect(c.images).toContainEqual({ filename: "Icon-1024.png", idiom: "ios-marketing", scale: "1x", size: "1024x1024" });
  });
  it("files map to the right pixel sizes", () => {
    const f = iosFiles();
    expect(f.get("Icon-60@3x.png")).toBe(180);
    expect(f.get("Icon-83.5@2x.png")).toBe(167);
    expect(f.get("Icon-20.png")).toBe(20);
  });
});
