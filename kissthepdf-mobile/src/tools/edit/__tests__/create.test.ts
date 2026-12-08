import { describe, expect, it } from "vitest";
import { DEFAULT_STYLE, defaultObject, dragObject } from "../create";
import { fieldSpec } from "../model";

describe("creating objects", () => {
  it("makes shapes from a drag in any direction and ignores slips", () => {
    const r = dragObject("rect", 0, { x: 100, y: 80 }, { x: 20, y: 10 }, DEFAULT_STYLE);
    expect(r).toMatchObject({ type: "rect", x: 20, y: 10, w: 80, h: 70, fill: null });
    expect(dragObject("rect", 0, { x: 0, y: 0 }, { x: 1, y: 1 }, DEFAULT_STYLE)).toBeNull();
    expect(dragObject("rect", 0, { x: 0, y: 0 }, { x: 50, y: 50 }, { ...DEFAULT_STYLE, fill: "colour" })).toMatchObject({ fill: DEFAULT_STYLE.ink });
  });

  it("snaps underlines straight and keeps highlights see-through", () => {
    expect(dragObject("underline", 0, { x: 0, y: 100 }, { x: 120, y: 106 }, DEFAULT_STYLE)).toMatchObject({ b: { x: 120, y: 100 } });
    expect(dragObject("highlight", 0, { x: 0, y: 0 }, { x: 60, y: 12 }, DEFAULT_STYLE)?.opacity).toBeLessThan(1);
  });

  it("drops default-size objects for 'Add in the middle', including fields", () => {
    const f = defaultObject("field", 2, { x: 200, y: 300 }, DEFAULT_STYLE, fieldSpec("checkbox", "Agree"));
    expect(f).toMatchObject({ type: "field", page: 2, w: 16, h: 16, x: 192, y: 292 });
    expect(defaultObject("polygon", 0, { x: 100, y: 100 }, DEFAULT_STYLE)).toMatchObject({ type: "polygon" });
    expect(defaultObject("draw", 0, { x: 100, y: 100 }, DEFAULT_STYLE)).toBeNull();
  });
});
