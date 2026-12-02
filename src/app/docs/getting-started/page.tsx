import type { Metadata } from "next";
import { ShieldCheck, CheckCircle2 } from "lucide-react";
import { DocsToc } from "@/components/docs/docs-toc";
import { DocsCTA } from "@/components/docs/docs-cta";
import { pageMetadata } from "@/lib/seo";
import { PAGE_SEO } from "@/config/seo/pages";
import { DOCS_SUFFIX } from "@/config/seo/pages";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";

export const metadata: Metadata = pageMetadata({ ...PAGE_SEO["docs/getting-started"], path: "/docs/getting-started", titleSuffix: DOCS_SUFFIX });

const headings = [
  { id: "what-is-kissthepdf", text: "What is KissThePDF?", level: 2 },
  { id: "how-to-use", text: "How to Use KissThePDF", level: 2 },
  { id: "selecting-a-tool", text: "Selecting a Tool", level: 3 },
  { id: "uploading-files", text: "Uploading Files", level: 3 },
  { id: "local-processing", text: "Local Browser Processing", level: 3 },
  { id: "downloading-results", text: "Downloading Results", level: 3 },
  { id: "privacy-guarantee", text: "Privacy & Data Security", level: 2 },
  { id: "supported-file-types", text: "Supported File Formats", level: 2 },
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
            KissThePDF is a free, privacy-first PDF toolkit that runs entirely in your web browser. This guide explains how to use the platform effectively.
          </p>
        </div>

        {/* Section 1: What is KissThePDF */}
        <section id="what-is-kissthepdf" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">
            What is KissThePDF?
          </h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            KissThePDF is designed to handle common PDF and document manipulation tasks—such as merging, splitting, converting, rotating, editing, compressing, and password-protecting files—without uploading your sensitive files to external servers.
          </p>
          <div className="space-y-1 rounded-xl border-2 border-ink bg-mint-soft p-4 text-[15px] leading-relaxed text-ink shadow-chunky-sm">
            <div className="flex items-center gap-1.5 font-bold text-emerald-800">
              <ShieldCheck size={16} />
              <span>100% Local Browser Engine</span>
            </div>
            <p>
              Unlike traditional PDF tools that require uploading your private documents to cloud servers, KissThePDF executes JavaScript and WebAssembly directly inside your browser tab context. Your files remain on your device.
            </p>
          </div>
        </section>

        {/* Section 2: How to Use */}
        <section id="how-to-use" className="kp-card scroll-mt-24 space-y-6 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">
            How to Use KissThePDF
          </h2>

          <div className="space-y-4">
            <div id="selecting-a-tool" className="rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm space-y-2">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-ink bg-violet font-display text-xs font-extrabold text-white">1</span>
                <h3 className="text-sm font-bold text-ink">Selecting a Tool</h3>
              </div>
              <p className="pl-8 text-[15px] leading-[1.7] text-ink-soft">
                Browse our directory of 100+ tools via the sidebar or press <kbd className="kp-kbd">Cmd + K</kbd> to search for specific utilities by name (e.g. &quot;Merge PDF&quot;, &quot;PDF to JPG&quot;, &quot;Protect PDF&quot;).
              </p>
            </div>

            <div id="uploading-files" className="rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm space-y-2">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-ink bg-violet font-display text-xs font-extrabold text-white">2</span>
                <h3 className="text-sm font-bold text-ink">Uploading Files</h3>
              </div>
              <p className="pl-8 text-[15px] leading-[1.7] text-ink-soft">
                Drag and drop your files into the designated drop zone or click &quot;Choose Files&quot;. Files are loaded into browser memory buffers instantly without network delay.
              </p>
            </div>

            <div id="local-processing" className="rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm space-y-2">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-ink bg-violet font-display text-xs font-extrabold text-white">3</span>
                <h3 className="text-sm font-bold text-ink">Local Browser Processing</h3>
              </div>
              <p className="pl-8 text-[15px] leading-[1.7] text-ink-soft">
                Configure settings (e.g., select page numbers to delete, set password encryption, adjust image compression quality) and click the action button. Processing finishes in seconds.
              </p>
            </div>

            <div id="downloading-results" className="rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm space-y-2">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-ink bg-violet font-display text-xs font-extrabold text-white">4</span>
                <h3 className="text-sm font-bold text-ink">Downloading Results</h3>
              </div>
              <p className="pl-8 text-[15px] leading-[1.7] text-ink-soft">
                Preview your processed output directly in the browser, then click &quot;Download&quot; to save the file to your computer.
              </p>
            </div>
          </div>
        </section>

        {/* Section 3: Privacy */}
        <section id="privacy-guarantee" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">
            Privacy & Data Security Model
          </h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            Privacy is the founding principle of KissThePDF. Here is our technical data guarantee:
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[15px] text-ink-soft">
            <li className="flex items-center gap-2 rounded-lg border-2 border-ink bg-cream p-2.5">
              <CheckCircle2 size={15} className="text-emerald-700 shrink-0" />
              <span>Zero server file uploads</span>
            </li>
            <li className="flex items-center gap-2 rounded-lg border-2 border-ink bg-cream p-2.5">
              <CheckCircle2 size={15} className="text-emerald-700 shrink-0" />
              <span>No user account registration required</span>
            </li>
            <li className="flex items-center gap-2 rounded-lg border-2 border-ink bg-cream p-2.5">
              <CheckCircle2 size={15} className="text-emerald-700 shrink-0" />
              <span>No cloud file retention or logging</span>
            </li>
            <li className="flex items-center gap-2 rounded-lg border-2 border-ink bg-cream p-2.5">
              <CheckCircle2 size={15} className="text-emerald-700 shrink-0" />
              <span>Works offline in modern web browsers</span>
            </li>
          </ul>
        </section>

        {/* Section 4: Supported File Types */}
        <section id="supported-file-types" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">
            Supported File Formats
          </h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            KissThePDF natively handles standard PDF files and major image and archive formats:
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
            <div className="rounded-lg border-2 border-ink bg-white p-2.5 shadow-chunky-sm text-ink">
              <span className="font-bold block text-violet">PDF (.pdf)</span>
              <span className="text-[11px] text-ink-muted font-sans">Document processing</span>
            </div>
            <div className="rounded-lg border-2 border-ink bg-white p-2.5 shadow-chunky-sm text-ink">
              <span className="font-bold block text-blue-600">Raster Images</span>
              <span className="text-[11px] text-ink-muted font-sans">JPG, PNG, WebP, GIF, BMP, TIFF</span>
            </div>
            <div className="rounded-lg border-2 border-ink bg-white p-2.5 shadow-chunky-sm text-ink">
              <span className="font-bold block text-purple-600">Vector Graphics</span>
              <span className="text-[11px] text-ink-muted font-sans">SVG</span>
            </div>
            <div className="rounded-lg border-2 border-ink bg-white p-2.5 shadow-chunky-sm text-ink">
              <span className="font-bold block text-emerald-700">Archives</span>
              <span className="text-[11px] text-ink-muted font-sans">ZIP archives</span>
            </div>
          </div>
        </section>

        <DocsCTA />
      </div>

      <DocsToc headings={headings} />
    </div>
  );
}
