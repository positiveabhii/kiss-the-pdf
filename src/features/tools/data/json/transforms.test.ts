import { describe, expect, it } from "vitest";
import { flattenJson, splitKey, unflattenJson } from "./flatten";
import { escapeJsonString, unescapeJsonString } from "./escape";
import { sortJsonKeys } from "./sort";
import { canonical, diffJson, diffReport } from "./diff";
import { childPath, toPointer } from "./path";

describe("flatten / unflatten", () => {
  const nested = { user: { name: "Ada", tags: ["a", "b"], address: { city: "London" } }, empty: {}, list: [] };
  it("flattens with dots", () => {
    expect(flattenJson(nested)).toEqual({ "user.name": "Ada", "user.tags.0": "a", "user.tags.1": "b", "user.address.city": "London", empty: {}, list: [] });
  });
  it("flattens with brackets and a custom separator", () => {
    expect(flattenJson({ a: [{ b: 1 }] }, { arrays: "brackets", separator: "/" })).toEqual({ "a[0]/b": 1 });
  });
  it("round-trips", () => {
    expect(unflattenJson(flattenJson(nested))).toEqual(nested);
    expect(unflattenJson(flattenJson(nested, { arrays: "brackets" }))).toEqual(nested);
    expect(unflattenJson(flattenJson([{ a: 1 }, { a: 2 }]))).toEqual([{ a: 1 }, { a: 2 }]);
  });
  it("splits keys", () => {
    expect(splitKey("a.b[2][0].c", ".")).toEqual(["a", "b", 2, 0, "c"]);
  });
  it("rejects scalars", () => {
    expect(() => flattenJson(5)).toThrow(/single value/);
    expect(() => unflattenJson([1])).toThrow(/flat JSON object/);
  });
});

describe("escape", () => {
  it("escapes quotes, newlines and unicode", () => {
    expect(escapeJsonString('He said "hi"\n\tok')).toBe('He said \\"hi\\"\\n\\tok');
    expect(escapeJsonString("café 😀", { asciiOnly: true, quotes: true })).toBe('"caf\\u00e9 \\ud83d\\ude00"');
    expect(escapeJsonString("a/b", { slashes: true })).toBe("a\\/b");
  });
  it("unescapes with or without quotes", () => {
    expect(unescapeJsonString('He said \\"hi\\"\\n')).toBe('He said "hi"\n');
    expect(unescapeJsonString('"{\\"a\\":1}"')).toBe('{"a":1}');
    expect(unescapeJsonString("caf\\u00e9")).toBe("café");
  });
  it("explains bad escapes", () => {
    expect(() => unescapeJsonString("bad \\x41")).toThrow(/Invalid escape "\\x"/);
    expect(() => unescapeJsonString('a "b" c')).toThrow(/Unescaped double quote/);
  });
});

describe("sort keys", () => {
  it("sorts recursively, keeps arrays", () => {
    expect(JSON.stringify(sortJsonKeys({ b: 1, a: { d: 1, c: [{ z: 1, y: 2 }] } }))).toBe('{"a":{"c":[{"y":2,"z":1}],"d":1},"b":1}');
  });
  it("supports natural and descending order", () => {
    expect(Object.keys(sortJsonKeys({ item10: 1, item2: 1, Item1: 1 }, { natural: true }) as object)).toEqual(["Item1", "item2", "item10"]);
    expect(Object.keys(sortJsonKeys({ a: 1, c: 1, b: 1 }, { order: "desc" }) as object)).toEqual(["c", "b", "a"]);
  });
});

describe("diff", () => {
  it("ignores key order and lists paths", () => {
    const a = { id: 1, name: "Ada", tags: ["x"], meta: { "first name": "A" } };
    const b = { name: "Ada L", id: 1, tags: ["x", "y"], meta: {}, extra: true };
    expect(diffJson(a, b)).toEqual([
      { kind: "changed", path: "$.name", before: "Ada", after: "Ada L" },
      { kind: "added", path: "$.tags[1]", after: "y" },
      { kind: "removed", path: '$.meta["first name"]', before: "A" },
      { kind: "added", path: "$.extra", after: true },
    ]);
    expect(diffJson({ a: 1, b: 2 }, { b: 2, a: 1 })).toEqual([]);
  });
  it("can ignore array order", () => {
    expect(diffJson([1, 2, 3], [3, 1, 2], { ignoreArrayOrder: true })).toEqual([]);
    expect(diffJson([{ a: 1 }, { a: 2 }], [{ a: 2 }, { a: 3 }], { ignoreArrayOrder: true })).toEqual([{ kind: "changed", path: "$[1].a", before: 1, after: 3 }]);
  });
  it("reports type changes and writes a report", () => {
    const d = diffJson({ v: "1" }, { v: 1 });
    expect(d).toEqual([{ kind: "changed", path: "$.v", before: "1", after: 1 }]);
    expect(diffReport(d)).toBe('~ $.v: "1" → 1');
  });
  it("canonicalises", () => {
    expect(canonical({ b: [1, { d: 1, c: 2 }], a: null })).toBe('{"a":null,"b":[1,{"c":2,"d":1}]}');
  });
});

describe("paths", () => {
  it("builds JSONPath and JSON Pointer", () => {
    expect(childPath(childPath("$", "a b"), 0)).toBe('$["a b"][0]');
    expect(toPointer(["a/b", 0, "m~n"])).toBe("/a~1b/0/m~0n");
  });
});
