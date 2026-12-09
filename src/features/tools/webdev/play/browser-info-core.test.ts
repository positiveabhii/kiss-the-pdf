import { describe, expect, it } from "vitest";
import { aspectRatio, reportText, utcOffsetLabel, yesNo } from "./browser-info-core";

describe("browser info helpers", () => {
  it("formats UTC offsets (getTimezoneOffset is positive west of UTC)", () => {
    expect(utcOffsetLabel(-330)).toBe("UTC+05:30");
    expect(utcOffsetLabel(300)).toBe("UTC-05:00");
    expect(utcOffsetLabel(0)).toBe("UTC+00:00");
    expect(utcOffsetLabel(-345)).toBe("UTC+05:45");
  });
  it("reduces aspect ratios", () => {
    expect(aspectRatio(1920, 1080)).toBe("16:9");
    expect(aspectRatio(1440, 900)).toBe("8:5");
    expect(aspectRatio(390, 844)).toBe("0.46:1");
    expect(aspectRatio(0, 10)).toBe("—");
  });
  it("builds an aligned text report", () => {
    const t = reportText([{ title: "Screen", rows: [{ label: "Width", value: "1920" }, { label: "Pixel ratio", value: "2" }] }]);
    expect(t).toBe("Browser information\n===================\n\nScreen\n------\nWidth:       1920\nPixel ratio: 2\n");
  });
  it("prints yes/no/unknown", () => {
    expect([yesNo(true), yesNo(false), yesNo(undefined)]).toEqual(["Yes", "No", "Unknown"]);
  });
});
