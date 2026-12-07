import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { PageToc } from "@/components/legal/page-toc";
import { PageCta } from "@/components/legal/page-cta";
import { Bullets, InlineLink, LegalSection, Para, PolicyMeta } from "@/components/legal/legal-parts";
import { BreadcrumbJsonLd, JsonLd } from "@/components/seo/json-ld";
import { pageMetadata } from "@/lib/seo";
import { PAGE_SEO } from "@/config/seo/pages";
import { authorRef, publisherRef } from "@/lib/schema";
import { CONTENT_REVIEWED } from "@/lib/site-facts";

export const metadata: Metadata = pageMetadata({ ...PAGE_SEO.terms, path: "/terms" });

const UPDATED = CONTENT_REVIEWED;

/**
 * OWNER PLACEHOLDER: the law and courts that govern these terms, e.g.
 * "These terms are governed by the laws of India, and the courts of Jaipur,
 * Rajasthan have jurisdiction." Confirm the wording (ideally with a lawyer)
 * before filling it in. The section is hidden while this is empty.
 */
const GOVERNING_LAW = "";

const headings = [
  { id: "summary", text: "The short version", level: 2 },
  { id: "the-service", text: "The service", level: 2 },
  { id: "your-files", text: "Your files and content", level: 2 },
  { id: "check-results", text: "Check your results", level: 2 },
  { id: "ai-features", text: "AI features and your API key", level: 2 },
  { id: "acceptable-use", text: "Acceptable use", level: 2 },
  { id: "fonts-templates", text: "Fonts, templates and other content", level: 2 },
  { id: "no-warranty", text: "No warranty", level: 2 },
  { id: "liability", text: "Limitation of liability", level: 2 },
  { id: "privacy", text: "Privacy and cookies", level: 2 },
  { id: "changes", text: "Changes and contact", level: 2 },
];

export default function TermsPage() {
  const a = siteConfig.author;
  const url = `${siteConfig.url}/terms`;
  const pageJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": url,
    url,
    name: "Terms of use",
    description: PAGE_SEO.terms.description,
    dateModified: UPDATED,
    inLanguage: "en",
    author: authorRef(),
    publisher: publisherRef(),
  };

  return (
    <div className="flex gap-10">
      <JsonLd data={pageJsonLd} />
      <BreadcrumbJsonLd trail={[{ name: "Terms of use", path: "/terms" }]} />
      <div className="min-w-0 flex-1 space-y-8">
        <div>
          <h1 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-5xl">Terms of use</h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-ink-soft">
            These terms cover your use of {siteConfig.name} ({siteConfig.url.replace(/^https?:\/\//, "")}), which is run by {a.name} in {a.locality},{" "}
            {a.country}. They are written in plain language. By using the site you agree to them; if you don&apos;t, please don&apos;t use it.
          </p>
          <PolicyMeta updated={UPDATED} />
        </div>

        <LegalSection id="summary" title="The short version" className="bg-butter-soft">
          <Bullets
            items={[
              "The tools are free, need no account and run in your browser. Your files are not uploaded to us.",
              "You are responsible for what you do with the tools and for checking the results before you rely on them.",
              "Optional AI features use your own API key; your AI provider's terms and charges apply.",
              "The site is provided as is, without warranties, by one person.",
            ]}
          />
        </LegalSection>

        <LegalSection id="the-service" title="The service">
          <Para>
            {siteConfig.name} is a set of free web tools. You don&apos;t need an account, and there is no paid plan. The tools run as code in your browser on your
            device. I may add, change or remove tools, or take the site offline, at any time and without notice, although I try not to break things people rely on.
          </Para>
        </LegalSection>

        <LegalSection id="your-files" title="Your files and content">
          <Bullets
            items={[
              "Your files, text and results stay yours. They are processed in your browser and are not sent to or stored on a KissThePDF server (the optional AI features are the exception described below).",
              "Use the tools only on files and content you have the right to use. For example, remove a password or restriction only from a document you own or are allowed to change.",
              "Because nothing is stored on a server, there is no history to recover. Keep your own copies of anything important, including invoice drafts saved in your browser.",
            ]}
          />
        </LegalSection>

        <LegalSection id="check-results" title="Check your results">
          <Para>
            The tools are built and tested with care, but any software can make mistakes, and browsers and files vary. Before you rely on a result, check it. This
            matters most for:
          </Para>
          <Bullets
            items={[
              "invoices, GST and other tax or financial calculations: they are not tax, legal or financial advice, and rates and rules change, so confirm them with the official source or your accountant. The invoice tools are not an e-invoicing (IRP) system;",
              "exam, job and ID uploads: confirm the current requirements in the official notice before you submit;",
              "conversions, OCR, compression and redaction: open the output and confirm it looks right and that removed content is really gone before you share it.",
            ]}
          />
        </LegalSection>

        <LegalSection id="ai-features" title="AI features and your API key">
          <Bullets
            items={[
              "AI is optional. To use it, you connect your own API key from a provider you choose (such as Anthropic, OpenAI, Google, DeepSeek or OpenRouter) or your own endpoint.",
              "When you click an AI action, the content it needs is sent from your browser directly to that provider. It does not pass through a KissThePDF server.",
              "Your agreement with that provider applies: it bills your key and handles what you send under its own terms and privacy policy. You are responsible for your key, its spending limits and the content you send.",
              "AI output can be wrong or incomplete. Review it before you apply or use it.",
            ]}
          />
          <Para>
            More detail is on the <InlineLink href="/ai-tools">AI tools</InlineLink> page and in the <InlineLink href="/privacy#ai-tools">privacy model</InlineLink>.
          </Para>
        </LegalSection>

        <LegalSection id="acceptable-use" title="Acceptable use">
          <Para>Please don&apos;t use the site to:</Para>
          <Bullets
            items={[
              "break the law or anyone else's rights, including copyright and privacy;",
              "forge documents, invoices or signatures, or mislead anyone with what you create;",
              "attack, overload or probe the site in a way that disrupts it for others (security research is welcome under the security policy);",
              "copy the site, its design or its code, or present it as your own.",
            ]}
          />
        </LegalSection>

        <LegalSection id="fonts-templates" title="Fonts, templates and other content">
          <Para>
            The fonts in the font library are published by their designers under open licences, mostly the SIL Open Font License and some under the Apache
            License 2.0. Each font page shows its licence; follow it. Templates (invoices, resumes and others) are yours to use for your own documents. The source code,
            including the site&apos;s design and text, is open source under the MIT licence and{" "}
            <InlineLink href={siteConfig.contact.github}>published on GitHub</InlineLink>. The {siteConfig.name} name and logo belong to {a.name} and are not
            licensed for use by other projects.
          </Para>
        </LegalSection>

        <LegalSection id="no-warranty" title="No warranty">
          <Para>
            The site and every tool are provided &quot;as is&quot; and &quot;as available&quot;, free of charge, without warranties of any kind, whether express or
            implied, including that they will be accurate, uninterrupted, error-free or fit for a particular purpose.
          </Para>
        </LegalSection>

        <LegalSection id="liability" title="Limitation of liability">
          <Para>
            To the fullest extent the law allows, {a.name} is not liable for any indirect, incidental or consequential loss, or for lost data, profits or business,
            arising from your use of the site or its results, or from AI providers and other third-party services you choose to use with it. Nothing in these terms
            limits liability that cannot be limited by law.
          </Para>
          {GOVERNING_LAW && <Para>{GOVERNING_LAW}</Para>}
        </LegalSection>

        <LegalSection id="privacy" title="Privacy and cookies">
          <Para>
            How your data is handled is explained in the <InlineLink href="/privacy">privacy model</InlineLink>. In short: your files stay on your device, some
            preferences are saved in your browser&apos;s local storage, and Google Analytics sets cookies to count page visits.
          </Para>
        </LegalSection>

        <LegalSection id="changes" title="Changes and contact">
          <Para>
            I may update these terms. The date at the top shows the latest version, and using the site after a change means you accept it. Questions:{" "}
            <InlineLink href={`mailto:${siteConfig.contact.email}`}>{siteConfig.contact.email}</InlineLink> or the <InlineLink href="/contact">contact page</InlineLink>.
          </Para>
        </LegalSection>

        <PageCta />
      </div>

      <PageToc headings={headings} />
    </div>
  );
}
