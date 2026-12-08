// Copied from kissthepdf-web/src/features/tools/convert/ops/album-templates.test.ts by scripts/sync-from-web.mjs (source sha256 197d7dfe87d6).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { PDFDocument } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";

import { ALBUM_TEMPLATES } from "../templates/album-templates";
import { ASPECTS, CONTACT_TEMPLATES } from "../templates/contact-templates";
import { albumPageLayout, buildAlbumPdf, buildContactSheetPdf, contactPageLayout, contactPalette } from "./album";
import { PLAIN_STYLE, captionsInMat, framedPlacement } from "./album-style";
import type { PreparedImage } from "./images-pdf";
import { albumPlacement } from "./layout";

const MM = 72 / 25.4;

// A 1×1 white PNG.
const PNG = Uint8Array.from(
  atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4//8/AAX+Av4N70a4AAAAAElFTkSuQmCC"),
  (c) => c.charCodeAt(0)
);
const img: PreparedImage = { bytes: PNG, kind: "png", width: 1, height: 1, hasAlpha: false };

describe("framedPlacement", () => {
  const layout = albumPageLayout({ pageSize: "A4", orientation: "portrait", perPage: 4, marginPt: 30, gapPt: 10, captions: true });
  it("matches albumPlacement when there is no frame", () => {
    for (const fit of ["fit", "fill"] as const) {
      for (const [w, h] of [
        [300, 200],
        [200, 300],
      ]) {
        const a = albumPlacement(layout.cells[0], w, h, fit);
        const b = framedPlacement(layout.cells[0], w, h, fit, PLAIN_STYLE);
        expect(b.photo).toEqual(a.clip);
        expect(b.caption).toEqual(a.caption);
      }
    }
  });

  it("keeps a framed photo and its caption inside the cell", () => {
    const style = { ...PLAIN_STYLE, matPt: 8, matBottomPt: 20, borderPt: 1 };
    for (const c of layout.cells) {
      const p = framedPlacement(c, 300, 200, "fit", style);
      expect(p.frame.x).toBeGreaterThanOrEqual(c.cell.x - 1e-6);
      expect(p.frame.x + p.frame.width).toBeLessThanOrEqual(c.cell.x + c.cell.width + 1e-6);
      expect(p.caption!.y).toBeGreaterThanOrEqual(c.cell.y - 1e-6);
      expect(p.frame.y + p.frame.height).toBeLessThanOrEqual(c.cell.y + c.cell.height + 1e-6);
      expect(p.photo.x - p.frame.x).toBeCloseTo(9);
      expect(p.photo.y - p.frame.y).toBeCloseTo(29);
    }
  });

  it("puts the caption inside a deep bottom mat", () => {
    const style = { ...PLAIN_STYLE, matPt: 5, matBottomPt: 18, captionInMat: true };
    expect(captionsInMat(style)).toBe(true);
    const l = albumPageLayout({ pageSize: "A4", orientation: "portrait", perPage: 6, marginPt: 30, gapPt: 10, captions: true, style });
    expect(l.cells[0].caption).toBeNull();
    const p = framedPlacement(l.cells[0], 300, 200, "fit", style);
    expect(p.caption!.y).toBeGreaterThanOrEqual(p.frame.y);
    expect(p.caption!.y + p.caption!.height).toBeLessThanOrEqual(p.photo.y + 1e-6);
  });
});

describe("album templates", () => {
  it("ships at least 22 with unique ids", () => {
    expect(ALBUM_TEMPLATES.length).toBeGreaterThanOrEqual(22);
    expect(new Set(ALBUM_TEMPLATES.map((t) => t.id)).size).toBe(ALBUM_TEMPLATES.length);
  });

  it("every template builds a valid PDF with a cover when asked", async () => {
    for (const t of ALBUM_TEMPLATES) {
      const n = t.settings.perPage + 1;
      const { bytes, pageCount } = await buildAlbumPdf({
        count: n,
        getImage: async () => img,
        title: "Album",
        pageSize: t.settings.pageSize,
        orientation: t.settings.orientation,
        perPage: t.settings.perPage,
        marginPt: t.settings.marginMm * MM,
        gapPt: t.settings.gapMm * MM,
        background: t.settings.background,
        fit: t.settings.fit,
        captions: t.settings.captions ? Array.from({ length: n }, (_, i) => `Photo ${i + 1} – Café`) : null,
        style: t.style,
        coverTitle: t.coverHint,
      });
      const expected = 2 + (t.style.cover ? 1 : 0);
      expect(pageCount, t.id).toBe(expected);
      expect((await PDFDocument.load(bytes)).getPageCount(), t.id).toBe(expected);
    }
  });
});

describe("contact sheet templates", () => {
  it("ships at least 20 with unique ids and valid settings", () => {
    expect(CONTACT_TEMPLATES.length).toBeGreaterThanOrEqual(20);
    expect(new Set(CONTACT_TEMPLATES.map((t) => t.id)).size).toBe(CONTACT_TEMPLATES.length);
    const aspects = new Set(ASPECTS.map((a) => a.value));
    for (const t of CONTACT_TEMPLATES) {
      expect(t.settings.cols, t.id).toBeGreaterThanOrEqual(3);
      expect(t.settings.cols, t.id).toBeLessThanOrEqual(8);
      expect(aspects.has(t.settings.aspect), t.id).toBe(true);
      const l = contactPageLayout({ ...t.settings, title: "x", labels: t.settings.labelMode !== "none", count: 50 });
      expect(l.rows, t.id).toBeGreaterThanOrEqual(1);
      expect(l.cells.at(-1)!.cell.y, t.id).toBeGreaterThanOrEqual(t.settings.marginPt - 1e-6);
    }
  });

  it("dark pages get light labels", () => {
    expect(contactPalette("#0b0b0c").label).toBe("#e4e4e7");
    expect(contactPalette("#ffffff").label).toBe("#334155");
  });

  it("builds every template into a valid PDF", async () => {
    for (const t of CONTACT_TEMPLATES) {
      const { bytes, pageCount } = await buildContactSheetPdf({
        count: 3,
        getImage: async () => img,
        ...t.settings,
        labels: t.settings.labelMode === "none" ? null : ["001 · a.jpg", "002 · b.jpg", "003 · c.jpg"],
        title: t.titleHint ?? "",
      });
      expect(pageCount, t.id).toBe(1);
      expect((await PDFDocument.load(bytes)).getPageCount(), t.id).toBe(1);
    }
  });
});
