/** Search titles and meta descriptions for the static pages and the category pages.
 * Titles are given without the site name; pageMetadata() appends it when the result fits in 60 characters.
 * Descriptions are 140–158 characters here (the site-wide hard limit is 160, enforced by scripts/validate-seo.mjs).
 */
export type PageCopy = { title: string; description: string };

export const PAGE_SEO = {
  "home": {
    title: "Free PDF Tools That Never Upload Your Files | KissThePDF",
    description: "Merge, compress, sign and convert PDFs free, plus invoices, fonts and JSON tools. Everything runs in your browser: no upload, no sign-up, no watermark.",
  },
  "tools": {
    title: "All Free Online Tools \u2013 PDF, Fonts, Invoices & More",
    description: "Browse every free KissThePDF tool by category: PDF, business, fonts, design, developer, data, security and utilities. All run in your browser with no upload.",
  },
  "ai-tools": {
    title: "Free AI Tools with Your Own API Key",
    // The page fills in the live count (see aiToolsDescription in src/app/(app)/ai-tools/page.tsx).
    description: "Use AI in free tools with your own Claude, OpenAI, Gemini, DeepSeek or OpenRouter key. Requests go from your browser to that provider. No sign-up.",
  },
  "contact": {
    title: "Contact the Maker of KissThePDF",
    description: "Get in touch with Abhi Jain, the maker of KissThePDF. Email for bug reports, feature requests and security issues, or connect on LinkedIn and Instagram.",
  },
  "about": {
    title: "About KissThePDF and Its Maker",
    description: "Who makes KissThePDF, where it is built, how the free browser tools work without uploading your files, and how each tool is tested before it ships.",
  },
  "terms": {
    title: "Terms of Use",
    description: "Terms of use for KissThePDF: free browser tools with no account, provided as is. You check the results; AI features use your own key and provider terms.",
  },
  "privacy": {
    title: "Privacy Model: Your Files Are Never Uploaded",
    description: "KissThePDF's privacy model: files and text are processed in your browser and never uploaded, what is stored locally, how AI tools differ and how to verify it.",
  },
  "security": {
    title: "Security Policy & Vulnerability Reporting",
    description: "KissThePDF's security policy: how in-browser processing limits what an attacker can reach, how untrusted PDFs are handled, and how to report a vulnerability.",
  },
} satisfies Record<string, PageCopy>;

/** Keyed by category slug (see categorySlug in src/config/categories.ts). */
export const CATEGORY_SEO: Record<string, PageCopy> = {
  "organization": {
    title: "Organize PDF Pages – Free Tools, No Upload",
    description: "Merge, split, reorder, extract and delete PDF pages with free tools that run in your browser. No upload, no sign-up, and no watermark on the files you save.",
  },
  "pages": {
    title: "PDF Page Tools – Rotate, Crop, Resize Free",
    description: "Rotate, crop, resize and re-margin PDF pages, or convert them to A4 and Letter, with free tools that run in your browser. No upload and no sign-up needed.",
  },
  "convert": {
    title: "PDF Converter Tools – Free, No Upload",
    description: "Convert PDF to Word, JPG, PNG and text, or turn images into PDF, with free tools that run in your browser. No upload, no sign-up, and OCR for scanned pages.",
  },
  "edit": {
    title: "Edit PDF Tools – Free Online, No Upload",
    description: "Add text, images, shapes, highlights, notes and drawings to a PDF with free editing tools that run in your browser. No upload, no sign-up, no watermark.",
  },
  "security": {
    title: "PDF Security Tools – Protect, Unlock, Redact Free",
    description: "Password-protect, unlock and redact PDFs, set print and copy permissions, and repair broken files with free tools in your browser. Nothing is uploaded.",
  },
  "forms": {
    title: "PDF Form & Signature Tools – Free, No Upload",
    description: "Fill PDF forms, add fillable fields, sign by drawing or uploading a signature, and flatten forms with free tools in your browser. No upload, no sign-up.",
  },
  "enhancement": {
    title: "PDF Enhancement Tools – Page Numbers & More",
    description: "Add page numbers, headers, footers, watermarks, bookmarks, links and a table of contents to a PDF with free tools in your browser. No upload, no sign-up.",
  },
  "reading": {
    title: "PDF Reader, Search & Compress Tools – Free",
    description: "Read, search, present, compare and compress PDFs with free tools that run in your browser. No upload, no sign-up, and nothing to install on your computer.",
  },
  "privacy": {
    title: "File & Privacy Tools – Passwords, Encryption, EXIF",
    description: "Generate passwords and 2FA codes, encrypt files and text, check checksums and remove photo location data with free tools that run in your browser. No upload.",
  },
  "design": {
    title: "Free Design Tools Online \u2013 Colours, CSS & Icons",
    description: "Free design tools in your browser: colour converters and palettes, contrast checks, CSS gradients and effects, SVG tools and favicon sets. Copy-ready code.",
  },
  "text": {
    title: "Free Text Tools Online \u2013 Clean, Sort & Convert",
    description: "Free text tools in your browser: remove duplicate lines and extra spaces, sort lists, find and replace, convert and compare text. Nothing you paste is uploaded.",
  },
  "social": {
    title: "Free Social Media Tools \u2013 Sizes, Captions, Bios",
    description: "Resize images for every platform, format captions, split threads, preview posts, and write bios and hashtags with free browser tools. Nothing is uploaded.",
  },
  "developer": {
    title: "Free Developer Tools Online – No Sign-Up",
    description: "Free developer tools that run in your browser: formatters, validators, encoders, decoders and converters for everyday work. No sign-up, nothing is uploaded.",
  },
  "data": {
    title: "Free CSV & JSON Data Tools – No Upload",
    description: "View, clean, analyse, chart and convert CSV and JSON data with free tools that run in your browser. Your data is not uploaded and there is no sign-up at all.",
  },
  "business": {
    title: "Free Invoice, GST & Business Calculator Tools",
    description: "Make GST invoices, quotations and receipts as PDFs and run margin, GST, EMI, SIP and marketing calculators, free in your browser with no sign-up or watermark.",
  },
  "utilities": {
    title: "Free Online Utilities – Calculators & More",
    description: "Free everyday utilities that run in your browser: calculators, unit converters, date and time tools, QR codes, barcodes and timers. No sign-up, no install.",
  },
  // "Free fonts for commercial use" belongs to /free-fonts; this hub is the index of font tools.
  "fonts": {
    title: "Font Tools: Pairing, Premium Alternatives & More",
    description: "Font tools in your browser: pair fonts for a brand, find free alternatives to Gotham, Helvetica and other paid fonts, make fancy text and convert font files.",
  },
};
