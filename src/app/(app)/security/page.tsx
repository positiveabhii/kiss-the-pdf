import type { Metadata } from "next";
import { AlertTriangle } from "lucide-react";
import { PageToc } from "@/components/legal/page-toc";
import { PageCta } from "@/components/legal/page-cta";
import { Bullets, InlineLink, LegalSection, Para, PolicyMeta } from "@/components/legal/legal-parts";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/seo";
import { PAGE_SEO } from "@/config/seo/pages";
import { BreadcrumbJsonLd, JsonLd } from "@/components/seo/json-ld";
import { authorRef, publisherRef } from "@/lib/schema";
import { CONTENT_REVIEWED } from "@/lib/site-facts";
import { CONTENT_SECURITY_POLICY, SECURITY_HEADERS, USER_CODE_PATHS } from "@/lib/security-headers";

export const metadata: Metadata = pageMetadata({ ...PAGE_SEO["security"], path: "/security" });

const UPDATED = CONTENT_REVIEWED;

const headings = [
  { id: "reporting-vulnerability", text: "Reporting a vulnerability", level: 2 },
  { id: "security-principles", text: "How the design limits risk", level: 2 },
  { id: "headers", text: "Security headers", level: 2 },
  { id: "untrusted-input", text: "Untrusted files", level: 2 },
  { id: "security-policy", text: "Supported versions", level: 2 },
];

export default function SecurityPage() {
  return (
    <div className="flex gap-10">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          url: `${siteConfig.url}/security`,
          name: "Security policy and vulnerability reporting",
          dateModified: UPDATED,
          inLanguage: "en",
          author: authorRef(),
          publisher: publisherRef(),
        }}
      />
      <BreadcrumbJsonLd trail={[{ name: "Security policy", path: "/security" }]} />
      <div className="min-w-0 flex-1 space-y-8">
        <div>
          <h1 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-5xl">Security Policy &amp; Reporting</h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-ink-soft">
            Documents people open here can hold financial, medical or legal details. KissThePDF is designed so those documents never reach a server in the first
            place, which removes the biggest risks. This page explains what protects you, what doesn&apos;t, and how to report a problem.
          </p>
          <PolicyMeta updated={UPDATED} />
        </div>

        <LegalSection id="reporting-vulnerability" title="Reporting a vulnerability">
          <div className="space-y-2 rounded-xl border-2 border-ink bg-butter-soft p-4 text-[15px] leading-relaxed text-ink shadow-chunky-sm">
            <div className="flex items-center gap-1.5 font-bold text-amber-800">
              <AlertTriangle size={16} aria-hidden="true" />
              <span>Responsible disclosure</span>
            </div>
            <p className="leading-relaxed">
              If you find a security vulnerability, please <strong>don&apos;t</strong> post the details publicly. Email them privately; I&apos;ll reply and let you know
              when a fix is live.
            </p>
            <p className="rounded-lg border-2 border-ink bg-white p-2 font-mono leading-relaxed">
              Email the details privately to:
              <br />
              <a href={`mailto:${siteConfig.contact.email}`} className="font-bold text-violet-deep underline">
                {siteConfig.contact.email}
              </a>
            </p>
          </div>
          <Para>
            The same contact is published in <InlineLink href="/.well-known/security.txt">/.well-known/security.txt</InlineLink>.
          </Para>
        </LegalSection>

        <LegalSection id="security-principles" title="How the design limits risk">
          <Bullets
            items={[
              <>
                <strong className="text-ink">No upload, no file storage.</strong> Tools process files inside your browser tab. There is no upload endpoint, file
                database or storage bucket, so there is nothing on a server to breach or leak.
              </>,
              <>
                <strong className="text-ink">No accounts.</strong> There are no passwords or user records to steal.
              </>,
              <>
                <strong className="text-ink">Secrets stay local.</strong> Passwords, keys and 2FA codes are generated with the browser&apos;s Web Crypto API, and
                tools that handle secrets never offer AI, so their input is never sent anywhere.
              </>,
              <>
                <strong className="text-ink">Your AI key stays in your browser.</strong> It is kept in the tab (or on your device if you choose) and sent only to
                the provider you picked. See the <InlineLink href="/privacy#ai-tools">privacy model</InlineLink>.
              </>,
              <>
                <strong className="text-ink">The code is public.</strong> KissThePDF is open source under the MIT licence, so anyone can audit what runs in
                their browser on <InlineLink href={siteConfig.contact.github}>GitHub</InlineLink>. Please still report vulnerabilities privately, as above.
              </>,
              <>
                <strong className="text-ink">Dependencies are kept current.</strong> Libraries are updated regularly, and every push runs type checks, linting, unit
                tests and a production build in continuous integration.
              </>,
            ]}
          />
        </LegalSection>

        <LegalSection id="headers" title="Security headers">
          <Para>Every page is served over HTTPS with these headers, which you can check in your browser&apos;s Network tab:</Para>
          <ul className="space-y-2 text-[14px] text-ink-soft">
            <li className="space-y-1 rounded-xl border-2 border-ink bg-cream p-3">
              <span className="block font-bold text-ink">Content-Security-Policy</span>
              <code className="block break-words font-mono text-[12.5px] leading-relaxed text-ink">{CONTENT_SECURITY_POLICY}</code>
            </li>
            {SECURITY_HEADERS.map((h) => (
              <li key={h.key} className="space-y-1 rounded-xl border-2 border-ink bg-cream p-3">
                <span className="block font-bold text-ink">{h.key}</span>
                <code className="block break-words font-mono text-[12.5px] text-ink">{h.value}</code>
              </li>
            ))}
          </ul>
          <Para>What this policy does, in plain words:</Para>
          <Bullets
            items={[
              "Scripts can only come from this site and from Google Analytics. A script injected from another domain is blocked.",
              "Plugins and embedded objects are blocked, the page's base URL can't be changed, forms can only submit to this site, and other sites can't frame these pages (clickjacking).",
              "WebAssembly may compile (the password and OCR engines need it); JavaScript eval stays blocked.",
              "Network requests may go to any HTTPS address, because the optional AI features call the provider you choose, including your own endpoint or a local server. The tools themselves never send your files.",
            ]}
          />
          <Para>
            What it doesn&apos;t do: the pages are static and include inline scripts, so the policy allows inline scripts. Its protection against injected inline
            code is therefore limited; it relies on the site not rendering untrusted HTML into its own pages. The code playground and HTML to PDF tools (
            {USER_CODE_PATHS.join(", ")}) also allow scripts, styles and fonts from any HTTPS address, so the code you write can load libraries from a CDN in its
            preview.
          </Para>
        </LegalSection>

        <LegalSection id="untrusted-input" title="Untrusted files">
          <Para>
            Every file you open is treated as untrusted input. PDF parsing runs in pdf.js and pdf-lib, mostly in a web worker, inside the browser&apos;s sandbox,
            and a damaged or malformed file produces an error message rather than crashing the page. HTML you preview in HTML to PDF is cleaned first: scripts,
            event handlers and embedded objects are removed and the preview runs with scripts disabled.
          </Para>
        </LegalSection>

        <LegalSection id="security-policy" title="Supported versions">
          <Para>
            There is one version: the live site at {siteConfig.url}. Security fixes are deployed there, and everyone gets them on their next visit.
          </Para>
        </LegalSection>

        <PageCta />
      </div>

      <PageToc headings={headings} />
    </div>
  );
}
