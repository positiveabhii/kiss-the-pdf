import { describe, expect, it } from "vitest";

import { diffDocuments, diffSeq, MAX_LINES, normalizer, pageRef, type DiffOptions, type DocText, type Op } from "./diff";

const EXACT: DiffOptions = { ignoreCase: false, ignoreWhitespace: false, ignorePunctuation: false };

const doc = (name: string, ...pages: string[][]): DocText => ({ name, pages });

/** Compact form of an edit script, e.g. "==-+=". */
const shape = (ops: Op[]) => ops.map((o) => o.t).join("");

/** Replays an edit script and checks it really turns `a` into `b`, in order. */
function expectValidScript(a: string[], b: string[], ops: Op[]) {
  let i = 0;
  let j = 0;
  for (const op of ops) {
    if (op.t === "=") {
      expect(op.i).toBe(i);
      expect(op.j).toBe(j);
      expect(a[op.i]).toBe(b[op.j]);
      i++;
      j++;
    } else if (op.t === "-") {
      expect(op.i).toBe(i++);
    } else {
      expect(op.j).toBe(j++);
    }
  }
  expect(i).toBe(a.length);
  expect(j).toBe(b.length);
}

const edits = (ops: Op[]) => ops.filter((o) => o.t !== "=").length;

describe("diffSeq", () => {
  it("returns only equal ops for identical sequences", () => {
    const a = ["a", "b", "c"];
    expect(diffSeq(a, [...a])).toEqual([
      { t: "=", i: 0, j: 0 },
      { t: "=", i: 1, j: 1 },
      { t: "=", i: 2, j: 2 },
    ]);
  });

  it("returns [] for two empty sequences", () => {
    expect(diffSeq([], [])).toEqual([]);
  });

  it("reports everything as inserted or deleted when one side is empty", () => {
    expect(diffSeq([], ["a", "b"])).toEqual([
      { t: "+", j: 0 },
      { t: "+", j: 1 },
    ]);
    expect(diffSeq(["a", "b"], [])).toEqual([
      { t: "-", i: 0 },
      { t: "-", i: 1 },
    ]);
  });

  it("detects an insertion in the middle", () => {
    expect(diffSeq(["a", "c"], ["a", "b", "c"])).toEqual([
      { t: "=", i: 0, j: 0 },
      { t: "+", j: 1 },
      { t: "=", i: 1, j: 2 },
    ]);
  });

  it("detects a deletion in the middle", () => {
    expect(diffSeq(["a", "b", "c"], ["a", "c"])).toEqual([
      { t: "=", i: 0, j: 0 },
      { t: "-", i: 1 },
      { t: "=", i: 2, j: 1 },
    ]);
  });

  it("detects a replacement as delete + insert", () => {
    expect(diffSeq(["a", "b", "c"], ["a", "x", "c"])).toEqual([
      { t: "=", i: 0, j: 0 },
      { t: "-", i: 1 },
      { t: "+", j: 1 },
      { t: "=", i: 2, j: 2 },
    ]);
  });

  it("detects insertions at the start and end", () => {
    expect(shape(diffSeq(["b"], ["a", "b", "c"]))).toBe("+=+");
  });

  it("anchors on unique lines when repeated lines surround them", () => {
    const a = ["{", "one", "}", "{", "two", "}"];
    const b = ["{", "one", "}", "{", "new", "}", "{", "two", "}"];
    const ops = diffSeq(a, b);
    expectValidScript(a, b, ops);
    expect(edits(ops)).toBe(3);
    expect(ops.filter((o) => o.t === "-")).toEqual([]);
  });

  it("produces a valid minimal script without any unique anchors (Myers path)", () => {
    const a = ["x", "y", "x", "y", "x"];
    const b = ["y", "x", "y", "x", "y", "x"];
    const ops = diffSeq(a, b);
    expectValidScript(a, b, ops);
    expect(edits(ops)).toBe(1);
  });

  it("produces a valid script for completely different sequences", () => {
    const a = ["a", "b", "c"];
    const b = ["x", "y"];
    const ops = diffSeq(a, b);
    expectValidScript(a, b, ops);
    expect(edits(ops)).toBe(5);
  });

  it("produces a valid script when lines are reordered", () => {
    const a = ["1", "2", "3", "4", "5"];
    const b = ["3", "4", "5", "1", "2"];
    const ops = diffSeq(a, b);
    expectValidScript(a, b, ops);
    expect(edits(ops)).toBe(4);
  });

  it("falls back to a plain replace when the distance exceeds maxD", () => {
    // No line is unique on both sides, so there are no anchors and Myers runs.
    const a = ["x", "x", "y", "y"];
    const b = ["y", "y", "x", "x"];
    expect(edits(diffSeq(a, b))).toBe(4);
    const ops = diffSeq(a, b, 1);
    expectValidScript(a, b, ops);
    expect(shape(ops)).toBe("----++++");
  });
});

describe("normalizer", () => {
  it("collapses whitespace and trims in every mode", () => {
    expect(normalizer(EXACT)("  Hello \t  World \n")).toBe("Hello World");
  });

  it("lower-cases only with ignoreCase", () => {
    expect(normalizer(EXACT)("Hello")).toBe("Hello");
    expect(normalizer({ ...EXACT, ignoreCase: true })("Hello")).toBe("hello");
  });

  it("strips punctuation and symbols only with ignorePunctuation", () => {
    expect(normalizer({ ...EXACT, ignorePunctuation: true })("Total: $1,000.00 (net)")).toBe("Total 100000 net");
    expect(normalizer(EXACT)("a, b.")).toBe("a, b.");
  });
});

describe("diffDocuments", () => {
  it("finds no changes in identical documents", async () => {
    const r = await diffDocuments(doc("a", ["one two", "three"]), doc("b", ["one two", "three"]), EXACT);
    expect(r).not.toBeNull();
    expect(r!.changes).toEqual([]);
    expect(r!.stats).toEqual({ wordsA: 3, wordsB: 3, added: 0, removed: 0, similarity: 100, changedSections: 0 });
  });

  it("treats two empty documents as 100% similar", async () => {
    const r = await diffDocuments(doc("a"), doc("b", [], ["  "]), EXACT);
    expect(r!.changes).toEqual([]);
    expect(r!.stats.similarity).toBe(100);
  });

  it("reports an inserted line as 'added' with context", async () => {
    const r = await diffDocuments(doc("a", ["alpha", "beta", "delta"]), doc("b", ["alpha", "beta", "gamma two", "delta"]), EXACT);
    expect(r!.changes).toHaveLength(1);
    const c = r!.changes[0];
    expect(c.kind).toBe("added");
    expect(c.added).toBe(2);
    expect(c.removed).toBe(0);
    expect(c.a).toEqual([]);
    expect(c.b).toEqual([{ kind: "ins", text: "gamma two" }]);
    expect(c.merged).toEqual([{ kind: "ins", text: "gamma two" }]);
    expect(c.before).toEqual(["alpha", "beta"]);
    expect(c.after).toEqual(["delta"]);
    expect(r!.stats).toMatchObject({ wordsA: 3, wordsB: 5, added: 2, removed: 0, changedSections: 1, similarity: 75 });
  });

  it("reports a deleted line as 'removed'", async () => {
    const r = await diffDocuments(doc("a", ["alpha", "beta", "gamma"]), doc("b", ["alpha", "gamma"]), EXACT);
    expect(r!.changes).toHaveLength(1);
    const c = r!.changes[0];
    expect(c.kind).toBe("removed");
    expect(c.a).toEqual([{ kind: "del", text: "beta" }]);
    expect(c.b).toEqual([]);
    expect(c.removed).toBe(1);
    expect(r!.stats.removed).toBe(1);
  });

  it("marks only the replaced word inside a changed line", async () => {
    const r = await diffDocuments(doc("a", ["The quick brown fox"]), doc("b", ["The quick red fox"]), EXACT);
    expect(r!.changes).toHaveLength(1);
    const c = r!.changes[0];
    expect(c.kind).toBe("changed");
    expect(c.a).toEqual([
      { kind: "equal", text: "The quick" },
      { kind: "del", text: "brown" },
      { kind: "equal", text: "fox" },
    ]);
    expect(c.b).toEqual([
      { kind: "equal", text: "The quick" },
      { kind: "ins", text: "red" },
      { kind: "equal", text: "fox" },
    ]);
    expect(c.merged).toEqual([
      { kind: "equal", text: "The quick" },
      { kind: "del", text: "brown" },
      { kind: "ins", text: "red" },
      { kind: "equal", text: "fox" },
    ]);
    expect(r!.stats).toEqual({ wordsA: 4, wordsB: 4, added: 1, removed: 1, similarity: 75, changedSections: 1 });
  });

  it("keeps separate changes separate and numbers them in order", async () => {
    const r = await diffDocuments(doc("a", ["one", "keep", "two"]), doc("b", ["uno", "keep", "dos"]), EXACT);
    expect(r!.changes.map((c) => [c.id, c.kind])).toEqual([
      [0, "changed"],
      [1, "changed"],
    ]);
    expect(r!.changes[0].after).toEqual(["keep"]);
    expect(r!.changes[1].before).toEqual(["keep"]);
  });

  it("treats case differences as changes by default", async () => {
    const r = await diffDocuments(doc("a", ["Hello World"]), doc("b", ["hello world"]), EXACT);
    expect(r!.changes).toHaveLength(1);
    expect(r!.changes[0].kind).toBe("changed");
    expect(r!.stats).toMatchObject({ added: 2, removed: 2 });
  });

  it("ignores case differences with ignoreCase", async () => {
    const r = await diffDocuments(doc("a", ["Hello World"]), doc("b", ["hello world"]), { ...EXACT, ignoreCase: true });
    expect(r!.changes).toEqual([]);
    expect(r!.stats.similarity).toBe(100);
  });

  it("ignores punctuation differences with ignorePunctuation", async () => {
    const a = doc("a", ["Hello, world!"]);
    const b = doc("b", ["Hello world"]);
    expect((await diffDocuments(a, b, EXACT))!.changes).toHaveLength(1);
    expect((await diffDocuments(a, b, { ...EXACT, ignorePunctuation: true }))!.changes).toEqual([]);
  });

  it("never reports runs of spaces inside a line", async () => {
    const r = await diffDocuments(doc("a", ["hello    world  "]), doc("b", [" hello world"]), EXACT);
    expect(r!.changes).toEqual([]);
  });

  it("reports re-wrapped lines as a 'formatting' change", async () => {
    const r = await diffDocuments(doc("a", ["hello world", "foo bar"]), doc("b", ["hello", "world foo bar"]), EXACT);
    expect(r!.changes).toHaveLength(1);
    const c = r!.changes[0];
    expect(c.kind).toBe("formatting");
    expect(c.added).toBe(0);
    expect(c.removed).toBe(0);
    expect(c.merged).toEqual([{ kind: "equal", text: "hello world foo bar" }]);
    expect(r!.stats).toMatchObject({ added: 0, removed: 0, similarity: 100, changedSections: 0 });
  });

  it("drops re-wrapped lines with ignoreWhitespace", async () => {
    const r = await diffDocuments(doc("a", ["hello world", "foo bar"]), doc("b", ["hello", "world foo bar"]), { ...EXACT, ignoreWhitespace: true });
    expect(r!.changes).toEqual([]);
  });

  it("still reports real word changes inside re-wrapped text with ignoreWhitespace", async () => {
    const r = await diffDocuments(doc("a", ["hello world", "foo bar"]), doc("b", ["hello", "world foo baz"]), { ...EXACT, ignoreWhitespace: true });
    expect(r!.changes).toHaveLength(1);
    expect(r!.changes[0].kind).toBe("changed");
    expect(r!.changes[0].merged).toEqual([
      { kind: "equal", text: "hello world foo" },
      { kind: "del", text: "bar" },
      { kind: "ins", text: "baz" },
    ]);
  });

  it("records the pages a change touches on each side", async () => {
    const a = doc("a", ["intro"], ["old one"], ["old two", "outro"]);
    const b = doc("b", ["intro", "new text"], ["outro"]);
    const r = await diffDocuments(a, b, EXACT);
    expect(r!.changes).toHaveLength(1);
    expect(r!.changes[0].aPages).toEqual([2, 3]);
    expect(r!.changes[0].bPages).toEqual([1, 1]);
  });

  it("anchors a pure insertion on the page of the nearest unchanged line", async () => {
    const a = doc("a", ["p1"], ["p2"]);
    const b = doc("b", ["p1"], ["p2", "extra"]);
    const r = await diffDocuments(a, b, EXACT);
    expect(r!.changes[0].kind).toBe("added");
    expect(r!.changes[0].aPages).toEqual([2, 2]);
    expect(r!.changes[0].bPages).toEqual([2, 2]);
  });

  it("limits context to two lines on each side", async () => {
    const a = doc("a", ["l1", "l2", "l3", "x", "l4", "l5", "l6"]);
    const b = doc("b", ["l1", "l2", "l3", "y", "l4", "l5", "l6"]);
    const r = await diffDocuments(a, b, EXACT);
    expect(r!.changes[0].before).toEqual(["l2", "l3"]);
    expect(r!.changes[0].after).toEqual(["l4", "l5"]);
  });

  it("returns null when cancelled", async () => {
    const r = await diffDocuments(doc("a", ["x"]), doc("b", ["y"]), EXACT, { isCancelled: () => true });
    expect(r).toBeNull();
  });

  it("reports progress, ending at total/total", async () => {
    const calls: [number, number][] = [];
    await diffDocuments(doc("a", ["x", "same", "z"]), doc("b", ["y", "same", "w"]), EXACT, { onProgress: (d, t) => calls.push([d, t]) });
    expect(calls[0]).toEqual([0, 2]);
    expect(calls[calls.length - 1]).toEqual([2, 2]);
  });

  it("refuses documents over the line limit", async () => {
    const huge = doc("a", Array.from({ length: MAX_LINES + 1 }, (_, i) => `line ${i}`));
    await expect(diffDocuments(huge, doc("b", ["x"]), EXACT)).rejects.toThrow("too large to compare");
  });
});

describe("pageRef", () => {
  it("formats single pages and spans", () => {
    expect(pageRef([3, 3])).toBe("p.3");
    expect(pageRef([3, 5])).toBe("pp.3–5");
  });
});
