import { describe, expect, it } from "vitest";
import { commit, initHistory, redo, undo, HISTORY_LIMIT } from "./history";

describe("history", () => {
  it("undoes and redoes", () => {
    let h = initHistory(1);
    h = commit(h, 2, undefined, 0);
    h = commit(h, 3, undefined, 10);
    expect(h.present).toBe(3);
    h = undo(h);
    expect(h.present).toBe(2);
    h = undo(h);
    expect(h.present).toBe(1);
    expect(undo(h)).toBe(h);
    h = redo(h);
    expect(h.present).toBe(2);
    h = commit(h, 9, undefined, 20);
    expect(h.future).toEqual([]);
  });

  it("merges rapid edits with the same key", () => {
    let h = initHistory(0);
    h = commit(h, 1, "vol", 0);
    h = commit(h, 2, "vol", 100);
    h = commit(h, 3, "vol", 200);
    expect(h.past).toEqual([0]);
    h = commit(h, 4, "vol", 5000);
    expect(h.past).toEqual([0, 3]);
  });

  it("is bounded", () => {
    let h = initHistory(0);
    for (let i = 1; i <= HISTORY_LIMIT + 20; i++) h = commit(h, i, undefined, i * 1000);
    expect(h.past.length).toBe(HISTORY_LIMIT);
  });
});
