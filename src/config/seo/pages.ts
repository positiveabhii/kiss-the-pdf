/** Search titles and meta descriptions for the static pages and the category pages.
 * Titles are given without the site name; pageMetadata() appends it when the result fits in 60 characters.
 * Descriptions are 140–158 characters (enforced by scripts/validate-seo.mjs).
 */
/** Appended to documentation titles when the result fits in 60 characters. */
export const DOCS_SUFFIX = "KissThePDF Docs";

export type PageCopy = { title: string; description: string };

export const PAGE_SEO = {
  "home": {
    title: "KissThePDF (KissPDF) – Free PDF Tools, No Upload or Sign-Up",
    description: "Free PDF tools that run in your browser: merge, split, compress, convert, edit, sign and protect PDFs. No upload, no sign-up, no watermark, no daily limit.",
  },
  "tools": {
    title: "All Free PDF Tools – No Upload, No Sign-Up",
    description: "Browse every free KissThePDF tool by category: organize, convert, edit, sign, protect and read PDFs in your browser. No upload, no sign-up, no watermark.",
  },
  "blog": {
    title: "PDF Blog: Comparisons, Guides & Explainers",
    description: "Honest PDF tool comparisons, privacy explainers and step-by-step tutorials. We say when another tool is the better pick, and why your files should stay local.",
  },
  "guides": {
    title: "PDF How-To Guides: Step-by-Step Tutorials",
    description: "Free step-by-step guides to merge, split, compress, convert, edit, sign and protect PDF files, all done in your browser with no upload and no sign-up needed.",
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
    description: "Documentation for KissThePDF: how the in-browser PDF engine works, a reference page for every tool, the privacy model, architecture, security and the FAQ.",
  },
  "docs/getting-started": {
    title: "Getting Started: How to Use the PDF Tools",
    description: "Get started with KissThePDF's free PDF tools in four steps: pick a tool, choose a file, process it in your browser and download the result. No sign-up needed.",
  },
  "docs/tools": {
    title: "PDF Tools Reference: Every Tool Documented",
    description: "Reference documentation for every KissThePDF tool, grouped by category: what each one does, supported formats, step-by-step usage, privacy notes and limits.",
  },
  "docs/how-it-works": {
    title: "How KissThePDF Works: PDFs in Your Browser",
    description: "How KissThePDF processes PDFs without uploading them: files are read into browser memory and handled by pdf-lib, PDF.js and WebAssembly on your own device.",
  },
  "docs/privacy": {
    title: "Privacy Model: Your PDFs Are Never Uploaded",
    description: "KissThePDF's privacy model explained: files are processed in your browser and never uploaded, what the site does load, and how to check it in the Network tab.",
  },
  "docs/architecture": {
    title: "Technical Architecture",
    description: "Technical reference for KissThePDF: the Next.js and TypeScript stack, the tool registry, client-side PDF engines, Web Workers and how a tool page is rendered.",
  },
  "docs/security": {
    title: "Security Policy & Vulnerability Reporting",
    description: "KissThePDF's security policy: how in-browser processing limits what an attacker can reach, how untrusted PDFs are handled, and how to report a vulnerability.",
  },
  "docs/faq": {
    title: "KissThePDF FAQ: Privacy, Limits & Offline Use",
    description: "Answers to common questions about KissThePDF: is it free, are files uploaded, which browsers work, can it run offline, and how to report a bug.",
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
    title: "PDF Security Tools – Protect & Unlock Free",
    description: "Password protect, encrypt, unlock and redact PDFs, or set print and copy permissions, with free tools that run in your browser. No upload, no sign-up.",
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
  "ai": {
    title: "AI PDF Tools – Chat, Summarize, Search",
    description: "Chat with a PDF, summarize it, search it by meaning or compare two versions using your own AI key. Text goes from your browser to the provider; no sign-up.",
  },
  "design": {
    title: "Free Design Tools Online – No Sign-Up",
    description: "Free design tools that run in your browser: CSS gradients, colour utilities, patterns and SVG helpers with a live preview and copy-ready code. No sign-up.",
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
    title: "Free Business Document Tools – No Sign-Up",
    description: "Create invoices, receipts and quotes, and run pricing and marketing calculations, with free tools that work in your browser. No sign-up and no watermark.",
  },
  "utilities": {
    title: "Free Online Utilities – Calculators & More",
    description: "Free everyday utilities that run in your browser: calculators, unit converters, date and time tools, QR codes, barcodes and timers. No sign-up, no install.",
  },
};
