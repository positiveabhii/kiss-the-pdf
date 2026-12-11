import { NO_TEMPLATES, type TemplateCoverage } from "../coverage-types";

/**
 * Template coverage for this area (see ../coverage-types.ts): every tool whose
 * registry lives in data/, developer/, webdev/ and the PDF folders
 * (organization, pages, convert, edit, security, forms, enhancement, reading, ai).
 */

const t = (templates: number, source: string): TemplateCoverage => ({ templates, source });
const none = (reason: string): TemplateCoverage => ({ none: reason });

const pdfOp = none(NO_TEMPLATES.pdfOperation);
const convert = none(NO_TEMPLATES.convert);
const text = none(NO_TEMPLATES.textTransform);
const validator = none(NO_TEMPLATES.validator);
const reference = none(NO_TEMPLATES.reference);
const security = none(NO_TEMPLATES.security);
const random = none(NO_TEMPLATES.random);
const calculator = none(NO_TEMPLATES.calculator);
const viewer = none(NO_TEMPLATES.viewer);
const ai = none(NO_TEMPLATES.ai);
const markup = none("Marks up your own document by hand (draw, highlight, shapes, notes); there is no designed output to template.");
const formField = none("Adds an interactive form field you position on your own page; there is no design to template.");
const imageToPdf = none(
  "Image-to-PDF conversion: each page is your own image, and the few page-size, margin, fit and background choices are already one click each."
);

const STAMPS = "src/features/tools/edit/stamps.ts";

export const coverage: Record<string, TemplateCoverage> = {
  // ── Data ───────────────────────────────────────────────────────────────
  "mock-data-generator": t(29, "src/features/tools/data/mock/mock-templates.ts"),
  "csv-chart-maker": t(24, "src/features/tools/data/csv/chart-templates.ts"),
  "csv-viewer": viewer,
  "csv-cleaner": text,
  "csv-analyzer": validator,
  "csv-to-json": convert,
  "json-to-csv": convert,
  "csv-delimiter-converter": convert,
  "csv-validator": validator,
  "csv-formatter": text,
  "json-validator": validator,
  "json-viewer": viewer,
  "json-schema-generator": none("Derives a schema from your own JSON; the output is dictated by your data, not a design."),
  "json-diff": validator,
  "json-sort-keys": text,
  "json-flatten": text,
  "json-escape": text,
  "jsonpath-tester": validator,
  "json-to-typescript": none("Derives types from your own JSON; the output is dictated by your data, not a design."),
  "csv-to-sql": convert,
  "json-to-sql": convert,
  "sql-insert-generator": convert,
  "sql-in-clause-generator": text,
  "statistics-calculator": calculator,
  "standard-deviation-calculator": calculator,
  "percentile-calculator": calculator,

  // ── Developer ──────────────────────────────────────────────────────────
  "json-formatter": text,
  "base64-encoder": convert,
  "image-to-base64": convert,
  "url-encoder": text,
  "html-entity-encoder": text,
  "text-to-hex": convert,
  "text-to-binary": convert,
  "text-to-ascii-codes": convert,
  "text-to-octal": convert,
  "unicode-escape-converter": convert,
  "code-point-converter": convert,
  "base32-encoder": convert,
  rot13: text,
  "morse-code-translator": convert,
  "unicode-character-inspector": validator,
  "whitespace-visualizer": validator,
  "case-converter": text,
  "slug-generator": text,
  "regex-tester": validator,
  "regex-library": reference,
  "regex-escape": text,
  "regex-match-extractor": text,
  "regex-splitter": text,
  "diff-checker": validator,
  "jwt-decoder": validator,
  "jwt-generator": security,
  "timestamp-converter": convert,
  "number-base-converter": convert,
  "uuid-generator": random,
  "nanoid-generator": random,
  "hash-generator": security,

  // ── Developer: web, git, HTTP, network ────────────────────────────────
  "sql-formatter": text,
  "yaml-formatter": text,
  "yaml-to-json": convert,
  "xml-formatter": text,
  "html-formatter": text,
  "css-formatter": text,
  "javascript-formatter": text,
  "html-css-js-playground": t(25, "src/features/tools/webdev/play/playground-templates.ts"),
  "html-to-pdf": t(27, "src/features/tools/webdev/play/html-pdf-templates.ts"),
  "hex-viewer": viewer,
  "keyboard-event-tester": validator,
  "browser-info": validator,
  "user-agent-parser": validator,
  "curl-converter": convert,
  "http-request-code-generator": t(25, "src/features/tools/webdev/http/request-templates.ts"),
  "url-parser": validator,
  "url-cleaner": text,
  "query-string-builder": none("Builds a query string from your own parameters; there is no design to template."),
  "utm-builder": t(23, "src/features/tools/webdev/http/utm-templates.ts"),
  "http-status-codes": reference,
  "mime-type-lookup": reference,
  "http-headers-reference": reference,
  "cron-expression-generator": t(28, "src/features/tools/webdev/git/cron-templates.ts"),
  "git-cheat-sheet": reference,
  "ascii-table": reference,
  "gitignore-generator": t(31, "src/features/tools/webdev/git/gitignore-templates.ts"),
  "conventional-commit-generator": t(24, "src/features/tools/webdev/git/commit-templates.ts"),
  "git-branch-name-generator": none(
    "Makes one name from your ticket and title; the naming conventions are already its prefix and separator options."
  ),
  "semver-calculator": calculator,
  "github-url-parser": validator,
  "subnet-calculator": calculator,
  "ipv6-calculator": calculator,
  "ip-address-converter": convert,
  "chmod-calculator": calculator,
  "punycode-converter": convert,
  "keyword-density-calculator": validator,
  "robots-txt-validator": validator,
  "robots-txt-generator": text,
  "sitemap-xml-validator": validator,
  "sitemap-xml-generator": text,
  "seo-analyzer": validator,
  "heading-structure-checker": validator,
  "link-extractor": validator,
  "schema-markup-generator": text,
  "redirect-generator": text,
  "hreflang-generator": text,
  "meta-tag-generator": text,
  "web-manifest-generator": text,
  "bandwidth-calculator": calculator,

  // ── PDF: organise ─────────────────────────────────────────────────────
  "merge-pdf": pdfOp,
  "split-pdf": pdfOp,
  "extract-pdf-pages": pdfOp,
  "delete-pdf-pages": pdfOp,
  "reorder-pages": pdfOp,
  "duplicate-pages": pdfOp,
  "insert-blank-page": pdfOp,
  "insert-pdf-pages": pdfOp,
  "move-pages-between-pdfs": pdfOp,
  "organize-pdf": pdfOp,

  // ── PDF: pages ────────────────────────────────────────────────────────
  "reverse-pages": pdfOp,
  "rotate-pdf": pdfOp,
  "rotate-entire-pdf": pdfOp,
  "crop-pdf": pdfOp,
  "resize-pdf": pdfOp,
  "change-page-size": pdfOp,
  "a4-pdf": pdfOp,
  "a3-pdf": pdfOp,
  "letter-pdf": pdfOp,
  "legal-pdf": pdfOp,
  "custom-page-size": pdfOp,
  "change-page-orientation": pdfOp,
  "add-margins": pdfOp,
  "remove-margins": pdfOp,
  "center-page-content": pdfOp,
  "fit-content-to-page": pdfOp,
  "scale-pdf": pdfOp,
  "remove-blank-pages": pdfOp,
  "extract-odd-pages": pdfOp,
  "extract-even-pages": pdfOp,

  // ── PDF: convert ──────────────────────────────────────────────────────
  "pdf-to-jpg": convert,
  "jpg-to-pdf": imageToPdf,
  "pdf-to-png": convert,
  "pdf-to-webp": convert,
  "pdf-to-tiff": convert,
  "pdf-to-images-zip": convert,
  "png-to-pdf": imageToPdf,
  "webp-to-pdf": imageToPdf,
  "bmp-to-pdf": imageToPdf,
  "gif-to-pdf": imageToPdf,
  "tiff-to-pdf": imageToPdf,
  "svg-to-pdf": imageToPdf,
  "images-to-pdf": imageToPdf,
  "extract-images-from-pdf": convert,
  "photo-album-pdf": t(25, "src/features/tools/convert/templates/album-templates.ts"),
  "contact-sheet-pdf": t(22, "src/features/tools/convert/templates/contact-templates.ts"),
  "pdf-to-txt": convert,
  "pdf-to-word": convert,
  "ocr-pdf": convert,
  "word-to-pdf": convert,
  "csv-to-pdf": t(24, "src/features/tools/convert/templates/csv-report-templates.ts"),
  "pdf-to-excel": convert,

  // ── PDF: edit ─────────────────────────────────────────────────────────
  "edit-pdf": t(31, STAMPS),
  "add-text": t(31, STAMPS),
  "add-image": viewer,
  "add-shape": markup,
  "draw-on-pdf": markup,
  "pen-tool": markup,
  eraser: markup,
  "highlight-pdf": markup,
  "underline-pdf": markup,
  "strikethrough-pdf": markup,
  "add-arrow": markup,
  "add-line": markup,
  "add-rectangle": markup,
  "add-circle": markup,
  "add-polygon": markup,
  "sticky-notes": markup,
  "pdf-comments": markup,
  "whiteout-pdf": markup,

  // ── PDF: security ─────────────────────────────────────────────────────
  "protect-pdf": security,
  "encrypt-pdf": security,
  "remove-pdf-password": security,
  "decrypt-pdf": security,
  "pdf-permissions": security,
  "printing-permissions": security,
  "copy-permissions": security,
  "editing-permissions": security,
  "comment-permissions": security,
  "redact-pdf": security,
  "repair-pdf": pdfOp,

  // ── PDF: forms and signatures ─────────────────────────────────────────
  "remove-pdf-metadata": pdfOp,
  "edit-pdf-metadata": pdfOp,
  "fill-pdf-forms": pdfOp,
  "add-text-field": formField,
  "add-checkbox": formField,
  "add-radio-button": formField,
  "add-dropdown": formField,
  "add-date-field": formField,
  "add-signature-field": formField,
  "draw-signature": t(24, "src/features/tools/forms/components/signature-styles.ts"),
  "upload-signature": none("The signature is your own uploaded image; styling it would misrepresent it."),
  "add-initials": t(22, "src/features/tools/forms/components/initials-styles.ts"),
  "flatten-pdf-form": pdfOp,

  // ── PDF: enhance ──────────────────────────────────────────────────────
  "page-numbers": t(23, "src/features/tools/enhancement/templates/page-number-templates.ts"),
  "header-footer": t(25, "src/features/tools/enhancement/templates/header-footer-templates.ts"),
  "watermark-pdf": t(30, "src/features/tools/enhancement/templates/watermark-templates.ts"),
  "remove-watermark": pdfOp,
  bookmarks: none("Bookmarks mirror your document's own structure; there is no designed output to template."),
  "edit-bookmarks": none("Bookmarks mirror your document's own structure; there is no designed output to template."),
  "table-of-contents": t(23, "src/features/tools/enhancement/templates/toc-templates.ts"),
  "add-hyperlinks": pdfOp,
  "extract-links": validator,

  // ── PDF: read and review ──────────────────────────────────────────────
  "pdf-reader": viewer,
  "fullscreen-pdf": viewer,
  "pdf-search": viewer,
  "pdf-presentation": viewer,
  "add-qr-code": t(22, "src/features/tools/reading/qr-templates.ts"),
  "compress-pdf": pdfOp,
  "diff-pdf": validator,

  // ── PDF: AI ───────────────────────────────────────────────────────────
  "chat-with-pdf": ai,
  "summarize-pdf": ai,
  "ai-pdf-search": ai,
  "compare-pdf": ai,
};
