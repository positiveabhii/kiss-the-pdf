import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, CheckCircle2 } from "lucide-react";
import { DocsToc } from "@/components/docs/docs-toc";
import { DocsCTA } from "@/components/docs/docs-cta";
import { pageMetadata } from "@/lib/seo";
import { PAGE_SEO } from "@/config/seo/pages";
import { DOCS_SUFFIX } from "@/config/seo/pages";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";
import { tools } from "@/config/tools";

export const metadata: Metadata = pageMetadata({ ...PAGE_SEO["docs/getting-started"], path: "/docs/getting-started", titleSuffix: DOCS_SUFFIX });

const headings = [
  { id: "what-is-kissthepdf", text: "What is KissThePDF?", level: 2 },
  { id: "how-to-use", text: "How to use a tool", level: 2 },
  { id: "selecting-a-tool", text: "Find a tool", level: 3 },
  { id: "adding-input", text: "Add your file or text", level: 3 },
  { id: "local-processing", text: "Run it on your device", level: 3 },
  { id: "downloading-results", text: "Download or copy the result", level: 3 },
  { id: "tool-families", text: "What you can do", level: 2 },
  { id: "privacy-guarantee", text: "Privacy in short", level: 2 },
  { id: "supported-file-types", text: "Supported formats", level: 2 },
];

const STEPS = [
  {
    id: "selecting-a-tool",
    title: "Find a tool",
    text: (
      <>
        Browse the sidebar, open a <Link href="/tools">category page</Link>, or press <kbd className="kp-kbd">Cmd + K</kbd> (<kbd className="kp-kbd">Ctrl + K</kbd> on Windows) and type what you want, such as &quot;merge&quot;, &quot;GST invoice&quot;, &quot;Gotham font&quot; or &quot;JSON&quot;. On the home page you can also drop a PDF or image and pick from the tools that fit it.
      </>
    ),
  },
  {
    id: "adding-input",
    title: "Add your file or text",
    text: (
      <>
        File tools take a drag-and-drop or the file picker. Text tools (formatters, encoders, regex, word counter) take pasted text. Calculators and generators take a few fields. Files are read into your browser&apos;s memory; nothing is sent over the network.
      </>
    ),
  },
  {
    id: "local-processing",
    title: "Run it on your device",
    text: (
      <>
        Set the options (pages to keep, compression level, tax rate, font weight, indent size…) and run the tool. Most results appear instantly; heavy PDF jobs such as OCR or compressing a large scan take a few seconds and run in a background worker so the page stays responsive.
      </>
    ),
  },
  {
    id: "downloading-results",
    title: "Download or copy the result",
    text: (
      <>
        Download the new PDF, image, ZIP, font or CSV, or copy the generated text, CSS or code. Closing the tab clears it from memory. Only small conveniences are remembered in your browser, such as recent tools, favorites and the business details you choose to save on invoice tools.
      </>
    ),
  },
];

const FAMILIES: { title: string; text: string; href: string }[] = [
  { title: "PDF", text: "Merge, split, compress, edit, sign, fill forms, convert to and from images and Word, OCR, protect and redact.", href: "/tools/organization" },
  { title: "Business", text: "GST invoices, quotations, receipts and other documents as PDFs, plus margin, GST, EMI, SIP and marketing calculators.", href: "/tools/business" },
  { title: "Fonts", text: "Free open-licensed fonts to preview and download, free alternatives to premium typefaces, pairing and fancy text.", href: "/tools/fonts" },
  { title: "Design", text: "Colour converters and palettes, contrast checks, gradients, CSS effects, SVG tools and favicon sets.", href: "/tools/design" },
  { title: "Developer", text: "JSON, YAML, SQL and code formatters, encoders, regex, JWT, timestamps, hashes, cURL conversion and network calculators.", href: "/tools/developer" },
  { title: "Data", text: "View, clean, analyse, chart and convert CSV and JSON, generate SQL and mock data.", href: "/tools/data" },
  { title: "Security", text: "Encrypt files and text, generate passwords and 2FA codes, create key pairs, remove photo metadata and redact images.", href: "/tools/security" },
  { title: "Utilities", text: "Unit converters, date and time tools, QR codes and barcodes, timers, word counter and everyday calculators.", href: "/tools/utilities" },
  { title: "AI", text: "Bring your own key for Claude, OpenAI, Gemini, DeepSeek or OpenRouter and use AI across 70+ tools: chat with PDFs, write regexes, draft invoices and more.", href: "/ai-tools" },
];

export default function GettingStartedPage() {
  return (
    <div className="flex gap-10">
      <BreadcrumbJsonLd trail={[{ name: "Documentation", path: "/docs" }, { name: "Getting started", path: "/docs/getting-started" }]} />
      <div className="flex-1 min-w-0 space-y-8">
        <div>
          <h1 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-5xl">
            Getting Started with KissThePDF
          </h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-ink-soft">
            KissThePDF is a free set of {tools.length} tools that run entirely in your web browser: the PDF toolkit it started with, plus business documents, fonts, design, developer, data, security and everyday utilities. This page shows how every tool works in four steps.
          </p>
        </div>

        <section id="what-is-kissthepdf" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">What is KissThePDF?</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            A toolbox for the jobs people usually hand to an upload site: merging and compressing PDFs, making an invoice, checking a JWT, cleaning a CSV, finding a font, converting units. Every tool is free, needs no account and adds no watermark.
          </p>
          <div className="space-y-1 rounded-xl border-2 border-ink bg-mint-soft p-4 text-[15px] leading-relaxed text-ink shadow-chunky-sm">
            <div className="flex items-center gap-1.5 font-bold text-emerald-800">
              <ShieldCheck size={16} />
              <span>Runs on your device</span>
            </div>
            <p>
              The tools are JavaScript and WebAssembly that run inside your browser tab. Your files, the text you paste and the results you make stay on your device. The optional AI tools are the one exception, by design: they send your document straight from your browser to the AI provider you choose, with your own API key.
            </p>
          </div>
        </section>

        <section id="how-to-use" className="kp-card scroll-mt-24 space-y-6 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">How to use a tool</h2>
          <div className="space-y-4">
            {STEPS.map((step, i) => (
              <div key={step.id} id={step.id} className="scroll-mt-24 space-y-2 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-ink bg-violet font-display text-xs font-extrabold text-white">{i + 1}</span>
                  <h3 className="text-sm font-bold text-ink">{step.title}</h3>
                </div>
                <p className="pl-8 text-[15px] leading-[1.7] text-ink-soft [&_a]:font-semibold [&_a]:text-violet [&_a]:underline">{step.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="tool-families" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">What you can do</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            The tools are grouped into 14 categories. These are the main families; each links to its category page.
          </p>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {FAMILIES.map((f) => (
              <li key={f.title}>
                <Link href={f.href} className="kp-card kp-card-hover block h-full p-4">
                  <span className="block font-display text-base font-extrabold text-ink">{f.title}</span>
                  <span className="mt-1 block text-[14px] leading-relaxed text-ink-soft">{f.text}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section id="privacy-guarantee" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Privacy in short</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            The full details are in the <Link href="/docs/privacy" className="font-semibold text-violet underline">privacy model</Link>. In short:
          </p>
          <ul className="grid grid-cols-1 gap-2 text-[15px] text-ink-soft sm:grid-cols-2">
            {[
              "No file or text is uploaded to a KissThePDF server",
              "No account or sign-up",
              "Saved details stay in this browser only",
              "Google Analytics counts page visits, never file contents",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2 rounded-lg border-2 border-ink bg-cream p-2.5">
                <CheckCircle2 size={15} className="shrink-0 text-emerald-700" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section id="supported-file-types" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Supported formats</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">Each tool page lists exactly what it accepts. Across the site:</p>
          <div className="grid grid-cols-2 gap-2 font-mono text-xs sm:grid-cols-3">
            {[
              ["Documents", "PDF in and out; Word (.docx) out"],
              ["Images", "JPG, PNG, WebP, GIF, BMP, TIFF, SVG"],
              ["Data", "CSV, TSV, JSON, YAML, XML, SQL"],
              ["Fonts", "TTF, OTF, WOFF, WOFF2"],
              ["Archives", "ZIP downloads for batches"],
              ["Text and code", "Plain text, HTML, CSS, JavaScript, regex, JWT"],
            ].map(([title, text]) => (
              <div key={title} className="rounded-lg border-2 border-ink bg-white p-2.5 text-ink shadow-chunky-sm">
                <span className="block font-bold text-violet">{title}</span>
                <span className="font-sans text-[11px] text-ink-muted">{text}</span>
              </div>
            ))}
          </div>
        </section>

        <DocsCTA />
      </div>

      <DocsToc headings={headings} />
    </div>
  );
}
