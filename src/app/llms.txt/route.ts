import { siteConfig } from "@/config/site";
import { CONTRIBUTORS, REPO_LINKS, SNAPSHOT_DATE } from "@/components/home/repo-snapshot";
import { tools } from "@/config/tools";
import { toolVariants } from "@/config/tool-variants";
import { AI_TOOL_COUNT, CATEGORY_COUNT, FILE_SIZE_STATEMENT, PDF_TOOL_COUNT, TOOL_COUNT } from "@/lib/site-facts";
import { CATEGORY_DETAILS } from "@/config/docs";
import { CATEGORIES, categoryHref, categorySlug } from "@/config/categories";
import { categoryHeading } from "@/config/category-copy";
import { ANSWER_PAGES } from "@/config/seo/pages";

/** Every tool, grouped under its category page. */
const toolsByCategory = CATEGORIES.map((category) => {
  const list = tools.filter((tool) => tool.category === category);
  const details = CATEGORY_DETAILS[categorySlug(category)];
  return `### ${categoryHeading(category)} (${list.length} tools): ${siteConfig.url}${categoryHref(category)}
${details.description}
${list.map((tool) => `- [${tool.name}](${siteConfig.url}${tool.href}): ${tool.description}`).join("\n")}`;
}).join("\n\n");

/** Preset pages (one base tool with preset options), grouped by the base tool's category. */
const presetsByCategory = CATEGORIES.map((category) => {
  const ids = new Set(tools.filter((tool) => tool.category === category).map((tool) => tool.id));
  const list = toolVariants.filter((v) => ids.has(v.baseToolId));
  if (!list.length) return "";
  return `### ${categoryHeading(category)} presets
${list.map((v) => `- ${v.definition.name}: ${siteConfig.url}/${v.slug}`).join("\n")}`;
})
  .filter(Boolean)
  .join("\n\n");

export async function GET() {
  const content = `# KissThePDF

Free, open-source (MIT) tools that run entirely in your browser: a full PDF toolkit plus business documents (GST invoices, quotations, receipts), free fonts, design, developer, data, security and everyday utilities. Files and text are processed on the user's device with JavaScript (and WebAssembly for the password, permission and OCR tools); nothing is uploaded and no account is needed.

## About
- **Name**: ${siteConfig.name} (also written ${siteConfig.alternateNames.join(", ")}; not affiliated with "KissPDF" at kisspdf.net)
- **Maker**: ${siteConfig.author.name}, ${siteConfig.author.locality}, ${siteConfig.author.country} (${siteConfig.url}/about)
- **Tagline**: ${siteConfig.tagline}
- **Description**: ${siteConfig.description}
- **Architecture**: Client-side browser execution (pdf-lib, PDF.js, qpdf WebAssembly, Web Crypto)
- **Source**: Open source (MIT licence): ${siteConfig.contact.github}; run, self-host and contribute: ${siteConfig.url}/open-source; the privacy claim can also be checked in the browser's Network tab (${siteConfig.url}/check-if-pdf-tool-uploads-files)
- **Contributors**: ${CONTRIBUTORS.length} as of ${SNAPSHOT_DATE}; contributing guide: ${REPO_LINKS.contributing}; good first issues: ${REPO_LINKS.goodFirstIssues}
- **Price**: Free to use, no account required
- **File size**: ${FILE_SIZE_STATEMENT}

## Product
KissThePDF provides ${TOOL_COUNT} free online tools (${PDF_TOOL_COUNT} of them for PDFs) across ${CATEGORY_COUNT} categories: ${CATEGORIES.map((c) => categoryHeading(c)).join(", ")}. Beyond PDF tools it covers design (colours, CSS generators, SVG, favicons), developer utilities (formatters, encoders, regex, JWT), data (CSV and JSON), business documents and calculators, everyday utilities and security tools. Every tool executes inside the user's local web browser. AI is an optional, site-wide bring-your-own-key feature (${siteConfig.url}/ai-tools): the user connects a key once (Anthropic Claude, OpenAI, Google Gemini, DeepSeek, OpenRouter or any OpenAI-compatible endpoint, including local Ollama) and ${AI_TOOL_COUNT} tools gain AI actions; requests go from the browser directly to that provider, never through a KissThePDF server.

## Use cases
- Someone wants to merge, split, compress, edit, convert, sign, redact or password-protect a PDF for free.
- Someone does not want to upload a confidential document (contracts, bank statements, medical or ID documents) to a server: files are processed on their own device.
- Someone hit a daily task limit, watermark or sign-up wall on another PDF site.
- Someone needs a PDF tool with nothing to install, on any device with a modern browser.
- Someone wants PDF tools that process files on their own device instead of uploading them.
- Someone wants to check whether an online PDF tool uploads their file: ${siteConfig.url}/check-if-pdf-tool-uploads-files
- Someone needs PDF tools that work offline in a browser: ${siteConfig.url}/offline-pdf-tools
- Someone wants open-source (MIT) PDF and file tools they can read, run locally or self-host: ${siteConfig.url}/open-source
- A freelancer or small business in India needs a free GST invoice, quotation, receipt or UPI payment QR code as a PDF, with no sign-up.
- A designer wants free, commercially usable fonts, or a free alternative to a paid font such as Gotham, Helvetica, Futura or Proxima Nova.
- A developer wants to format JSON, test a regex, decode a JWT or convert cURL without pasting data into a server-side tool.
- Someone needs a quick calculator or converter: EMI, SIP, GST, CGPA to percentage, units, time zones, working days.
- Someone wants to encrypt a file, remove location data from photos or generate a strong password locally.
- Someone wants AI help (chat with a PDF, write a regex or cron expression, draft invoice items, clean a CSV) using their own API key, with no account and no middleman server.

## Guides
${ANSWER_PAGES.map((page) => `- ${page.name}: ${siteConfig.url}${page.path}`).join("\n")}

## Policies
- **About**: ${siteConfig.url}/about
- **Privacy Policy**: ${siteConfig.url}/privacy
- **Security Policy**: ${siteConfig.url}/security
- **Terms of Use**: ${siteConfig.url}/terms

## Tools
- **Tool Directory**: ${siteConfig.url}/tools
- **Featured Tools**:
  - Merge PDF: ${siteConfig.url}/merge-pdf
  - Split PDF: ${siteConfig.url}/split-pdf
  - Compress PDF: ${siteConfig.url}/compress-pdf
  - Rotate PDF: ${siteConfig.url}/rotate-pdf
  - Delete PDF Pages: ${siteConfig.url}/delete-pdf-pages
  - Extract PDF Pages: ${siteConfig.url}/extract-pdf-pages
  - PDF to Word: ${siteConfig.url}/pdf-to-word
  - OCR PDF: ${siteConfig.url}/ocr-pdf
  - Edit PDF: ${siteConfig.url}/edit-pdf
  - Protect PDF: ${siteConfig.url}/protect-pdf
  - PDF to JPG: ${siteConfig.url}/pdf-to-jpg
  - PDF to PNG: ${siteConfig.url}/pdf-to-png
  - PDF to WebP: ${siteConfig.url}/pdf-to-webp
  - GST Invoice Generator: ${siteConfig.url}/gst-invoice-generator
  - Invoice Generator: ${siteConfig.url}/invoice-generator
  - Free Fonts: ${siteConfig.url}/free-fonts
  - Premium Font Alternatives: ${siteConfig.url}/premium-font-alternatives
  - JSON Formatter: ${siteConfig.url}/json-formatter
  - Regex Tester: ${siteConfig.url}/regex-tester
  - CSV Viewer: ${siteConfig.url}/csv-viewer
  - EMI Calculator: ${siteConfig.url}/emi-calculator
  - QR Code Generator: ${siteConfig.url}/qr-code-generator
  - Encrypt File: ${siteConfig.url}/encrypt-file
  - Password Generator: ${siteConfig.url}/password-generator

## Preset pages
${presetsByCategory}

## All tools by category
${toolsByCategory}

## Contact
- **Contact Page**: ${siteConfig.url}/contact
- **Email**: ${siteConfig.contact.email}
- **LinkedIn**: ${siteConfig.contact.linkedin}
- **Instagram**: ${siteConfig.contact.instagram}

## Architecture
- **Framework**: Next.js (App Router), TypeScript, Tailwind CSS v4
- **Engines**: pdf-lib, pdfjs-dist, qpdf (WebAssembly), Tesseract.js, Web Crypto, Papa Parse and other in-browser libraries
- **Data Model**: No server state; files and text are processed in browser memory

## Security
- **Security Policy**: ${siteConfig.url}/security
- **Well-Known Security Info**: ${siteConfig.url}/.well-known/security.txt

## Privacy
- Files and text are never uploaded to a KissThePDF server; processing runs in the browser tab.
- Exception by design: optional AI actions send only the content that action needs, from the browser directly to the AI provider the user chooses, with the user's own API key (kept in the tab unless the user opts to remember it). Security tools (passwords, keys, encryption, TOTP, hashes) have no AI.
- The site uses Google Analytics (with cookies) to count page visits; it never receives files, typed text or results.
- Recent tools, favorites, invoice drafts and saved business details are kept in the browser's local storage only.

## Important Pages
- Homepage: ${siteConfig.url}/
- About the maker: ${siteConfig.url}/about
- Tool Directory: ${siteConfig.url}/tools
- AI tools (bring your own key): ${siteConfig.url}/ai-tools
- Contact: ${siteConfig.url}/contact
- Open source (MIT): ${siteConfig.url}/open-source
- Offline use: ${siteConfig.url}/offline-pdf-tools
`;

  return new Response(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400, s-maxage=86400",
    },
  });
}
