import { msg } from "@/i18n/msg";

/** English display copy for each tool category, keyed by category id (e.g. "Organization"). */
/**
 * The one name of each category, used everywhere: sidebar, breadcrumbs, the
 * label above a tool name, home page and category page headings. (One
 * vocabulary, so the sidebar never says "Reading" while the page says
 * "Read & compress".)
 */
export const CATEGORY_HEADING: Record<string, string> = {
  "Organization": msg("Organize PDFs"),
  "Pages": msg("Page tools"),
  "Convert": msg("Convert"),
  "Edit": msg("Edit & annotate"),
  "Security": msg("PDF security"),
  "Forms": msg("Forms & sign"),
  "Enhancement": msg("Enhance"),
  "Reading": msg("Read & compress"),
  "Privacy": msg("File & privacy"),
  "Images": msg("Image tools"),
  "Audio": msg("Audio tools"),
  "Video": msg("Video tools"),
  "AI": msg("AI tools"),
  "Design": msg("Design tools"),
  "Developer": msg("Developer tools"),
  "Data": msg("Data & CSV"),
  "Business": msg("Business"),
  "Utilities": msg("Everyday utilities"),
  "Fonts": msg("Font tools"),
  "Text": msg("Text tools"),
  "Social": msg("Social media tools"),
  "Prompts": msg("Claude prompts"),
};

/**
 * The H1 of each category hub (/tools/<slug>), written to match what people
 * search for ("pdf converter", "edit pdf online", "free online calculators").
 * Only the hub's H1 uses it; everywhere else keeps the short CATEGORY_HEADING.
 */
export const CATEGORY_H1: Record<string, string> = {
  "Organization": msg("Organize PDF Pages Free – Merge, Split, Reorder & Extract"),
  "Pages": msg("PDF Page Tools – Rotate, Crop, Resize to A4 & Remove Blanks"),
  "Convert": msg("Convert PDF Online Free – PDF to Word, JPG & More"),
  "Edit": msg("Edit PDF Online Free – Annotate, Highlight, Draw & Add Text"),
  "Security": msg("PDF Security Tools – Password Protect, Unlock & Redact"),
  "Forms": msg("Fill & Sign PDF Forms Free – Add Fields, Sign & Flatten"),
  "Enhancement": msg("Add Page Numbers, Watermarks & Bookmarks to PDFs Free"),
  "Reading": msg("PDF Reader, Viewer & Compressor – Read, Compare & Shrink"),
  "Privacy": msg("File & Privacy Tools – Passwords, Encryption & EXIF Removal"),
  "Images": msg("Free Image Tools Online – Compress, Resize, Convert & Edit"),
  "Audio": msg("Free Audio Editor & Audio Tools Online – Cut, Merge, Convert"),
  "Video": msg("Free Video Editor & Video Tools Online – Trim, Merge, Compress"),
  "Design": msg("Free Design Tools Online – Colours, Gradients, CSS & SVG"),
  "Developer": msg("Free Developer Tools Online – JSON, Regex, JWT & Encoders"),
  "Data": msg("Free CSV & JSON Tools Online – View, Clean & Convert Data"),
  "Business": msg("Free Invoice Generator, GST & Business Calculators"),
  "Utilities": msg("Free Online Calculators, Unit Converters & Everyday Utilities"),
  "Fonts": msg("Font Tools – Free Fonts, Premium Alternatives & Pairing"),
  "Text": msg("Free Text Tools Online – Clean, Sort, Count & Convert Text"),
  "Social": msg("Free Social Media Tools – Image Sizes, Captions & Bios"),
  "Prompts": msg("Claude Prompts by Category – Work, Study, Coding & More"),
};

/** One-line description on the home page category grid. */
export const CATEGORY_BLURB: Record<string, string> = {
  "Organization": msg("Merge, split, reorder and extract pages across documents."),
  "Pages": msg("Rotate, crop, resize and fix individual pages."),
  "Convert": msg("Turn PDFs into images and text, and images into PDFs."),
  "Edit": msg("Add text, highlight, draw, shapes and comments."),
  "Security": msg("Redact, protect, unlock, repair and set permissions."),
  "Forms": msg("Sign, fill and build fillable forms."),
  "Enhancement": msg("Page numbers, watermarks, headers and bookmarks."),
  "Reading": msg("View, present, search, compare and compress PDFs, or chat with one using your own AI key."),
  "Privacy": msg("Passwords, keys, 2FA codes, file encryption, checksums and photo metadata."),
  "Images": msg("Compress, resize, convert, crop and edit photos in your browser."),
  "Audio": msg("Edit, cut, merge, convert and clean up audio in your browser, without uploading a file."),
  "Video": msg("Edit, trim, merge, compress, crop and caption video in your browser, without uploading a file or adding a watermark."),
  "AI": msg("Chat, summarize, search and compare with your own AI key."),
  "Design": msg("Colours, gradients, CSS generators, SVG and favicons."),
  "Developer": msg("Formatters, encoders, converters and code generators."),
  "Data": msg("Clean, analyse, chart and convert CSV and JSON."),
  "Business": msg("Invoices, receipts, quotes and business calculators."),
  "Utilities": msg("Calculators, converters, QR codes, timers and more."),
  "Fonts": msg("Download free, open-licensed fonts and find free alternatives to premium typefaces."),
  "Text": msg("Count, clean, convert, compare and rewrite text."),
  "Social": msg("Captions, hashtags, bios, post previews and image sizes for every platform."),
  "Prompts": msg("Detailed, ready-to-use Claude prompts for work, study, coding and documents. Fill in, copy, paste."),
};

const or = (map: Record<string, string>, id: string) => map[id] ?? id;
export const categoryHeading = (id: string) => or(CATEGORY_HEADING, id);
/** Same as categoryHeading; kept as named entry points for the places that show it. */
export const categoryName = categoryHeading;
export const categoryLabel = categoryHeading;
export const categoryBlurb = (id: string) => CATEGORY_BLURB[id] ?? "";
/** The hub page's search-matched H1; falls back to the category name. */
export const categoryH1 = (id: string) => CATEGORY_H1[id] ?? categoryHeading(id);
