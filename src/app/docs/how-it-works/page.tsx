import type { Metadata } from "next";
import Link from "next/link";
import { DocsToc } from "@/components/docs/docs-toc";
import { DocsCTA } from "@/components/docs/docs-cta";
import { pageMetadata } from "@/lib/seo";
import { PAGE_SEO } from "@/config/seo/pages";
import { DOCS_SUFFIX } from "@/config/seo/pages";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";

export const metadata: Metadata = pageMetadata({ ...PAGE_SEO["docs/how-it-works"], path: "/docs/how-it-works", titleSuffix: DOCS_SUFFIX });

const headings = [
  { id: "overview", text: "The short version", level: 2 },
  { id: "browser-first", text: "Why the browser does the work", level: 2 },
  { id: "engines", text: "What runs each kind of tool", level: 2 },
  { id: "web-workers", text: "Keeping the page responsive", level: 2 },
  { id: "file-handling", text: "From file to download", level: 2 },
  { id: "what-is-stored", text: "What the browser remembers", level: 2 },
  { id: "ai-tools", text: "The AI exception", level: 2 },
  { id: "privacy-guarantee", text: "Check it yourself", level: 2 },
];

const ENGINES: { title: string; text: string }[] = [
  { title: "PDF editing: pdf-lib", text: "Creates and edits PDFs in memory: merging, splitting, page operations, stamping text, images, page numbers and watermarks, form fields and signatures." },
  { title: "PDF rendering: PDF.js", text: "Mozilla's renderer draws pages to a canvas for previews, thumbnails, PDF to image, text extraction and search." },
  { title: "Encryption and repair: qpdf (WebAssembly)", text: "Adds and removes PDF passwords with AES-256, sets permissions and rewrites damaged files." },
  { title: "OCR and Word: Tesseract.js and docx", text: "Recognises text on scanned pages and builds .docx files for PDF to Word. The OCR engine is served from this site; the language model is fetched from a public CDN the first time, and your pages never are." },
  { title: "Cryptography: Web Crypto", text: "The browser's built-in API generates passwords, keys and 2FA codes, hashes files and encrypts files and text with AES-GCM." },
  { title: "Data: Papa Parse and friends", text: "Parses CSV and TSV, while YAML, SQL, JSONPath and code formatters handle structured text. Charts are drawn on a canvas." },
  { title: "Images, QR and barcodes", text: "Canvas and SVG produce favicons, QR codes, barcodes and colour work; exifr reads photo metadata so it can be shown or stripped." },
  { title: "Documents: invoice engine", text: "Invoices, quotes and receipts are laid out with pdf-lib and an embedded Noto Sans font, so ₹ and other symbols print correctly." },
  { title: "Fonts: self-hosted library", text: "117 open-licensed font families are served from this site, not a third-party font CDN, and previewed with your own text." },
];

export default function HowItWorksPage() {
  return (
    <div className="flex gap-10">
      <BreadcrumbJsonLd trail={[{ name: "Documentation", path: "/docs" }, { name: "How it works", path: "/docs/how-it-works" }]} />
      <div className="flex-1 min-w-0 space-y-8">
        <div>
          <h1 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-5xl">How KissThePDF Works</h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-ink-soft">
            Most online tools upload your file, process it on a server and send the result back. KissThePDF does the processing inside your browser instead, for PDFs, images, text, data and every generated document.
          </p>
        </div>

        <section id="overview" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">The short version</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            When you open a tool, the browser downloads the code for that tool. When you add a file or paste text, the browser reads it into memory. The tool&apos;s code transforms it on your processor and hands you the result as a download or as text to copy. No step sends your input anywhere.
          </p>
          <div className="my-4 space-y-1 overflow-x-auto rounded-xl border-2 border-ink bg-ink p-4 font-mono text-[12.5px] text-white/90 shadow-chunky">
            <div className="font-bold text-butter">{"// Every tool follows the same path"}</div>
            <div>[Your file or text] → File API / input field → memory (ArrayBuffer, string)</div>
            <div>&nbsp;&nbsp;&nbsp;&nbsp;↓</div>
            <div>[Tool code] → pdf-lib · PDF.js · qpdf WASM · Web Crypto · parsers · canvas</div>
            <div>&nbsp;&nbsp;&nbsp;&nbsp;↓</div>
            <div>[Result] → Blob → URL.createObjectURL → download, or copy to clipboard</div>
          </div>
        </section>

        <section id="browser-first" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Why the browser does the work</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            Modern browsers run JavaScript fast and run WebAssembly, which lets libraries written in C or C++ (such as qpdf and the Tesseract OCR engine) run at close to native speed. They also ship a vetted cryptography API. That is enough to handle almost every everyday document, data and design task locally, which removes the upload, the waiting and the question of what a server does with your file afterwards.
          </p>
        </section>

        <section id="engines" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">What runs each kind of tool</h2>
          <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
            {ENGINES.map((e) => (
              <div key={e.title} className="space-y-1.5 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
                <span className="block text-sm font-bold text-ink">{e.title}</span>
                <p className="leading-relaxed text-ink-soft">{e.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="web-workers" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Keeping the page responsive</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            Heavy jobs such as OCR, rendering many pages and qpdf encryption run in <code>Web Workers</code>, background threads that keep the interface responsive while your processor works. Each tool&apos;s code is loaded only when you open that tool, so a calculator page does not download the PDF engines.
          </p>
        </section>

        <section id="file-handling" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">From file to download</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            A file you choose is read with the browser&apos;s <code>File API</code> into an <code>ArrayBuffer</code>. The result is packaged as a <code>Blob</code> and offered for download through <code>URL.createObjectURL()</code>; batches are zipped in the browser with JSZip. Text tools work on strings and copy results with the Clipboard API. Closing or reloading the tab frees the memory.
          </p>
        </section>

        <section id="what-is-stored" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">What the browser remembers</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            A few conveniences are saved in your browser&apos;s local storage, never on a server: the tools you opened recently, your favorites, your theme, invoice drafts and business details you choose to save on the invoice tools, and AI API keys if you ask the browser to remember them. Clearing site data removes all of it.
          </p>
        </section>

        <section id="ai-tools" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">The AI exception</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            The optional <Link href="/ai-tools" className="font-semibold text-violet underline">AI features</Link> (chat with a PDF, summarize it, write a regex, draft invoice items and more) need a language model. You connect your own API key once, for Claude, OpenAI, Gemini, DeepSeek, OpenRouter or an OpenAI-compatible endpoint, and the browser sends what that action needs straight to that provider. There is no KissThePDF server in between, and the provider&apos;s own terms apply to what you send.
          </p>
        </section>

        <section id="privacy-guarantee" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Check it yourself</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">You don&apos;t have to take this on trust:</p>
          <ol className="list-inside list-decimal space-y-1 rounded-xl border-2 border-ink bg-cream p-4 font-mono text-[15px] leading-relaxed text-ink-soft">
            <li>Open Developer Tools (<kbd className="kp-kbd">F12</kbd> or <kbd className="kp-kbd">Cmd + Option + I</kbd>) and switch to the <strong>Network</strong> tab.</li>
            <li>Open a tool and let the page finish loading.</li>
            <li>Turn on airplane mode, or tick &quot;Offline&quot; in the Network tab.</li>
            <li>Run the tool: merge PDFs, format JSON, make an invoice, encrypt a file.</li>
            <li>The result is produced and no request carries your file or text.</li>
          </ol>
        </section>

        <DocsCTA />
      </div>

      <DocsToc headings={headings} />
    </div>
  );
}
