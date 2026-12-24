import { describe, expect, it } from "vitest";
import { optimize } from "svgo/browser";
import { aspectLabel, inspectSvg, SAMPLE_SVG } from "./svg-inspect";
import { fitRect, outputSize, rasterName } from "./svg-raster";
import { DEFAULT_OPTIONS, savings, svgoConfig } from "./svg-optimize";

describe("inspectSvg", () => {
  it("reads size, viewBox, elements, colours and title", () => {
    const r = inspectSvg(SAMPLE_SVG);
    expect(r.width).toBe("240");
    expect(r.viewBox).toBe("0 0 240 240");
    expect(r.size).toEqual({ width: 240, height: 240 });
    expect(r.aspect).toBe("1:1");
    expect(r.title).toBe("Sample badge");
    expect(r.elements.find((e) => e.tag === "stop")?.count).toBe(2);
    expect(r.colors.map((c) => c.hex)).toEqual(expect.arrayContaining(["#5b3df5", "#ff9ccf", "#1a1a1a", "#ffffff", "#ffd45c"]));
    expect(r.flags.filter((f) => f.level === "danger")).toHaveLength(0);
  });

  it("flags scripts, handlers, javascript: URLs and external references", () => {
    const evil = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 20" onload="alert(1)">
      <script>alert(2)</script>
      <a href="javascript:alert(3)"><rect width="5" height="5" onclick="x()"/></a>
      <image href="https://tracker.example/p.png"/>
      <style>@import url("https://fonts.example/x.css"); text { font-family: "Inter", sans-serif; fill: rgb(255 0 0) }</style>
      <foreignObject><div/></foreignObject>
    </svg>`;
    const r = inspectSvg(evil);
    const labels = r.flags.map((f) => f.label);
    expect(labels).toEqual(expect.arrayContaining(["Script elements", "Event handlers", "javascript: URL", "External references", "foreignObject"]));
    expect(r.flags.find((f) => f.label === "Event handlers")?.vars?.list).toContain("onload");
    expect(r.flags.find((f) => f.label === "Event handlers")?.vars?.list).toContain("onclick");
    expect(r.fonts).toEqual(["Inter", "sans-serif"]);
    expect(r.colors[0].hex).toBe("#ff0000");
    expect(r.size).toEqual({ width: 10, height: 20 });
    expect(r.aspect).toBe("1:2");
  });

  it("rejects non-SVG input", () => {
    expect(() => inspectSvg("")).toThrow(/Paste SVG/);
    expect(() => inspectSvg("<html></html>")).toThrow(/no <svg>/);
  });

  it("aspect labels", () => {
    expect(aspectLabel(1920, 1080)).toBe("16:9");
    expect(aspectLabel(100.5, 50)).toBe("2.01:1");
  });
});

describe("raster sizing", () => {
  const n = { width: 240, height: 120 };
  it("scales and keeps aspect", () => {
    expect(outputSize(n, { mode: "scale", scale: 2, width: 0, height: 0 })).toEqual({ width: 480, height: 240 });
    expect(outputSize(n, { mode: "width", scale: 1, width: 1000, height: 0 })).toEqual({ width: 1000, height: 500 });
    expect(outputSize(n, { mode: "height", scale: 1, width: 0, height: 50 })).toEqual({ width: 100, height: 50 });
    expect(outputSize(n, { mode: "exact", scale: 1, width: 512, height: 512 })).toEqual({ width: 512, height: 512 });
    expect(() => outputSize(n, { mode: "scale", scale: 0, width: 0, height: 0 })).toThrow();
  });
  it("letterboxes into an exact box", () => {
    expect(fitRect(n, { width: 512, height: 512 })).toEqual({ x: 0, y: 128, width: 512, height: 256 });
  });
  it("names files", () => {
    expect(rasterName("logo.svg", "png", 2)).toBe("logo@2x.png");
    expect(rasterName("logo.svg", "jpg", 1)).toBe("logo.jpg");
  });
});

describe("svgo config", () => {
  it("optimizes the sample and keeps the viewBox and title", () => {
    const out = optimize(SAMPLE_SVG, svgoConfig(DEFAULT_OPTIONS)).data;
    expect(out.length).toBeLessThan(SAMPLE_SVG.length * 0.8);
    expect(out).toContain('viewBox="0 0 240 240"');
    expect(out).toContain("<title>");
    expect(out).not.toContain("<metadata");
    expect(out).not.toContain("<!--");
  });
  it("respects toggles", () => {
    const keep = optimize(SAMPLE_SVG, svgoConfig({ ...DEFAULT_OPTIONS, keepComments: true, keepIds: true, removeDimensions: true, pretty: true })).data;
    expect(keep).toContain("<!--");
    expect(keep).toContain('id="grad1"');
    expect(keep).not.toMatch(/<svg[^>]*\swidth=/);
    expect(keep.split("\n").length).toBeGreaterThan(3);
  });
  it("strips scripts and handlers", () => {
    const out = optimize(`<svg xmlns="http://www.w3.org/2000/svg" onload="x()"><script>alert(1)</script><rect width="1" height="1"/></svg>`, svgoConfig(DEFAULT_OPTIONS)).data;
    expect(out).not.toContain("script");
    expect(out).not.toContain("onload");
  });
  it("savings", () => {
    expect(savings(1000, 400)).toEqual({ bytes: 600, percent: 60 });
    expect(savings(0, 0).percent).toBe(0);
  });
});
