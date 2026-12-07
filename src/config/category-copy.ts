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
