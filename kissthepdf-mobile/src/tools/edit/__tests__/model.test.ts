import { describe, expect, it } from "vitest";
import { canRedo, canUndo, commit, initHistory, redo, undo } from "../history";
import {
  copyToPages,
  erasedBy,
  hitTest,
  keepOnPage,
  nextFieldName,
  rotatePoints,
  topHit,
  translateObject,
  type EditObject,
  type InkObj,
  type LineObj,
  type ShapeObj,
} from "../model";

const rect: ShapeObj = { id: "r", page: 0, opacity: 1, type: "rect", x: 10, y: 10, w: 100, h: 50, stroke: "#000000", fill: null, strokeWidth: 2 };
const filled: ShapeObj = { ...rect, id: "f", fill: "#ff0000" };
const line: LineObj = { id: "l", page: 0, opacity: 1, type: "line", a: { x: 0, y: 200 }, b: { x: 100, y: 200 }, stroke: "#000000", strokeWidth: 2 };
const ink: InkObj = { id: "i", page: 1, opacity: 1, type: "ink", points: [{ x: 0, y: 0 }, { x: 50, y: 50 }], smooth: false, stroke: "#000000", strokeWidth: 3 };

describe("object model", () => {
  it("hit-tests outlines only near the edge and filled shapes anywhere", () => {
    expect(hitTest(rect, { x: 60, y: 35 }, 4)).toBe(false);
    expect(hitTest(rect, { x: 10, y: 35 }, 4)).toBe(true);
    expect(hitTest(filled, { x: 60, y: 35 }, 4)).toBe(true);
    expect(hitTest(line, { x: 50, y: 203 }, 4)).toBe(true);
    expect(hitTest(line, { x: 50, y: 220 }, 4)).toBe(false);
  });

  it("finds the topmost object on the right page", () => {
    const objs: EditObject[] = [filled, { ...filled, id: "top" }, ink];
    expect(topHit(objs, 0, { x: 50, y: 30 }, 4)?.id).toBe("top");
    expect(topHit(objs, 1, { x: 50, y: 30 }, 4)).toBeNull();
    expect(topHit(objs, 1, { x: 25, y: 25 }, 4)?.id).toBe("i");
  });

  it("erases what a fast swipe passes over, on that page only", () => {
    const objs: EditObject[] = [line, rect, ink];
    const hit = erasedBy(objs, 0, [{ x: 50, y: 150 }, { x: 50, y: 260 }], 4);
    expect([...hit]).toEqual(["l"]);
  });

  it("moves, turns and copies objects without changing the original", () => {
    const moved = translateObject(line, 5, -5);
    expect(moved.a).toEqual({ x: 5, y: 195 });
    expect(line.a).toEqual({ x: 0, y: 200 });
    const turned = rotatePoints(line, 90);
    expect(turned.a.x).toBeCloseTo(50);
    expect(turned.a.y).toBeCloseTo(150);
    const copies = copyToPages(rect, [0, 1, 2], [{ width: 595, height: 842 }, { width: 595, height: 842 }, { width: 50, height: 50 }]);
    expect(copies.map((c) => c.page)).toEqual([1, 2]);
    expect(new Set(copies.map((c) => c.id)).size).toBe(2);
  });

  it("pulls objects dragged off the page back into reach", () => {
    const off = translateObject(rect, 2000, 0);
    const back = keepOnPage(off, { width: 595, height: 842 });
    expect(back.x).toBeLessThanOrEqual(595);
  });

  it("names new form fields uniquely", () => {
    expect(nextFieldName("Text", ["Text 1", "Text 2"])).toBe("Text 3");
  });
});

describe("undo / redo", () => {
  it("steps back and forward and drops the redo branch on a new edit", () => {
    let h = initHistory<number[]>([]);
    h = commit(h, [1]);
    h = commit(h, [1, 2]);
    expect(canUndo(h)).toBe(true);
    h = undo(h);
    expect(h.present).toEqual([1]);
    expect(canRedo(h)).toBe(true);
    h = redo(h);
    expect(h.present).toEqual([1, 2]);
    h = undo(h);
    h = commit(h, [9]);
    expect(canRedo(h)).toBe(false);
    expect(undo(h).present).toEqual([1]);
  });

  it("ignores no-op commits and caps its length", () => {
    let h = initHistory(0);
    expect(commit(h, 0)).toBe(h);
    for (let i = 1; i <= 10; i++) h = commit(h, i, 5);
    expect(h.past.length).toBe(5);
    expect(undo(undo(undo(undo(undo(undo(h)))))).present).toBe(5);
  });
});

describe("selection handles", () => {
  it("puts corner handles on a turned box and the rotate knob above its top edge", async () => {
    const { handlesOf, handleAt } = await import("../model");
    const box: EditObject = { id: "b", page: 0, opacity: 1, type: "whiteout", x: 0, y: 100, w: 100, h: 40, fill: "#ffffff", angle: 180 };
    const hs = handlesOf(box, 20);
    expect(hs.filter((h) => h.kind === "corner")).toHaveLength(4);
    const knob = hs.find((h) => h.kind === "rotate")!;
    // Turned upside down: the knob is below the box on screen.
    expect(knob.at.x).toBeCloseTo(50);
    expect(knob.at.y).toBeCloseTo(160);
    expect(handleAt(box, { x: 51, y: 158 }, 8, 20)?.kind).toBe("rotate");
    expect(handleAt(line, { x: 99, y: 201 }, 8, 20)).toMatchObject({ kind: "end", which: "b" });
    expect(handlesOf({ id: "n", page: 0, opacity: 1, type: "note", kind: "sticky", x: 0, y: 0, contents: "", author: "", color: "#ffd400", createdAt: "" }, 20)).toEqual([]);
  });
});
