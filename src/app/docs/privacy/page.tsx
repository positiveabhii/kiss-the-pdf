import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { DocsToc } from "@/components/docs/docs-toc";
import { DocsCTA } from "@/components/docs/docs-cta";
import { pageMetadata } from "@/lib/seo";
import { PAGE_SEO } from "@/config/seo/pages";
import { DOCS_SUFFIX } from "@/config/seo/pages";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";

export const metadata: Metadata = pageMetadata({ ...PAGE_SEO["docs/privacy"], path: "/docs/privacy", titleSuffix: DOCS_SUFFIX });

const headings = [
  { id: "core-philosophy", text: "Privacy Philosophy", level: 2 },
  { id: "file-data-flow", text: "File Data Flow Analysis", level: 2 },
  { id: "zero-uploads", text: "Zero Upload Verification", level: 2 },
  { id: "third-parties", text: "Hosting & Third-Party Infrastructure", level: 2 },
  { id: "no-accounts", text: "No User Tracking & No Accounts", level: 2 },
];

export default function PrivacyDocPage() {
  return (
    <div className="flex gap-10">
      <BreadcrumbJsonLd trail={[{ name: "Documentation", path: "/docs" }, { name: "Privacy model", path: "/docs/privacy" }]} />
      <div className="flex-1 min-w-0 space-y-8">
        <div>
          <h1 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-5xl">
            Privacy Model & Policy
          </h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-ink-soft">
            KissThePDF was built on a simple technical principle: <em>the most secure way to handle private user data is never to receive it at all.</em>
          </p>
        </div>

        {/* Section 1: Philosophy */}
        <section id="core-philosophy" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Privacy Philosophy</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            Most online document software relies on centralized servers that receive, store, process, and return user files. This model exposes confidential contracts, medical records, financial statements, and personal identity documents to server logs, data leaks, and third-party subprocessors.
          </p>
          <div className="space-y-1 rounded-xl border-2 border-ink bg-mint-soft p-4 text-[15px] leading-relaxed text-ink shadow-chunky-sm">
            <div className="flex items-center gap-1.5 font-bold text-emerald-800">
              <ShieldCheck size={16} />
              <span>100% Client-Side Architecture</span>
            </div>
            <p className="leading-relaxed">
              KissThePDF eliminates cloud processing entirely. Every tool runs 100% locally inside your web browser environment.
            </p>
          </div>
        </section>

        {/* Section 2: Data Flow */}
        <section id="file-data-flow" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">File Data Flow Analysis</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="space-y-1 rounded-xl border-2 border-ink bg-mint-soft p-4 shadow-chunky-sm">
              <span className="font-bold text-emerald-900 block text-sm">Client-Side Memory (RAM)</span>
              <p className="text-ink-soft leading-relaxed">
                When you drag a file into KissThePDF, it is stored temporarily in your device&apos;s RAM buffer (`ArrayBuffer`). It is cleared as soon as you close or refresh the browser tab.
              </p>
            </div>
            <div className="space-y-1 rounded-xl border-2 border-ink bg-coral-soft p-4 shadow-chunky-sm">
              <span className="font-bold text-red-900 block text-sm">Remote Cloud Server</span>
              <p className="text-ink-soft leading-relaxed">
                Files are <strong>NEVER</strong> transmitted over the network to any server, database, S3 bucket, or external API endpoint.
              </p>
            </div>
          </div>
        </section>

        {/* Section 3: Zero Uploads */}
        <section id="zero-uploads" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Zero Upload Verification</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            We encourage users, security researchers, and developers to verify our claims:
          </p>
          <ul className="list-disc list-inside space-y-1 text-[15px] text-ink-soft leading-relaxed">
            <li>Monitor the browser&apos;s Network tab while processing sensitive documents.</li>
            <li>Use the web application in Offline Mode or Airplane Mode.</li>
          </ul>
        </section>

        {/* Section 4: Hosting & Infrastructure */}
        <section id="third-parties" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Hosting & Infrastructure Transparency</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            The KissThePDF static web assets (HTML, CSS, compiled JS, WebAssembly binaries) are served over HTTPS via static web hosting providers (e.g. Vercel / GitHub Pages). These static CDN servers host web application assets only—they do not receive, store, or process user document files.
          </p>
        </section>

        {/* Section 5: No Accounts */}
        <section id="no-accounts" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">No Accounts, No Tracking of Your Files</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            KissThePDF requires no registration, sign-up, passwords, or personal identity information. No script or cookie ever reads the contents of your files. The site uses Google Analytics to count page visits (which pages are opened, from which country and device); it never receives your files, text or results.
          </p>
        </section>

        <DocsCTA />
      </div>

      <DocsToc headings={headings} />
    </div>
  );
}
