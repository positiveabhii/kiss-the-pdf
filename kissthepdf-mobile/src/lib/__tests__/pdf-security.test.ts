import { describe, expect, it } from "vitest";
import { PDFDocument, StandardFonts } from "@cantoo/pdf-lib";
import { decryptPdf, encryptPdf } from "../pdf-security";
import { loadPdf } from "@web/features/tools/core/pdf-io";

async function sample(): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  doc.addPage([300, 300]).drawText("Secret page one", { x: 20, y: 150, size: 14, font });
  doc.addPage([300, 300]).drawText("Page two", { x: 20, y: 150, size: 14, font });
  return doc.save();
}

describe("PDF password protection (on-device, @cantoo/pdf-lib)", () => {
  it("encrypts so the file can't be opened without the password", async () => {
    const enc = await encryptPdf(await sample(), { userPassword: "open-me", ownerPassword: "owner-pw", allowPrinting: true, allowCopying: false, allowEditing: false });
    const raw = Buffer.from(enc).toString("latin1");
    expect(raw).toContain("/Encrypt");
    expect(raw).not.toContain("Secret page one");
    await expect(loadPdf(enc)).rejects.toThrow(/password-protected/i);
    const opened = await PDFDocument.load(enc, { password: "open-me" });
    expect(opened.getPageCount()).toBe(2);
  });

  it("refuses the wrong password and removes protection with the right one", async () => {
    const enc = await encryptPdf(await sample(), { userPassword: "pw1", ownerPassword: "", allowPrinting: true, allowCopying: true, allowEditing: true });
    await expect(decryptPdf(enc, "nope")).rejects.toThrow(/password is wrong/i);
    const plain = await decryptPdf(enc, "pw1");
    expect(Buffer.from(plain).toString("latin1")).not.toContain("/Encrypt");
    const doc = await loadPdf(plain);
    expect(doc.getPageCount()).toBe(2);
  });

  it("refuses to 'unlock' a PDF that has no password", async () => {
    await expect(decryptPdf(await sample(), "x")).rejects.toThrow(/isn't password-protected/i);
  });
});
