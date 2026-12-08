import { describe, expect, it } from "vitest";
import { formatRelativeEn } from "./intl-shims";

describe("formatRelativeEn", () => {
  it("matches Intl.RelativeTimeFormat in English", () => {
    const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
    const cases: [number, Intl.RelativeTimeFormatUnit][] = [
      [3, "hour"],
      [-5, "minute"],
      [1, "day"],
      [-1, "day"],
      [0, "second"],
      [2, "year"],
      [-1, "month"],
      [1, "second"],
    ];
    for (const [v, u] of cases) expect(formatRelativeEn(v, u)).toBe(rtf.format(v, u));
  });
});
