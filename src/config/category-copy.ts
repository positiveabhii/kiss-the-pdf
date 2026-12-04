/** English display copy for each tool category, keyed by category id (e.g. "Organization"). */
/** Category name, e.g. in the sidebar and breadcrumbs. */
export const CATEGORY_NAME: Record<string, string> = {
  "Organization": "Organization",
  "Pages": "Pages",
  "Convert": "Convert",
  "Edit": "Edit",
  "Security": "Security",
  "Forms": "Forms",
  "Enhancement": "Enhancement",
  "Reading": "Reading",
  "AI": "AI",
  "Design": "Design",
  "Developer": "Developer",
  "Data": "Data",
  "Business": "Business",
  "Utilities": "Utilities",
  "Fonts": "Fonts",
  "Text": "Text",
  "Social": "Social",
};

/** Short uppercase label shown above a tool name. */
export const CATEGORY_LABEL: Record<string, string> = {
  "Organization": "Organize",
  "Pages": "Pages",
  "Convert": "Convert",
  "Edit": "Edit",
  "Security": "Security",
  "Forms": "Forms",
  "Enhancement": "Enhance",
  "Reading": "Read",
  "AI": "AI",
  "Design": "Design",
  "Developer": "Developer",
  "Data": "Data",
  "Business": "Business",
  "Utilities": "Utilities",
  "Fonts": "Fonts",
  "Text": "Text",
  "Social": "Social",
};

/** Section heading on the home page and category pages. */
export const CATEGORY_HEADING: Record<string, string> = {
  "Organization": "Organize PDFs",
  "Pages": "Page tools",
  "Convert": "Convert",
  "Edit": "Edit & annotate",
  "Security": "Security",
  "Forms": "Forms & sign",
  "Enhancement": "Enhance",
  "Reading": "Read & compress",
  "AI": "AI tools",
  "Design": "Design tools",
  "Developer": "Developer tools",
  "Data": "Data & CSV",
  "Business": "Business",
  "Utilities": "Everyday utilities",
  "Fonts": "Free fonts",
  "Text": "Text tools",
  "Social": "Social media tools",
};

/** One-line description on the home page category grid. */
export const CATEGORY_BLURB: Record<string, string> = {
  "Organization": "Merge, split, reorder and extract pages across documents.",
  "Pages": "Rotate, crop, resize and fix individual pages.",
  "Convert": "Turn PDFs into images and text, and images into PDFs.",
  "Edit": "Add text, highlight, draw, shapes and comments.",
  "Security": "Redact, protect, unlock and set permissions.",
  "Forms": "Sign, fill and build fillable forms.",
  "Enhancement": "Page numbers, watermarks, headers and bookmarks.",
  "Reading": "View, present, search, compare and compress PDFs, or chat with one using your own AI key.",
  "AI": "Chat, summarize, search and compare with your own AI key.",
  "Design": "Colours, gradients, CSS generators, SVG and favicons.",
  "Developer": "Formatters, encoders, converters and code generators.",
  "Data": "Clean, analyse, chart and convert CSV and JSON.",
  "Business": "Invoices, receipts, quotes and business calculators.",
  "Utilities": "Calculators, converters, QR codes, timers and more.",
  "Fonts": "Download free, open-licensed fonts and find free alternatives to premium typefaces.",
  "Text": "Count, clean, convert, compare and rewrite text.",
  "Social": "Captions, hashtags, bios, post previews and image sizes for every platform.",
};

const or = (map: Record<string, string>, id: string) => map[id] ?? id;
export const categoryName = (id: string) => or(CATEGORY_NAME, id);
export const categoryLabel = (id: string) => or(CATEGORY_LABEL, id);
export const categoryHeading = (id: string) => or(CATEGORY_HEADING, id);
export const categoryBlurb = (id: string) => CATEGORY_BLURB[id] ?? "";
