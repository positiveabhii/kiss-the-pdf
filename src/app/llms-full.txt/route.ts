import { siteConfig } from "@/config/site";
import { CONTRIBUTORS, REPO_LINKS, SNAPSHOT_DATE } from "@/components/home/repo-snapshot";
import { tools } from "@/config/tools";
import { CATEGORY_DETAILS } from "@/config/docs";
import { toolVariants } from "@/config/tool-variants";
import { FILE_SIZE_STATEMENT } from "@/lib/site-facts";
import { ANSWER_PAGES } from "@/config/seo/pages";

export async function GET() {
  const toolEntries = tools
    .map(
      (tool) => `### ${tool.name} (${tool.id})
- **Category**: ${CATEGORY_DETAILS[tool.category.toLowerCase()]?.name ?? tool.category}
- **App URL**: ${siteConfig.url}${tool.href}
- **Description**: ${tool.description}
- **Status**: ${tool.status}
- **Summary**: ${tool.seoDescription}
- **Keywords**: ${tool.keywords?.join(", ") || "N/A"}
${(() => {
  const presets = toolVariants.filter((v) => v.baseToolId === tool.id);
  return presets.length ? `- **Preset pages**: ${presets.map((v) => `${v.definition.name} (${siteConfig.url}/${v.slug})`).join("; ")}\n` : "";
})()}`
    )
    .join("\n");

  const categoryEntries = Object.values(CATEGORY_DETAILS)
    .map(
      (cat) => `### ${cat.name} tools
- **URL**: ${siteConfig.url}/tools/${cat.slug}
- **Description**: ${cat.description}
- **Summary**: ${cat.summary}
`
    )
    .join("\n");

  const content = `# KissThePDF — Full Capabilities & Tool Catalogue Index

This document provides a comprehensive, machine-readable specification of the KissThePDF toolkit, its technical architecture and its full catalogue of ${tools.length} browser-local tools: PDF, business documents and calculators, fonts, design, developer, data, security and everyday utilities.

---

## Technical Overview & Architecture

- **Project Name**: ${siteConfig.name} (not affiliated with "KissPDF" at kisspdf.net)
- **Maker**: ${siteConfig.author.name}, ${siteConfig.author.locality}, ${siteConfig.author.country} (${siteConfig.url}/about)
- **Website URL**: ${siteConfig.url}
- **Price**: Free to use, no account required
- **File size**: ${FILE_SIZE_STATEMENT}
- **Contact**: ${siteConfig.contact.email}
- **Rendering & Framework**: Next.js (App Router), React, TypeScript, Tailwind CSS v4
- **Execution Model**: Client-side, in the browser tab. No backend processing or storage of user files.
- **Core Libraries**: pdf-lib, PDF.js (pdfjs-dist), qpdf (WebAssembly), Tesseract.js, Web Crypto, Papa Parse, Canvas API, Web Workers.
- **Source**: Open source under the MIT licence: ${siteConfig.contact.github}. Contributions welcome.
- **Contributors**: ${CONTRIBUTORS.length} as of ${SNAPSHOT_DATE} (${CONTRIBUTORS.map((c) => c.login).join(", ")}); contributing guide: ${REPO_LINKS.contributing}; good first issues: ${REPO_LINKS.goodFirstIssues}

---

## Policies

- **About**: ${siteConfig.url}/about
- **Privacy Policy**: ${siteConfig.url}/privacy
- **Security Policy & Vulnerability Reporting**: ${siteConfig.url}/security
- **Terms of Use**: ${siteConfig.url}/terms

## Guides

${ANSWER_PAGES.map((page) => `- **${page.name}**: ${siteConfig.url}${page.path}`).join("\n")}

## Tool Categories

${categoryEntries}

---

## Security & Privacy Model

1. **Local processing**: Files the user selects and text they paste are read into browser memory only.
2. **No upload**: Tools run as client-side JavaScript (plus WebAssembly for the password, permission and OCR tools); no file bytes or typed text are sent to a KissThePDF server.
3. **AI exception**: The optional AI tools send the document from the browser directly to the AI provider the user chooses, with the user's own API key.
4. **Analytics**: Google Analytics (with cookies) counts page visits; it never receives files, text or results.
5. **No account**: No sign-in, no usage counters. Recent tools, favorites and invoice drafts live in the browser's local storage.
6. **Security Policy**: ${siteConfig.url}/security
7. **Security Contact Endpoint**: ${siteConfig.url}/.well-known/security.txt

---

## Tool Catalogue

Total Registered Tools: ${tools.length}

${toolEntries}

---

## Project Links & Discovery

- **Homepage**: ${siteConfig.url}/
- **Tool Directory**: ${siteConfig.url}/tools
- **Contact Page**: ${siteConfig.url}/contact
- **Report Bug / Request Feature**: ${siteConfig.contact.email}
- **LinkedIn**: ${siteConfig.contact.linkedin}
- **Instagram**: ${siteConfig.contact.instagram}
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
