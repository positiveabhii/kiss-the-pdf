import { PDF_PASSWORD_MESSAGE, UserFacingError } from "@/features/tools/core/pdf-io";

/**
 * pdf.js throws a `PasswordException` for encrypted files. Its message is
 * "No password given" or "Incorrect Password", which says nothing about what
 * the reader can do, so the pdf.js-based tools would show it verbatim.
 */
export function isPasswordException(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    (err as { name?: unknown }).name === "PasswordException"
  );
}

/** Map a pdf.js open failure to an error a person can act on. */
export function toUserFacingPdfError(err: unknown): Error {
  if (isPasswordException(err)) {
    return new UserFacingError(PDF_PASSWORD_MESSAGE);
  }
  return err instanceof Error ? err : new Error("This file couldn't be opened as a PDF.");
}
