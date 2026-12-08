import { describe, expect, it } from "vitest";

import { PDF_PASSWORD_MESSAGE, UserFacingError } from "@/features/tools/core/pdf-io";
import { isPasswordException, toUserFacingPdfError } from "./pdf-open-error";

function pdfJsError(name: string, message: string): Error {
  const err = new Error(message);
  err.name = name;
  return err;
}

describe("toUserFacingPdfError", () => {
  it("maps pdf.js PasswordException to the unlock-tool message", () => {
    const mapped = toUserFacingPdfError(pdfJsError("PasswordException", "No password given"));

    expect(mapped).toBeInstanceOf(UserFacingError);
    expect(mapped.message).toBe(PDF_PASSWORD_MESSAGE);
  });

  it("maps the incorrect-password variant the same way", () => {
    const mapped = toUserFacingPdfError(pdfJsError("PasswordException", "Incorrect Password"));

    expect(mapped.message).toBe(PDF_PASSWORD_MESSAGE);
  });

  it("leaves every other error untouched", () => {
    const original = new Error("Invalid PDF structure.");

    expect(toUserFacingPdfError(original)).toBe(original);
  });

  it("wraps a rejection that is not an Error", () => {
    expect(toUserFacingPdfError("boom").message).toBe(
      "This file couldn't be opened as a PDF."
    );
  });
});

describe("isPasswordException", () => {
  it("ignores an error that only mentions a password", () => {
    expect(isPasswordException(new Error("No password given"))).toBe(false);
  });

  it("is false for null and for non-errors", () => {
    expect(isPasswordException(null)).toBe(false);
    expect(isPasswordException(undefined)).toBe(false);
    expect(isPasswordException("PasswordException")).toBe(false);
  });
});
