import { PDFDict, PDFDocument, PDFInvalidObject, PDFName, PDFRawStream } from "@cantoo/pdf-lib";
import { UserFacingError } from "@web/features/tools/core/pdf-io";

/**
 * Password protection on the device. The website runs qpdf in WebAssembly;
 * React Native's Hermes engine has no WebAssembly, so the app uses
 * @cantoo/pdf-lib's own AES-256 (PDF 2.0, revision 6) encryption and its
 * decryption of RC4 / AES-128 / AES-256 files instead.
 */

export type ProtectOptions = {
  userPassword: string;
  /** Empty: the same as the user password. */
  ownerPassword: string;
  allowPrinting: boolean;
  allowCopying: boolean;
  allowEditing: boolean;
};

async function isEncrypted(bytes: Uint8Array): Promise<boolean> {
  try {
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false });
    return doc.isEncrypted;
  } catch {
    throw new UserFacingError("This file couldn't be read as a PDF. It may be damaged or not a real PDF.");
  }
}

/** Opens a protected PDF with its password. Wrong password → a clear error. */
export async function openWithPassword(bytes: Uint8Array, password: string): Promise<PDFDocument> {
  try {
    return await PDFDocument.load(bytes, { password, updateMetadata: false });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (/password|decrypt|encrypt|key/i.test(msg)) throw new UserFacingError("That password is wrong. Check it (passwords are case-sensitive) and try again.");
    throw new UserFacingError("This PDF couldn't be opened. It may be damaged, or use an encryption this app can't read.");
  }
}

export async function encryptPdf(bytes: Uint8Array, o: ProtectOptions): Promise<Uint8Array> {
  if (!o.userPassword) throw new UserFacingError("Enter a password.");
  if (await isEncrypted(bytes)) throw new UserFacingError("This PDF already has a password. Use Change PDF Password instead.");
  const doc = await PDFDocument.load(bytes, { updateMetadata: false });
  doc.encrypt({
    userPassword: o.userPassword,
    ownerPassword: o.ownerPassword || o.userPassword,
    algorithm: "AES-256",
    permissions: {
      printing: o.allowPrinting ? "highResolution" : false,
      copying: o.allowCopying,
      contentAccessibility: true,
      modifying: o.allowEditing,
      annotating: o.allowEditing,
      fillingForms: o.allowEditing,
      documentAssembly: o.allowEditing,
    },
  });
  return doc.save({ useObjectStreams: true });
}

/**
 * After a password load, @cantoo/pdf-lib drops /Encrypt from the trailer but
 * keeps the old encryption dictionary and the original (still-encrypted)
 * object/xref streams as objects. Saved as-is, they make the output look
 * encrypted again, so remove them. Their contents were already parsed.
 */
function stripEncryptionLeftovers(doc: PDFDocument) {
  const ctx = doc.context;
  for (const [ref, obj] of ctx.enumerateIndirectObjects()) {
    if (obj instanceof PDFInvalidObject) ctx.delete(ref);
    else if (obj instanceof PDFDict && obj.get(PDFName.of("Filter")) === PDFName.of("Standard")) ctx.delete(ref);
    else if (obj instanceof PDFRawStream) {
      const type = obj.dict.get(PDFName.of("Type"));
      if (type === PDFName.of("ObjStm") || type === PDFName.of("XRef")) ctx.delete(ref);
    }
  }
}

export async function decryptPdf(bytes: Uint8Array, password: string): Promise<Uint8Array> {
  if (!(await isEncrypted(bytes))) throw new UserFacingError("This PDF isn't password-protected, so there's nothing to remove.");
  const doc = await openWithPassword(bytes, password);
  stripEncryptionLeftovers(doc);
  const out = await doc.save({ useObjectStreams: true });
  if (await isEncrypted(out)) throw new UserFacingError("The password was accepted but the protection couldn't be removed from this file.");
  return out;
}

export async function changePassword(bytes: Uint8Array, current: string, next: ProtectOptions): Promise<Uint8Array> {
  if (!(await isEncrypted(bytes))) throw new UserFacingError("This PDF has no password yet. Use Protect PDF to add one.");
  const plain = await decryptPdf(bytes, current);
  return encryptPdf(plain, next);
}
