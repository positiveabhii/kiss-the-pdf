import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { DocsToc } from "@/components/docs/docs-toc";
import { DocsCTA } from "@/components/docs/docs-cta";
import { pageMetadata } from "@/lib/seo";
import { PAGE_SEO } from "@/config/seo/pages";
import { DOCS_SUFFIX } from "@/config/seo/pages";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";

export const metadata: Metadata = pageMetadata({ ...PAGE_SEO["docs/changelog"], path: "/docs/changelog", titleSuffix: DOCS_SUFFIX });

const headings = [
  { id: "v0-1-0", text: "v0.1.0 — Initial Release", level: 2 },
];

export default function ChangelogDocPage() {
  return (
    <div className="flex gap-10">
      <BreadcrumbJsonLd trail={[{ name: "Documentation", path: "/docs" }, { name: "Changelog", path: "/docs/changelog" }]} />
      <div className="flex-1 min-w-0 space-y-8">
        <div>
          <h1 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-5xl">
            Changelog & Release Notes
          </h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-ink-soft">
            Track new features, performance improvements, bug fixes, and engine updates for KissThePDF.
          </p>
        </div>

        {/* Section: v0.1.0 */}
        <section id="v0-1-0" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="kp-tile h-9 w-9 bg-butter font-mono text-xs font-bold">
                v0.1.0
              </span>
              <div>
                <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Initial Release</h2>
                <span className="text-xs text-ink-muted font-mono">September 2026</span>
              </div>
            </div>
            <span className="rounded-full border-2 border-ink bg-mint px-2.5 py-0.5 font-display text-xs font-bold text-ink">
              Latest Release
            </span>
          </div>

          <div className="rounded-xl border-2 border-ink bg-cream p-4 space-y-3 text-[15px] text-ink-soft">
            <div className="space-y-1.5">
              <span className="font-bold text-ink flex items-center gap-1.5">
                <Sparkles size={14} className="text-violet" />
                <span>Features & Highlights</span>
              </span>
              <ul className="list-disc list-inside space-y-1 pl-1 text-ink-soft">
                <li>Launched centralized Tool Registry architecture supporting 100 PDF tools across 8 functional domain categories.</li>
                <li>Integrated 100% client-side PDF processing engines (pdf-lib & PDF.js).</li>
                <li>Implemented global keyboard command system (<code className="font-mono text-ink">Cmd + K</code>) for fast tool discovery.</li>
                <li>Built official Developer Documentation System under <code className="font-mono text-ink">/docs</code>.</li>
                <li>Full SEO optimization including XML Sitemaps, robots.txt, and machine-readable <code className="font-mono text-ink">llms.txt</code> indexing.</li>
              </ul>
            </div>
          </div>
        </section>

        <DocsCTA />
      </div>

      <DocsToc headings={headings} />
    </div>
  );
}
