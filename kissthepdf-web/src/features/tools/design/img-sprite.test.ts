import { describe, expect, it } from "vitest";
import { classNames, packSprites, spriteCss, spriteJson } from "./img-sprite";

const A = { name: "home.png", w: 32, h: 32 };
const B = { name: "search.png", w: 16, h: 24 };
const C = { name: "user@2x.png", w: 48, h: 20 };

const overlaps = (a: { x: number; y: number; w: number; h: number }, b: typeof a) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe("packSprites", () => {
  it("row layout with padding", () => {
    const p = packSprites([A, B], "row", 2);
    expect(p.items.map((i) => [i.x, i.y])).toEqual([[2, 2], [36, 2]]);
    expect([p.width, p.height]).toEqual([54, 36]);
  });
  it("column layout", () => {
    const p = packSprites([A, B], "column", 0);
    expect(p.items[1]).toMatchObject({ x: 0, y: 32 });
    expect([p.width, p.height]).toEqual([32, 56]);
  });
  it("grid uses equal cells and centres sprites", () => {
    const p = packSprites([A, B, C], "grid", 0);
    // 2 columns, cell 48×32
    expect(p.items[1]).toMatchObject({ x: 48 + 16, y: 4 });
    expect([p.width, p.height]).toEqual([96, 64]);
    expect(packSprites([A, B, C], "grid", 0, 3).width).toBe(144);
  });
  it("packed layout never overlaps and keeps input order", () => {
    const many = Array.from({ length: 30 }, (_, i) => ({ name: `s${i}`, w: 10 + ((i * 7) % 30), h: 8 + ((i * 11) % 25) }));
    const p = packSprites(many, "packed", 1);
    expect(p.items.map((i) => i.name)).toEqual(many.map((i) => i.name));
    for (let i = 0; i < p.items.length; i++) {
      for (let j = i + 1; j < p.items.length; j++) expect(overlaps(p.items[i], p.items[j])).toBe(false);
      expect(p.items[i].x + p.items[i].w).toBeLessThanOrEqual(p.width);
      expect(p.items[i].y + p.items[i].h).toBeLessThanOrEqual(p.height);
    }
  });
  it("empty input", () => {
    expect(packSprites([], "packed")).toEqual({ items: [], width: 0, height: 0 });
  });
});

describe("outputs", () => {
  it("class names are safe and unique", () => {
    expect(classNames(["Home Icon.png", "home-icon.svg", "1st.png", "user@2x.png", "..."])).toEqual(["home-icon", "home-icon-2", "s1st", "user", "sprite"]);
  });
  it("CSS with retina halves sizes", () => {
    const p = packSprites([A, B], "row", 0);
    const css = spriteCss(p, { prefix: "icon", image: "sprite.png", retina: true });
    expect(css).toContain("background-size: 24px 16px;");
    expect(css).toContain(".icon-search {\n  width: 8px;\n  height: 12px;\n  background-position: -16px 0;");
    expect(spriteCss(p, { prefix: "icon", image: "s.png", retina: false })).toContain("background-position: -32px 0;");
  });
  it("JSON atlas in TexturePacker hash format", () => {
    const j = JSON.parse(spriteJson(packSprites([A], "row", 0), { image: "sprite.png", retina: false }));
    expect(j.frames["home.png"].frame).toEqual({ x: 0, y: 0, w: 32, h: 32 });
    expect(j.meta).toMatchObject({ image: "sprite.png", size: { w: 32, h: 32 }, scale: "1" });
  });
});
