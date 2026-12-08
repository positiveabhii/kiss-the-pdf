import { describe, expect, it } from "vitest";
import { PDFDocument, StandardFonts } from "@cantoo/pdf-lib";
import { addLinks } from "@web/features/tools/enhancement/ops/links";
import { linksToCsv } from "@web/features/tools/enhancement/ops/extract-links";
import { extractLinksFromPdf } from "../pdf-links";

describe("extractLinksFromPdf", () => {
  it("finds web links, page links and plain-text addresses", async () => {
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const p1 = doc.addPage([300, 300]);
    p1.drawText("Mail hello@example.com or see www.example.org.", { x: 10, y: 200, size: 9, font });
    p1.drawText("Linked: https://kissthepdf.space", { x: 10, y: 100, size: 9, font });
    doc.addPage([300, 300]);
    const linked = await addLinks(
      await doc.save(),
      [
        { pageIndex: 0, rect: { x: 10, y: 95, width: 150, height: 15 }, target: { kind: "url", url: "https://kissthepdf.space/" } },
        { pageIndex: 0, rect: { x: 10, y: 20, width: 50, height: 15 }, target: { kind: "page", pageIndex: 1 } },
      ],
      "none"
    );
    const links = await extractLinksFromPdf(await PDFDocument.load(linked));
    expect(links).toEqual(
      expect.arrayContaining([
        { page: 1, kind: "web", target: "https://kissthepdf.space/" },
        { page: 1, kind: "internal", target: "Page 2", targetPage: 2 },
        { page: 1, kind: "text", target: "mailto:hello@example.com" },
        { page: 1, kind: "text", target: "https://www.example.org" },
      ])
    );
    // The written address that is already a link isn't listed twice.
    expect(links.filter((l) => l.target.includes("kissthepdf.space"))).toHaveLength(1);
    expect(linksToCsv(links).split("\r\n")[0]).toBe("page,type,target,target_page");
  });
});
