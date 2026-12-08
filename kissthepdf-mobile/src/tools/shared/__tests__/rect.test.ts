import { describe, expect, it } from "vitest";
import { dragRect, FULL_RECT } from "../rect";

describe("dragRect", () => {
  const r = { left: 0.2, top: 0.2, right: 0.6, bottom: 0.7 };
  it("moves without resizing and stays on the page", () => {
    expect(dragRect(r, "move", 0.1, -0.1, 0.05)).toEqual({ left: 0.30000000000000004, top: 0.1, right: 0.7, bottom: 0.6 });
    const far = dragRect(r, "move", 5, 5, 0.05);
    expect(far.right).toBe(1);
    expect(far.bottom).toBe(1);
    expect(far.right - far.left).toBeCloseTo(0.4);
  });
  it("resizes from a corner, keeping a minimum size", () => {
    expect(dragRect(r, "br", 0.1, 0.1, 0.05)).toMatchObject({ left: 0.2, top: 0.2 });
    const squashed = dragRect(r, "tl", 1, 1, 0.05);
    expect(squashed.left).toBeCloseTo(0.55);
    expect(squashed.top).toBeCloseTo(0.65);
    expect(dragRect(FULL_RECT, "tr", 0.5, -0.5, 0.05)).toEqual(FULL_RECT);
  });
});
