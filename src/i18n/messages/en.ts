import type { TranslatedToolId } from "../locales";

/**
 * English UI strings: the source of truth. Every other messages file must
 * define exactly these keys (the compiler checks it) with the same
 * `{placeholders}` (locales.test.ts checks it).
 *
 * English tool copy (names, SEO text, FAQs) is not here: it stays in
 * src/config/tools.ts.
 */
export const en = {
  // Shared
  "common.local": "Local",
  "common.close": "Close",
  "common.cancel": "Cancel",
  "common.contact": "Contact",
  "common.blog": "Blog",
  "common.guides": "Guides",
  "common.docs": "Docs",
  "common.coffee": "Buy me a coffee",
  "common.allTools": "All tools",
  "common.tools": "Tools",

  // Tool categories (sidebar names and the short labels on cards)
  "category.Organization": "Organization",
  "category.Pages": "Pages",
  "category.Convert": "Convert",
  "category.Edit": "Edit",
  "category.Security": "Security",
  "category.Forms": "Forms",
  "category.Enhancement": "Enhancement",
  "category.Reading": "Reading",
  "category.AI": "AI",
  "category.Design": "Design",
  "category.Developer": "Developer",
  "category.Data": "Data",
  "category.Business": "Business",
  "category.Utilities": "Utilities",
  "category.Fonts": "Fonts",
  "categoryLabel.Organization": "Organize",
  "categoryLabel.Pages": "Pages",
  "categoryLabel.Convert": "Convert",
  "categoryLabel.Edit": "Edit",
  "categoryLabel.Security": "Security",
  "categoryLabel.Forms": "Forms",
  "categoryLabel.Enhancement": "Enhance",
  "categoryLabel.Reading": "Read",
  "categoryLabel.AI": "AI",
  "categoryLabel.Design": "Design",
  "categoryLabel.Developer": "Developer",
  "categoryLabel.Data": "Data",
  "categoryLabel.Business": "Business",
  "categoryLabel.Utilities": "Utilities",
  "categoryLabel.Fonts": "Fonts",

  // Language switcher
  "lang.label": "Language",
  "lang.available": "This page is available in {language}.",
  "lang.view": "View in {language}",
  "lang.dismiss": "Dismiss",

  // Top bar
  "header.dashboard": "Dashboard",
  "header.compare": "Compare",
  "header.hintSearch": "search",
  "header.hintOpen": "open a file",
  "header.hintPaste": "paste",
  "header.localTitle": "Every tool runs in this browser. Nothing is uploaded.",
  "header.documentation": "Documentation",

  // Sidebar
  "shell.openSidebar": "Open sidebar",
  "shell.closeSidebar": "Close sidebar",
  "shell.expandSidebar": "Expand sidebar",
  "shell.collapseSidebar": "Collapse sidebar",
  "sidebar.searchTools": "Search tools",
  "sidebar.searchTitle": "Search (⌘K)",
  "sidebar.searchEverything": "Search everything",
  "sidebar.home": "Home",
  "sidebar.recent": "Recent",
  "sidebar.favorites": "Favorites",
  "sidebar.toolCategories": "Tool categories",
  "sidebar.groupTitle": "{category} · {count} tools",
  "sidebar.groupLabel": "{category} tools",
  "sidebar.allCount": "All {count} →",

  // Search (⌘K)
  "search.placeholder": "Search {count} tools…",
  "search.close": "Close search",
  "search.empty": "No tools match “{query}”.",
  "search.hint": "↑↓ to move · ↵ to open",
  "search.count": "{count} tools",

  // Tool page chrome
  "tool.about": "About {name}",
  "tool.faqHeading": "Frequently asked questions",
  "tool.related": "Related tools",
  "tool.localTitle": "This tool runs in your browser. Nothing is uploaded.",
  "tool.status": "Runs in this browser · nothing uploaded",
  "tool.favAdd": "Add {name} to favorites",
  "tool.favRemove": "Remove {name} from favorites",
  "tool.favAddTitle": "Add to favorites",
  "tool.favRemoveTitle": "Remove from favorites",
  "tool.relatedMenu": "Related",
  "tool.guide": "Step-by-step guide",
  "tool.infoLabel": "About this tool and FAQ",
  "tool.infoButton": "About this tool & FAQ",
  "tool.breadcrumbHome": "Home",

  // Drop zone
  "drop.subtitleOne": "Drag and drop a file here, or click to browse",
  "drop.subtitleMany": "Drag and drop files here, or click to browse",
  "drop.chooseFile": "Choose file",
  "drop.chooseFiles": "Choose files",
  "drop.private": "Nothing leaves this device",
  "drop.youllGet": "You'll get",

  // Standard single-PDF tool flow
  "simple.uploadTitle": "Select a PDF file",
  "simple.opening": "Opening…",
  "simple.batchSubtitle": "Drop one PDF — or several, or a folder, to give them all the same settings",
  "simple.formats": "PDF · Processed locally in your browser",
  "simple.notPdf": "\"{name}\" isn't a PDF.",
  "simple.encrypted": "This PDF is password-protected.",
  "simple.openFailed": "Could not open this file.",
  "simple.runFailed": "Something went wrong: {message}",
  "doc.metaOne": "{size} · {count} page",
  "doc.metaMany": "{size} · {count} pages",
  "doc.replace": "Replace",
  "doc.remove": "Remove",
  "processing.default": "Processing…",
  "processing.page": "Processing page {current} of {total}",
  "processing.working": "Working on your device…",

  // Result panel
  "result.done": "Done!",
  "result.ready": "Ready",
  "result.download": "Download {type}",
  "result.downloadGeneric": "Download file",
  "result.downloadShort": "Download",
  "result.downloadNamed": "Download {fileName}",
  "result.downloadAll": "Download all (ZIP)",
  "result.preparingZip": "Preparing ZIP…",
  "result.filesOne": "{count} file · {size}",
  "result.filesMany": "{count} files · {size}",
  "result.preview": "Preview {fileName} in a new tab",
  "result.startOver": "Process another file",
  "result.footer": "Created on your device · nothing was uploaded",

  // Home: hero
  "home.metaTitle": "KissThePDF (KissPDF) – Free PDF Tools, No Upload or Sign-Up",
  "home.metaDescription":
    "Free PDF tools that run in your browser. Merge, split, compress, edit, convert and protect PDFs with no uploads and no sign-up.",
  "home.eyebrow": "KissThePDF · runs in your browser",
  "home.freeTools": "{count} free tools",
  "home.h1a": "Every tool",
  "home.h1b": "you need.",
  "home.h1c": "All in",
  "home.h1d": "one place.",
  "home.lead": "PDFs, passwords, JSON, colours, loan calculators and more: whatever the task, the tool is here.",
  "home.leadStrong": "Everything runs directly on your device",
  "home.leadEnd": ", so your files never leave it. Free, no account, no watermark.",
  "home.browse": "Browse all tools",
  "home.statCategories": "Categories",
  "home.statUploads": "Uploads",
  "home.whatYouGet": "What you get",
  "home.outCompress": "4.2 MB → 980 KB",
  "home.outRedact": "Removed, verified",
  "home.outMerge": "3 files → 1 PDF",
  "home.outAi": "Answers with pages",
  "home.outPassword": "20 chars · very strong",
  "home.outJson": "Formatted & validated",
  "home.newOnBlog": "New on the blog",
  "home.allArticles": "All articles",

  // Home: universal drop
  "udrop.badge": "Universal drop",
  "udrop.choose": "Choose a file",
  "udrop.title": "Drop a PDF",
  "udrop.subtitle": "or an image. We'll show the tools that fit.",
  "udrop.paste": "Paste",
  "udrop.unsupported": "That file type isn't supported here. Drop a PDF or an image.",
  "udrop.files": "{count} files",
  "udrop.pickOne": "Pick a tool. Your file opens in it straight away.",
  "udrop.pickMany": "Pick a tool. Your files open in it straight away.",
  "udrop.clear": "Clear file",

  // Home: quick actions, recent, favorites, most used
  "home.quickActions": "Quick actions",
  "home.allToolsArrow": "All tools →",
  "home.recentTools": "Recent tools",
  "home.clear": "Clear",
  "home.recentEmptyTitle": "Nothing here yet",
  "home.recentEmptyText":
    "Tools you open show up here so you can pick up where you left off. Only the tool names are kept, in this browser.",
  "home.yourTools": "Your tools",
  "home.favEmptyTitle": "Pin your favorites",
  "home.favEmptyText": "Tap the star on any tool to keep it here. Favorites are stored in this browser.",
  "home.curated": "Curated",
  "home.mostUsed": "Most used",
  "home.mostUsedText": "The tools people reach for every day. Hand-picked; we don't track what you open.",

  // Home: category sections
  "home.catHeading.Organization": "Organize PDFs",
  "home.catHeading.Pages": "Page tools",
  "home.catHeading.Convert": "Convert",
  "home.catHeading.Edit": "Edit & annotate",
  "home.catHeading.Security": "Security",
  "home.catHeading.Forms": "Forms & sign",
  "home.catHeading.Enhancement": "Enhance",
  "home.catHeading.Reading": "Read & compress",
  "home.catHeading.AI": "AI tools",
  "home.catHeading.Design": "Design tools",
  "home.catHeading.Developer": "Developer tools",
  "home.catHeading.Data": "Data & CSV",
  "home.catHeading.Business": "Business",
  "home.catHeading.Utilities": "Everyday utilities",
  "home.catHeading.Fonts": "Free fonts",
  "home.catBlurb.Organization": "Merge, split, reorder and extract pages across documents.",
  "home.catBlurb.Pages": "Rotate, crop, resize and fix individual pages.",
  "home.catBlurb.Convert": "Turn PDFs into images and text, and images into PDFs.",
  "home.catBlurb.Edit": "Add text, highlight, draw, shapes and comments.",
  "home.catBlurb.Security": "Redact, protect, unlock and set permissions.",
  "home.catBlurb.Forms": "Sign, fill and build fillable forms.",
  "home.catBlurb.Enhancement": "Page numbers, watermarks, headers and bookmarks.",
  "home.catBlurb.Reading": "View, present, search, compare and compress.",
  "home.catBlurb.AI": "Chat, summarize, search and compare with your own AI key.",
  "home.catBlurb.Design": "Colours, gradients, CSS generators, SVG and favicons.",
  "home.catBlurb.Developer": "Formatters, encoders, converters and code generators.",
  "home.catBlurb.Data": "Clean, analyse, chart and convert CSV and JSON.",
  "home.catBlurb.Business": "Invoices, receipts, quotes and business calculators.",
  "home.catBlurb.Utilities": "Calculators, converters, QR codes, timers and more.",
  "home.catBlurb.Fonts": "Download free, open-licensed fonts and find free alternatives to premium typefaces.",
  "home.catAll": "All {count} {label} tools",
  "home.open": "Open",

  // Home: how it works
  "privacy.eyebrow": "How it works",
  "privacy.heading": "Your files. Your device.",
  "privacy.headingAccent": "Nowhere else.",
  "privacy.lead":
    "Most PDF websites upload your document, process it on their servers and promise to delete it later. KissThePDF skips the upload entirely, so there is nothing to delete.",
  "privacy.step1Title": "Choose a tool, drop your file",
  "privacy.step1Text": "Pick from the toolbox or search. Your PDF is opened by the browser, the same way it opens a photo.",
  "privacy.step2Title": "Your device does the work",
  "privacy.step2Text":
    "pdf.js, pdf-lib and qpdf compiled to WebAssembly run on your own processor. No server ever sees the file.",
  "privacy.step3Title": "Download the result",
  "privacy.step3Text":
    "The new PDF is created in memory and saved straight to your downloads. Close the tab and it is gone.",
  "privacy.network":
    "Don't take our word for it: open your browser's Network tab while a tool runs. Your file never appears.",
  "privacy.cta": "How it works under the hood",

  // Home: FAQ
  "faq.eyebrow": "Questions",
  "faq.heading": "Straight",
  "faq.headingAccent": "answers.",
  "faq.lead": "Still curious? The docs explain the architecture, and the blog compares us honestly with the alternatives.",
  "faq.full": "Full FAQ →",
  "faq.blog": "Read the blog →",
  "faq.q1": "Is KissPDF free?",
  "faq.a1": "Yes. KissPDF is completely free. There is no subscription, no paywall, and no payment required to use any tool.",
  "faq.q2": "Do I need to create an account?",
  "faq.a2": "No. KissPDF does not require signup, login, or an account. Open a tool and start working immediately.",
  "faq.q3": "Do I need to upload my PDFs?",
  "faq.a3":
    "No. Every tool processes files in your browser, and nothing is uploaded to a KissPDF server. The optional AI tools are the one exception by design: they send the document from your browser directly to the AI provider you choose, using your own API key.",
  "faq.q4": "Does KissPDF work on mobile?",
  "faq.a4":
    "Yes. KissPDF works in modern mobile browsers. Some tools with heavy processing may work best on desktop devices with more memory.",
  "faq.q5": "Can I use KissPDF offline?",
  "faq.a5":
    "Once the page is loaded, some tools may continue to work offline depending on your browser. Full offline support is not guaranteed for all tools.",
  "faq.q6": "What PDF tools are available?",
  "faq.a6":
    "KissPDF offers 100+ PDF tools covering organization, page manipulation, conversion, editing, security, forms, enhancement, and reading. PDF to Word is included; Excel conversion is not available yet.",
  "faq.q7": "Are my files stored?",
  "faq.a7":
    "For browser-based tools, files are processed on your device and are not stored on KissPDF servers. We do not retain your documents after processing.",
  "faq.q8": "Is there a file-size limit?",
  "faq.a8":
    "There is no server-side file size limit for browser-based tools since processing happens locally. Practical limits depend on your device's available memory.",
  "faq.q9": "Can I process multiple files?",
  "faq.a9":
    "Yes. Tools like Merge PDF support multiple files. Other tools process one document at a time with options for multiple pages or outputs.",
  "faq.q10": "Does KissPDF work on Windows and Mac?",
  "faq.a10":
    "Yes. KissPDF runs in any modern web browser on Windows, Mac, Linux, and mobile operating systems. No installation is required.",

  // Footer
  "footer.home": "KissThePDF home",
  "footer.tagline": "Free PDF tools that run entirely in your browser. No uploads, no accounts, no watermarks.",
  "footer.colPopular": "Popular tools",
  "footer.colConvert": "Convert",
  "footer.colLearn": "Learn",
  "footer.colCompare": "Compare",
  "footer.colProject": "Project",
  "footer.guides": "How-to guides",
  "footer.documentation": "Documentation",
  "footer.faq": "FAQ",
  "footer.howItWorks": "How it works",
  "footer.alternative": "{name} alternative",
  "footer.email": "Email",
  "footer.architecture": "Architecture",
  "footer.privacy": "Privacy",
  "footer.security": "Security",
  "footer.govtExamTools": "Govt exam & ID PDF tools",
  "footer.rights": "© 2026 KissThePDF · All rights reserved",
  "footer.made": "Made for people who would rather not upload their documents.",
} satisfies Record<string, string>;

export type MessageKey = keyof typeof en;
export type Messages = Record<MessageKey, string>;

/** The localized copy of one tool page. */
export interface ToolTranslation {
  /** Short name used in the sidebar, search and cards, e.g. "Juntar PDF". */
  name: string;
  /** One line shown on cards and in the tool's status bar. */
  description: string;
  /** <title> (the site name is appended). Aim for under 60 characters. */
  seoTitle: string;
  /** Meta description. Aim for 120–160 characters. */
  seoDescription: string;
  /** The page's H1. */
  h1: string;
  /** The "About" paragraph. */
  intro: string;
  howTo: { title: string; steps: { name: string; text: string }[] };
  faqs: { question: string; answer: string }[];
}

/** What a `messages/<code>.ts` file exports by default. */
export interface LocalePack {
  messages: Messages;
  tools: Record<TranslatedToolId, ToolTranslation>;
}
