/** Search titles and meta descriptions for the static pages and the category pages.
 * Titles are given without the site name; pageMetadata() appends it when the result fits in 60 characters.
 * Descriptions are 110–140 characters (DESCRIPTION_MIN/MAX in src/lib/seo.ts, enforced by scripts/check-seo-data.mjs and scripts/validate-seo.mjs).
 */
import { PDF_TOOL_COUNT, TOOL_COUNT_LABEL } from "@/lib/site-facts";
import { msg } from "@/i18n/msg";

export type PageCopy = { title: string; description: string };

/**
 * Keys are site paths without the leading slash ("home" is "/"). Counts come
 * from src/lib/site-facts.ts so the copy can never fall behind the tool list.
 * New static pages must be added here, to src/lib/sitemap.ts (pages()) and to
 * src/app/llms.txt/route.ts.
 */
export const PAGE_SEO = {
  "home": {
    title: msg("Free Open-Source PDF Tools Online, No Upload | KissThePDF"),
    description: `Free online PDF tools in your browser: merge, compress, edit, sign & convert PDFs. ${TOOL_COUNT_LABEL} open-source tools, no upload or sign-up.`,
  },
  "tools": {
    title: `All ${TOOL_COUNT_LABEL} Free Tools – PDF, Developer & Business`,
    description: `Browse ${TOOL_COUNT_LABEL} free browser tools: ${PDF_TOOL_COUNT} PDF editors and converters plus GST invoices, fonts, code & data tools. No upload, no sign-up.`,
  },
  "ai-tools": {
    title: msg("Free AI Tools with Your Own API Key"),
    // The page fills in the live count (see aiToolsDescription in src/app/(app)/ai-tools/page.tsx).
    description: msg("Use AI in free tools with your own Claude, OpenAI, Gemini, DeepSeek or OpenRouter key. Requests go straight to that provider."),
  },
  "contact": {
    title: msg("Contact KissThePDF – Bug Reports, Tool Ideas & Security"),
    description: msg("Contact Abhi Jain, the maker of KissThePDF, by email for bug reports, feature requests and security issues, or on LinkedIn."),
  },
  "about": {
    title: msg("About KissThePDF: Who Builds It and How It Works"),
    description: msg("Who makes KissThePDF, how its free browser tools work without uploading your files, and how each tool is tested before it ships."),
  },
  "terms": {
    title: msg("Terms of Use for Free Browser PDF Tools"),
    description: msg("KissThePDF terms of use: free browser tools with no account, provided as is. You check the results; AI uses your own key and terms."),
  },
  "privacy": {
    title: msg("Privacy Model: Your Files Are Never Uploaded"),
    description: msg("How KissThePDF keeps your files in your browser and never uploads them, what is stored locally, how AI tools differ and how to check."),
  },
  "security": {
    title: msg("Security Policy & Vulnerability Reporting"),
    description: msg("KissThePDF security policy: what in-browser processing protects, how untrusted PDFs are handled and how to report a vulnerability."),
  },
  "check-if-pdf-tool-uploads-files": {
    title: msg("How to Check If a PDF Tool Uploads Your File"),
    description: msg("Test whether an online PDF tool uploads your file in two minutes: the browser Network tab, airplane mode and reading the source code."),
  },
  "are-online-pdf-tools-safe": {
    title: msg("Are Online PDF Tools Safe? What Happens to Files"),
    description: msg("Is it safe to upload PDFs to online tools? What happens to an uploaded file, five questions to ask, and when an in-browser tool is better."),
  },
  "open-source": {
    title: msg("Open-Source PDF & File Tools in Your Browser (MIT)"),
    description: `KissThePDF is open source under MIT: ${TOOL_COUNT_LABEL} browser tools. Read the code on GitHub, run your own copy with Node.js, or contribute a fix.`,
  },
  "mcp": {
    title: msg("KissThePDF MCP Server for Claude, ChatGPT & Gemini"),
    description: msg("Use KissThePDF tools inside Claude, ChatGPT, Gemini, Cursor or VS Code: a free MCP server that edits PDFs and images on your own computer."),
  },
  "offline-pdf-tools": {
    title: msg("Use PDF Tools Offline in Your Browser, No Install"),
    description: msg("Save the PDF tools for offline use in your browser, then merge, split, compress, sign or protect PDFs with no connection and no upload."),
  },
} satisfies Record<string, PageCopy>;

/** Keyed by category slug (see categorySlug in src/config/categories.ts). */
export const CATEGORY_SEO: Record<string, PageCopy> = {
  "organization": {
    title: msg("Organize PDF Pages Free – Merge, Split & Duplicate"),
    description: msg("Merge, split, duplicate, reorder, extract and delete PDF pages free in your browser. No upload, no sign-up, no watermark."),
  },
  "pages": {
    title: msg("PDF Page Tools – Resize, Crop, Rotate, A4 & A3"),
    description: msg("Resize PDFs to A4, A3, Letter or Legal, crop margins, rotate sideways scans & remove blank pages free in your browser. No upload."),
  },
  "convert": {
    title: msg("PDF Converter Online Free – PDF to Word, JPG, PNG"),
    description: msg("Free PDF converter in your browser: convert PDF to Word, JPG, PNG, TIFF & text, or JPG, PNG, TIFF, GIF & SVG to PDF with OCR."),
  },
  "edit": {
    title: msg("Edit PDF Online Free – Highlight, Draw & Annotate"),
    description: msg("Free online PDF editor with no sign-up: highlight text, add text, images, shapes, pen drawings, strikethrough & sticky notes. No upload."),
  },
  "security": {
    title: msg("Password Protect, Unlock & Redact PDF Free"),
    description: msg("Unlock PDF passwords, password-protect with AES-256, redact sensitive text, set permissions and repair broken PDFs free. No upload."),
  },
  "forms": {
    title: msg("Fill & Sign PDF Forms Free – Add Fields & Flatten"),
    description: msg("Fill and sign PDF forms free: add checkboxes, signature, text and date fields, draw your signature and flatten the form. No upload."),
  },
  "enhancement": {
    title: msg("Add Page Numbers & Watermarks to PDF Free"),
    description: msg("Add page numbers, headers, footers, watermarks, clickable links, bookmarks & a table of contents to PDFs free in browser. No upload."),
  },
  "reading": {
    title: msg("PDF Reader, Fullscreen Viewer & Compress PDF Free"),
    description: msg("Full screen PDF viewer, fast browser PDF reader, compress PDF to 100KB or 2MB, search & compare PDFs free. No upload, no sign-up."),
  },
  "privacy": {
    title: msg("File & Privacy Tools – Passwords, Encryption, EXIF"),
    description: msg("Make passwords and 2FA codes, encrypt files and text, verify checksums and strip photo location data, free in your browser. No upload."),
  },
  "images": {
    title: msg("Free Image Tools \u2013 Compress, Resize & Convert"),
    description: msg("Compress, resize, convert, crop and edit JPG, PNG and WebP images free in your browser. Nothing is uploaded, no sign-up, no watermark."),
  },
  "audio": {
    title: msg("Free Audio Tools Online – Edit, Cut, Merge, Convert"),
    description: msg("Edit, cut, merge, compress and convert audio, remove background noise and record your voice, free in your browser. Nothing is uploaded."),
  },
  "video": {
    title: msg("Free Video Tools Online – Edit, Trim, Merge, Compress"),
    description: msg("Edit, trim, merge, compress, crop and caption video free in your browser, with no watermark and no sign-up. Nothing is uploaded."),
  },
  "design": {
    title: msg("Free Design Tools Online \u2013 Colours, CSS & Icons"),
    description: msg("Colour converters and palettes, contrast checks, CSS gradients and effects, SVG tools and favicon sets, with copy-ready code. Free."),
  },
  "text": {
    title: msg("Free Text Tools Online \u2013 Clean, Sort & Convert"),
    description: msg("Remove duplicate lines and extra spaces, sort lists, find and replace, convert and compare text. Free tools; nothing you paste is uploaded."),
  },
  "social": {
    title: msg("Free Social Media Tools \u2013 Sizes, Captions, Bios"),
    description: msg("Resize images for every platform, format captions, split threads, preview posts and write bios and hashtags. Free, nothing is uploaded."),
  },
  "prompts": {
    title: msg("Claude Prompts by Category: Work, Study, Code"),
    description: msg("Browse Claude prompt cards by area: work, writing, study, business, coding and documents. Open any card in the fill-in library to copy."),
  },
  "developer": {
    title: msg("Free Online Developer Tools – JSON, Regex, JWT"),
    description: msg("Free, open-source developer tools in your browser: format JSON, test regex, decode JWTs, encode Base64 and convert cURL. No upload."),
  },
  "data": {
    title: msg("Free CSV & JSON Tools Online – View, Clean, Convert"),
    description: msg("View, clean, analyse, chart and convert CSV and JSON data with free tools in your browser. Your data is not uploaded; no sign-up."),
  },
  "business": {
    title: msg("Free Invoice, GST & Business Calculator Tools"),
    description: msg("Make invoices, GST invoices, quotations and receipts as PDFs, and run margin, GST, EMI and SIP calculators. Free, no sign-up or watermark."),
  },
  "utilities": {
    title: msg("Free Online Calculators & Unit Converters"),
    description: msg("Free online calculators for EMI, percentage, CGPA and BMI, plus unit converters, date tools, QR codes and timers. No install, no sign-up."),
  },
  // "Free fonts for commercial use" belongs to /free-fonts; this hub is the index of font tools.
  "fonts": {
    title: msg("Font Tools: Pairing, Premium Alternatives & More"),
    description: msg("Pair fonts for a brand, find free alternatives to Gotham, Helvetica and other paid fonts, make fancy text and convert font files."),
  },
};

/**
 * The answer pages: root-level static guides that answer one question each.
 * Listed once here so the sitemap, llms.txt and the IndexNow ping stay in step.
 * `reviewed` is the visible "Last updated" date and the sitemap lastModified.
 */
export const ANSWER_PAGES = [
  { path: "/check-if-pdf-tool-uploads-files", name: msg("How to check whether a PDF tool uploads your file"), reviewed: "2026-12-10" },
  { path: "/are-online-pdf-tools-safe", name: msg("Is it safe to upload PDFs to online tools?"), reviewed: "2026-12-10" },
  { path: "/open-source", name: msg("KissThePDF is open source (MIT): run, self-host or contribute"), reviewed: "2026-12-10" },
  { path: "/offline-pdf-tools", name: msg("Use the PDF tools offline in your browser"), reviewed: "2026-12-10" },
  { path: "/mcp", name: msg("KissThePDF MCP server: PDF and image tools for Claude, ChatGPT, Gemini and other AI apps"), reviewed: "2026-12-20" },
] as const;

export type AnswerPagePath = (typeof ANSWER_PAGES)[number]["path"];

/** The page's entry in ANSWER_PAGES. */
export function answerPage(path: AnswerPagePath) {
  return ANSWER_PAGES.find((p) => p.path === path)!;
}

/**
 * The copy above that has live counts baked in, as translatable templates.
 * page-meta.ts and the language sitemaps look a computed string up here, so
 * "All 500+ Free Tools…" translates through "All {count} Free Tools…".
 */
const COPY_TEMPLATES: { source: string; vars: Record<string, string | number> }[] = [
  { source: msg("Free online PDF tools in your browser: merge, compress, edit, sign & convert PDFs. {count} open-source tools, no upload or sign-up."), vars: { count: TOOL_COUNT_LABEL } },
  { source: msg("All {count} Free Tools – PDF, Developer & Business"), vars: { count: TOOL_COUNT_LABEL } },
  { source: msg("Browse {count} free browser tools: {pdf} PDF editors and converters plus GST invoices, fonts, code & data tools. No upload, no sign-up."), vars: { count: TOOL_COUNT_LABEL, pdf: PDF_TOOL_COUNT } },
  { source: msg("KissThePDF is open source under MIT: {count} browser tools. Read the code on GitHub, run your own copy with Node.js, or contribute a fix."), vars: { count: TOOL_COUNT_LABEL } },
];

const fill = (source: string, vars: Record<string, string | number>) => source.replace(/\{(\w+)\}/g, (w, k: string) => String(vars[k] ?? w));

/** For a computed English string: its template and values, so it can be translated. */
export const TEMPLATED_COPY: Record<string, { source: string; vars: Record<string, string | number> }> = Object.fromEntries(
  COPY_TEMPLATES.map((c) => [fill(c.source, c.vars), c]),
);
