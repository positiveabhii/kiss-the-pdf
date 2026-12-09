import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";

import { HAND_FONTS, handFont } from "./components/handwriting";
import { handId, INITIALS_STYLES } from "./components/initials-styles";
import { SIGNATURE_STYLES } from "./components/signature-styles";
import { stampTextInCorner } from "./ops/stamp";

const LIB = resolve(__dirname, "../../../../public/fonts/library");

describe("handwriting faces", () => {
  it("point at font files that exist", () => {
    for (const f of HAND_FONTS) {
      expect(existsSync(resolve(LIB, f.slug, f.ttf)), f.ttf).toBe(true);
      expect(existsSync(resolve(LIB, f.slug, "preview", f.woff2)), f.woff2).toBe(true);
    }
  });
});

describe("signature and initials styles", () => {
  it("ship at least 20 of each with unique ids and known faces", () => {
    for (const list of [SIGNATURE_STYLES, INITIALS_STYLES]) {
      expect(list.length).toBeGreaterThanOrEqual(20);
      expect(new Set(list.map((s) => s.id)).size).toBe(list.length);
    }
    for (const s of SIGNATURE_STYLES) expect(handFont(s.font), s.id).toBeDefined();
    for (const s of INITIALS_STYLES) {
      const h = handId(s.face);
      if (h) expect(handFont(h), s.id).toBeDefined();
    }
  });
});

describe("initials in a handwriting face", () => {
  it("embeds the TrueType face as vector text", async () => {
    const src = await PDFDocument.create();
    src.addPage([595, 842]);
    src.addPage([595, 842]);
    const fontBytes = new Uint8Array(readFileSync(resolve(LIB, "allura/Allura-Regular.ttf")));
    const r = await stampTextInCorner(await src.save(), {
      text: "J.D.",
      font: "helvetica-bold",
      fontBytes,
      sizeFactor: 0.78,
      height: 26,
      color: { r: 0, g: 0.1, b: 0.4 },
      corner: "bottom-right",
      margin: 28,
      pageIndices: [0, 1],
      border: true,
    });
    expect(r.pages).toBe(2);
    const out = await PDFDocument.load(r.data);
    const fonts = out.context.enumerateIndirectObjects().map(([, o]) => String(o)).filter((s) => s.includes("/FontFile2"));
    expect(fonts.length).toBeGreaterThan(0);
  });

  it("refuses characters the face doesn't have", async () => {
    const src = await PDFDocument.create();
    src.addPage([300, 300]);
    const fontBytes = new Uint8Array(readFileSync(resolve(LIB, "allura/Allura-Regular.ttf")));
    await expect(
      stampTextInCorner(await src.save(), {
        text: "अ",
        font: "helvetica-bold",
        fontBytes,
        height: 24,
        color: { r: 0, g: 0, b: 0 },
        corner: "bottom-right",
        margin: 20,
        pageIndices: [0],
        border: false,
      })
    ).rejects.toThrow(/handwriting style/);
  });
});
