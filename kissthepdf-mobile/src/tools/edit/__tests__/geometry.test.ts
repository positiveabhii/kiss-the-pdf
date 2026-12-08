import { PDFDocument, degrees } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";
import { pageFrame, visualToUser, type PageFrame } from "@web/features/tools/forms/ops/geometry";
import {
  angleFromCenter,
  apply,
  boxCorners,
  boxLocalToUser,
  clampView,
  compose,
  fitView,
  frameMatrix,
  insideBox,
  invert,
  pageToView,
  pinchView,
  resizeBox,
  snapStraight,
  viewToPage,
  type Box,
  type Pt,
} from "../geometry";

const close = (a: Pt, b: Pt, eps = 1e-6) => {
  expect(a.x).toBeCloseTo(b.x, 5);
  expect(a.y).toBeCloseTo(b.y, 5);
  void eps;
};

/** A frame like pageFrame() builds: crop box offset from the origin on purpose. */
function frame(rotation: number, x0 = 30, y0 = 50, w = 400, h = 600): PageFrame {
  const swap = rotation === 90 || rotation === 270;
  return { x0, y0, x1: x0 + w, y1: y0 + h, rotation, width: swap ? h : w, height: swap ? w : h };
}

describe("visual ↔ PDF mapping", () => {
  for (const rot of [0, 90, 180, 270]) {
    it(`frameMatrix matches visualToUser at /Rotate ${rot} with an offset crop box`, () => {
      const f = frame(rot);
      const m = frameMatrix(f);
      for (const p of [{ x: 0, y: 0 }, { x: f.width, y: 0 }, { x: 12.5, y: 77 }, { x: f.width, y: f.height }]) {
        close(apply(m, p), visualToUser(f, p.x, p.y));
      }
    });

    it(`visual corners land on the crop box corners at /Rotate ${rot}`, () => {
      const f = frame(rot);
      const m = frameMatrix(f);
      const pts = [apply(m, { x: 0, y: 0 }), apply(m, { x: f.width, y: f.height })];
      const xs = pts.map((p) => p.x).sort((a, b) => a - b);
      const ys = pts.map((p) => p.y).sort((a, b) => a - b);
      expect(xs).toEqual([f.x0, f.x1]);
      expect(ys).toEqual([f.y0, f.y1]);
    });

    it(`box drawing space is upright (not mirrored) and scale 1 at /Rotate ${rot}`, () => {
      const f = frame(rot);
      const box: Box = { x: 40, y: 60, w: 100, h: 30 };
      const m = boxLocalToUser(f, box);
      // det +1: a rotation, so text drawn in it reads correctly.
      expect(m[0] * m[3] - m[1] * m[2]).toBeCloseTo(1, 6);
      // Local bottom-left / top-right = the box's visual bottom-left / top-right.
      close(apply(m, { x: 0, y: 0 }), visualToUser(f, 40, 90));
      close(apply(m, { x: 100, y: 30 }), visualToUser(f, 140, 60));
    });
  }

  it("follows the page's real frame from pdf-lib (rotation, media box offset, mixed sizes)", async () => {
    const doc = await PDFDocument.create();
    const a = doc.addPage([595, 842]);
    const b = doc.addPage([842, 595]);
    b.setRotation(degrees(90));
    const c = doc.addPage([300, 300]);
    c.setMediaBox(-100, -50, 300, 300);
    c.setRotation(degrees(270));
    const frames = [a, b, c].map(pageFrame);
    expect(frames.map((f) => [f.width, f.height])).toEqual([[595, 842], [595, 842], [300, 300]]);
    // Visual top-left of page c (/Rotate 270, media box from (-100,-50)): user (x1, y1).
    close(apply(frameMatrix(frames[2]), { x: 0, y: 0 }), { x: 200, y: 250 });
    // On page b (/Rotate 90) the visual top-left is the user origin, and "down" is +x.
    close(apply(frameMatrix(frames[1]), { x: 0, y: 10 }), { x: 10, y: 0 });
  });

  it("a turned box rotates its drawing space about the box centre", () => {
    const f = frame(0, 0, 0, 500, 500);
    const box: Box = { x: 100, y: 100, w: 100, h: 50, angle: 90 };
    const m = boxLocalToUser(f, box);
    // Turned 90° clockwise on screen: local +x (reading direction) now points down the page (user −y).
    const o = apply(m, { x: 0, y: 0 });
    const ex = apply(m, { x: 1, y: 0 });
    expect(ex.x - o.x).toBeCloseTo(0, 6);
    expect(ex.y - o.y).toBeCloseTo(-1, 6);
    // The centre stays where it was.
    close(apply(m, { x: 50, y: 25 }), visualToUser(f, 150, 125));
  });

  it("composes and inverts matrices", () => {
    const m = compose([2, 0, 0, 3, 5, 7], [0, 1, -1, 0, 1, 1]);
    const p = { x: 3, y: -4 };
    close(apply(invert(m), apply(m, p)), p);
  });
});

describe("view (zoom and pan)", () => {
  const container = { width: 360, height: 500 };
  const page = { width: 595, height: 842 };

  it("fits the page and maps screen ↔ page points both ways", () => {
    const v = fitView(container, page);
    expect(page.width * v.fit).toBeLessThanOrEqual(container.width);
    expect(page.height * v.fit).toBeLessThanOrEqual(container.height);
    const p = { x: 120, y: 300 };
    close(pageToView(v, viewToPage(v, p)), p);
    close(viewToPage(v, { x: v.tx, y: v.ty }), { x: 0, y: 0 });
  });

  it("pinch keeps the page point under the fingers in place", () => {
    const v = fitView(container, page);
    const focal = { x: 200, y: 260 };
    const under = viewToPage(v, focal);
    const z = pinchView(v, 2.5, focal, focal);
    expect(z.s).toBeCloseTo(2.5);
    close(pageToView(z, under), focal);
    // Moving the fingers pans by the same amount.
    const moved = pinchView(v, 2.5, focal, { x: focal.x + 40, y: focal.y - 10 });
    close(pageToView(moved, under), { x: focal.x + 40, y: focal.y - 10 });
  });

  it("clamps zoom and keeps the page reachable", () => {
    const v = fitView(container, page);
    const tooFar = clampView({ ...v, s: 3, tx: 500, ty: -99999 }, container, page);
    expect(tooFar.tx).toBe(0);
    expect(tooFar.ty).toBeCloseTo(container.height - page.height * v.fit * 3);
    const tooSmall = clampView({ ...v, s: 0.3 }, container, page);
    expect(tooSmall.s).toBe(1);
    expect(tooSmall.tx).toBeCloseTo(v.tx);
  });
});

describe("box handles", () => {
  it("resizes from a corner keeping the opposite corner fixed", () => {
    const b: Box = { x: 10, y: 10, w: 100, h: 50 };
    const r = resizeBox(b, "br", { x: 210, y: 110 });
    expect(r).toMatchObject({ x: 10, y: 10, w: 200, h: 100 });
    const l = resizeBox(b, "tl", { x: 60, y: 40 });
    expect(l).toMatchObject({ x: 60, y: 40, w: 50, h: 20 });
  });

  it("keeps the opposite corner fixed on a turned box", () => {
    const b: Box = { x: 100, y: 100, w: 80, h: 40, angle: 30 };
    const anchor = boxCorners(b)[0];
    const r = resizeBox(b, "br", { x: 300, y: 260 });
    close(boxCorners(r)[0], anchor);
    expect(r.angle).toBe(30);
  });

  it("keeps the aspect ratio when asked and enforces a minimum size", () => {
    const b: Box = { x: 0, y: 0, w: 100, h: 50 };
    const r = resizeBox(b, "br", { x: 300, y: 60 }, { aspect: 2 });
    expect(r.w / r.h).toBeCloseTo(2);
    const tiny = resizeBox(b, "br", { x: -50, y: -50 }, { min: 6 });
    expect(tiny.w).toBe(6);
    expect(tiny.h).toBe(6);
  });

  it("hit-tests turned boxes in their own frame", () => {
    const b: Box = { x: 0, y: 0, w: 100, h: 10, angle: 90 };
    expect(insideBox(b, { x: 50, y: 40 })).toBe(true); // along the turned length
    expect(insideBox(b, { x: 95, y: 5 })).toBe(false); // where the unturned box was
  });

  it("measures rotation clockwise from straight up and snaps to right angles", () => {
    const c = { x: 0, y: 0 };
    expect(angleFromCenter(c, { x: 0, y: -10 })).toBe(0);
    expect(angleFromCenter(c, { x: 10, y: 0.3 })).toBe(90);
    expect(angleFromCenter(c, { x: 0, y: 10 })).toBe(180);
    expect(angleFromCenter(c, { x: 10, y: -10 })).toBe(45);
  });

  it("snaps underline strokes to horizontal", () => {
    expect(snapStraight({ x: 0, y: 0 }, { x: 100, y: 8 })).toEqual({ x: 100, y: 0 });
    expect(snapStraight({ x: 0, y: 0 }, { x: 100, y: 60 })).toEqual({ x: 100, y: 60 });
  });
});
