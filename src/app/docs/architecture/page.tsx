import type { Metadata } from "next";
import { DocsToc } from "@/components/docs/docs-toc";
import { DocsCodeBlock } from "@/components/docs/docs-code-block";
import { DocsCTA } from "@/components/docs/docs-cta";
import { pageMetadata } from "@/lib/seo";
import { PAGE_SEO } from "@/config/seo/pages";
import { DOCS_SUFFIX } from "@/config/seo/pages";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";

export const metadata: Metadata = pageMetadata({ ...PAGE_SEO["docs/architecture"], path: "/docs/architecture", titleSuffix: DOCS_SUFFIX });

const headings = [
  { id: "tech-stack", text: "Technology Stack", level: 2 },
  { id: "directory-structure", text: "Codebase Structure", level: 2 },
  { id: "tool-registry", text: "Centralized Tool Registry", level: 2 },
  { id: "variants", text: "Preset Pages and Category Hubs", level: 2 },
  { id: "pdf-engines", text: "Engines & WASM", level: 2 },
  { id: "performance", text: "Keeping Pages Light", level: 2 },
  { id: "system-diagram", text: "Architecture Data Flow Diagram", level: 2 },
];

export default function ArchitecturePage() {
  return (
    <div className="flex gap-10">
      <BreadcrumbJsonLd trail={[{ name: "Documentation", path: "/docs" }, { name: "Architecture", path: "/docs/architecture" }]} />
      <div className="flex-1 min-w-0 space-y-8">
        <div>
          <h1 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-5xl">
            Technical Architecture
          </h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-ink-soft">
            How the site is put together: the framework, the tool registry behind every page, preset pages, the processing engines for PDFs, crypto, data and fonts, and how pages stay light.
          </p>
        </div>

        {/* Section 1: Tech Stack */}
        <section id="tech-stack" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Technology Stack</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            KissThePDF is built using modern web architecture designed for maximum execution performance and small bundle sizes:
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs font-mono">
            <div className="rounded-xl border-2 border-ink bg-white p-3.5 shadow-chunky-sm">
              <span className="font-bold text-ink block text-sm font-sans">Next.js 16</span>
              <span className="text-ink-muted text-[11px]">App Router & Turbopack</span>
            </div>
            <div className="rounded-xl border-2 border-ink bg-white p-3.5 shadow-chunky-sm">
              <span className="font-bold text-ink block text-sm font-sans">React 19</span>
              <span className="text-ink-muted text-[11px]">Server & Client Components</span>
            </div>
            <div className="rounded-xl border-2 border-ink bg-white p-3.5 shadow-chunky-sm">
              <span className="font-bold text-ink block text-sm font-sans">TypeScript 5</span>
              <span className="text-ink-muted text-[11px]">Strict Type Safety</span>
            </div>
            <div className="rounded-xl border-2 border-ink bg-white p-3.5 shadow-chunky-sm">
              <span className="font-bold text-ink block text-sm font-sans">Tailwind CSS v4</span>
              <span className="text-ink-muted text-[11px]">PostCSS Engine</span>
            </div>
            <div className="rounded-xl border-2 border-ink bg-white p-3.5 shadow-chunky-sm">
              <span className="font-bold text-ink block text-sm font-sans">pdf-lib 1.17</span>
              <span className="text-ink-muted text-[11px]">PDF Binary Manipulation</span>
            </div>
            <div className="rounded-xl border-2 border-ink bg-white p-3.5 shadow-chunky-sm">
              <span className="font-bold text-ink block text-sm font-sans">pdfjs-dist 6.3</span>
              <span className="text-ink-muted text-[11px]">Mozilla Canvas Renderer</span>
            </div>
          </div>
        </section>

        {/* Section 2: Codebase Structure */}
        <section id="directory-structure" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Codebase Structure</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            The project adheres to standard Next.js App Router conventions:
          </p>
          <DocsCodeBlock
            language="text"
            filename="Directory Hierarchy"
            code={`src/
├── app/                  # App Router pages, layouts and route handlers
│   ├── (app)/            # App shell: home, [tool] pages, /tools/[category] hubs, guides
│   ├── (site)/blog/      # Blog posts, tag pages and generated cover images
│   ├── docs/             # This documentation portal
│   ├── i18n/[lang]/      # Localized home and tool pages (Hindi, Portuguese)
│   ├── sitemap.ts        # XML sitemap
│   ├── robots.ts         # robots.txt
│   └── llms.txt/         # Machine-readable site index (and llms-full.txt)
├── components/           # Shared UI: layout, home, docs, blog, tool page chrome
├── config/
│   ├── tools.ts          # Tool registry: PDF tools + every toolset
│   ├── toolsets/         # One file per family (design, developer, data, business…)
│   │   └── *.variants.ts # Preset pages built on a base tool
│   ├── tool-variants.ts  # All preset pages
│   ├── tool-index.ts     # Slim tool list handed to client components
│   ├── seo/              # Titles, descriptions and related-tool links
│   └── docs.ts           # Docs navigation and category copy
├── content/              # Blog posts, guides, tool reference docs, use-case pages
├── features/tools/       # Each tool's UI and its pure processing core
├── i18n/                 # Messages for en, hi and pt
└── lib/                  # SEO helpers, JSON-LD, preferences, utilities`}
          />
        </section>

        {/* Section 3: Tool Registry */}
        <section id="tool-registry" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Centralized Tool Registry</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            Every tool is described once, as a <code>ToolDefinition</code>. The PDF tools live in <code>src/config/tools.ts</code>; each newer family (Design, Developer, Data, Business, Utilities, Fonts and the general Security tools) has its own toolset file that the registry merges in. The sidebar, search, home page, category hubs, sitemap, docs, <code>llms.txt</code> and structured data all read from this one list.
          </p>
          <DocsCodeBlock
            language="typescript"
            filename="src/types/index.ts (abridged)"
            code={`export type ToolDefinition = {
  id: string;            // also the URL: /json-formatter
  name: string;
  description: string;   // one line for cards and search
  category: ToolCategory; // 14 categories, from "Organization" to "Utilities"
  href: string;
  icon: string;          // lucide icon name
  status: ToolStatus;
  seoTitle: string;
  seoDescription: string;
  seoH1?: string;
  introParagraph?: string;
  howTo?: { name: string; description: string; steps: { name: string; text: string }[] };
  faqs?: { question: string; answer: string }[];
  relatedTools?: string[];
};`}
          />
        </section>

        <section id="variants" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Preset Pages and Category Hubs</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            A preset page reuses a base tool with different starting options and its own copy, for searches that want one specific result: <code>/compress-pdf-to-100kb</code>, <code>/json-minifier</code>, <code>/gst-invoice-generator</code>, <code>/upi-qr-code-generator</code>, a page per font such as <code>/montserrat-font</code>, and premium-font alternatives such as <code>/gotham-font-alternative</code>. Each category also has a hub at <code>/tools/&lt;category&gt;</code> that lists its tools and links to the presets built on them.
          </p>
        </section>

        {/* Section 4: Engines */}
        <section id="pdf-engines" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Engines & WASM Integration</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">Each tool keeps its processing in a pure module that is unit-tested separately from its UI. The main engines:</p>
          <ul className="list-inside list-disc space-y-1.5 text-[15px] leading-relaxed text-ink-soft">
            <li><strong>pdf-lib</strong>: PDF structure and content: page copying, rotation, stamping, form fields, flattening, and the invoice and receipt PDFs.</li>
            <li><strong>PDF.js</strong>: rendering pages to canvas for previews, image export, text extraction and search, in a Web Worker.</li>
            <li><strong>qpdf (WebAssembly)</strong>: PDF encryption, decryption, permissions and repair.</li>
            <li><strong>Tesseract.js and docx</strong>: OCR for scanned pages and Word output.</li>
            <li><strong>Web Crypto</strong>: random generation, hashing, HMAC, key pairs, TOTP and AES-GCM file and text encryption.</li>
            <li><strong>Data and text libraries</strong>: Papa Parse for CSV, YAML, sql-formatter, js-beautify, JSONPath, culori for colour maths, SVGO for SVG, exifr for photo metadata, qrcode, jsQR and JsBarcode.</li>
          </ul>
        </section>

        <section id="performance" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Keeping Pages Light</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            Tool definitions carry a lot of search copy, so they stay on the server. Pages are prerendered, and client components receive a slim tool index (id, name, description, category, link, icon and a few keywords) through a context provider instead of importing the registry. Each tool&apos;s interface and engine are loaded only when that tool is opened.
          </p>
        </section>

        {/* Section 5: System Diagram */}
        <section id="system-diagram" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Architecture Data Flow Diagram</h2>
          <DocsCodeBlock
            language="text"
            filename="Data Flow Architecture"
            code={`+-----------------------------------------------------------------------+
|                            USER BROWSER                               |
|                                                                       |
|  +-----------------------------------------------------------------+  |
|  |                           NEXT.JS UI                            |  |
|  |        Application Shell / Tool Controls / Upload Dropzone      |  |
|  +-----------------------------------------------------------------+  |
|                                   |                                   |
|                          ArrayBuffer / Files                          |
|                                   v                                   |
|  +-----------------------------------------------------------------+  |
|  |                     BACKGROUND WEB WORKERS                      |  |
|  |     Isolated background thread preventing main UI freezes       |  |
|  +-----------------------------------------------------------------+  |
|                                   |                                   |
|                        Binary Streams / WASM                          |
|                                   v                                   |
|  +-----------------------------------------------------------------+  |
|  |                        CLIENT ENGINES                           |  |
|  |  pdf-lib · PDF.js · qpdf WASM · Web Crypto · parsers · canvas   |  |
|  +-----------------------------------------------------------------+  |
|                                   |                                   |
|                           Blob / Uint8Array                           |
|                                   v                                   |
|  +-----------------------------------------------------------------+  |
|  |                         LOCAL DOWNLOAD                          |  |
|  |                 URL.createObjectURL() Download                  |  |
|  +-----------------------------------------------------------------+  |
|                                                                       |
+-----------------------------------------------------------------------+`}
          />
        </section>

        <DocsCTA />
      </div>

      <DocsToc headings={headings} />
    </div>
  );
}
