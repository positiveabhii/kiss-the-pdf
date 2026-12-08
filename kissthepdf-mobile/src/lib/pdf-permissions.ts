import { PDFDict, PDFDocument, PDFName, PDFNumber, PDFRef } from "@cantoo/pdf-lib";
import { UserFacingError } from "@web/features/tools/core/pdf-io";
import { randomFrom } from "@web/features/tools/secure/random";
import { effectivePermissions, permissionsFromP, type Permissions } from "@web/features/tools/security/ops/permissions";

/**
 * Permission restrictions (print / copy / edit / comment) on the device. The
 * website sets them with qpdf in WebAssembly, which Hermes can't run, so this
 * uses @cantoo/pdf-lib's AES-256 encryption with an owner password (and an
 * optional open password), the same engine as Protect PDF in the app.
 */

export interface RestrictOptions {
  permissions: Permissions;
  /** Empty: anyone can open the PDF; the restrictions apply in compliant readers. */
  userPassword: string;
  /** Empty: a random one is generated and returned. */
  ownerPassword: string;
}

const OWNER_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";

export async function restrictPdf(bytes: Uint8Array, o: RestrictOptions): Promise<{ data: Uint8Array; ownerPassword: string; generated: boolean; applied: Permissions }> {
  let doc: PDFDocument;
  try {
    doc = await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false });
  } catch {
    throw new UserFacingError("This file couldn't be read as a PDF. It may be damaged; try Repair PDF first.");
  }
  if (doc.isEncrypted) throw new UserFacingError("This PDF already has a password or restrictions. Remove them first with Remove PDF Password (you'll need the password), then try again.");
  doc = await PDFDocument.load(bytes, { updateMetadata: false });
  const generated = !o.ownerPassword;
  const ownerPassword = o.ownerPassword || randomFrom(OWNER_ALPHABET, 24);
  if (ownerPassword === o.userPassword) throw new UserFacingError("Use a different owner password from the open password, or the open password would lift every restriction.");
  const p = effectivePermissions(o.permissions);
  doc.encrypt({
    userPassword: o.userPassword,
    ownerPassword,
    algorithm: "AES-256",
    permissions: {
      printing: p.print === "none" ? false : p.print === "low" ? "lowResolution" : "highResolution",
      copying: p.extract,
      modifying: p.modifyOther,
      annotating: p.annotate,
      fillingForms: p.fillForms,
      documentAssembly: p.assemble,
      contentAccessibility: true,
    },
  });
  const data = await doc.save({ useObjectStreams: true });
  const applied = readPermissions(await PDFDocument.load(data, { ignoreEncryption: true, updateMetadata: false }));
  if (!applied) throw new UserFacingError("The restrictions couldn't be written to this PDF.");
  return { data, ownerPassword, generated, applied };
}

/** The permissions an encrypted PDF declares (null when it isn't encrypted). */
export function readPermissions(doc: PDFDocument): Permissions | null {
  const encRef = doc.context.trailerInfo.Encrypt;
  const enc = encRef instanceof PDFRef ? doc.context.lookup(encRef) : encRef;
  if (!(enc instanceof PDFDict)) return null;
  const p = enc.get(PDFName.of("P"));
  const r = enc.get(PDFName.of("R"));
  if (!(p instanceof PDFNumber)) return null;
  return permissionsFromP(p.asNumber(), r instanceof PDFNumber ? r.asNumber() : 6);
}
