import { describe, expect, it } from "vitest";
import { centreCrop, cropRect, fitSize, presetFor, scaledSize, textAnimation, wrapText } from "./layout";

const mono = (s: string) => s.length * 10;

describe("layout", () => {
  it("fits contain / cover / fill", () => {
    expect(fitSize(1920, 1080, 1080, 1920, "contain")).toEqual({ w: 1080, h: 607.5 });
    expect(fitSize(1920, 1080, 1080, 1920, "cover")).toEqual({ w: 1920 * (1920 / 1080), h: 1920 });
    expect(fitSize(100, 50, 30, 30, "fill")).toEqual({ w: 30, h: 30 });
  });

  it("crops by fractions and never to nothing", () => {
    expect(cropRect(1000, 500, { left: 0.1, right: 0.1, top: 0, bottom: 0.5 })).toEqual({ x: 100, y: 0, w: 800, h: 250 });
    expect(cropRect(100, 100, { left: 0.9, right: 0.9, top: 0, bottom: 0 }).w).toBeCloseTo(5);
  });

  it("finds the centred crop for a new aspect", () => {
    const c = centreCrop(1920, 1080, 9, 16);
    expect(c.top).toBe(0);
    expect(c.left).toBeCloseTo((1 - (9 / 16) / (16 / 9)) / 2);
    expect(centreCrop(1080, 1920, 16, 9).top).toBeGreaterThan(0.3);
    expect(centreCrop(1920, 1080, 16, 9)).toEqual({ left: 0, top: 0, right: 0, bottom: 0 });
  });

  it("scales to even sizes", () => {
    expect(scaledSize(1920, 1080, 720)).toEqual({ width: 1280, height: 720 });
    expect(scaledSize(1080, 1920, 720)).toEqual({ width: 720, height: 1280 });
    expect(scaledSize(641, 361, 1080)).toEqual({ width: 642, height: 362 });
  });

  it("knows presets by aspect", () => {
    expect(presetFor(1280, 720)?.id).toBe("16x9");
    expect(presetFor(720, 1280)?.id).toBe("9x16");
    expect(presetFor(1000, 1300)).toBeUndefined();
  });

  it("wraps words and breaks long ones", () => {
    expect(wrapText("one two three four", 90, mono)).toEqual(["one two", "three", "four"]);
    expect(wrapText("a\nb", 100, mono)).toEqual(["a", "b"]);
    expect(wrapText("abcdefghijkl", 50, mono)).toEqual(["abcde", "fghij", "kl"]);
    expect(wrapText("hi abcdefghijkl", 50, mono)).toEqual(["hi", "abcde", "fghij", "kl"]);
  });

  it("animates text entry", () => {
    expect(textAnimation("fade", 0, 5, 10).alpha).toBe(0);
    expect(textAnimation("fade", 1, 5, 10).alpha).toBe(1);
    expect(textAnimation("typewriter", 0.1, 5, 10).chars).toBe(2);
    expect(textAnimation("pop", 1, 5, 10).scale).toBeCloseTo(1);
    expect(textAnimation("none", 0, 5, 10)).toEqual({ alpha: 1, scale: 1, shift: 0, chars: 10 });
  });
});
