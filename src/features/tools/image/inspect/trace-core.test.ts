import { describe, expect, it } from "vitest";
import ImageTracer from "imagetracerjs";
import { cornerColor, nearestPaletteColor, presetSettings, thresholdLineArt, traceSize, traceToSvg, tracerOptions, type TraceData } from "./trace-core";

/** 20 × 20 white image with a black 10 × 10 square in the middle. */
function square(): Uint8ClampedArray {
  const d = new Uint8ClampedArray(20 * 20 * 4).fill(255);
  for (let y = 5; y < 15; y++) for (let x = 5; x < 15; x++) d.set([0, 0, 0, 255], (y * 20 + x) * 4);
  return d;
}

describe("tracer options", () => {
  it("maps presets and clamps values", () => {
    const logo = tracerOptions(presetSettings("logo"));
    expect(logo).toMatchObject({ numberofcolors: 8, rightangleenhance: true, blurradius: 0, viewbox: true, strokewidth: 0 });
    expect(tracerOptions({ ...presetSettings("logo"), colors: 500, smoothing: 9 })).toMatchObject({ numberofcolors: 64, blurradius: 5 });
    const line = tracerOptions(presetSettings("lineart"));
    expect(line.numberofcolors).toBe(2);
    expect(line.pal).toHaveLength(2);
    expect(tracerOptions(presetSettings("detailed")).roundcoords).toBe(2);
  });

  it("thresholds line art and flattens transparency to white", () => {
    const d = new Uint8ClampedArray([30, 30, 30, 255, 200, 200, 200, 255, 0, 0, 0, 0]);
    thresholdLineArt(d, 128);
    expect([...d]).toEqual([0, 0, 0, 255, 255, 255, 255, 255, 255, 255, 255, 255]);
  });

  it("limits the trace size", () => {
    expect(traceSize(4000, 2000, 1000)).toEqual({ width: 1000, height: 500, scaled: true });
    expect(traceSize(800, 600, 1000)).toEqual({ width: 800, height: 600, scaled: false });
  });
});

describe("traceToSvg", () => {
  it("traces a real image into one path per colour", () => {
    const data = square();
    const td = ImageTracer.imagedataToTracedata({ width: 20, height: 20, data }, tracerOptions({ ...presetSettings("lineart"), speckle: 0 })) as TraceData;
    const r = traceToSvg(td, { width: 40, height: 40, places: 1, closeGaps: false });
    expect(r.svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 20 20">')).toBe(true);
    expect(r.svg.endsWith("</svg>")).toBe(true);
    expect(r.colors.sort()).toEqual(["#000000", "#ffffff"]);
    // The black square's outline runs along its edges.
    expect(r.svg).toMatch(/<path fill="#000000" d="M[^"]*5[^"]*15[^"]*Z"\/>/);
    const noBg = traceToSvg(td, { width: 20, height: 20, places: 1, closeGaps: true, dropColor: "#FFFFFF" });
    expect(noBg.colors).toEqual(["#000000"]);
    expect(noBg.svg).toContain('stroke="#000000" stroke-width="0.6"');
  });

  it("writes holes reversed and skips transparent layers", () => {
    const td: TraceData = {
      width: 10,
      height: 10,
      palette: [
        { r: 255, g: 0, b: 0, a: 255 },
        { r: 0, g: 0, b: 0, a: 0 },
      ],
      layers: [
        [
          { isholepath: false, holechildren: [1], segments: [{ type: "L", x1: 0, y1: 0, x2: 10, y2: 0 }, { type: "L", x1: 10, y1: 0, x2: 10, y2: 10 }, { type: "L", x1: 10, y1: 10, x2: 0, y2: 0 }] },
          { isholepath: true, holechildren: [], segments: [{ type: "L", x1: 2, y1: 2, x2: 4, y2: 2 }, { type: "Q", x1: 4, y1: 2, x2: 4.25, y2: 3.33, x3: 2, y3: 2 }] },
        ],
        [{ isholepath: false, holechildren: [], segments: [{ type: "L", x1: 0, y1: 0, x2: 1, y2: 1 }] }],
      ],
    };
    const r = traceToSvg(td, { width: 10, height: 10, places: 1, closeGaps: false });
    expect(r.paths).toBe(1);
    expect(r.svg).toContain('<path fill="#ff0000" d="M0 0L10 0L10 10L0 0ZM2 2Q4.3 3.3 4 2L2 2Z"/>');
  });
});

describe("background colour", () => {
  it("reads agreeing corners", () => {
    const d = square();
    expect(cornerColor(d, 20, 20)).toBe("#ffffff");
    d.set([1, 2, 3, 255], 0);
    expect(cornerColor(d, 20, 20)).toBeNull();
  });

  it("matches the nearest palette colour", () => {
    const pal = [
      { r: 250, g: 250, b: 248, a: 255 },
      { r: 10, g: 10, b: 10, a: 255 },
    ];
    expect(nearestPaletteColor(pal, "#ffffff")).toBe("#fafaf8");
    expect(nearestPaletteColor(pal, "#ff0000")).toBeNull();
  });
});
