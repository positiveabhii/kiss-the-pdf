// Copied from kissthepdf-web/src/features/tools/developer/diff-core.test.ts by scripts/sync-from-web.mjs (source sha256 d72ae7c48746).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { applyPatch } from "diff";
import { describe, expect, it } from "vitest";
import { collapseRows, inlineDiff, inlineParts, lineDiff, splitLines, unifiedLines, unifiedPatch, type DiffOptions } from "./diff-core";

const none: DiffOptions = { ignoreWhitespace: false, ignoreCase: false, ignoreBlankLines: false };

describe("splitLines", () => {
  it("handles every line ending and a trailing newline", () => {
    expect(splitLines("a\r\nb\rc\nd\n")).toEqual(["a", "b", "c", "d"]);
    expect(splitLines("")).toEqual([]);
    expect(splitLines("\n")).toEqual([""]);
  });
});

describe("lineDiff", () => {
  it("finds added, removed and changed lines", () => {
    const r = lineDiff("one\ntwo\nthree\nfour", "one\n2\nthree\nfour\nfive", none)!;
    expect(r.rows.map((x) => x.kind)).toEqual(["same", "change", "same", "same", "add"]);
    expect(r.rows[1].left?.text).toBe("two");
    expect(r.rows[1].right?.text).toBe("2");
    expect(r.stats).toMatchObject({ additions: 2, deletions: 1, changed: 1, unchanged: 3 });
  });
  it("keeps original line numbers", () => {
    const r = lineDiff("a\nb\nc", "a\nc", none)!;
    expect(r.rows[1]).toEqual({ kind: "del", left: { no: 2, text: "b" } });
    expect(r.rows[2].left?.no).toBe(3);
    expect(r.rows[2].right?.no).toBe(2);
  });
  it("treats identical text as identical", () => {
    const r = lineDiff("x\ny", "x\ny\n", none)!;
    expect(r.stats.similarity).toBe(1);
    expect(r.rows.every((x) => x.kind === "same")).toBe(true);
  });
  it("can ignore whitespace, case and blank lines", () => {
    expect(lineDiff("if (a)  {", "if(a) {", { ...none, ignoreWhitespace: true })!.stats.changed).toBe(0);
    expect(lineDiff("Hello", "hello", { ...none, ignoreCase: true })!.stats.changed).toBe(0);
    expect(lineDiff("Hello", "hello", none)!.stats.changed).toBe(1);
    const blank = lineDiff("a\n\nb", "a\nb\n   \n", { ...none, ignoreBlankLines: true })!;
    expect(blank.rows.map((x) => x.kind)).toEqual(["same", "same"]);
    expect(blank.rows[1].left?.no).toBe(3);
  });
  it("pairs a block of removals with the following additions", () => {
    const r = lineDiff("a\nb\nc\nz", "A\nB\nz", none)!;
    expect(r.rows.map((x) => x.kind)).toEqual(["change", "change", "del", "same"]);
  });
});

describe("inlineParts", () => {
  it("marks only the changed words", () => {
    const { left, right } = inlineParts("the quick brown fox", "the slow brown fox");
    expect(left.filter((p) => p.type === "del").map((p) => p.text)).toEqual(["quick"]);
    expect(right.filter((p) => p.type === "add").map((p) => p.text)).toEqual(["slow"]);
    expect(left.map((p) => p.text).join("")).toBe("the quick brown fox");
  });
});

describe("collapseRows and unifiedLines", () => {
  it("hides long unchanged runs but keeps context", () => {
    const a = Array.from({ length: 20 }, (_, i) => `line ${i + 1}`).join("\n");
    const b = a.replace("line 10", "line ten");
    const items = collapseRows(lineDiff(a, b, none)!.rows, 3);
    expect(items.map((x) => (x.kind === "gap" ? `gap${x.count}` : x.kind))).toEqual(["gap6", "same", "same", "same", "change", "same", "same", "same", "gap7"]);
  });
  it("lists removed lines before added ones", () => {
    const u = unifiedLines(lineDiff("a\nb\nc", "x\ny\nc", none)!.rows);
    expect(u.map((l) => `${l.kind}:${l.text}`)).toEqual(["del:a", "del:b", "add:x", "add:y", "same:c"]);
  });
});

describe("inlineDiff", () => {
  it("diffs words and characters", () => {
    const w = inlineDiff("hello brave world", "hello new world", "word", { ignoreCase: false, ignoreWhitespace: false })!;
    expect(w.parts.filter((p) => p.type !== "same").map((p) => `${p.type}:${p.text}`)).toEqual(["del:brave", "add:new"]);
    const c = inlineDiff("kitten", "sitting", "char", { ignoreCase: false, ignoreWhitespace: false })!;
    // Levenshtein distance of kitten → sitting is 3 (2 substitutions + 1 insertion).
    expect(c.removed).toBe(2);
    expect(c.added).toBe(3);
  });
});

describe("unifiedPatch", () => {
  it("produces a patch that applies cleanly", () => {
    const a = "alpha\nbeta\ngamma\ndelta\n";
    const b = "alpha\nBETA\ngamma\ndelta\nepsilon\n";
    const patch = unifiedPatch(a, b);
    expect(patch).toContain("--- original.txt");
    expect(patch).toContain("+++ changed.txt");
    expect(patch).toContain("-beta\n+BETA");
    expect(applyPatch(a, patch)).toBe(b);
  });
});
