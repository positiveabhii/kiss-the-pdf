import type { Metadata } from "next";
import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { Mail, MapPin } from "lucide-react";
import { siteConfig } from "@/config/site";
import { PageToc } from "@/components/legal/page-toc";
import { PageCta } from "@/components/legal/page-cta";
import { Bullets, InlineLink, LegalSection, Para, PolicyMeta } from "@/components/legal/legal-parts";
import { BreadcrumbJsonLd, JsonLd } from "@/components/seo/json-ld";
import { pageMetadata } from "@/lib/seo";
import { PAGE_SEO } from "@/config/seo/pages";
import { ORG_ID, PERSON_ID, sourceCodeJsonLd } from "@/lib/schema";
import { CONTRIBUTORS, REPO_LINKS } from "@/components/home/repo-snapshot";
import { AI_TOOL_COUNT, CATEGORY_COUNT, CONTENT_REVIEWED, PDF_TOOL_COUNT, TOOL_COUNT, formatDate } from "@/lib/site-facts";

export const metadata: Metadata = pageMetadata({ ...PAGE_SEO.about, path: "/about" });

const UPDATED = CONTENT_REVIEWED;

/**
 * OWNER PLACEHOLDER: two or three sentences, in your own words, on why you
 * started KissThePDF and one moment from building it (a bug, a tool people
 * asked for, a number you measured). Shown under "Who makes it" when filled;
 * nothing is rendered while it is empty.
 */
const BUILD_STORY = "";

/**
 * OWNER PLACEHOLDER: a short professional line about yourself (role,
 * background, what you work on). Shown after your name when filled.
 */
const MAKER_BIO = "";

/** Number of unit-test files in the codebase, counted when the page is built (null if the source isn't available). */
function testFileCount(): number | null {
  try {
    let n = 0;
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const p = join(dir, name);
        if (statSync(p).isDirectory()) walk(p);
        else if (/\.test\.tsx?$/.test(name)) n++;
      }
    };
    walk(join(process.cwd(), "src"));
    return n > 0 ? n : null;
  } catch {
    return null;
  }
}

const headings = [
  { id: "what-it-is", text: "What KissThePDF is", level: 2 },
  { id: "who-makes-it", text: "Who makes it", level: 2 },
  { id: "how-tools-work", text: "How the tools work", level: 2 },
  { id: "how-tools-are-tested", text: "How tools are tested", level: 2 },
  { id: "open-source", text: "Open source: come build it", level: 2 },
  { id: "what-it-is-not", text: "What KissThePDF is not", level: 2 },
  { id: "contact", text: "Contact", level: 2 },
];

export default function AboutPage() {
  const a = siteConfig.author;
  const tests = testFileCount();
  const url = `${siteConfig.url}/about`;
  const aboutJsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": url,
    url,
    name: "About KissThePDF",
    description: PAGE_SEO.about.description,
    dateModified: UPDATED,
    inLanguage: "en",
    // The full Organization and Person entities are in the root layout's graph.
    mainEntity: { "@id": ORG_ID },
    about: [{ "@id": ORG_ID }, { "@id": PERSON_ID }],
    // The site's public source code (MIT).
    mentions: sourceCodeJsonLd(),
    author: { "@id": PERSON_ID },
  };

  return (
    <div className="flex gap-10">
      <JsonLd data={aboutJsonLd} />
      <BreadcrumbJsonLd trail={[{ name: "About", path: "/about" }]} />
      <div className="min-w-0 flex-1 space-y-8">
        <div>
          <h1 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-5xl">
            About <span className="kp-highlight">KissThePDF</span>
          </h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-ink-soft">
            KissThePDF is a free toolbox of {TOOL_COUNT} browser tools for PDFs, invoices, fonts, code and data. Every tool runs on your own device, so your files
            are never uploaded. It is built and maintained by {a.name}, a developer in {a.locality}, {a.region}, {a.country}.
          </p>
          <PolicyMeta updated={UPDATED} />
        </div>

        <LegalSection id="what-it-is" title="What KissThePDF is">
          <Para>
            A single site with {TOOL_COUNT} free tools in {CATEGORY_COUNT} categories. The heart of it is a PDF toolkit of {PDF_TOOL_COUNT} tools: merge, split,
            compress, edit, sign, convert, protect and redact. Around it sit tools for business documents (invoices, quotations and receipts with GST support),
            free fonts, design, developer, data, text, social media and everyday calculations.
          </Para>
          <Bullets
            items={[
              "Free to use, with no account, no sign-up, no watermark and no daily limit.",
              "No ads. If a tool saves you time, you can buy me a coffee; the tools stay free either way.",
              <>
                Optional AI in {AI_TOOL_COUNT} tools, using your own API key. See <InlineLink href="/ai-tools">AI tools</InlineLink>.
              </>,
            ]}
          />
        </LegalSection>

        <LegalSection id="who-makes-it" title="Who makes it">
          <div className="flex flex-wrap items-center gap-3">
            <span className="kp-tile h-12 w-12 bg-butter font-display text-lg font-extrabold">AJ</span>
            <div>
              <p className="font-display text-xl font-extrabold text-ink">{a.name}</p>
              <p className="flex items-center gap-1.5 text-sm font-semibold text-ink-muted">
                <MapPin size={14} aria-hidden="true" /> {a.locality}, {a.region}, {a.country}
              </p>
            </div>
          </div>
          <Para>
            I&apos;m {a.firstName}{MAKER_BIO ? `, ${MAKER_BIO}` : ""}. I build, test and run KissThePDF, and I read the email that comes in through
            the <InlineLink href="/contact">contact page</InlineLink>. Work on it started on {formatDate(siteConfig.foundingDate)}.
          </Para>
          {BUILD_STORY && <Para>{BUILD_STORY}</Para>}
          <Para>
            You can also find me on <InlineLink href={siteConfig.contact.linkedin}>LinkedIn</InlineLink>.
          </Para>
        </LegalSection>

        <LegalSection id="how-tools-work" title="How the tools work">
          <Para>
            When you open a file in a tool, your browser reads it into memory on your device. The work is done there by code the page loaded: pdf-lib and
            PDF.js for PDFs, qpdf compiled to WebAssembly for passwords and permissions, Tesseract for OCR, and the browser&apos;s own Web Crypto for encryption
            and keys. The result is created in memory and saved to your downloads. There is no upload endpoint, so there is nothing to store or delete.
          </Para>
          <Para>Four things do reach the network, and they are stated wherever they apply:</Para>
          <Bullets
            items={[
              "Google Analytics counts page visits (and sets its cookies). It never receives your files, text or results.",
              "The OCR tool downloads its language data from a public CDN the first time you run it. The data comes to you; your pages don't go anywhere.",
              "Optional AI actions send the content they need straight from your browser to the AI provider you chose, with your own key, and only when you click them.",
              "P2P File Transfer sends a file, end-to-end encrypted, directly to the other browser you share its link with. Public Nostr relays (not ours) only help the two browsers find each other and see that two IP addresses are connecting, never the file or its key.",
            ]}
          />
          <Para>
            The <InlineLink href="/privacy">privacy model</InlineLink> has the details, and the home page shows how to{" "}
            <InlineLink href="/#verify">verify it yourself</InlineLink> in under a minute.
          </Para>
        </LegalSection>

        <LegalSection id="how-tools-are-tested" title="How tools are tested">
          <Bullets
            items={[
              tests
                ? `Tool logic is covered by unit tests (${tests} test files at the last build), run with Vitest.`
                : "Tool logic is covered by unit tests, run with Vitest.",
              "Every push runs the same checks in continuous integration: type checking, linting, the unit tests and a full production build.",
              "Tools that create files are tested on their output: the generated PDF is opened again and checked, for example its page size, page count and that every field made it in.",
              "The build also checks every page's title, description, canonical link and structured data, and fails if a page breaks the rules.",
              <>
                Exam and ID presets quote the official rule word for word, link the source and show when it was last checked. See{" "}
                <InlineLink href="/government-exam-pdf-tools">exam and ID PDF tools</InlineLink>.
              </>,
              <>
                Found a result that looks wrong? <InlineLink href="/contact">Tell me</InlineLink>; bug reports go straight to the person who fixes them.
              </>,
            ]}
          />
        </LegalSection>

        <LegalSection id="open-source" title="Open source: come build it">
          <Para>
            KissThePDF is open source under the MIT licence. The full code is on <InlineLink href={siteConfig.contact.github}>GitHub</InlineLink>, so you can
            read exactly what every tool does with your file. You can also check the main promise without reading any code: open your browser&apos;s Network tab
            while a tool runs, or run a tool in airplane mode, and you can see for yourself that your file never leaves your device (
            <InlineLink href="/check-if-pdf-tool-uploads-files">step-by-step check</InlineLink>). To run or self-host your own copy, see{" "}
            <InlineLink href="/open-source">Open source</InlineLink>.
          </Para>
          <Para>
            Contributions are welcome, from fixing a typo to building a whole new tool. Pick a{" "}
            <InlineLink href={REPO_LINKS.goodFirstIssues}>good first issue</InlineLink>, report a bug or suggest an idea in the{" "}
            <InlineLink href={`${siteConfig.contact.github}/issues`}>issue tracker</InlineLink>, or read the{" "}
            <InlineLink href={REPO_LINKS.contributing}>contributing guide</InlineLink> to send your first pull request.
          </Para>
          <Para>
            {`${CONTRIBUTORS.length} people have shipped code so far: ${CONTRIBUTORS.map((c) => c.name ?? c.login).join(", ")}. Everyone who contributes is on the `}
            <InlineLink href="/#open-source">contributor wall</InlineLink> on the home page.
          </Para>
        </LegalSection>

        <LegalSection id="what-it-is-not" title="What KissThePDF is not">
          <Bullets
            items={[
              "Not tax, legal or financial advice. Invoice and GST tools help you lay out a document; check rates, rules and the final PDF yourself or with your accountant.",
              "Not an e-invoicing (IRP) system. If your business must generate e-invoices, use the official portal.",
              "Not a cloud service. Nothing is saved on a server, so there is no account history to recover; keep your own copies.",
              <>
                Not a company with a support team: it is one person. The <InlineLink href="/terms">terms of use</InlineLink> explain what that means in practice.
              </>,
            ]}
          />
        </LegalSection>

        <LegalSection id="contact" title="Contact">
          <Para>Bug reports, tool requests and security reports all go to the same inbox.</Para>
          <a href={`mailto:${siteConfig.contact.email}`} className="kp-btn-primary w-fit">
            <Mail size={15} aria-hidden="true" /> {siteConfig.contact.email}
          </a>
          <Para>
            For security issues, read the <InlineLink href="/security">security policy</InlineLink> first.
          </Para>
        </LegalSection>

        <PageCta />
      </div>

      <PageToc headings={headings} />
    </div>
  );
}
