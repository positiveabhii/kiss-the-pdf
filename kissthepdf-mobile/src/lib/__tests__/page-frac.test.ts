import { describe, expect, it } from "vitest";
import { PDFDocument, degrees } from "@cantoo/pdf-lib";
import { visibleBox } from "@web/features/tools/enhancement/ops/page-draw";
import { userToFrac } from "../page-frac";

describe("userToFrac", () => {
  it("inverts visibleBox.toUser for every rotation and a crop box", async () => {
    const doc = await PDFDocument.create();
    for (const r of [0, 90, 180, 270]) {
      const p = doc.addPage([400, 600]);
      p.setCropBox(50, 100, 300, 400);
      p.setRotation(degrees(r));
      const box = visibleBox(p);
      for (const [fu, fv] of [[0.1, 0.2], [0.75, 0.5], [0, 1]]) {
        const pt = box.toUser(fu * box.width, fv * box.height);
        const f = userToFrac(box, pt.x, pt.y);
        expect(f.fx).toBeCloseTo(fu, 6);
        expect(f.fy).toBeCloseTo(1 - fv, 6);
      }
    }
  });
});
