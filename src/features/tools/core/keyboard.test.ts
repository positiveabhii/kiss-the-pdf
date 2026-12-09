import { describe, expect, it, vi } from "vitest";

import {
  cascadePoint,
  centredRect,
  clampGrowDelta,
  clampMoveDelta,
  clampRect,
  createAnnouncer,
  focusAfterDelete,
  isEditableTarget,
  keyIntent,
  keyResizePoint,
  moveRect,
  msgAdded,
  msgDeleted,
  msgMoved,
  msgResized,
  neighbourId,
  objectName,
  pageLabel,
  positionedName,
  readingOrder,
  resizeFromCorner,
  shortText,
  stepFor,
  visibleCenter,
  STEP,
  STEP_LARGE,
} from "./keyboard";

const PAGE = { width: 600, height: 800 };

describe("step sizes", () => {
  it("is 1 pt, or 10 pt with Shift", () => {
    expect(stepFor(false)).toBe(STEP);
    expect(stepFor(undefined)).toBe(1);
    expect(stepFor(true)).toBe(STEP_LARGE);
    expect(STEP_LARGE).toBe(10);
  });
});

describe("keyIntent", () => {
  it("moves with arrows, y pointing down", () => {
    expect(keyIntent({ key: "ArrowLeft" })).toEqual({ kind: "move", dx: -1, dy: 0 });
    expect(keyIntent({ key: "ArrowRight" })).toEqual({ kind: "move", dx: 1, dy: 0 });
    expect(keyIntent({ key: "ArrowUp" })).toEqual({ kind: "move", dx: 0, dy: -1 });
    expect(keyIntent({ key: "ArrowDown", shiftKey: true })).toEqual({ kind: "move", dx: 0, dy: 10 });
  });

  it("resizes with Alt + arrows", () => {
    expect(keyIntent({ key: "ArrowRight", altKey: true })).toEqual({ kind: "resize", dw: 1, dh: 0 });
    expect(keyIntent({ key: "ArrowUp", altKey: true, shiftKey: true })).toEqual({ kind: "resize", dw: 0, dh: -10 });
  });

  it("leaves Ctrl / Cmd combinations to the browser, OS and screen reader", () => {
    expect(keyIntent({ key: "ArrowLeft", ctrlKey: true })).toBeNull();
    expect(keyIntent({ key: "ArrowLeft", metaKey: true })).toBeNull();
    expect(keyIntent({ key: "ArrowLeft", ctrlKey: true, altKey: true })).toBeNull();
    expect(keyIntent({ key: "Backspace", metaKey: true })).toBeNull();
  });

  it("deletes once per press", () => {
    expect(keyIntent({ key: "Delete" })).toEqual({ kind: "delete" });
    expect(keyIntent({ key: "Backspace" })).toEqual({ kind: "delete" });
    expect(keyIntent({ key: "Delete", repeat: true })).toBeNull();
    expect(keyIntent({ key: "Delete", shiftKey: true })).toBeNull();
    expect(keyIntent({ key: "Delete", altKey: true })).toBeNull();
  });

  it("maps Escape, Enter and Tab", () => {
    expect(keyIntent({ key: "Escape" })).toEqual({ kind: "deselect" });
    expect(keyIntent({ key: "Enter" })).toEqual({ kind: "activate" });
    expect(keyIntent({ key: "Enter", shiftKey: true })).toBeNull();
    expect(keyIntent({ key: "Tab" })).toEqual({ kind: "tab", dir: 1 });
    expect(keyIntent({ key: "Tab", shiftKey: true })).toEqual({ kind: "tab", dir: -1 });
    expect(keyIntent({ key: "Tab", altKey: true })).toBeNull();
  });

  it("ignores everything else", () => {
    expect(keyIntent({ key: "a" })).toBeNull();
    expect(keyIntent({ key: " " })).toBeNull();
  });
});

describe("isEditableTarget", () => {
  it("recognises text-entry elements", () => {
    expect(isEditableTarget({ tagName: "INPUT" })).toBe(true);
    expect(isEditableTarget({ tagName: "textarea" })).toBe(true);
    expect(isEditableTarget({ tagName: "SELECT" })).toBe(true);
    expect(isEditableTarget({ tagName: "DIV", isContentEditable: true })).toBe(true);
  });
  it("lets buttons, the page and non-elements through", () => {
    expect(isEditableTarget({ tagName: "BUTTON" })).toBe(false);
    expect(isEditableTarget({ tagName: "DIV", isContentEditable: false })).toBe(false);
    expect(isEditableTarget(null)).toBe(false);
    expect(isEditableTarget("INPUT")).toBe(false);
  });
});

describe("clampRect / moveRect", () => {
  it("keeps a rect on the page", () => {
    expect(clampRect({ x: -5, y: 790, width: 100, height: 20 }, PAGE)).toEqual({ x: 0, y: 780, width: 100, height: 20 });
  });
  it("enforces the minimum and maximum size", () => {
    expect(clampRect({ x: 10, y: 10, width: 1, height: 2000 }, PAGE)).toEqual({ x: 10, y: 0, width: 6, height: 800 });
  });
  it("moves and stops at the edges", () => {
    const r = { x: 10, y: 10, width: 100, height: 20 };
    expect(moveRect(r, 5, -3, PAGE)).toEqual({ x: 15, y: 7, width: 100, height: 20 });
    expect(moveRect(r, -50, -50, PAGE)).toEqual({ x: 0, y: 0, width: 100, height: 20 });
    expect(moveRect(r, 1000, 1000, PAGE)).toEqual({ x: 500, y: 780, width: 100, height: 20 });
  });
});

describe("resizeFromCorner", () => {
  const r = { x: 100, y: 100, width: 80, height: 40 };
  it("moves the dragged corner and pins the opposite one", () => {
    expect(resizeFromCorner(r, "se", { x: 200, y: 160 }, PAGE)).toEqual({ x: 100, y: 100, width: 100, height: 60 });
    expect(resizeFromCorner(r, "nw", { x: 90, y: 80 }, PAGE)).toEqual({ x: 90, y: 80, width: 90, height: 60 });
  });
  it("never goes below the minimum size", () => {
    expect(resizeFromCorner(r, "se", { x: 100, y: 100 }, PAGE)).toEqual({ x: 100, y: 100, width: 6, height: 6 });
  });
  it("keeps proportions and stays on the page when aspect-locked", () => {
    const out = resizeFromCorner(r, "se", { x: 1000, y: 120 }, PAGE, 2);
    expect(out.width / out.height).toBeCloseTo(2);
    expect(out.x + out.width).toBeLessThanOrEqual(PAGE.width);
    expect(out.width).toBeCloseTo(500);
  });
  it("matches a keyboard resize built with keyResizePoint", () => {
    expect(resizeFromCorner(r, "se", keyResizePoint(r, 10, 0), PAGE)).toEqual({ x: 100, y: 100, width: 90, height: 40 });
    expect(resizeFromCorner(r, "se", keyResizePoint(r, 0, -10), PAGE)).toEqual({ x: 100, y: 100, width: 80, height: 30 });
  });
  it("shrinks and grows an aspect-locked box from the keyboard", () => {
    const smaller = resizeFromCorner(r, "se", keyResizePoint(r, -10, 0, 2), PAGE, 2);
    expect(smaller).toEqual({ x: 100, y: 100, width: 70, height: 35 });
    const taller = resizeFromCorner(r, "se", keyResizePoint(r, 0, 10, 2), PAGE, 2);
    expect(taller).toEqual({ x: 100, y: 100, width: 100, height: 50 });
  });
});

describe("clampMoveDelta", () => {
  const b = { x: 10, y: 20, width: 100, height: 50 };
  it("passes moves that stay on the page", () => {
    expect(clampMoveDelta(b, PAGE, 5, -5)).toEqual({ x: 5, y: -5 });
  });
  it("stops at each edge", () => {
    expect(clampMoveDelta(b, PAGE, -30, -30)).toEqual({ x: -10, y: -20 });
    expect(clampMoveDelta(b, PAGE, 1000, 1000)).toEqual({ x: 490, y: 730 });
  });
  it("doesn't snap back an object that already hangs off the page", () => {
    const off = { x: -40, y: 780, width: 100, height: 50 };
    expect(clampMoveDelta(off, PAGE, -10, 10)).toEqual({ x: 0, y: 0 });
    expect(clampMoveDelta(off, PAGE, 10, -10)).toEqual({ x: 10, y: -10 });
  });
});

describe("clampGrowDelta", () => {
  const b = { x: 500, y: 700, width: 90, height: 50 };
  it("limits growth to the page", () => {
    expect(clampGrowDelta(b, PAGE, 100, 0)).toEqual({ dw: 10, dh: 0 });
    expect(clampGrowDelta(b, PAGE, 0, 100)).toEqual({ dw: 0, dh: 50 });
  });
  it("stops shrinking at the minimum", () => {
    expect(clampGrowDelta(b, PAGE, -200, -10, 4)).toEqual({ dw: -86, dh: -10 });
  });
});

describe("centredRect", () => {
  it("centres a box on a point", () => {
    expect(centredRect({ x: 300, y: 400 }, { width: 120, height: 80 }, PAGE)).toEqual({ x: 240, y: 360, width: 120, height: 80 });
  });
  it("keeps the box on the page near an edge", () => {
    expect(centredRect({ x: 10, y: 795 }, { width: 120, height: 80 }, PAGE)).toEqual({ x: 0, y: 720, width: 120, height: 80 });
  });
});

describe("cascadePoint", () => {
  it("keeps a free spot", () => {
    expect(cascadePoint({ x: 300, y: 400 }, [{ x: 100, y: 100 }], PAGE)).toEqual({ x: 300, y: 400 });
  });
  it("steps past objects already centred there", () => {
    const taken = [{ x: 300, y: 400 }, { x: 312, y: 412 }];
    expect(cascadePoint({ x: 300, y: 400 }, taken, PAGE)).toEqual({ x: 324, y: 424 });
  });
  it("stays on the page", () => {
    expect(cascadePoint({ x: 595, y: 795 }, [{ x: 595, y: 795 }], PAGE)).toEqual({ x: 595, y: 795 });
  });
});

describe("visibleCenter", () => {
  const page = { x: 100, y: -300, width: 600, height: 800 };
  it("is the centre of the on-screen part, in page-local coordinates", () => {
    const viewport = { x: 0, y: 0, width: 1000, height: 700 };
    // visible: x 100..700, y 0..500 → centre (400, 250) → local (300, 550)
    expect(visibleCenter(page, [viewport])).toEqual({ x: 300, y: 550 });
  });
  it("intersects every clip", () => {
    const viewport = { x: 0, y: 0, width: 1000, height: 700 };
    const scroller = { x: 50, y: 100, width: 400, height: 300 };
    // visible: x 100..450, y 100..400 → centre (275, 250) → local (175, 550)
    expect(visibleCenter(page, [viewport, scroller])).toEqual({ x: 175, y: 550 });
  });
  it("falls back to the page centre when nothing is visible", () => {
    expect(visibleCenter(page, [{ x: 0, y: 2000, width: 10, height: 10 }])).toEqual({ x: 300, y: 400 });
  });
});

describe("readingOrder / neighbourId", () => {
  const items = [
    { id: "c", x: 300, y: 200 },
    { id: "b", x: 300, y: 12 },
    { id: "a", x: 20, y: 15 },
    { id: "d", x: 20, y: 400 },
  ];
  it("goes top to bottom, left to right within a row", () => {
    expect(readingOrder(items)).toEqual(["a", "b", "c", "d"]);
  });
  it("treats objects outside the tolerance as separate rows", () => {
    expect(readingOrder(items, 1)).toEqual(["b", "a", "c", "d"]);
  });
  it("keeps input order for ties and handles empty input", () => {
    expect(readingOrder([{ id: "x", x: 5, y: 5 }, { id: "y", x: 5, y: 5 }])).toEqual(["x", "y"]);
    expect(readingOrder([])).toEqual([]);
  });
  it("steps without wrapping", () => {
    const order = ["a", "b", "c"];
    expect(neighbourId(order, "a", 1)).toBe("b");
    expect(neighbourId(order, "c", 1)).toBeNull();
    expect(neighbourId(order, "a", -1)).toBeNull();
    expect(neighbourId(order, "c", -1)).toBe("b");
  });
  it("enters at the first object going forward only", () => {
    expect(neighbourId(["a", "b"], null, 1)).toBe("a");
    expect(neighbourId(["a", "b"], null, -1)).toBeNull();
    expect(neighbourId([], null, 1)).toBeNull();
    expect(neighbourId(["a"], "gone", 1)).toBe("a");
  });
  it("picks the next object after a delete, else the previous", () => {
    expect(focusAfterDelete(["a", "b", "c"], "b")).toBe("c");
    expect(focusAfterDelete(["a", "b", "c"], "c")).toBe("b");
    expect(focusAfterDelete(["a"], "a")).toBeNull();
  });
});

describe("wording", () => {
  it("shortens content to one line", () => {
    expect(shortText("  Invoice\n total ")).toBe("Invoice total");
    const long = shortText("x".repeat(100));
    expect(long).toHaveLength(40);
    expect(long.endsWith("…")).toBe(true);
  });
  it("names objects by type and content", () => {
    expect(objectName("Text box", "Invoice total")).toBe("Text box: Invoice total");
    expect(objectName("Rectangle")).toBe("Rectangle");
    expect(objectName("Sticky note", "   ")).toBe("Sticky note");
  });
  it("adds a position only when there are several", () => {
    expect(positionedName("Rectangle", 1, 3)).toBe("Rectangle, 2 of 3");
    expect(positionedName("Rectangle", 0, 1)).toBe("Rectangle");
  });
  it("labels pages", () => {
    expect(pageLabel(2, 7)).toBe("Page 2 of 7");
    expect(pageLabel(2, 0)).toBe("Page 2");
  });
  it("formats announcements", () => {
    expect(msgAdded("Text box", 2)).toBe("Text box added on page 2");
    expect(msgDeleted("Text box: Invoice total")).toBe("Text box: Invoice total deleted");
    expect(msgMoved(120.4, 339.6)).toBe("Moved to 120, 340 points");
    expect(msgMoved(-0.2, 0)).toBe("Moved to 0, 0 points");
    expect(msgResized(200.2, 79.9)).toBe("Resized to 200 by 80 points");
  });
});

describe("createAnnouncer", () => {
  it("speaks once after a burst settles", () => {
    vi.useFakeTimers();
    const said: string[] = [];
    const a = createAnnouncer((t) => said.push(t), 500);
    a.settle("Moved to 1, 0 points");
    vi.advanceTimersByTime(100);
    a.settle("Moved to 2, 0 points");
    vi.advanceTimersByTime(100);
    a.settle("Moved to 3, 0 points");
    expect(said).toEqual([]);
    vi.advanceTimersByTime(500);
    expect(said).toEqual(["Moved to 3, 0 points"]);
    vi.useRealTimers();
  });
  it("lets an immediate message replace a pending one", () => {
    vi.useFakeTimers();
    const said: string[] = [];
    const a = createAnnouncer((t) => said.push(t), 500);
    a.settle("Moved to 3, 0 points");
    a.say("Rectangle deleted");
    vi.advanceTimersByTime(1000);
    expect(said).toEqual(["Rectangle deleted"]);
    vi.useRealTimers();
  });
  it("cancels", () => {
    vi.useFakeTimers();
    const said: string[] = [];
    const a = createAnnouncer((t) => said.push(t), 500);
    a.settle("x");
    a.cancel();
    vi.advanceTimersByTime(1000);
    expect(said).toEqual([]);
    vi.useRealTimers();
  });
});
