import { describe, expect, it } from "vitest";
import { baseName, containRect, coverCrop, dragFocus, padIndex, ratioLabel } from "./geometry";
import { cellRects, hitCell, layoutProblem, relPx } from "./collage-layout";
import { CANVAS_BY_ID, COLLAGE_TEMPLATES } from "./collage-templates";
import { combineLayout, fitScale, scaleLayout, type CombineOptions } from "./combine-layout";
import { gridPostTiles, gridTiles, postingOrder, sizeTileCount, sizeTiles, tileName } from "./split-layout";
import { applyBrightness, mmToPx, packSheet, PHOTO_SPECS, setJpegDpi, SHEETS } from "./passport";
import { SHOT_SIZES, SHOT_TEMPLATES, barHeight, shotLayout } from "./screenshot-templates";
import { fpsLabel, frameDelays, frameSize, gifDelay, repeatValue, totalDuration } from "./gif-timing";

describe("geometry", () => {
  it("cover-crops to the destination aspect, centred", () => {
    expect(coverCrop(2000, 1000, 100, 100)).toEqual({ x: 500, y: 0, w: 1000, h: 1000 });
    expect(coverCrop(2000, 1000, 100, 100, 0, 0.5)).toEqual({ x: 0, y: 0, w: 1000, h: 1000 });
    const z = coverCrop(2000, 1000, 100, 100, 0.5, 0.5, 2);
    expect(z).toEqual({ x: 750, y: 250, w: 500, h: 500 });
  });
  it("contains with letterboxing", () => {
    expect(containRect(200, 100, 100, 100)).toEqual({ x: 0, y: 25, w: 100, h: 50 });
  });
  it("moves the focus with the drag, clamped", () => {
    // 2000×1000 in a 100×100 cell: the crop is 1000 px wide, 10 source px per display px.
    const f = dragFocus(2000, 1000, 100, 100, 1, { x: 0.5, y: 0.5 }, -10, 0);
    expect(f.x).toBeCloseTo(0.5 + 100 / 2000);
    expect(dragFocus(2000, 1000, 100, 100, 1, { x: 0.99, y: 0.5 }, -500, 0).x).toBe(1);
  });
  it("labels ratios", () => {
    expect(ratioLabel(1080, 1350)).toBe("4:5");
    expect(ratioLabel(1920, 1080)).toBe("16:9");
    expect(ratioLabel(1200, 627)).toBe("1.91:1");
  });
  it("makes safe names and padded numbers", () => {
    expect(baseName("my:photo.final.jpg")).toBe("my-photo.final");
    expect(baseName(".png")).toBe("image");
    expect(padIndex(3, 12)).toBe("03");
    expect(padIndex(3, 9)).toBe("3");
  });
});

describe("collage layouts", () => {
  it("ships at least 20 templates with unique ids and known canvases", () => {
    expect(COLLAGE_TEMPLATES.length).toBeGreaterThanOrEqual(20);
    expect(new Set(COLLAGE_TEMPLATES.map((t) => t.id)).size).toBe(COLLAGE_TEMPLATES.length);
    for (const t of COLLAGE_TEMPLATES) expect(CANVAS_BY_ID.has(t.canvas), t.id).toBe(true);
  });
  for (const t of COLLAGE_TEMPLATES)
    it(`${t.id} tiles its grid exactly`, () => {
      expect(layoutProblem(t.cells, t.cols, t.rows)).toBe("");
    });
  it("catches overlaps and holes", () => {
    expect(layoutProblem([[0, 0, 1, 1]], 2, 1)).toMatch(/covered 0 times/);
    expect(layoutProblem([[0, 0, 2, 1], [1, 0, 1, 1]], 2, 1)).toMatch(/covered 2 times/);
  });
  it("puts exactly `spacing` between cells and `border` around the outside", () => {
    const r = cellRects([[0, 0, 1, 1], [1, 0, 1, 1]], 2, 1, 1000, 500, 20, 30);
    expect(r[0]).toEqual({ x: 30, y: 30, w: 460, h: 440 });
    expect(r[1].x - (r[0].x + r[0].w)).toBe(20);
    expect(r[1].x + r[1].w).toBe(970);
  });
  it("keeps gaps equal across uneven splits", () => {
    const t = COLLAGE_TEMPLATES.find((x) => x.id === "feature-left")!;
    const r = cellRects(t.cells, t.cols, t.rows, 1500, 1000, 12, 0);
    expect(r[1].x - (r[0].x + r[0].w)).toBeCloseTo(12);
    expect(r[2].y - (r[1].y + r[1].h)).toBeCloseTo(12);
    expect(r[0].h).toBeCloseTo(1000);
  });
  it("finds the cell under a point", () => {
    const r = cellRects([[0, 0, 1, 1], [1, 0, 1, 1]], 2, 1, 100, 50, 0, 0);
    expect(hitCell(r, 75, 10)).toBe(1);
    expect(hitCell(r, 500, 10)).toBe(-1);
  });
  it("scales spacing with the canvas", () => {
    expect(relPx(2, 1080, 1350)).toBe(22);
  });
});

describe("combine images", () => {
  const sizes = [
    { width: 400, height: 300 },
    { width: 200, height: 200 },
  ];
  const base: CombineOptions = { mode: "row", columns: 2, match: "none", align: "center", gap: 10, padding: 5 };
  it("joins side by side at natural size", () => {
    const l = combineLayout(sizes, base);
    expect(l.width).toBe(5 + 400 + 10 + 200 + 5);
    expect(l.height).toBe(310);
    expect(l.rects[1]).toEqual({ x: 415, y: 55, w: 200, h: 200 });
  });
  it("matches heights to the smallest", () => {
    const l = combineLayout(sizes, { ...base, match: "smallest", gap: 0, padding: 0 });
    expect(l.height).toBe(200);
    expect(l.rects[0].w).toBeCloseTo(266.667, 2);
    expect(l.width).toBe(467);
  });
  it("stacks top to bottom matched to the largest width", () => {
    const l = combineLayout(sizes, { ...base, mode: "column", match: "largest", gap: 0, padding: 0 });
    expect(l.width).toBe(400);
    expect(l.rects[1]).toEqual({ x: 0, y: 300, w: 400, h: 400 });
    expect(l.height).toBe(700);
  });
  it("lays out a grid with equal cells", () => {
    const l = combineLayout([...sizes, { width: 400, height: 100 }], { ...base, mode: "grid", columns: 2, gap: 0, padding: 0, align: "start" });
    expect(l.width).toBe(800);
    expect(l.height).toBe(600);
    expect(l.rects[2]).toEqual({ x: 0, y: 300, w: 400, h: 100 });
  });
  it("shrinks oversized outputs", () => {
    const k = fitScale(40000, 1000, 16384, 160_000_000);
    expect(40000 * k).toBeLessThanOrEqual(16384);
    expect(fitScale(1000, 1000, 16384, 160_000_000)).toBe(1);
    const s = scaleLayout(combineLayout(sizes, base), 0.5);
    expect(s.width).toBe(310);
  });
  it("handles an empty list", () => {
    expect(combineLayout([], base)).toEqual({ width: 0, height: 0, rects: [] });
  });
});

describe("image splitter", () => {
  it("covers the image with no gaps for uneven sizes", () => {
    const t = gridTiles(1001, 500, 2, 3);
    expect(t).toHaveLength(6);
    expect(t.filter((x) => x.row === 0).reduce((a, x) => a + x.w, 0)).toBe(1001);
    expect(t[5]).toEqual({ row: 1, col: 2, x: 667, y: 250, w: 334, h: 250 });
  });
  it("cuts fixed-size tiles, keeping or dropping the remainder", () => {
    expect(sizeTiles(250, 100, 100, 100, true).map((x) => x.w)).toEqual([100, 100, 50]);
    expect(sizeTiles(250, 100, 100, 100, false)).toHaveLength(2);
    expect(sizeTileCount(250, 250, 100, 100, true)).toBe(9);
  });
  it("orders tiles for posting bottom-right first", () => {
    const order = postingOrder(gridTiles(300, 200, 2, 3)).map((x) => `${x.row}${x.col}`);
    expect(order).toEqual(["12", "11", "10", "02", "01", "00"]);
  });
  it("crops a 3-column grid post without upscaling", () => {
    const g = gridPostTiles(3000, 3000, 3, "4:5");
    expect(g.tiles).toHaveLength(9);
    // 3 × 4:5 tiles over 3 rows: aspect 2.4 : 3 → full height, 2400 px wide.
    expect(g.crop.w).toBeCloseTo(2400);
    expect(g.crop.h).toBeCloseTo(3000);
    expect(g.tileW).toBe(800);
    expect(g.tileH).toBe(1000);
    const big = gridPostTiles(6000, 4000, 2, "1:1");
    expect(big.tileW).toBe(1080);
    expect(big.tileH).toBe(1080);
  });
  it("names tiles", () => {
    expect(tileName("beach.jpg", { row: 1, col: 2 }, "png")).toBe("beach-r2-c3.png");
    expect(tileName("beach.jpg", { row: 0, col: 0 }, "jpg", { n: 9, total: 9 })).toBe("beach-post-9-r1-c1.jpg");
  });
});

describe("passport photo", () => {
  it("converts mm to px at 300 dpi", () => {
    expect(mmToPx(35, 300)).toBe(413);
    expect(mmToPx(45, 300)).toBe(531);
    expect(mmToPx(50.8, 300)).toBe(600);
    expect(PHOTO_SPECS.find((s) => s.id === "us")!.widthMm).toBeCloseTo(50.8);
  });
  it("packs 35 × 45 mm photos on a 4 × 6 in sheet", () => {
    const s = SHEETS[0];
    const W = mmToPx(s.widthMm, 300);
    const H = mmToPx(s.heightMm, 300);
    expect([W, H]).toEqual([1200, 1800]);
    const l = packSheet(W, H, 413, 531, 24, 24, 99);
    // Portrait sheet: 2 × 3 = 6; landscape: 4 × 2 = 8.
    expect(l.landscape).toBe(true);
    expect(l.capacity).toBe(8);
    expect(l.slots).toHaveLength(8);
    const few = packSheet(W, H, 413, 531, 24, 24, 3);
    expect(few.slots).toHaveLength(3);
    // Every copy stays on the sheet.
    for (const p of l.slots) {
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.x + 413).toBeLessThanOrEqual(l.width);
      expect(p.y + 531).toBeLessThanOrEqual(l.height);
    }
  });
  it("brightens and darkens without touching alpha", () => {
    const d = new Uint8ClampedArray([100, 200, 250, 128]);
    applyBrightness(d, 20);
    expect([...d]).toEqual([120, 240, 255, 128]);
    applyBrightness(d, -50);
    expect([...d]).toEqual([60, 120, 128, 128]);
  });
  it("writes the DPI into a JFIF header", () => {
    const jfif = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 0xff, 0xd9]);
    const out = setJpegDpi(jfif, 300);
    expect([...out.slice(13, 18)]).toEqual([1, 1, 44, 1, 44]);
    expect(out.length).toBe(jfif.length);
  });
  it("adds a JFIF header when there is none", () => {
    const bare = new Uint8Array([0xff, 0xd8, 0xff, 0xdb, 0, 2, 0xff, 0xd9]);
    const out = setJpegDpi(bare, 600);
    expect(out.length).toBe(bare.length + 18);
    expect([...out.slice(2, 4)]).toEqual([0xff, 0xe0]);
    expect([...out.slice(14, 18)]).toEqual([2, 88, 2, 88]);
    expect([...out.slice(20)]).toEqual([0xff, 0xdb, 0, 2, 0xff, 0xd9]);
    expect(setJpegDpi(new Uint8Array([1, 2, 3]), 300)).toEqual(new Uint8Array([1, 2, 3]));
  });
});

describe("screenshot beautifier", () => {
  it("ships at least 20 styles with unique ids", () => {
    expect(SHOT_TEMPLATES.length).toBeGreaterThanOrEqual(20);
    expect(new Set(SHOT_TEMPLATES.map((t) => t.id)).size).toBe(SHOT_TEMPLATES.length);
  });
  it("fits the canvas to the screenshot in Auto size", () => {
    const l = shotLayout(1000, 600, { frame: "none", padding: 10, radius: 2 });
    expect(l.width).toBe(1200);
    expect(l.height).toBe(800);
    expect(l.shot).toEqual({ x: 100, y: 100, w: 1000, h: 600 });
    expect(l.radius).toBe(20);
  });
  it("adds a title bar above the screenshot", () => {
    const l = shotLayout(1000, 600, { frame: "browser-light", padding: 0, radius: 0 });
    expect(l.bar).toBe(barHeight(1000));
    expect(l.shot.y).toBe(l.bar);
    expect(l.height).toBe(600 + l.bar);
  });
  it("scales into a fixed size, centred inside the padding", () => {
    const size = SHOT_SIZES.find((s) => s.id === "16x9")!;
    const l = shotLayout(1000, 1000, { frame: "none", padding: 10, radius: 0 }, size);
    expect(l.width).toBe(1920);
    expect(l.card.h).toBeCloseTo(1080 - 216);
    expect(l.card.x).toBeCloseTo((1920 - 864) / 2);
    const retina = shotLayout(1000, 1000, { frame: "none", padding: 10, radius: 0 }, size, 2);
    expect(retina.width).toBe(3840);
  });
});

describe("gif timing", () => {
  it("rounds delays to what GIF stores, with a 20 ms floor", () => {
    expect(gifDelay(104)).toBe(100);
    expect(gifDelay(5)).toBe(20);
    expect(gifDelay(Number.NaN)).toBe(100);
    expect(fpsLabel(100)).toBe("10 fps");
    expect(fpsLabel(30)).toBe("33.3 fps");
  });
  it("uses per-frame delays when asked", () => {
    expect(frameDelays([500, undefined, 0], 200, true)).toEqual([500, 200, 200]);
    expect(frameDelays([500, undefined], 200, false)).toEqual([200, 200]);
    expect(totalDuration([500, 200, 200])).toBe(900);
  });
  it("maps loop choices to the repeat field", () => {
    expect(repeatValue("forever", 0)).toBe(0);
    expect(repeatValue("once", 5)).toBe(-1);
    expect(repeatValue("count", 3)).toBe(3);
    expect(repeatValue("count", 0)).toBe(-1);
  });
  it("sizes frames from the first image or a fixed shape", () => {
    expect(frameSize(480, "first", { width: 1600, height: 900 })).toEqual({ width: 480, height: 270 });
    expect(frameSize(500, "4:5")).toEqual({ width: 500, height: 625 });
    expect(frameSize(5, "1:1")).toEqual({ width: 16, height: 16 });
  });
});
