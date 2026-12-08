import { describe, expect, it } from "vitest";
import { PDFDocument, StandardFonts } from "@cantoo/pdf-lib";
import { ALL_ALLOWED } from "@web/features/tools/security/ops/permissions";
import { diagnose, repairPdf } from "@web/features/tools/security/ops/repair";
import { decryptPdf, encryptPdf } from "../pdf-security";
import { readPermissions, restrictPdf } from "../pdf-permissions";

async function sample(): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  doc.addPage([300, 300]).drawText("Page one", { x: 20, y: 150, size: 14, font });
  doc.addPage([300, 300]).drawText("Page two", { x: 20, y: 150, size: 14, font });
  return doc.save({ useObjectStreams: false });
}

describe("permission presets", () => {
  it("restricts printing and copying, opens without a password, and reports what was written", async () => {
    const r = await restrictPdf(await sample(), { permissions: { ...ALL_ALLOWED, print: "none", extract: false }, userPassword: "", ownerPassword: "" });
    expect(r.generated).toBe(true);
    expect(r.ownerPassword).toHaveLength(24);
    expect(r.applied.print).toBe("none");
    expect(r.applied.extract).toBe(false);
    expect(r.applied.annotate).toBe(true);
    expect(r.applied.assemble).toBe(true);
    // Opens with the empty user password.
    const opened = await PDFDocument.load(r.data, { password: "" });
    expect(opened.getPageCount()).toBe(2);
  });

  it("keeps low-resolution printing distinct and uses a given owner password", async () => {
    const r = await restrictPdf(await sample(), { permissions: { ...ALL_ALLOWED, print: "low", modifyOther: false, assemble: false }, userPassword: "open", ownerPassword: "owner-secret" });
    expect(r.generated).toBe(false);
    expect(r.applied).toMatchObject({ print: "low", modifyOther: false, assemble: false, extract: true });
    expect(readPermissions(await PDFDocument.load(r.data, { ignoreEncryption: true }))?.print).toBe("low");
    const opened = await PDFDocument.load(r.data, { password: "open" });
    expect(opened.getPageCount()).toBe(2);
  });

  it("refuses files that are already protected, and matching passwords", async () => {
    const enc = await encryptPdf(await sample(), { userPassword: "x", ownerPassword: "", allowPrinting: true, allowCopying: true, allowEditing: true });
    await expect(restrictPdf(enc, { permissions: ALL_ALLOWED, userPassword: "", ownerPassword: "" })).rejects.toThrow(/already has a password/);
    await expect(restrictPdf(await sample(), { permissions: ALL_ALLOWED, userPassword: "same", ownerPassword: "same" })).rejects.toThrow(/different owner password/);
  });
});

describe("repair (pdf-lib only)", () => {
  it("reports a healthy file as clean", async () => {
    const r = await repairPdf(await sample());
    expect(r.clean).toBe(true);
    expect(r.issues).toEqual([]);
  });

  it("rebuilds a file with a broken xref pointer and a cut-off end", async () => {
    const good = await sample();
    const text = Buffer.from(good).toString("latin1");
    const broken = text.replace(/startxref\s+\d+/, "startxref\n999999").replace(/%%EOF\s*$/, "");
    const bytes = new Uint8Array(Buffer.from(broken, "latin1"));
    expect(diagnose(bytes).length).toBeGreaterThan(0);
    const r = await repairPdf(bytes);
    expect(r.clean).toBe(false);
    expect(r.issues.join(" ")).toMatch(/end-of-file|cross-reference/);
    const fixed = await PDFDocument.load(r.data);
    expect(fixed.getPageCount()).toBe(2);
    expect(diagnose(r.data)).toEqual([]);
  });

  it("needs the password for a protected file", async () => {
    const enc = await encryptPdf(await sample(), { userPassword: "pw", ownerPassword: "", allowPrinting: true, allowCopying: true, allowEditing: true });
    await expect(repairPdf(enc)).rejects.toThrow(/password/);
    const r = await repairPdf(await decryptPdf(enc, "pw"));
    expect((await PDFDocument.load(r.data)).getPageCount()).toBe(2);
  });

  it("gives up honestly on data that isn't a PDF", async () => {
    await expect(repairPdf(new Uint8Array(Buffer.from("just some text, not a pdf")))).rejects.toThrow(/too badly damaged/);
  });
});
