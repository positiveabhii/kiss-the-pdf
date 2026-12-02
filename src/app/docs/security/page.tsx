import type { Metadata } from "next";
import { AlertTriangle } from "lucide-react";
import { DocsToc } from "@/components/docs/docs-toc";
import { DocsCTA } from "@/components/docs/docs-cta";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/seo";
import { PAGE_SEO } from "@/config/seo/pages";
import { DOCS_SUFFIX } from "@/config/seo/pages";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";

export const metadata: Metadata = pageMetadata({ ...PAGE_SEO["docs/security"], path: "/docs/security", titleSuffix: DOCS_SUFFIX });

const headings = [
  { id: "security-policy", text: "Security Policy", level: 2 },
  { id: "reporting-vulnerability", text: "Reporting a Vulnerability", level: 2 },
  { id: "security-principles", text: "Security Principles", level: 2 },
  { id: "untrusted-input", text: "Untrusted Input Handling", level: 2 },
];

export default function SecurityDocPage() {
  return (
    <div className="flex gap-10">
      <BreadcrumbJsonLd trail={[{ name: "Documentation", path: "/docs" }, { name: "Security policy", path: "/docs/security" }]} />
      <div className="flex-1 min-w-0 space-y-8">
        <div>
          <h1 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-5xl">
            Security Policy & Reporting
          </h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-ink-soft">
            Security is paramount for KissThePDF. Because user documents may contain sensitive financial, medical, or legal data, our architecture is designed to minimize attack vectors.
          </p>
        </div>

        {/* Section 1: Security Policy */}
        <section id="security-policy" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Security Policy</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            Security fixes are applied to the live site at {siteConfig.url}. There are no older versions to maintain: everyone uses the latest release.
          </p>
        </section>

        {/* Section 2: Reporting a Vulnerability */}
        <section id="reporting-vulnerability" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Reporting a Vulnerability</h2>
          <div className="space-y-2 rounded-xl border-2 border-ink bg-butter-soft p-4 text-[15px] leading-relaxed text-ink shadow-chunky-sm">
            <div className="flex items-center gap-1.5 font-bold text-amber-800">
              <AlertTriangle size={16} />
              <span>Responsible Disclosure</span>
            </div>
            <p className="leading-relaxed">
              If you discover a security vulnerability, please <strong>DO NOT</strong> post the details publicly.
            </p>
            <p className="rounded-lg border-2 border-ink bg-white p-2 font-mono leading-relaxed">
              Please email the details privately to:<br />
              <a href={`mailto:${siteConfig.contact.email}`} className="text-violet-deep underline font-bold">
                {siteConfig.contact.email}
              </a>
            </p>
          </div>
        </section>

        {/* Section 3: Principles */}
        <section id="security-principles" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Security Principles</h2>
          <ul className="space-y-2 text-[15px] text-ink-soft">
            <li className="rounded-xl border-2 border-ink bg-cream p-3 space-y-1">
              <span className="font-bold text-ink block">1. Client-Side Isolation</span>
              <span>By processing files strictly within the client tab context, KissThePDF eliminates server-side storage vulnerabilities, database breaches, and cloud storage leaks.</span>
            </li>
            <li className="rounded-xl border-2 border-ink bg-cream p-3 space-y-1">
              <span className="font-bold text-ink block">2. Dependency Auditing</span>
              <span>We audit npm dependencies routinely to keep packages updated and minimize external attack surfaces.</span>
            </li>
            <li className="rounded-xl border-2 border-ink bg-cream p-3 space-y-1">
              <span className="font-bold text-ink block">3. Strict Content Security Policy</span>
              <span>Our headers enforce strict CSP rules preventing inline script injections or unauthorized external network connections.</span>
            </li>
          </ul>
        </section>

        {/* Section 4: Untrusted Input */}
        <section id="untrusted-input" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Untrusted Input Handling</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            Any file uploaded by a user is treated as untrusted input. Parsing engines (`pdf-lib`, `PDF.js`) handle malformed or corrupt PDF streams gracefully without compromising browser memory stability.
          </p>
        </section>

        <DocsCTA />
      </div>

      <DocsToc headings={headings} />
    </div>
  );
}
