/** English display copy for each tool category, keyed by category id (e.g. "Organization"). */
/**
 * The one name of each category, used everywhere: sidebar, breadcrumbs, the
 * label above a tool name, home page and category page headings. (One
 * vocabulary, so the sidebar never says "Reading" while the page says
 * "Read & compress".)
 */
export const CATEGORY_HEADING: Record<string, string> = {
  "Organization": "Organize PDFs",
  "Pages": "Page tools",
  "Convert": "Convert",
  "Edit": "Edit & annotate",
  "Security": "PDF security",
  "Forms": "Forms & sign",
  "Enhancement": "Enhance",
  "Reading": "Read & compress",
  "Privacy": "File & privacy",
  "Images": "Image tools",
  "Audio": "Audio tools",
  "Video": "Video tools",
  "AI": "AI tools",
  "Design": "Design tools",
  "Developer": "Developer tools",
  "Data": "Data & CSV",
  "Business": "Business",
  "Utilities": "Everyday utilities",
  "Fonts": "Font tools",
  "Text": "Text tools",
  "Social": "Social media tools",
  "Prompts": "Claude prompts",
};

/**
 * The H1 of each category hub (/tools/<slug>), written to match what people
 * search for ("pdf converter", "edit pdf online", "free online calculators").
 * Only the hub's H1 uses it; everywhere else keeps the short CATEGORY_HEADING.
 */
export const CATEGORY_H1: Record<string, string> = {
  "Organization": "Organize PDF Pages Free – Merge, Split, Reorder & Extract",
  "Pages": "PDF Page Tools – Rotate, Crop, Resize to A4 & Remove Blanks",
  "Convert": "Convert PDF Online Free – PDF to Word, JPG & More",
  "Edit": "Edit PDF Online Free – Annotate, Highlight, Draw & Add Text",
  "Security": "PDF Security Tools – Password Protect, Unlock & Redact",
  "Forms": "Fill & Sign PDF Forms Free – Add Fields, Sign & Flatten",
  "Enhancement": "Add Page Numbers, Watermarks & Bookmarks to PDFs Free",
  "Reading": "PDF Reader, Viewer & Compressor – Read, Compare & Shrink",
  "Privacy": "File & Privacy Tools – Passwords, Encryption & EXIF Removal",
  "Images": "Free Image Tools Online – Compress, Resize, Convert & Edit",
  "Audio": "Free Audio Editor & Audio Tools Online – Cut, Merge, Convert",
  "Video": "Free Video Editor & Video Tools Online – Trim, Merge, Compress",
  "Design": "Free Design Tools Online – Colours, Gradients, CSS & SVG",
  "Developer": "Free Developer Tools Online – JSON, Regex, JWT & Encoders",
  "Data": "Free CSV & JSON Tools Online – View, Clean & Convert Data",
  "Business": "Free Invoice Generator, GST & Business Calculators",
  "Utilities": "Free Online Calculators, Unit Converters & Everyday Utilities",
  "Fonts": "Font Tools – Free Fonts, Premium Alternatives & Pairing",
  "Text": "Free Text Tools Online – Clean, Sort, Count & Convert Text",
  "Social": "Free Social Media Tools – Image Sizes, Captions & Bios",
  "Prompts": "Claude Prompts by Category – Work, Study, Coding & More",
};

/** One-line description on the home page category grid. */
export const CATEGORY_BLURB: Record<string, string> = {
  "Organization": "Merge, split, reorder and extract pages across documents.",
  "Pages": "Rotate, crop, resize and fix individual pages.",
  "Convert": "Turn PDFs into images and text, and images into PDFs.",
  "Edit": "Add text, highlight, draw, shapes and comments.",
  "Security": "Redact, protect, unlock, repair and set permissions.",
  "Forms": "Sign, fill and build fillable forms.",
  "Enhancement": "Page numbers, watermarks, headers and bookmarks.",
  "Reading": "View, present, search, compare and compress PDFs, or chat with one using your own AI key.",
  "Privacy": "Passwords, keys, 2FA codes, file encryption, checksums and photo metadata.",
  "Images": "Compress, resize, convert, crop and edit photos in your browser.",
  "Audio": "Edit, cut, merge, convert and clean up audio in your browser, without uploading a file.",
  "Video": "Edit, trim, merge, compress, crop and caption video in your browser, without uploading a file or adding a watermark.",
  "AI": "Chat, summarize, search and compare with your own AI key.",
  "Design": "Colours, gradients, CSS generators, SVG and favicons.",
  "Developer": "Formatters, encoders, converters and code generators.",
  "Data": "Clean, analyse, chart and convert CSV and JSON.",
  "Business": "Invoices, receipts, quotes and business calculators.",
  "Utilities": "Calculators, converters, QR codes, timers and more.",
  "Fonts": "Download free, open-licensed fonts and find free alternatives to premium typefaces.",
  "Text": "Count, clean, convert, compare and rewrite text.",
  "Social": "Captions, hashtags, bios, post previews and image sizes for every platform.",
  "Prompts": "Detailed, ready-to-use Claude prompts for work, study, coding and documents. Fill in, copy, paste.",
};

const or = (map: Record<string, string>, id: string) => map[id] ?? id;
export const categoryHeading = (id: string) => or(CATEGORY_HEADING, id);
/** Same as categoryHeading; kept as named entry points for the places that show it. */
export const categoryName = categoryHeading;
export const categoryLabel = categoryHeading;
export const categoryBlurb = (id: string) => CATEGORY_BLURB[id] ?? "";
/** The hub page's search-matched H1; falls back to the category name. */
export const categoryH1 = (id: string) => CATEGORY_H1[id] ?? categoryHeading(id);
