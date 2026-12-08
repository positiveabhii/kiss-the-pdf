// Copied from kissthepdf-web/src/features/tools/developer/json-lossless.test.ts.
import { describe, expect, it } from "vitest";

import { sortKeys, stringify } from "@web/features/tools/developer/json-core";
import { formatLossless } from "./json-lossless";

const SAMPLES = [
  `{"name":"KissThePDF","free":true,"tools":["merge","split"],"limits":null,"stats":{"categories":14,"uploads":0}}`,
  `[1, -2.5, 3e-7, {"a": [], "b": {}}, [[]], "x\\"y\\\\z", false]`,
  `  "just a string"  `,
  `42`,
  `{"nested":{"deeper":{"deepest":[1,{"k":"v"}]}}, "empty":[]}`,
];

describe("lossless JSON formatting", () => {
  it("matches JSON.stringify layout for ordinary JSON, in every indent mode", () => {
    for (const text of SAMPLES)
      for (const indent of ["2", "4", "tab", "min"] as const) {
        expect(formatLossless(text, indent).output).toBe(stringify(JSON.parse(text), indent));
      }
  });

  it("matches the old Sort keys output for ordinary JSON", () => {
    const text = `{"b":1,"a":{"d":[{"z":1,"y":2}],"c":3},"C":0}`;
    expect(formatLossless(text, "2", true).output).toBe(stringify(sortKeys(JSON.parse(text)), "2"));
  });

  it("keeps numbers, escapes and key order exactly as written", () => {
    const text = `{"id":12345678901234567890,"price":1.50,"n":1e3,"2":0,"1":0,"s":"\\u00e9\\/"}`;
    const { output, report } = formatLossless(text, "min");
    expect(output).toBe(text);
    expect(report.bigNumbers).toEqual(["12345678901234567890"]);
    // What JSON.parse + JSON.stringify would have done instead:
    expect(JSON.stringify(JSON.parse(text))).toBe(`{"1":0,"2":0,"id":12345678901234567000,"price":1.5,"n":1000,"s":"é/"}`);
  });

  it("keeps and reports repeated keys instead of silently dropping them", () => {
    const { output, report } = formatLossless(`{"a":1,"b":{"x":1,"x":2},"a":3}`, "2");
    expect(output).toBe(`{\n  "a": 1,\n  "b": {\n    "x": 1,\n    "x": 2\n  },\n  "a": 3\n}`);
    expect(report.duplicateKeys.sort()).toEqual(["a", "x"]);
  });

  it("sorts keys A–Z without touching values, keeping repeated keys in order", () => {
    expect(formatLossless(`{"b":1.0,"a":2,"b":3}`, "min", true).output).toBe(`{"a":2,"b":1.0,"b":3}`);
  });

  it("does not flag safe integers or negative small numbers", () => {
    expect(formatLossless(`[9007199254740991, -9007199254740991, 123456789012345.678]`, "min").report.bigNumbers).toEqual([]);
    expect(formatLossless(`[-9007199254740993]`, "min").report.bigNumbers).toEqual(["-9007199254740993"]);
  });

  it("handles very deep nesting without overflowing the stack", () => {
    const depth = 50_000;
    const text = "[".repeat(depth) + "]".repeat(depth);
    expect(formatLossless(text, "min").output).toBe(text);
  });
});
