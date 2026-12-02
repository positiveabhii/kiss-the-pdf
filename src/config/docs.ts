/**
 * Documentation navigation and category copy. Imported by client components
 * (docs sidebar, header, search), so it must stay plain data: never import
 * `@/config/tools`, `@/config/tool-variants` or `@/config/seo/*` here. Tool
 * counts come from `useToolIndex()` on the client or from server pages.
 */

export interface DocNavItem {
  title: string;
  href: string;
  description?: string;
  badge?: string;
  isCategory?: boolean;
}

export interface DocNavGroup {
  groupName: string;
  items: DocNavItem[];
}

export const DOCS_NAV_GROUPS: DocNavGroup[] = [
  {
    groupName: "GETTING STARTED",
    items: [
      {
        title: "Overview",
        href: "/docs",
        description: "Introduction to the KissThePDF documentation.",
      },
      {
        title: "Getting Started",
        href: "/docs/getting-started",
        description: "Learn how to use KissThePDF tools, upload files, and process PDFs.",
      },
    ],
  },
  {
    groupName: "TOOLS DIRECTORY",
    items: [
      {
        title: "All Tools",
        href: "/docs/tools",
        description: "Complete list of every tool, organized by category.",
      },
      {
        title: "Organization",
        href: "/docs/tools/organization",
        description: "Tools for merging, splitting, reordering, and organizing PDF pages.",
        isCategory: true,
      },
      {
        title: "Pages",
        href: "/docs/tools/pages",
        description: "Tools for rotating, cropping, resizing, and adjusting page dimensions.",
        isCategory: true,
      },
      {
        title: "Convert",
        href: "/docs/tools/convert",
        description: "Tools for converting between PDFs, images (JPG, PNG, WebP), and archives.",
        isCategory: true,
      },
      {
        title: "Edit",
        href: "/docs/tools/edit",
        description: "Interactive tools to add text, drawings, shapes, and markups.",
        isCategory: true,
      },
      {
        title: "Security",
        href: "/docs/tools/security",
        description: "Tools for encryption, password protection, and setting document permissions.",
        isCategory: true,
      },
      {
        title: "Forms",
        href: "/docs/tools/forms",
        description: "Tools for filling forms, adding interactive fields, and e-signatures.",
        isCategory: true,
      },
      {
        title: "Enhancement",
        href: "/docs/tools/enhancement",
        description: "Tools for page numbers, headers, footers, watermarks, and bookmarks.",
        isCategory: true,
      },
      {
        title: "Reading",
        href: "/docs/tools/reading",
        description: "Tools for viewing, searching text, fullscreen presentations, and compression.",
        isCategory: true,
      },
      {
        title: "AI",
        href: "/docs/tools/ai",
        description: "Chat with, summarize, search and compare PDFs using your own AI API key.",
        isCategory: true,
      },
      {
        title: "Design",
        href: "/docs/tools/design",
        description: "Colour tools, CSS generators, gradients, patterns, SVG utilities and favicon makers.",
        isCategory: true,
      },
      {
        title: "Developer",
        href: "/docs/tools/developer",
        description: "Formatters, validators, encoders, decoders, converters and code generators for everyday development.",
        isCategory: true,
      },
      {
        title: "Data",
        href: "/docs/tools/data",
        description: "View, clean, analyse, chart and convert CSV and JSON data.",
        isCategory: true,
      },
      {
        title: "Business",
        href: "/docs/tools/business",
        description: "Invoices, receipts, quotes and other business documents, plus pricing and marketing calculators.",
        isCategory: true,
      },
      {
        title: "Fonts",
        href: "/docs/tools/fonts",
        description: "Free open-licensed fonts to preview and download, plus free alternatives to premium fonts.",
        isCategory: true,
      },
      {
        title: "Utilities",
        href: "/docs/tools/utilities",
        description: "Calculators, unit converters, date and time tools, QR codes, barcodes, timers and more.",
        isCategory: true,
      },
    ],
  },
  {
    groupName: "GUIDES",
    items: [
      {
        title: "How It Works",
        href: "/docs/how-it-works",
        description: "Deep dive into browser-first processing, WebAssembly engines, and client execution.",
      },
      {
        title: "Privacy Model",
        href: "/docs/privacy",
        description: "Technical details on zero-server uploads, local memory buffers, and browser isolation.",
      },
      {
        title: "FAQ",
        href: "/docs/faq",
        description: "Answers to common questions regarding usage, privacy, licensing, and limits.",
      },
    ],
  },
  {
    groupName: "DEVELOPERS",
    items: [
      {
        title: "Architecture",
        href: "/docs/architecture",
        description: "Technical architecture reference detailing framework stack, registry, and engines.",
      },
      {
        title: "Security Policy",
        href: "/docs/security",
        description: "Guidelines for reporting vulnerabilities and untrusted input sandboxing.",
      },
    ],
  },
  {
    groupName: "PROJECT",
    items: [
      {
        title: "Contact",
        href: "/contact",
        description: "Email and social links for bug reports, feature requests, and feedback.",
      },
      {
        title: "Changelog",
        href: "/docs/changelog",
        description: "Version history and release notes for KissThePDF releases.",
      },
    ],
  },
];

export const CATEGORY_DETAILS: Record<
  string,
  {
    name: string;
    description: string;
    slug: string;
    workflows: string[];
    summary: string;
  }
> = {
  organization: {
    name: "Organization",
    slug: "organization",
    description: "Tools for combining, splitting, reordering, deleting, and managing PDF document pages.",
    summary:
      "Organization tools allow you to manage the structure of your PDF documents. Whether you need to merge multiple PDFs into a single file, split large documents into individual chapters, extract specific pages, or reorder pages via visual drag and drop, all operations execute entirely in your local browser.",
    workflows: [
      "Merge multiple invoice PDFs into a single monthly report.",
      "Extract specific pages from a large manual to share with colleagues.",
      "Reorder and remove unnecessary cover pages before sending documents.",
      "Insert blank pages or exterior PDF pages into existing contracts.",
    ],
  },
  pages: {
    name: "Pages",
    slug: "pages",
    description: "Tools for rotating, resizing, cropping, and standardizing page dimensions.",
    summary:
      "Page management tools give you fine-grained control over layout, orientation, and dimensions. Easily fix upside-down scans by rotating individual pages, crop away unnecessary margins, scale content to fit standard paper sizes (A4, A3, Letter, Legal), or adjust page padding for professional printing.",
    workflows: [
      "Batch rotate sideways or upside-down scanned pages.",
      "Standardize custom-sized documents to standard print-ready A4 dimensions.",
      "Crop out unwanted header borders or extra whitespace margins.",
      "Add custom margin padding to prevent text clipping during binder binding.",
    ],
  },
  convert: {
    name: "Convert",
    slug: "convert",
    description: "Tools for converting between PDFs, image formats (JPG, PNG, WebP, GIF, BMP, TIFF, SVG), and ZIP packages.",
    summary:
      "Conversion tools provide seamless bidirectional conversion between PDFs and popular image formats. Convert photos, scans, or graphics into clean PDF documents, or export PDF pages as high-resolution image files or ZIP archives—100% inside your browser.",
    workflows: [
      "Convert smartphone photos (JPG/PNG) into a multi-page PDF document.",
      "Export PDF pages into high-resolution PNG or JPG images for presentations.",
      "Extract all embedded images from inside a PDF file into a single download.",
      "Bundle image collections into structured contact sheets or photo albums.",
    ],
  },
  edit: {
    name: "Edit",
    slug: "edit",
    description: "Interactive tools to add text, drawings, freehand sketches, geometric shapes, sticky notes, and whiteout overlays.",
    summary:
      "Editing tools provide interactive canvas controls to annotate and modify PDF pages. Add new text boxes, highlight key paragraphs, draw freehand lines with precision pen tools, overlay geometric shapes (rectangles, circles, arrows), attach sticky notes, or whiteout sensitive information.",
    workflows: [
      "Annotate PDFs with yellow highlights, underlines, and sticky comments.",
      "Draw freehand notes or sketches directly onto lecture slides.",
      "Whiteout sensitive account details or personal information.",
      "Add geometric boxes and arrow callouts to technical diagrams.",
    ],
  },
  security: {
    name: "Security",
    slug: "security",
    description: "Tools for password protection, AES encryption, decryption, and setting document permissions.",
    summary:
      "Security tools protect your sensitive documents with industry-standard encryption algorithms. Add strong user passwords to lock PDFs, remove password protection from authorized files, or configure explicit permissions to restrict printing, copying, editing, or commenting.",
    workflows: [
      "Password protect confidential financial statements before sharing.",
      "Unlock password-protected files when authorized.",
      "Restrict text copying and printing rights on distributed PDF materials.",
      "Encrypt PDF documents using standard AES encryption.",
    ],
  },
  forms: {
    name: "Forms",
    slug: "forms",
    description: "Tools for filling PDF forms, placing interactive form fields, drawing e-signatures, and flattening forms.",
    summary:
      "Form tools make working with interactive PDFs effortless. Fill text inputs, checkboxes, and dropdowns directly on screen, add interactive form fields to blank forms, draw or upload e-signatures, and flatten filled forms into non-editable static documents.",
    workflows: [
      "Fill out job applications, tax forms, or survey forms online.",
      "Create fillable form fields (text boxes, checkboxes, dropdowns) on PDFs.",
      "Draw or upload handwritten signatures to sign contracts digitally.",
      "Flatten interactive form fields into permanent page graphics before archiving.",
    ],
  },
  enhancement: {
    name: "Enhancement",
    slug: "enhancement",
    description: "Tools for adding page numbers, headers, footers, watermarks, bookmarks, and hyperlinked tables of contents.",
    summary:
      "Enhancement tools give your documents a polished, publication-ready finish. Stamp page numbers in customizable header/footer positions, overlay text or image watermarks, create outline bookmarks for fast navigation, and generate hyperlinked tables of contents.",
    workflows: [
      "Stamp automated page numbers (e.g. 'Page X of Y') on report margins.",
      "Add 'CONFIDENTIAL' or logo watermarks across document pages.",
      "Build structured outline bookmarks for easy chapter navigation.",
      "Insert clickable web URLs or internal page jump links onto PDF pages.",
    ],
  },
  reading: {
    name: "Reading",
    slug: "reading",
    description: "Tools for viewing PDFs, keyword text search, fullscreen presentations, QR code stamping, and file compression.",
    summary:
      "Reading and utility tools optimize how you consume and share PDFs. Enjoy a distraction-free, browser-native PDF viewer with thumbnail navigation, search text keywords across all pages with instant highlighting, present slides in fullscreen, or compress PDF files for easier sharing.",
    workflows: [
      "Read and navigate large PDF files in a fast browser viewer.",
      "Search for specific keywords and phrases across multi-page documents.",
      "Present PDF slide decks in full-screen presentation mode.",
      "Compress PDF files to reduce attachment sizes for email.",
    ],
  },
  ai: {
    name: "AI",
    slug: "ai",
    description: "Bring-your-own-key AI tools: chat with a PDF, summarize it, search it by meaning, or compare two versions.",
    summary:
      "AI tools connect to the model you choose (Claude, ChatGPT or Gemini) with your own API key. The browser sends the document directly to that provider; there is no KissThePDF server in between, keys stay in your browser, and conversations are never saved.",
    workflows: [
      "Ask questions about a contract, report or paper and get answers with page citations.",
      "Summarize a long PDF into bullet points or an executive brief, in any language.",
      "Find passages by meaning rather than exact keywords.",
      "Compare two versions of a document and list every changed term, date and amount.",
    ],
  },
  design: {
    name: "Design",
    slug: "design",
    description: "Colour tools, CSS generators, gradients, patterns, SVG utilities and favicon makers.",
    summary:
      "Design tools cover the everyday jobs between an idea and a finished screen: picking and converting colours, checking contrast, generating gradients, shadows, glassmorphism and other CSS effects, building patterns and backgrounds, and preparing SVGs and favicons. Every preview renders in your browser and every output is copy-ready.",
    workflows: ["Convert a brand colour between HEX, RGB, HSL and OKLCH and check it passes WCAG contrast.", "Generate a gradient, shadow or glass card with a live preview and copy the CSS.", "Optimize an SVG icon and export it as PNG at any size.", "Build a full favicon and app-icon set from one logo."],
  },
  developer: {
    name: "Developer",
    slug: "developer",
    description: "Formatters, validators, encoders, decoders, converters and code generators for everyday development.",
    summary:
      "Developer tools handle the small, frequent tasks of writing software: formatting and validating JSON, YAML, XML, SQL, HTML and CSS; encoding and decoding Base64, URL, HTML entities and hex; testing regular expressions; decoding JWTs; converting timestamps; generating UUIDs, hashes and mock data; and calculating subnets and permissions. Everything runs locally, so tokens, keys and payloads never leave your device.",
    workflows: ["Format and validate an API response, then generate TypeScript types from it.", "Decode a JWT to check its claims and expiry without pasting it into a server.", "Test a regular expression against sample text with live highlighting.", "Convert a cURL command into fetch, Axios or Python code."],
  },
  data: {
    name: "Data",
    slug: "data",
    description: "View, clean, analyse, chart and convert CSV and JSON data.",
    summary:
      "Data tools open spreadsheets and JSON files directly in your browser. Sort and filter rows, remove duplicates, split and merge columns, find missing values, chart columns, compute statistics, and convert between CSV, TSV, JSON and SQL. Large files are parsed locally, so customer lists and exports stay private.",
    workflows: ["Clean a CSV export: trim cells, remove duplicate rows and fix delimiters.", "Profile a dataset to see column types, missing values and outliers.", "Turn a CSV into JSON or SQL INSERT statements.", "Chart a column as a bar, line or pie chart and download the image."],
  },
  business: {
    name: "Business",
    slug: "business",
    description: "Invoices, receipts, quotes and other business documents, plus pricing and marketing calculators.",
    summary:
      "Business tools create professional documents and answer everyday money questions. Build invoices, receipts, quotes, purchase orders, credit notes and packing slips and download them as PDFs, then calculate margins, markups, break-even points, ROI, ROAS, CTR, CPM and CPC. Client details and figures are processed in your browser and never stored on a server.",
    workflows: ["Create a GST-ready invoice with line items, tax and discount and download the PDF.", "Turn timesheet hours into an invoice.", "Work out the selling price for a target margin.", "Check campaign ROAS, CTR and CPC in one place."],
  },
  fonts: {
    name: "Fonts",
    slug: "fonts",
    description: "Free, open-licensed fonts to preview and download, and free alternatives to premium typefaces.",
    summary:
      "The font library lets you preview free fonts with your own text, compare weights and pair headings with body text, then download them with their licence or copy ready-made CSS. Every font is released under an open licence such as the SIL Open Font License, so it can be used in personal and commercial work. The premium-alternatives finder suggests free fonts that look like well-known paid typefaces.",
    workflows: ["Preview a font with your own headline and download it for a logo or poster.", "Find a free font that looks like a paid brand typeface.", "Pair a heading font with a body font and copy the CSS.", "Generate fancy Unicode text for social media bios."],
  },
  utilities: {
    name: "Utilities",
    slug: "utilities",
    description: "Calculators, unit converters, date and time tools, QR codes, barcodes, timers and more.",
    summary:
      "Utilities are the quick answers people search for every day: unit and currency-free conversions, percentage, EMI, SIP and loan calculators, date differences and time zones, QR codes and barcodes, random pickers, timers, and health calculators. Each one works instantly in your browser with no sign-up.",
    workflows: ["Convert lengths, weights, temperatures and data sizes.", "Calculate an EMI or SIP and see the full schedule.", "Count working days between two dates or convert time zones.", "Make a QR code for a link or Wi-Fi network and download it as PNG or SVG."],
  },
};
