/** Search titles and meta descriptions for the static pages and the category pages.
 * Titles are given without the site name; pageMetadata() appends it when the result fits in 60 characters.
 * Descriptions are 110–140 characters (DESCRIPTION_MIN/MAX in src/lib/seo.ts, enforced by scripts/check-seo-data.mjs and scripts/validate-seo.mjs).
 */
export type PageCopy = { title: string; description: string };

export const PAGE_SEO = {
  "home": {
    title: "KissThePDF – Free Online PDF Editor & PDF Tools, No Upload",
    description: "Free online PDF editor & browser PDF tools: merge, compress, edit, sign, convert & view PDFs free. No upload, no sign-up, no watermark.",
  },
  "tools": {
    title: "All 400 Free Online PDF, Business & Dev Tools",
    description: "Browse 400 free browser tools: 111+ PDF editors and converters plus GST invoices, free fonts, code & data tools. No upload, no sign-up.",
  },
  "ai-tools": {
    title: "Free AI Tools with Your Own API Key",
    // The page fills in the live count (see aiToolsDescription in src/app/(app)/ai-tools/page.tsx).
    description: "Use AI in free tools with your own Claude, OpenAI, Gemini, DeepSeek or OpenRouter key. Requests go straight to that provider.",
  },
  "contact": {
    title: "Contact the Maker of KissThePDF",
    description: "Contact Abhi Jain, the maker of KissThePDF, by email for bug reports, feature requests and security issues, or on LinkedIn.",
  },
  "about": {
    title: "About KissThePDF and Its Maker",
    description: "Who makes KissThePDF, how its free browser tools work without uploading your files, and how each tool is tested before it ships.",
  },
  "terms": {
    title: "Terms of Use",
    description: "KissThePDF terms of use: free browser tools with no account, provided as is. You check the results; AI uses your own key and terms.",
  },
  "privacy": {
    title: "Privacy Model: Your Files Are Never Uploaded",
    description: "How KissThePDF keeps your files in your browser and never uploads them, what is stored locally, how AI tools differ and how to check.",
  },
  "security": {
    title: "Security Policy & Vulnerability Reporting",
    description: "KissThePDF security policy: what in-browser processing protects, how untrusted PDFs are handled and how to report a vulnerability.",
  },
} satisfies Record<string, PageCopy>;

/** Keyed by category slug (see categorySlug in src/config/categories.ts). */
export const CATEGORY_SEO: Record<string, PageCopy> = {
  "organization": {
    title: "Organize PDF Pages Free – Merge, Split & Duplicate",
    description: "Merge, split, duplicate, reorder, extract and delete PDF pages free in your browser. No upload, no sign-up, no watermark.",
  },
  "pages": {
    title: "PDF Page Tools – Resize, Crop, Rotate, A4 & A3",
    description: "Resize PDFs to A4, A3, Letter or Legal, crop margins, rotate sideways scans & remove blank pages free in your browser. No upload.",
  },
  "convert": {
    title: "PDF Converter Online Free – JPG, PNG, TIFF, Word",
    description: "Free PDF converter in your browser: convert PDF to Word, JPG, PNG, TIFF & text, or JPG, PNG, TIFF, GIF & SVG to PDF with OCR.",
  },
  "edit": {
    title: "Edit PDF Online Free – Highlight, Draw & Annotate",
    description: "Free online PDF editor with no sign-up: highlight text, add text, images, shapes, pen drawings, strikethrough & sticky notes. No upload.",
  },
  "security": {
    title: "PDF Security – Unlock, Protect & Redact PDF Free",
    description: "Unlock PDF passwords, password-protect with AES-256, redact sensitive text, set permissions and repair broken PDFs free. No upload.",
  },
  "forms": {
    title: "PDF Form Editor & Signer – Checkboxes & Sign Free",
    description: "Fill PDF forms, add checkboxes, signature fields, text boxes & date fields, sign by drawing and flatten forms free. No upload.",
  },
  "enhancement": {
    title: "PDF Page Numbers, Watermarks & Headers Free",
    description: "Add page numbers, headers, footers, watermarks, clickable links, bookmarks & a table of contents to PDFs free in browser. No upload.",
  },
  "reading": {
    title: "PDF Reader, Fullscreen Viewer & Compress PDF Free",
    description: "Full screen PDF viewer, fast browser PDF reader, compress PDF to 100KB or 2MB, search & compare PDFs free. No upload, no sign-up.",
  },
  "privacy": {
    title: "File & Privacy Tools – Passwords, Encryption, EXIF",
    description: "Make passwords and 2FA codes, encrypt files and text, verify checksums and strip photo location data, free in your browser. No upload.",
  },
  "design": {
    title: "Free Design Tools Online \u2013 Colours, CSS & Icons",
    description: "Colour converters and palettes, contrast checks, CSS gradients and effects, SVG tools and favicon sets, with copy-ready code. Free.",
  },
  "text": {
    title: "Free Text Tools Online \u2013 Clean, Sort & Convert",
    description: "Remove duplicate lines and extra spaces, sort lists, find and replace, convert and compare text. Free tools; nothing you paste is uploaded.",
  },
  "social": {
    title: "Free Social Media Tools \u2013 Sizes, Captions, Bios",
    description: "Resize images for every platform, format captions, split threads, preview posts and write bios and hashtags. Free, nothing is uploaded.",
  },
  "prompts": {
    title: "Free Claude Prompts \u2013 Copy, Fill In, Paste",
    description: "Detailed, ready-to-use Claude prompts for resumes, emails, study, code review, contracts and budgets. Fill in the blanks and copy. Free.",
  },
  "developer": {
    title: "Free Developer Tools Online – No Sign-Up",
    description: "Formatters, validators, encoders, decoders and converters for everyday developer work, free in your browser. No sign-up, no upload.",
  },
  "data": {
    title: "Free CSV & JSON Data Tools – No Upload",
    description: "View, clean, analyse, chart and convert CSV and JSON data with free tools in your browser. Your data is not uploaded; no sign-up.",
  },
  "business": {
    title: "Free Invoice, GST & Business Calculator Tools",
    description: "Make invoices, GST invoices, quotations and receipts as PDFs, and run margin, GST, EMI and SIP calculators. Free, no sign-up or watermark.",
  },
  "utilities": {
    title: "Free Online Utilities – Calculators & More",
    description: "Calculators, unit converters, date and time tools, QR codes, barcodes and timers: free everyday utilities in your browser, no install.",
  },
  // "Free fonts for commercial use" belongs to /free-fonts; this hub is the index of font tools.
  "fonts": {
    title: "Font Tools: Pairing, Premium Alternatives & More",
    description: "Pair fonts for a brand, find free alternatives to Gotham, Helvetica and other paid fonts, make fancy text and convert font files.",
  },
};
