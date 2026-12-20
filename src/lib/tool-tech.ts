/**
 * What a tool needs from the browser, for structured data
 * (`browserRequirements`). Only tools whose code loads a WebAssembly engine
 * need WebAssembly: qpdf (password, permission and repair tools) and
 * Tesseract (OCR). Everything else is plain JavaScript (pdf-lib, pdf.js,
 * canvas, Web Crypto). tool-tech.test.ts checks this list against the
 * tool registries' imports, so a new WebAssembly tool can't be missed.
 */
export const WASM_TOOL_IDS: ReadonlySet<string> = new Set([
  // qpdf (WebAssembly), loaded from /vendor/qpdf
  "protect-pdf",
  "encrypt-pdf",
  "remove-pdf-password",
  "decrypt-pdf",
  "change-pdf-password",
  "pdf-permissions",
  "printing-permissions",
  "copy-permissions",
  "editing-permissions",
  "comment-permissions",
  "repair-pdf",
  // Tesseract OCR (WebAssembly), loaded from /vendor/tesseract
  "ocr-pdf",
  "image-to-text",
]);

/** `browserRequirements` for a tool's SoftwareApplication schema. */
export function browserRequirements(toolId: string): string {
  return WASM_TOOL_IDS.has(toolId) ? "Requires JavaScript and WebAssembly." : "Requires JavaScript.";
}
