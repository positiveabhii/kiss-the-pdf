/**
 * Documentation navigation and category copy. Imported by client components
 * (docs sidebar, header, search), so it must stay plain data: never import
 * `@/config/tools`, `@/config/tool-variants` or `@/config/seo/*` here. Tool
 * counts come from `useToolIndex()` on the client or from server pages.
 */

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
    description: "Merge, split, extract, delete, duplicate, insert and reorder PDF pages across one or more files.",
    summary:
      "Organization tools change the structure of a PDF without touching what is on its pages. Combine several files into one, split a long document by page ranges, pull out or delete pages, duplicate or insert pages, and drag thumbnails into a new order. Because pages are copied rather than re-rendered, quality never changes, and everything happens in your browser.",
    workflows: [
      "Merge scanned assignment pages or monthly statements into one PDF.",
      "Split a long report into chapters or single pages.",
      "Extract the two pages a colleague needs from a large manual.",
      "Delete a cover page and reorder the rest before sending.",
    ],
  },
  pages: {
    name: "Pages",
    slug: "pages",
    description: "Rotate, crop, resize, re-margin and standardise PDF pages to A4, A3, Letter, Legal or a custom size.",
    summary:
      "Page tools fix layout problems page by page: rotate sideways scans, crop away borders, scale content to a standard paper size, add or trim margins, centre content, reverse page order and remove blank pages. They are the quickest way to make a mixed set of scans print and read consistently.",
    workflows: [
      "Rotate sideways or upside-down scanned pages.",
      "Convert a Letter-size document to A4 for printing in India or Europe.",
      "Add a binding margin before printing a thesis or report.",
      "Remove the blank pages a duplex scanner left behind.",
    ],
  },
  convert: {
    name: "Convert",
    slug: "convert",
    description: "Convert PDFs to JPG, PNG, WebP, TIFF, text and Word, images to PDF, and run OCR on scanned pages.",
    summary:
      "Conversion tools move content in and out of PDF. Turn photos and scans (JPG, PNG, WebP, GIF, BMP, TIFF, SVG) into a PDF, export pages as images or a ZIP, extract embedded images or plain text, build photo albums and contact sheets, make scanned PDFs searchable with OCR, and convert a PDF to an editable Word file.",
    workflows: [
      "Turn phone photos of a form into one PDF for an online application.",
      "Export slides from a PDF as PNG images for a presentation.",
      "Make a scanned contract searchable with OCR.",
      "Convert a PDF to Word to edit its text.",
    ],
  },
  edit: {
    name: "Edit",
    slug: "edit",
    description: "Add text, images, shapes, highlights, drawings, sticky notes and comments to PDF pages.",
    summary:
      "Editing tools draw on top of PDF pages: type new text, place images and logos, draw shapes, arrows and freehand lines, highlight, underline or strike through text, add sticky notes and comments, and cover content with whiteout. They add content rather than rewriting existing paragraphs; to remove sensitive text for real, use Redact PDF.",
    workflows: [
      "Fill in a date or a name on a PDF that has no form fields.",
      "Highlight and comment on a draft before sending it back.",
      "Add a logo or a stamp image to every copy of a letter.",
      "Sketch arrows and notes on a technical drawing.",
    ],
  },
  security: {
    name: "PDF security",
    slug: "security",
    description: "Password-protect, unlock and redact PDFs, change a PDF's password, set print, copy and edit permissions, and repair damaged files.",
    summary:
      "PDF security tools work on the PDF file itself. Add an open password with AES encryption, remove or change a password you know, restrict printing, copying, editing and commenting with an owner password, permanently redact text and areas so they cannot be copied back out, and repair PDFs that will not open. The encryption and redaction run in your browser with qpdf and pdf-lib compiled to WebAssembly, so the document is never sent to a server. For passwords, keys, file encryption and photo metadata, see File & privacy.",
    workflows: [
      "Password-protect a bank statement before emailing it.",
      "Black out an account number so it can't be copied from the PDF.",
      "Stop a shared PDF from being printed or edited.",
      "Unlock a PDF you have the password for so it can be merged.",
    ],
  },
  privacy: {
    name: "File & privacy",
    slug: "privacy",
    description: "Generate passwords, passphrases, keys and 2FA codes, encrypt any file or text, verify checksums, check file types, and remove photo location data.",
    summary:
      "File and privacy tools protect what isn't a PDF. Generate strong passwords, passphrases, PINs, random strings, secret keys, bcrypt hashes and SSH or RSA key pairs; check how strong a password is; create TOTP codes to test two-factor sign-in; encrypt and decrypt files and text with AES-GCM; calculate SHA-256 and other checksums to confirm a download is intact; identify a file's real type from its bytes; view or strip EXIF data such as GPS location from photos; and black out parts of an image or redact names and numbers from text. Keys and secrets come from the browser's Web Crypto API and never leave your device.",
    workflows: [
      "Remove location data from photos before posting them.",
      "Encrypt a file and share the password over a different channel.",
      "Check a download's SHA-256 checksum against the publisher's.",
      "Generate a strong password or a 2FA test code.",
    ],
  },
  forms: {
    name: "Forms",
    slug: "forms",
    description: "Fill PDF forms, add fillable fields, sign with a drawn or uploaded signature, edit metadata and flatten forms.",
    summary:
      "Form tools handle interactive PDFs. Fill text fields, checkboxes, radio buttons and dropdowns on screen; add your own fillable fields, date fields and initials to a plain PDF; sign by drawing or uploading a signature image; edit or remove document metadata; and flatten a filled form so the answers can no longer be changed.",
    workflows: [
      "Fill and sign a rental or job application form.",
      "Turn a printed questionnaire into a fillable PDF.",
      "Flatten a completed form before archiving it.",
      "Remove author and software metadata before sharing.",
    ],
  },
  enhancement: {
    name: "Enhancement",
    slug: "enhancement",
    description: "Add page numbers, headers, footers, watermarks, bookmarks, links and a table of contents to a PDF.",
    summary:
      "Enhancement tools give a document its finishing touches: page numbers in any position and format, headers and footers, text or image watermarks, bookmarks for navigation, clickable links and a generated table of contents. Remove Watermark takes off text or image watermark layers.",
    workflows: [
      "Number the pages of a report as \"Page X of Y\".",
      "Stamp CONFIDENTIAL or DRAFT across every page.",
      "Add bookmarks so readers can jump between chapters.",
      "Generate a linked table of contents for a long PDF.",
    ],
  },
  reading: {
    name: "Reading",
    slug: "reading",
    description: "View, search, present, compare and compress PDFs, add QR codes, and chat with or summarize a PDF using your own AI key.",
    summary:
      "Reading tools are about using a PDF rather than changing it. Open it in a fast viewer or full screen, search every page, present it as slides, compare two versions, add a QR code, and compress it for email or upload limits. The AI tools also live here: chat with a document and get answers with page citations, summarize it, search it by meaning or compare two versions, using your own API key for Claude, ChatGPT or Gemini.",
    workflows: [
      "Compress a PDF to fit an email or a 100 KB upload limit.",
      "Present a PDF deck full screen without PowerPoint.",
      "Compare two versions of a contract to spot changes.",
      "Ask questions about a long report with your own AI key.",
    ],
  },
  design: {
    name: "Design",
    slug: "design",
    description: "Colour converters, palettes and contrast checks, CSS generators, patterns, SVG utilities, favicons and image helpers.",
    summary:
      "Design tools cover the jobs between an idea and a finished screen: converting colours between HEX, RGB, HSL and OKLCH, building palettes, checking WCAG contrast and simulating colour blindness, generating gradients, shadows, glass and neo-brutalist effects, clamp() and type scales, patterns and noise textures, optimizing SVGs, and making favicon, app-icon, placeholder and Open Graph images. Previews render in your browser and every output is copy-ready.",
    workflows: [
      "Convert a brand colour to OKLCH and check it passes WCAG AA contrast.",
      "Generate a gradient or shadow and copy the CSS.",
      "Optimize an SVG icon and export it as PNG.",
      "Build a favicon and app-icon set from one logo.",
    ],
  },
  developer: {
    name: "Developer",
    slug: "developer",
    description: "Formatters, encoders and decoders, regex, JWT, timestamps, hashes, IDs, HTTP and cURL helpers, Git and network calculators.",
    summary:
      "Developer tools handle the small, frequent tasks of writing software: formatting JSON, YAML, XML, SQL, HTML, CSS and JavaScript; encoding and decoding Base64, URL, HTML entities, hex, binary and Unicode; testing and explaining regular expressions; decoding and signing JWTs; converting timestamps and number bases; generating UUIDs, Nano IDs and hashes; turning cURL into fetch, Axios or Python; building cron expressions and commit messages; and calculating subnets and chmod values. Tokens, keys and payloads stay on your device.",
    workflows: [
      "Format and validate an API response before debugging it.",
      "Decode a JWT to check its claims and expiry without pasting it into a server.",
      "Test a regular expression against real input.",
      "Convert a cURL command from the browser's DevTools into Python or fetch.",
    ],
  },
  data: {
    name: "Data",
    slug: "data",
    description: "View, clean, analyse, chart and convert CSV and JSON, and generate SQL, TypeScript types and mock data.",
    summary:
      "Data tools open spreadsheets and JSON files directly in your browser. Sort and filter rows, remove duplicates, split and merge columns, find missing values, validate and reformat CSV, chart a column, and compute statistics. Convert between CSV, TSV, JSON and SQL, flatten or diff JSON, query it with JSONPath, generate TypeScript types or a JSON Schema, and create mock data for testing. Customer lists and exports never leave your device.",
    workflows: [
      "Clean a CSV export: trim cells, remove duplicate rows and fix delimiters.",
      "Turn a CSV into JSON or SQL INSERT statements.",
      "Chart a column as a bar, line or pie chart.",
      "Generate realistic mock data for a demo.",
    ],
  },
  business: {
    name: "Business",
    slug: "business",
    description: "GST invoices, quotations, receipts and other business documents as PDFs, plus pricing, tax, finance and marketing calculators.",
    summary:
      "Business tools create documents and answer money questions. Build invoices (including GST tax invoices with GSTIN validation and CGST, SGST or IGST), quotations, proforma invoices, receipts, bills, purchase orders, credit notes, packing slips and expense reports, and download them as PDFs. Then calculate GST, margins, markups, break-even, commissions, salaries and freelance rates, ROI, ROAS, CTR, CPM and CPC, and personal finance such as SIP, FD, RD, PPF, CAGR, loans and inflation. Drafts are saved only in your browser.",
    workflows: [
      "Create a GST invoice with HSN codes and download the PDF.",
      "Send a quotation, then turn the job into an invoice.",
      "Work out the price for a target profit margin.",
      "Compare a SIP with a lump sum over ten years.",
    ],
  },
  text: {
    name: "Text",
    slug: "text",
    description: "Count, clean, convert, compare and rewrite text in your browser.",
    summary:
      "Text tools handle everyday writing chores: counting and cleaning text, removing duplicates and line breaks, sorting lines, finding and replacing, converting case and encodings, and comparing versions. Everything runs in your browser, and optional AI actions (with your own key) can rewrite, summarize or translate.",
    workflows: ["Clean pasted text: remove extra spaces, line breaks and duplicate lines.", "Sort, number or deduplicate a list.", "Find and replace across a long document.", "Rewrite or summarize a paragraph with your own AI key."],
  },
  social: {
    name: "Social",
    slug: "social",
    description: "Captions, hashtags, bios, post previews and image sizes for social platforms.",
    summary:
      "Social tools help you publish: check character limits per platform, preview posts, size images for each network, build link-in-bio text and captions, and generate hashtags. Nothing you type is posted or sent anywhere unless you use the optional AI actions with your own key.",
    workflows: ["Check a post fits X, LinkedIn or Instagram limits before you publish.", "Resize an image to the right size for each platform.", "Draft captions and hashtags with your own AI key.", "Preview how a link will look when shared."],
  },
  prompts: {
    name: "Prompts",
    slug: "prompts",
    description: "Detailed, ready-to-use Claude prompts for work, writing, study, business, coding, documents and everyday life.",
    summary:
      "The prompt library holds detailed prompts for Claude, each tested for structure: a role, the context Claude needs, your material wrapped in tags, an exact output format and a rule not to invent facts. Search or filter by area, fill in the blanks on the page, then copy the finished prompt or open it in a new Claude chat. What you type stays in your browser.",
    workflows: [
      "Tailor a resume to a job description, then practise with a mock interview.",
      "Summarize a long PDF with page references, or review a contract in plain English.",
      "Get a senior-level code review or debug an error step by step.",
      "Turn your notes into flashcards and a study plan.",
    ],
  },
  fonts: {
    name: "Fonts",
    slug: "fonts",
    description: "Free open-licensed fonts to preview and download, free alternatives to premium typefaces, font pairing, fancy text and TTF to WOFF.",
    summary:
      "The font library holds open-licensed families, mostly under the SIL Open Font License and a few under Apache 2.0, served from this site rather than a third-party CDN. Preview them with your own text, compare weights, download them with their licence or copy ready-made CSS. The premium-alternatives finder suggests free fonts that look like well-known paid typefaces such as Gotham, Helvetica, Futura and Proxima Nova, the pairing studio matches headings with body text, the fancy text generator makes Unicode styles for social bios, and the converter turns TTF or OTF into WOFF.",
    workflows: [
      "Find a free font that looks like a paid brand typeface.",
      "Preview a headline in several fonts and download the one you like.",
      "Pair a heading font with a body font and copy the CSS.",
      "Make bold or cursive Unicode text for an Instagram bio.",
    ],
  },
  utilities: {
    name: "Utilities",
    slug: "utilities",
    description: "Calculators, unit converters, date and time tools, QR codes and barcodes, timers, random pickers and a word counter.",
    summary:
      "Utilities are the quick answers people search for every day: EMI, percentage, CGPA, GPA, BMI and scientific calculators; unit converters for length, weight, temperature, data and more; date differences, working days, time zones and countdowns; QR codes for links, Wi-Fi, contacts and UPI payments, a QR scanner and barcodes; stopwatch, Pomodoro and countdown timers; random numbers, names, teams, dice and wheels; and a word and character counter. Each works instantly with no sign-up.",
    workflows: [
      "Calculate a loan EMI and see the full schedule.",
      "Convert CGPA to a percentage for an application form.",
      "Find a meeting time that works across time zones.",
      "Make a Wi-Fi QR code for guests.",
    ],
  },
};
