import { PDFDocument } from "pdf-lib";

import { formatFileSize } from "@/features/pdf/utils/format-file-size";
import { UPLOAD_LIMITS } from "@/features/pdf/utils/upload-limits";

import { PDF_PASSWORD_MESSAGE, readFileBytes, UserFacingError } from "./pdf-io";
import { msg } from "@/i18n/msg";
import { makeTranslate, type Translate } from "@/i18n/format";

/**
 * How SimplePdfTool opens a picked file. Shared by the single-file flow and
 * batch mode so both accept and refuse exactly the same files, with the same
 * words.
 */

export interface OpenedPdf {
  bytes: Uint8Array;
  pageCount: number;
  /** True when the file declares encryption. */
  encrypted: boolean;
}

/** Why a file is too big to open, or null when it's fine. */
export function oversizeReason(file: File, t: Translate = makeTranslate(undefined)): string | null {
  if (file.size <= UPLOAD_LIMITS.maxPdfSizeBytes) return null;
  return t("\"{name}\" is {size}. The limit is {limit} so your browser doesn't run out of memory.", {
    name: file.name,
    size: formatFileSize(file.size),
    limit: formatFileSize(UPLOAD_LIMITS.maxPdfSizeBytes),
  });
}

/**
 * Read a file and check it is a PDF this tool can take. Password-protected
 * files are refused with a pointer to the unlock tool unless
 * `acceptEncrypted` (security tools), in which case only the page count is
 * read, when it can be (0 when the page tree is encrypted).
 */
export async function readPdfForTool(file: File, acceptEncrypted: boolean): Promise<OpenedPdf> {
  const bytes = await readFileBytes(file);
  try {
    const doc = await PDFDocument.load(bytes, { updateMetadata: false });
    return { bytes, pageCount: doc.getPageCount(), encrypted: false };
  } catch (err) {
    const reason = err instanceof Error ? err.message : "";
    if (!/encrypt/i.test(reason)) {
      throw new UserFacingError(msg("This file couldn't be read as a PDF. It may be damaged or not a real PDF."));
    }
    if (!acceptEncrypted) {
      throw new UserFacingError(PDF_PASSWORD_MESSAGE);
    }
    // The page tree is only readable without the key when it isn't stored in an
    // (encrypted) object stream. qpdf, and so our own Protect PDF, writes object
    // streams, so the count is often unknowable until the file is unlocked: 0.
    let pageCount = 0;
    try {
      const doc = await PDFDocument.load(bytes, { updateMetadata: false, ignoreEncryption: true, throwOnInvalidObject: false });
      pageCount = doc.getPageCount();
    } catch {
      pageCount = 0;
    }
    return { bytes, pageCount, encrypted: true };
  }
}

/** Size check, then `readPdfForTool`. Throws `UserFacingError` with the reason. */
export async function openPdfFile(file: File, acceptEncrypted: boolean): Promise<OpenedPdf> {
  const tooBig = oversizeReason(file);
  if (tooBig) throw new UserFacingError(tooBig);
  return readPdfForTool(file, acceptEncrypted);
}
