import { readFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { convertCssUnits, fmt, scaleToCss, scaleToTailwind, spacingScale, spacingToCss, stepName, typeScale } from "./type-core";
import { detectFormat, readFontMeta } from "./type-font";

describe("type scale", () => {
  it("names steps like Tailwind", () => {
    expect([-3, -2, -1, 0, 1, 2, 3].map(stepName)).toEqual(["2xs", "xs", "sm", "base", "lg", "xl", "2xl"]);
  });
  it("computes a major third scale from 16px", () => {
    const s = typeScale(16, 1.25, 3, 2);
    expect(s.map((x) => x.name)).toEqual(["2xl", "xl", "lg", "base", "sm", "xs"]);
    expect(s[0].px).toBeCloseTo(31.25, 6);
    expect(s[3]).toMatchObject({ px: 16, rem: 1 });
    expect(s[5].px).toBeCloseTo(10.24, 6);
  });
  it("outputs CSS variables and Tailwind config", () => {
    const s = typeScale(16, 1.25, 1, 0);
    expect(scaleToCss(s, "rem")).toBe(":root {\n  --text-lg: 1.25rem;\n  --text-base: 1rem;\n}");
    expect(scaleToCss(s, "px")).toContain("--text-lg: 20px;");
    expect(scaleToTailwind(s, "rem")).toContain('"lg": ["1.25rem", { lineHeight: "1.3" }]');
  });
  it("rejects bad input", () => {
    expect(() => typeScale(0, 1.2, 1, 1)).toThrow();
    expect(() => typeScale(16, 1, 1, 1)).toThrow();
  });
  it("fmt trims zeros", () => {
    expect(fmt(1.5)).toBe("1.5");
    expect(fmt(0.123456)).toBe("0.1235");
    expect(fmt(-0.00001)).toBe("0");
  });
});

describe("spacing scale", () => {
  it("linear 8-pt", () => {
    const t = spacingScale("linear", 8, 4);
    expect(t.map((x) => [x.name, x.px])).toEqual([["0", 0], ["1", 8], ["2", 16], ["3", 24], ["4", 32]]);
    expect(spacingToCss(t, "rem")).toContain("--space-2: 1rem;");
    expect(spacingToCss(t, "rem")).toContain("--space-0: 0;");
  });
  it("t-shirt sizes", () => {
    const t = spacingScale("tshirt", 4, 5, 1.5, 16, false);
    expect(t.map((x) => `${x.name}=${x.px}`)).toEqual(["3xs=1", "2xs=2", "xs=4", "sm=6", "md=8"]);
  });
  it("ratio scale centres md on the base", () => {
    const t = spacingScale("ratio", 16, 5, 1.5, 16, false);
    const md = t.find((x) => x.name === "md")!;
    expect(md.px).toBe(16);
    expect(t.find((x) => x.name === "lg")!.px).toBe(24);
    expect(t.find((x) => x.name === "sm")!.px).toBeCloseTo(10.667, 3);
  });
});

describe("convertCssUnits", () => {
  const o = { from: "px" as const, to: "rem" as const, base: 16, precision: 4, keepBelowPx: 0, skipMedia: false };
  it("converts px values", () => {
    const r = convertCssUnits(".a { margin: 8px -24px 0px 1.5px; font-size: 18px; }", o);
    expect(r.css).toBe(".a { margin: 0.5rem -1.5rem 0 0.0938rem; font-size: 1.125rem; }");
    expect(r.count).toBe(5);
  });
  it("leaves comments, strings, urls and hairlines alone", () => {
    const css = `/* 16px */ .a { border: 1px solid; background: url(img-16px.png); content: "12px"; padding: 32px; }`;
    const r = convertCssUnits(css, { ...o, keepBelowPx: 1 });
    expect(r.css).toBe(`/* 16px */ .a { border: 1px solid; background: url(img-16px.png); content: "12px"; padding: 2rem; }`);
  });
  it("can skip media query conditions", () => {
    const r = convertCssUnits("@media (min-width: 768px) { .a { gap: 16px; } }", { ...o, skipMedia: true });
    expect(r.css).toBe("@media (min-width: 768px) { .a { gap: 1rem; } }");
  });
  it("converts rem back to px and ignores identifiers", () => {
    const r = convertCssUnits(".px-4rem { width: 2.5rem; }", { ...o, from: "rem", to: "px" });
    expect(r.css).toBe(".px-4rem { width: 40px; }");
  });
});

describe("font reader", () => {
  const ttf = readFileSync("public/fonts/NotoSans-Regular.ttf");
  const buf = ttf.buffer.slice(ttf.byteOffset, ttf.byteOffset + ttf.byteLength) as ArrayBuffer;

  it("reads names, metrics and cmap from a TTF", async () => {
    expect(detectFormat(buf)).toBe("TrueType");
    const m = await readFontMeta(buf);
    expect(m.parsed).toBe(true);
    expect(m.names.family).toBe("Noto Sans");
    expect(m.names.subfamily).toBe("Regular");
    expect(m.unitsPerEm).toBe(1000);
    expect(m.weightClass).toBe(400);
    expect(m.glyphCount).toBeGreaterThan(1000);
    expect(m.codepoints).toContain(0x41); // A
    expect(m.codepoints).toContain(0x20b9); // ₹
    expect(m.codepoints).not.toContain(0x4e00); // no CJK
  });

  it("reads the same data from a WOFF (zlib-compressed tables)", async () => {
    const v = new DataView(buf);
    const n = v.getUint16(4);
    const recs = Array.from({ length: n }, (_, i) => {
      const r = 12 + i * 16;
      const data = new Uint8Array(buf, v.getUint32(r + 8), v.getUint32(r + 12));
      const comp = deflateSync(data);
      return { tag: new Uint8Array(buf, r, 4), checksum: v.getUint32(r + 4), data, stored: comp.length < data.length ? new Uint8Array(comp) : data };
    });
    let size = 44 + n * 20;
    const offsets = recs.map((r) => {
      const at = size;
      size += (r.stored.length + 3) & ~3;
      return at;
    });
    const out = new Uint8Array(size);
    const w = new DataView(out.buffer);
    out.set([0x77, 0x4f, 0x46, 0x46]); // wOFF
    w.setUint32(4, 0x00010000);
    w.setUint32(8, size);
    w.setUint16(12, n);
    recs.forEach((r, i) => {
      const at = 44 + i * 20;
      out.set(r.tag, at);
      w.setUint32(at + 4, offsets[i]);
      w.setUint32(at + 8, r.stored.length);
      w.setUint32(at + 12, r.data.length);
      w.setUint32(at + 16, r.checksum);
      out.set(r.stored, offsets[i]);
    });
    expect(detectFormat(out.buffer)).toBe("WOFF");
    const m = await readFontMeta(out.buffer);
    expect(m.names.family).toBe("Noto Sans");
    expect(m.codepoints).toContain(0x20b9);
  });

  it("reports WOFF2 and junk honestly", async () => {
    const woff2 = new Uint8Array(48);
    woff2.set([0x77, 0x4f, 0x46, 0x32]);
    expect((await readFontMeta(woff2.buffer)).parsed).toBe(false);
    expect(detectFormat(new Uint8Array(20).buffer)).toBe("Unknown");
  });
});
