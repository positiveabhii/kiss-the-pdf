import { describe, expect, it } from "vitest";
import { findDuplicateKeys, jsonStats, locateJsonError, parseJsonLoc, repairJson, validateJson } from "./validate";

describe("repairJson", () => {
  it("turns JSON5 into strict JSON", () => {
    const src = `{
      // a comment
      name: 'Ada',
      /* block */ tags: ['x', 'y',],
      n: +1, f: .5, g: 5., hex: 0x1F,
      bad: NaN, inf: -Infinity,
    }`;
    const { text, fixes } = repairJson(src);
    expect(JSON.parse(text)).toEqual({ name: "Ada", tags: ["x", "y"], n: 1, f: 0.5, g: 5, hex: 31, bad: null, inf: null });
    expect(fixes).toEqual(expect.arrayContaining(["comments", "single-quotes", "unquoted-keys", "trailing-commas", "number-format", "hex-numbers", "special-numbers"]));
  });
  it("converts Python dict literals", () => {
    expect(JSON.parse(repairJson(`{'ok': True, 'v': None, 'x': False}`).text)).toEqual({ ok: true, v: null, x: false });
  });
  it("leaves valid JSON and string contents untouched", () => {
    const src = `{"url":"http://a.b/c // not a comment","s":"it's, ok]","e":1e+5}`;
    const r = repairJson(src);
    expect(r.text).toBe(src);
    expect(r.fixes).toEqual([]);
  });
  it("escapes double quotes inside single-quoted strings", () => {
    expect(JSON.parse(repairJson(`['say "hi"', 'it\\'s']`).text)).toEqual(['say "hi"', "it's"]);
  });
});

describe("validateJson", () => {
  it("reports line and column", () => {
    const r = validateJson('{\n  "a": 1,\n  "b": }');
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.line).toBe(3);
      expect(r.message).toMatch(/line 3/);
    }
  });
  it("offers a repair with hints for trailing commas", () => {
    const r = validateJson('{"a": [1, 2,],}');
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.hints.join(" ")).toMatch(/comma/);
      expect(JSON.parse(r.repaired!.text)).toEqual({ a: [1, 2] });
    }
  });
  it("recognises JSON Lines", () => {
    const r = validateJson('{"a":1}\n{"a":2}');
    expect(!r.ok && r.hints[0]).toMatch(/JSON Lines/);
  });
  it("warns about duplicate keys", () => {
    const r = validateJson('{"a":1,"b":{"a":2},"a":3}');
    expect(r.ok && r.warnings[0]).toMatch(/"a"/);
  });
});

describe("stats", () => {
  it("counts keys, values and depth", () => {
    expect(jsonStats({ a: [1, { b: null }], c: "x" })).toEqual({ rootType: "object", keys: 3, values: 6, depth: 4, arrays: 1, objects: 2 });
  });
  it("finds only same-object duplicates", () => {
    expect(findDuplicateKeys('{"a":1,"b":{"a":2}}')).toEqual([]);
    expect(findDuplicateKeys('[{"id":1},{"id":2}]')).toEqual([]);
  });
});

describe("locateJsonError", () => {
  it("returns null for valid JSON", () => {
    expect(locateJsonError('{"a":[1,-2.5e3,true,null,"x\\n"]}')).toBeNull();
  });
  it("pinpoints common mistakes", () => {
    expect(locateJsonError("[1,2,]")).toEqual({ offset: 5, message: "Trailing comma before ]" });
    expect(locateJsonError("{'a':1}")!.message).toMatch(/double quotes/);
    expect(locateJsonError('{"a":1')!.message).toBe("Missing closing } at the end");
    expect(locateJsonError('{"a":1} {"b":2}')!.offset).toBe(8);
    expect(locateJsonError('{"a": undefined}')!.message).toMatch(/Unexpected word "undefined"/);
    expect(locateJsonError('"tab\there"')!.message).toMatch(/Control character/);
  });
  it("parseJsonLoc throws with line and column", () => {
    expect(() => parseJsonLoc('{\n  "a": 1,\n}')).toThrow("Invalid JSON at line 3, column 1: Trailing comma before }.");
  });
});
