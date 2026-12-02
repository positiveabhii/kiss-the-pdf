import { describe, expect, it } from "vitest";

import { describeObject, typeName } from "./a11y";
import type { EditObject } from "./model";

const base = { id: "o1", page: 0, opacity: 1 };

describe("describeObject", () => {
  it("names a text box by its content", () => {
    const o = { ...base, type: "text", at: { x: 0, y: 0 }, text: "Invoice\ntotal", font: "Helvetica", bold: false, italic: false, size: 16, color: "#000000", align: "left" } as EditObject;
    expect(typeName(o)).toBe("Text box");
    expect(describeObject(o)).toBe("Text box: Invoice total");
  });

  it("names notes by kind and contents", () => {
    const note = { ...base, type: "note", kind: "sticky", at: { x: 0, y: 0 }, contents: "", author: "", color: "#fde047", createdAt: "" } as EditObject;
    expect(describeObject(note)).toBe("Sticky note");
    expect(describeObject({ ...note, kind: "comment", contents: "Check this figure" } as EditObject)).toBe("Comment: Check this figure");
  });

  it("uses the type alone for shapes and strokes", () => {
    const rect = { ...base, type: "rect", at: { x: 0, y: 0 }, w: 10, h: 10, stroke: "#000000", fill: null, strokeWidth: 1 } as EditObject;
    expect(describeObject(rect)).toBe("Rectangle");
    const ink = { ...base, type: "ink", points: [], smooth: true, stroke: "#000000", strokeWidth: 1 } as EditObject;
    expect(describeObject(ink)).toBe("Pen stroke");
  });

  it("shortens long text", () => {
    const o = { ...base, type: "text", at: { x: 0, y: 0 }, text: "a".repeat(200), font: "Helvetica", bold: false, italic: false, size: 16, color: "#000000", align: "left" } as EditObject;
    expect(describeObject(o).length).toBeLessThanOrEqual("Text box: ".length + 40);
  });
});
