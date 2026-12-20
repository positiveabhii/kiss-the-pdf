/**
 * Documentation navigation and category copy. Imported by client components
 * (docs sidebar, header, search), so it must stay plain data: never import
 * `@/config/tools`, `@/config/tool-variants` or `@/config/seo/*` here. Tool
 * counts come from `useToolIndex()` on the client or from server pages.
 */

/** "Which tool do I need?": one job, the tool that does it. */
export type ToolChoice = { need: string; tool: string; href: string };
export type CategoryFaq = { question: string; answer: string };

export const CATEGORY_DETAILS: Record<
  string,
  {
    name: string;
    description: string;
    slug: string;
    workflows: string[];
    summary: string;
    /** Optional "Which tool do I need?" table on the hub. */
    chooser?: ToolChoice[];
    /** Optional questions on the hub, also emitted as FAQPage JSON-LD. */
    faqs?: CategoryFaq[];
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
    chooser: [
      { need: "Combine several PDFs into one file", tool: "Merge PDF", href: "/merge-pdf" },
      { need: "Cut one PDF into separate files or page ranges", tool: "Split PDF", href: "/split-pdf" },
      { need: "Keep only a few pages as a new PDF", tool: "Extract Pages", href: "/extract-pdf-pages" },
      { need: "Remove pages you don't need", tool: "Delete Pages", href: "/delete-pdf-pages" },
      { need: "Reorder, rotate, duplicate and delete pages in one view", tool: "Organize PDF", href: "/organize-pdf" },
      { need: "Add pages from another PDF into this one", tool: "Insert PDF Pages", href: "/insert-pdf-pages" },
    ],
    faqs: [
      {
        question: "Does merging or splitting a PDF reduce quality?",
        answer:
          "No. Pages are copied into the new file rather than re-rendered, so text, images and fonts are unchanged. Rotating in Organize PDF is saved as a page setting, so nothing is recompressed either.",
      },
      {
        question: "What is the difference between Split PDF and Extract Pages?",
        answer:
          "Split PDF turns one PDF into several files, for example every page on its own or ranges such as 1-3 and 4-6. Extract Pages makes one new PDF that contains only the pages you choose.",
      },
      {
        question: "Are bookmarks kept when I merge or reorder pages?",
        answer:
          "Yes. Merge PDF and Organize PDF rebuild bookmarks against the new page numbers, and drop bookmarks that pointed at pages you removed. Fillable form fields may stop working, so complete any forms first.",
      },
      {
        question: "Are my PDFs uploaded to organize them?",
        answer: "No. Pages are read, rearranged and saved in your browser tab, and the new PDF is built on your device and downloaded from it.",
      },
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
    chooser: [
      { need: "Make several kinds of edits in one session", tool: "Edit PDF", href: "/edit-pdf" },
      { need: "Type text onto a PDF that has no form fields", tool: "Add Text", href: "/add-text" },
      { need: "Highlight key passages", tool: "Highlight PDF", href: "/highlight-pdf" },
      { need: "Draw freehand with a mouse, finger or stylus", tool: "Draw on PDF", href: "/draw-on-pdf" },
      { need: "Cover a mistake and type over it", tool: "Whiteout PDF", href: "/whiteout-pdf" },
      { need: "Leave comments a reader can open or delete", tool: "Sticky Notes", href: "/sticky-notes" },
    ],
    faqs: [
      {
        question: "Can I change the existing text in a PDF?",
        answer:
          "Not directly: the editing tools add content on top of the page. To change a word, cover it with Whiteout and type the new text in the same session in Edit PDF. New text uses Helvetica, Times or Courier, so it may not match the original font exactly.",
      },
      {
        question: "Does whiteout delete the text underneath?",
        answer:
          "No. Whiteout draws an opaque box; the original text is still in the file and can be selected or found by search. To remove content permanently, use Redact PDF.",
      },
      {
        question: "Will my edits show in other PDF readers?",
        answer:
          "Yes. Text, images, shapes, drawings, highlights and whiteout are drawn into the page content, so they look the same in every reader and in print. Sticky notes and comments are saved as real PDF comments that readers can open, hide or delete.",
      },
      {
        question: "Is my PDF uploaded while I edit it?",
        answer:
          "No. The PDF is opened, edited and saved in your browser tab. The one exception is the optional AI text button in Edit PDF, which sends only that text box's words to the AI provider whose key you entered.",
      },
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
    chooser: [
      { need: "Stop anyone opening the PDF without a password", tool: "Protect PDF", href: "/protect-pdf" },
      { need: "Remove a password you know", tool: "Remove PDF Password", href: "/remove-pdf-password" },
      { need: "Replace a PDF's password with a new one", tool: "Change PDF Password", href: "/change-pdf-password" },
      { need: "Restrict printing, copying or editing", tool: "PDF Permissions", href: "/pdf-permissions" },
      { need: "Remove names, numbers or areas for good", tool: "Redact PDF", href: "/redact-pdf" },
      { need: "Fix a PDF that won't open", tool: "Repair PDF", href: "/repair-pdf" },
    ],
    faqs: [
      {
        question: "What encryption does Protect PDF use?",
        answer:
          "AES-256, the strongest encryption in the PDF standard, applied by qpdf compiled to WebAssembly in your browser. Neither the file nor the password is sent anywhere. Encrypt PDF lets you choose AES-128 for very old software.",
      },
      {
        question: "Can I unlock a PDF if I forgot the password?",
        answer: "No. Remove PDF Password needs the password, and AES-256 has no back door for anyone. Keep PDF passwords in a password manager.",
      },
      {
        question: "Is redaction different from drawing a black box?",
        answer:
          "Yes. Redact PDF removes the text and areas you mark from the file, so they can't be copied or searched afterwards. A box drawn on top, such as Whiteout, leaves the original content in the file.",
      },
      {
        question: "Do permissions really stop printing or copying?",
        answer:
          "Permissions are honoured by compliant PDF readers, not enforced by encryption, so treat them as a request rather than a lock. To keep a document private, add an open password with Protect PDF.",
      },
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
    chooser: [
      { need: "Type answers into a PDF that already has fields", tool: "Fill PDF Forms", href: "/fill-pdf-forms" },
      { need: "Turn a plain PDF into a fillable form", tool: "Add Text Field", href: "/add-text-field" },
      { need: "Sign by drawing or typing your name", tool: "Draw Signature", href: "/draw-signature" },
      { need: "Place a photo of your handwritten signature", tool: "Upload Signature", href: "/upload-signature" },
      { need: "Lock the answers so they can't be changed", tool: "Flatten PDF Form", href: "/flatten-pdf-form" },
      { need: "Remove author and software details before sharing", tool: "Remove PDF Metadata", href: "/remove-pdf-metadata" },
    ],
    faqs: [
      {
        question: "Is a drawn signature legally valid?",
        answer:
          "In many countries a visible electronic signature is accepted for everyday agreements, but some documents need a certified digital signature or a wet signature. Check what the other party or the law requires. These tools add a visible signature, not a cryptographic one.",
      },
      {
        question: "Why does my PDF say it has no form fields?",
        answer:
          "It looks like a form but has no interactive fields, only text and lines on the page. Add fields with Add Text Field, Add Checkbox or Add Dropdown, or type straight onto the page with Add Text.",
      },
      {
        question: "What does flattening a form do?",
        answer:
          "It draws each field's current value into the page and removes the field, so the answers look the same in every reader but can't be changed. Keep the original if you may need to edit an answer later.",
      },
      {
        question: "Is my form data uploaded?",
        answer:
          "No. Forms are read, filled, signed and saved in your browser. The one exception is optional AI form filling in Fill PDF Forms, which sends the field names and the details you type to the AI provider whose key you connected.",
      },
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
    chooser: [
      { need: "Number pages, including Page X of Y or roman numerals", tool: "Page Numbers", href: "/page-numbers" },
      { need: "Repeat a title, date or note on every page", tool: "Header & Footer", href: "/header-footer" },
      { need: "Stamp CONFIDENTIAL, DRAFT or a logo across pages", tool: "Watermark PDF", href: "/watermark-pdf" },
      { need: "Take off a watermark layer", tool: "Remove Watermark", href: "/remove-watermark" },
      { need: "Let readers jump between chapters", tool: "Bookmarks", href: "/bookmarks" },
      { need: "Add a linked contents page", tool: "Table of Contents", href: "/table-of-contents" },
    ],
    faqs: [
      {
        question: "Can I skip the cover page when numbering pages?",
        answer: "Yes. In Page Numbers set Skip first pages to 1, and set First number to 2 if the second page should show 2 rather than 1.",
      },
      {
        question: "Can any watermark be removed?",
        answer:
          "Only watermarks stored as a watermark annotation, content tagged as a watermark, or a layer named \"watermark\". A stamp drawn as ordinary text, or one that is part of a scanned image, can't be told apart from the page, so Remove Watermark leaves it alone rather than guess.",
      },
      {
        question: "Can a watermark added here be removed later?",
        answer: "Yes. Watermark PDF tags its watermark as a watermark artifact, so Remove Watermark can find it and take it off again.",
      },
      {
        question: "Is my PDF uploaded to add page numbers or a watermark?",
        answer: "No. Numbers, headers, watermarks and bookmarks are added by code running in your browser, and the file never leaves your device.",
      },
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
  images: {
    name: "Images",
    slug: "images",
    description: "Compress, resize, convert, crop and edit JPG, PNG and WebP images in your browser, one or many at once.",
    summary:
      "Image tools handle the everyday photo jobs without an app or an upload: shrinking a photo to a size limit such as 50 KB for a form, resizing and cropping, converting between JPG, PNG and WebP, rotating, adjusting and annotating, and putting several pictures together. Every image is decoded and re-encoded on your device, so private photos never leave it, and re-encoding drops hidden metadata such as GPS location.",
    workflows: [
      "Compress a photo to under 50 KB for an online application form.",
      "Convert a batch of PNG screenshots to WebP or JPG.",
      "Resize and crop a photo to exact pixel dimensions.",
      "Rotate, adjust or watermark a picture before sharing it.",
    ],
    chooser: [
      { need: "Get a photo under a size limit such as 50 KB", tool: "Compress Image", href: "/compress-image" },
      { need: "Change width and height in pixels", tool: "Resize Image", href: "/resize-image" },
      { need: "Turn PNG, WebP or AVIF into JPG (or back)", tool: "Image Converter", href: "/image-converter" },
      { need: "Cut out part of a picture or fix its aspect ratio", tool: "Crop Image", href: "/crop-image" },
      { need: "Make a passport or visa photo and a print sheet", tool: "Passport Photo Maker", href: "/passport-photo-maker" },
      { need: "Brighten, recolour or add a filter", tool: "Photo Editor", href: "/photo-editor" },
      { need: "Make a logo's white background transparent", tool: "Remove White Background", href: "/remove-white-background" },
      { need: "Copy the text out of a screenshot or photo", tool: "Image to Text", href: "/image-to-text" },
      { need: "Put several photos into one picture", tool: "Collage Maker", href: "/collage-maker" },
      { need: "Check a photo meets a form's KB and pixel rules", tool: "Image Size Checker", href: "/image-size-checker" },
    ],
    faqs: [
      {
        question: "Are my photos uploaded when I use these image tools?",
        answer:
          "No. Every image tool opens the file in your browser, does the work on your device and gives you the result as a download. Nothing is sent to a server, so private photos and ID documents stay with you.",
      },
      {
        question: "How do I reduce a photo to under 50 KB or 100 KB for a form?",
        answer:
          "Open [Compress Image](/compress-image), set Target size to the limit and press Compress. It keeps the best quality that fits and lowers the pixel size only if it has to. If the form also asks for exact pixels, use [Resize Image](/resize-image) first.",
      },
      {
        question: "What is the difference between resizing and compressing an image?",
        answer:
          "Resizing changes the width and height in pixels. Compressing changes how the pixels are stored, so the file gets smaller while the dimensions stay the same, unless you allow them to shrink to reach a target size.",
      },
      {
        question: "Which image formats do these tools support?",
        answer:
          "They open JPG, PNG, WebP, AVIF, GIF and BMP, and save JPG, PNG or WebP. HEIC photos from iPhones open only in Safari; elsewhere, convert them on the phone or set the camera to Most Compatible.",
      },
      {
        question: "Can these tools remove the background from a photo of a person?",
        answer:
          "Not reliably. [Remove White Background](/remove-white-background) removes a plain colour, which works for logos, signatures and product shots on white. Cutting a person out of a busy photo needs an AI model, and these tools don't send your photos to one.",
      },
    ],
  },
  audio: {
    name: "Audio",
    slug: "audio",
    description: "Edit, cut, merge, compress, convert and clean up audio, record your voice and measure loudness, all in your browser.",
    summary:
      "Audio tools edit, clean up and convert sound without an app or an upload. Cut a song for a ringtone, join voice notes, shrink a WAV to fit an email, pull the soundtrack out of a video, take fan hum out of a recording, set a podcast to -16 LUFS or record your voice. Files are decoded and encoded on your device with the Web Audio API, and AI transcription is optional, with your own key.",
    workflows: [
      "Cut a 30-second ringtone from a song and save it as MP3.",
      "Remove background noise from a lecture or interview recording.",
      "Merge podcast segments with a crossfade and matched loudness.",
      "Extract the audio from an MP4 video as MP3.",
    ],
  },
  video: {
    name: "Video",
    slug: "video",
    description: "Edit, trim, merge, compress, crop, rotate, caption and convert video, all in your browser with no upload and no watermark.",
    summary:
      "Video tools edit and convert video without an app, an account or an upload. Cut a long recording down, join clips with crossfades, add titles, music and captions in a timeline editor, shrink a file for WhatsApp or email, reframe a landscape video to 9:16 for Reels and Shorts, fix a sideways phone video or turn a moment into a GIF. Video is decoded and encoded on your device with WebCodecs; trimming, muting, rotating and many conversions copy the video without re-encoding, so they take seconds and lose nothing. AI captions are optional and use your own key. Long or 4K videos need a computer with plenty of memory.",
    workflows: [
      "Edit a YouTube video with titles, music and a crossfade, and export it as MP4.",
      "Reframe a landscape clip to 9:16 for Reels, Shorts or TikTok.",
      "Compress a video under 25 MB so it can be sent by email.",
      "Add burnt-in captions to a talking-head video.",
    ],
    chooser: [
      { need: "Cut, arrange and add titles, music or captions", tool: "Video Editor", href: "/video-editor" },
      { need: "Keep only part of a video, or cut a part out", tool: "Video Trimmer", href: "/video-trimmer" },
      { need: "Join several clips into one video", tool: "Video Merger", href: "/video-merger" },
      { need: "Make a video file smaller", tool: "Compress Video", href: "/compress-video" },
      { need: "Change the shape to 9:16, 1:1 or 4:5", tool: "Crop Video", href: "/crop-video" },
      { need: "Fix a sideways or mirrored video", tool: "Rotate Video", href: "/rotate-video" },
      { need: "Put captions on a video", tool: "Add Subtitles to Video", href: "/add-subtitles-to-video" },
      { need: "Change MOV, MKV or WebM to MP4", tool: "Video Converter", href: "/video-converter" },
    ],
    faqs: [
      {
        question: "Are my videos uploaded?",
        answer:
          "No. Every video tool reads, edits and encodes the file inside your browser tab with WebCodecs, and saves the result to your device. The only exception is optional AI captions: then the sound (not the picture) goes from your browser to the AI provider you chose, with your own key, when you click.",
      },
      {
        question: "Which browsers work, and how long can a video be?",
        answer:
          "Current Chrome, Edge and Opera, Firefox 130 or newer on a computer, and Safari 17 or newer. The finished file is built in memory, so on a typical laptop 20–30 minutes of 1080p is comfortable and 4K suits short videos; phones are best kept to 1080p and a few minutes. Trimming, muting and rotating copy the video, so they handle long files easily.",
      },
      {
        question: "Is there a watermark?",
        answer: "No. There is no watermark, no sign-up and no export limit on any video tool.",
      },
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
      "Free, open-source (MIT) developer tools that run in your browser, so tokens, keys and payloads are never uploaded. They handle the small, frequent tasks of writing software: formatting JSON, YAML, XML, SQL, HTML, CSS and JavaScript; encoding and decoding Base64, URL, HTML entities, hex, binary and Unicode; testing and explaining regular expressions; decoding and signing JWTs; converting timestamps and number bases; generating UUIDs, Nano IDs and hashes; turning cURL into fetch, Axios or Python; building cron expressions and commit messages; and calculating subnets and chmod values.",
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
      "Free, open-source (MIT) CSV and JSON tools that open spreadsheets and JSON files directly in your browser, with nothing uploaded. Sort and filter rows, remove duplicates, split and merge columns, find missing values, validate and reformat CSV, chart a column, and compute statistics. Convert between CSV, TSV, JSON and SQL, flatten or diff JSON, query it with JSONPath, generate TypeScript types or a JSON Schema, and create mock data for testing. Customer lists and exports never leave your device.",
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
