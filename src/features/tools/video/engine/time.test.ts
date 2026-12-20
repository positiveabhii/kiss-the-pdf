import { describe, expect, it } from "vitest";
import { formatTime, formatTimecode, frameAt, frameCount, humanDuration, parseTime, snapToFrame } from "./time";

describe("time", () => {
  it("formats clock times", () => {
    expect(formatTime(0)).toBe("0:00.0");
    expect(formatTime(65.25, 3)).toBe("1:05.250");
    expect(formatTime(3723, 0)).toBe("1:02:03");
    expect(formatTime(59.96, 1)).toBe("1:00.0");
    expect(formatTime(NaN)).toBe("--:--");
  });

  it("formats SMPTE timecode", () => {
    expect(formatTimecode(0, 30)).toBe("00:00:00:00");
    expect(formatTimecode(1.5, 30)).toBe("00:00:01:15");
    expect(formatTimecode(3600 + 61 + 29 / 30, 30)).toBe("01:01:01:29");
  });

  it("counts frames", () => {
    expect(frameAt(1, 30)).toBe(30);
    expect(frameAt(0.999999999, 30)).toBe(30);
    expect(frameCount(1, 30)).toBe(30);
    expect(frameCount(1.01, 30)).toBe(31);
    expect(snapToFrame(1.017, 30)).toBeCloseTo(31 / 30);
  });

  it("parses typed times", () => {
    expect(parseTime("75")).toBe(75);
    expect(parseTime("1:15")).toBe(75);
    expect(parseTime("1:15,5")).toBe(75.5);
    expect(parseTime("01:02:03.250")).toBeCloseTo(3723.25);
    expect(parseTime("1m15s")).toBe(75);
    expect(parseTime("90s")).toBe(90);
    expect(parseTime("1:75")).toBeNull();
    expect(parseTime("abc")).toBeNull();
    expect(parseTime("")).toBeNull();
  });

  it("describes durations", () => {
    expect(humanDuration(4.44)).toBe("4.4 s");
    expect(humanDuration(200)).toBe("3 min 20 s");
    expect(humanDuration(3900)).toBe("1 h 5 min");
  });
});
