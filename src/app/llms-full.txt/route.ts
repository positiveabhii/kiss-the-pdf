import { siteConfig } from "@/config/site";
import { tools } from "@/config/tools";
import { CATEGORY_DETAILS } from "@/config/docs";
import { toolVariants } from "@/config/tool-variants";
import { isToolDocIndexable } from "@/lib/tool-docs";

export async function GET() {
  const toolEntries = tools
    .map(
      (tool) => `### ${tool.name} (${tool.id})
- **Category**: ${tool.category}
- **App URL**: ${siteConfig.url}${tool.href}
${isToolDocIndexable(tool.id) ? `- **Reference docs**: ${siteConfig.url}/docs/tools/${tool.id}\n` : ""}- **Description**: ${tool.description}
- **Status**: ${tool.status}
- **Summary**: ${tool.seoDescription}
- **Keywords**: ${tool.keywords?.join(", ") || "N/A"}
${(() => {
  const presets = toolVariants.filter((v) => v.baseToolId === tool.id);
  return presets.length ? `- **Preset pages**: ${presets.map((v) => `${v.definition.name} (${siteConfig.url}/${v.slug})`).join("; ")}\n` : "";
})()}`
    )
    .join("\n");

  const docCategoryEntries = Object.values(CATEGORY_DETAILS)
    .map(
      (cat) => `### ${cat.name} Category Documentation
- **URL**: ${siteConfig.url}/docs/tools/${cat.slug}
- **Description**: ${cat.description}
- **Summary**: ${cat.summary}
`
    )
    .join("\n");

  const content = `# KissThePDF — Full Capabilities, Documentation & Tool Catalogue Index

This document provides a comprehensive, machine-readable specification of the KissThePDF toolkit, its technical architecture, documentation portal (/docs), and its full catalogue of ${tools.length} browser-local tools: PDF, business documents and calculators, fonts, design, developer, data, security and everyday utilities.

---

## Technical Overview & Architecture

- **Project Name**: ${siteConfig.name} (${siteConfig.shortName})
- **Website URL**: ${siteConfig.url}
- **Documentation Portal**: ${siteConfig.url}/docs
- **Price**: Free to use, no account required
- **Contact**: ${siteConfig.contact.email}
- **Rendering & Framework**: Next.js (App Router), React, TypeScript, Tailwind CSS v4
- **Execution Model**: Client-side, in the browser tab. No backend processing or storage of user files.
- **Core Libraries**: pdf-lib, PDF.js (pdfjs-dist), qpdf (WebAssembly), Tesseract.js, Web Crypto, Papa Parse, Canvas API, Web Workers.
- **Source**: Closed source.

---

## Complete Documentation Index (/docs)

- **Documentation Portal Hub**: ${siteConfig.url}/docs
- **Getting Started Guide**: ${siteConfig.url}/docs/getting-started
- **${tools.length} Tools Documentation Directory**: ${siteConfig.url}/docs/tools
- **How It Works (Local Engine & WASM)**: ${siteConfig.url}/docs/how-it-works
- **Privacy Model & Guarantee**: ${siteConfig.url}/docs/privacy
- **Technical Architecture Reference**: ${siteConfig.url}/docs/architecture
- **Security Policy & Vulnerability Reporting**: ${siteConfig.url}/docs/security
- **Frequently Asked Questions (FAQ)**: ${siteConfig.url}/docs/faq
- **Changelog & Release Notes**: ${siteConfig.url}/docs/changelog

### Category Documentation Pages
${docCategoryEntries}

---

## Security & Privacy Model

1. **Local processing**: Files the user selects and text they paste are read into browser memory only.
2. **No upload**: Tools run as client-side JavaScript and WebAssembly; no file bytes or typed text are sent to a KissThePDF server.
3. **AI exception**: The optional AI tools send the document from the browser directly to the AI provider the user chooses, with the user's own API key.
4. **Analytics**: Google Analytics counts page visits; it never receives files, text or results.
5. **No account**: No sign-in, no usage limits. Recent tools, favorites and invoice drafts live in the browser's local storage.
6. **Security Policy**: ${siteConfig.url}/docs/security
7. **Security Contact Endpoint**: ${siteConfig.url}/.well-known/security.txt

---

## Tool Catalogue

Total Registered Tools: ${tools.length}

${toolEntries}

---

## Project Links & Discovery

- **Homepage**: ${siteConfig.url}/
- **Documentation Hub**: ${siteConfig.url}/docs
- **Tool Directory**: ${siteConfig.url}/tools
- **Contact Page**: ${siteConfig.url}/contact
- **Report Bug / Request Feature**: ${siteConfig.contact.email}
- **LinkedIn**: ${siteConfig.contact.linkedin}
- **Instagram**: ${siteConfig.contact.instagram}
- **GitHub**: ${siteConfig.contact.github}
- **Sitemap**: ${siteConfig.url}/sitemap.xml
- **Robots Directives**: ${siteConfig.url}/robots.txt
- **LLM Summary (llms.txt)**: ${siteConfig.url}/llms.txt
- **LLM Full Catalogue (llms-full.txt)**: ${siteConfig.url}/llms-full.txt
`;

  return new Response(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400, s-maxage=86400",
    },
  });
}
