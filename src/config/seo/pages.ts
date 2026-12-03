/** Search titles and meta descriptions for the static pages and the category pages.
 * Titles are given without the site name; pageMetadata() appends it when the result fits in 60 characters.
 * Descriptions are 140–158 characters here (the site-wide hard limit is 160, enforced by scripts/validate-seo.mjs).
 */
/** Appended to documentation titles when the result fits in 60 characters. */
export const DOCS_SUFFIX = "KissThePDF Docs";

export type PageCopy = { title: string; description: string };

export const PAGE_SEO = {
  "home": {
    title: "KissThePDF (KissPDF) – Free PDF & Online Tools, No Upload",
    description: "Free PDF tools plus invoices, fonts, JSON, QR codes and calculators, all in your browser. Merge, compress and sign PDFs with no upload and no sign-up.",
  },
  "tools": {
    title: "All Free Online Tools \u2013 PDF, Fonts, Invoices & More",
    description: "Browse every free KissThePDF tool by category: PDF, business, fonts, design, developer, data, security and utilities. All run in your browser with no upload.",
  },
  "blog": {
    title: "Blog: Free Tool Guides, Comparisons & Explainers",
    description: "How-tos, honest comparisons and plain-English explainers on PDFs, invoices, fonts, privacy, developer tools and calculators, written by the KissThePDF team.",
  },
  "guides": {
    title: "PDF How-To Guides: Step-by-Step Tutorials",
    description: "Free step-by-step guides to merge, split, compress, convert, edit, sign and protect PDF files, all done in your browser with no upload and no sign-up needed.",
  },
  "ai-tools": {
    title: "Free AI Tools with Your Own API Key",
    description: "Use AI in 70+ free tools with your own Claude, OpenAI, Gemini, DeepSeek or OpenRouter key. Requests go from your browser to that provider. No sign-up.",
  },
  "contact": {
    title: "Contact the Maker of KissThePDF",
    description: "Get in touch with Abhi, the maker of KissThePDF. Email for bug reports, feature requests and security issues, or connect on LinkedIn, Instagram and GitHub.",
  },
  "alt/adobe-acrobat": {
    title: "Free Adobe Acrobat Alternative – No Install",
    description: "A free Adobe Acrobat alternative that runs in your browser: edit, sign, merge, compress and convert PDFs with no install, no upload, no sign-up, no watermark.",
  },
  "alt/ilovepdf": {
    title: "Free iLovePDF Alternative – No Upload, No Limits",
    description: "A free iLovePDF alternative that never uploads your files: merge, split, compress and convert PDFs in your browser with no sign-up and no daily task limit.",
  },
  "alt/sejda": {
    title: "Free Sejda Alternative – No 3 Tasks per Hour",
    description: "A free Sejda alternative with no three-tasks-per-hour cap: edit, merge, split and compress PDFs in your browser. No upload, no sign-up, and no watermark.",
  },
  "alt/smallpdf": {
    title: "Free Smallpdf Alternative – No Daily Limits",
    description: "A free Smallpdf alternative with no daily limit or paywall: compress, merge, convert and sign PDFs in your browser. No upload, no sign-up, no watermark.",
  },
  "alt/pdf24": {
    title: "Free PDF24 Alternative – Works on Mac & Linux",
    description: "A free PDF24 alternative that needs no Windows install: merge, compress, edit and convert PDFs in any browser on Mac, Windows or Linux. No upload, no sign-up.",
  },
  "alt/stirling-pdf": {
    title: "Stirling-PDF Alternative – No Docker, No Server",
    description: "A Stirling-PDF alternative with nothing to host: 100+ PDF tools run in your browser, so there is no Docker, no server, no upload and no sign-up to deal with.",
  },
  "docs": {
    title: "KissThePDF Documentation",
    description: "Documentation for KissThePDF: how the in-browser tools work, a reference page for every PDF, business, font, design, developer and data tool, privacy and FAQ.",
  },
  "docs/getting-started": {
    title: "Getting Started: How to Use KissThePDF",
    description: "Get started with KissThePDF in four steps: find a tool, add a file or text, run it in your browser and download or copy the result. No sign-up, no upload.",
  },
  "docs/tools": {
    title: "Tools Reference: Every Tool Documented",
    description: "Reference docs for every KissThePDF tool in 14 categories, from PDF and invoices to fonts, JSON and calculators: what each does, how to use it and its limits.",
  },
  "docs/how-it-works": {
    title: "How KissThePDF Works: Tools in Your Browser",
    description: "How KissThePDF runs PDF, data, crypto and design tools without uploads: pdf-lib, PDF.js, qpdf WebAssembly and Web Crypto work on your own device.",
  },
  "docs/privacy": {
    title: "Privacy Model: Your Files Are Never Uploaded",
    description: "KissThePDF's privacy model: files and text are processed in your browser and never uploaded, what is stored locally, how AI tools differ and how to verify it.",
  },
  "docs/architecture": {
    title: "Technical Architecture",
    description: "Technical reference for KissThePDF: the Next.js stack, the tool registry and toolsets, preset pages, in-browser engines, Web Workers and how pages stay light.",
  },
  "docs/security": {
    title: "Security Policy & Vulnerability Reporting",
    description: "KissThePDF's security policy: how in-browser processing limits what an attacker can reach, how untrusted PDFs are handled, and how to report a vulnerability.",
  },
  "docs/faq": {
    title: "KissThePDF FAQ: Privacy, Fonts, Invoices & Limits",
    description: "Answers to common questions about KissThePDF: is it free, are files uploaded, can you use the fonts commercially, GST invoices, browsers and offline use.",
  },
  "docs/changelog": {
    title: "Changelog & Release Notes",
    description: "Release history for KissThePDF: new PDF tools, design updates, fixes and improvements in each version of the free PDF toolkit that runs in your browser.",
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
    title: "PDF & File Security Tools \u2013 Free, No Upload",
    description: "Protect, unlock and redact PDFs, encrypt files, generate passwords and 2FA codes, and strip photo metadata with free tools in your browser. No uploads.",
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
  "fonts": {
    title: "Free Fonts for Commercial Use \u2013 Download & Pair",
    description: "Preview and download 117 free open-licensed fonts, find free alternatives to Gotham, Helvetica and other paid fonts, pair fonts and make fancy text.",
  },
};
