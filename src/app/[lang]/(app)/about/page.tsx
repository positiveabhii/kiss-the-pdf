import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { Mail, MapPin } from "lucide-react";
import { siteConfig } from "@/config/site";
import { PageToc } from "@/components/legal/page-toc";
import { PageCta } from "@/components/legal/page-cta";
import { Bullets, LegalSection, Para, PolicyMeta, linkTo } from "@/components/legal/legal-parts";
import { BreadcrumbJsonLd, JsonLd } from "@/components/seo/json-ld";
import { localizedMetadata } from "@/i18n/page-meta";
import { getLocale, getT } from "@/i18n/server";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";
import { DEFAULT_LOCALE, LOCALE_INFO, localizePath } from "@/i18n/locales";
import { translatedLocales } from "@/i18n/page-meta";
import { PAGE_SEO } from "@/config/seo/pages";
import { ORG_ID, PERSON_ID, sourceCodeJsonLd } from "@/lib/schema";
import { CONTRIBUTORS, REPO_LINKS } from "@/components/home/repo-snapshot";
import { AI_TOOL_COUNT, CATEGORY_COUNT, CONTENT_REVIEWED, PDF_TOOL_COUNT, TOOL_COUNT, formatDate } from "@/lib/site-facts";

export function generateMetadata() {
  return localizedMetadata({ ...PAGE_SEO.about, path: "/about" });
}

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
  { id: "what-it-is", text: msg("What KissThePDF is"), level: 2 },
  { id: "who-makes-it", text: msg("Who makes it"), level: 2 },
  { id: "how-tools-work", text: msg("How the tools work"), level: 2 },
  { id: "how-tools-are-tested", text: msg("How tools are tested"), level: 2 },
  { id: "open-source", text: msg("Open source: come build it"), level: 2 },
  { id: "what-it-is-not", text: msg("What KissThePDF is not"), level: 2 },
  { id: "contact", text: msg("Contact"), level: 2 },
];

export default async function AboutPage() {
  const a = siteConfig.author;
  const tests = testFileCount();
  const locale = await getLocale();
  const t = await getT(locale);
  const translated = locale === DEFAULT_LOCALE || (await translatedLocales([PAGE_SEO.about.title, PAGE_SEO.about.description])).includes(locale);
  const url = `${siteConfig.url}${translated ? localizePath("/about", locale) : "/about"}`;
  const aboutJsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": url,
    url,
    name: t("About KissThePDF"),
    description: t(PAGE_SEO.about.description),
    dateModified: UPDATED,
    inLanguage: translated ? LOCALE_INFO[locale].tag : "en",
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
      <BreadcrumbJsonLd trail={[{ name: t("About"), path: "/about" }]} />
      <div className="min-w-0 flex-1 space-y-8">
        <div>
          <h1 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-5xl">
            {rich(t("About <b>KissThePDF</b>"), { b: (c) => <span className="kp-highlight">{c}</span> })}
          </h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-ink-soft">
            {t(
              "KissThePDF is a free toolbox of {count} browser tools for PDFs, invoices, fonts, code and data. Every tool runs on your own device, so your files are never uploaded. It is built and maintained by {name}, a developer in {place}.",
              { count: TOOL_COUNT, name: a.name, place: `${a.locality}, ${a.region}, ${a.country}` },
            )}
          </p>
          <PolicyMeta updated={UPDATED} />
        </div>

        <LegalSection id="what-it-is" title={msg("What KissThePDF is")}>
          <Para>
            {t(
              "A single site with {count} free tools in {categories} categories. The heart of it is a PDF toolkit of {pdf} tools: merge, split, compress, edit, sign, convert, protect and redact. Around it sit tools for business documents (invoices, quotations and receipts with GST support), free fonts, design, developer, data, text, social media and everyday calculations.",
              { count: TOOL_COUNT, categories: CATEGORY_COUNT, pdf: PDF_TOOL_COUNT },
            )}
          </Para>
          <Bullets
            items={[
              t("Free to use, with no account, no sign-up, no watermark and no daily limit."),
              t("No ads. If a tool saves you time, you can buy me a coffee; the tools stay free either way."),
              rich(t("Optional AI in {count} tools, using your own API key. See <a>AI tools</a>.", { count: AI_TOOL_COUNT }), { a: linkTo("/ai-tools") }),
            ]}
          />
        </LegalSection>

        <LegalSection id="who-makes-it" title={msg("Who makes it")}>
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
            {rich(
              t("I'm {name}. I build, test and run KissThePDF, and I read the email that comes in through the <a>contact page</a>. Work on it started on {date}.", {
                name: `${a.firstName}${MAKER_BIO ? `, ${MAKER_BIO}` : ""}`,
                date: formatDate(siteConfig.foundingDate, LOCALE_INFO[locale].tag),
              }),
              { a: linkTo("/contact") },
            )}
          </Para>
          {BUILD_STORY && <Para>{BUILD_STORY}</Para>}
          <Para>{rich(t("You can also find me on <a>LinkedIn</a>."), { a: linkTo(siteConfig.contact.linkedin) })}</Para>
        </LegalSection>

        <LegalSection id="how-tools-work" title={msg("How the tools work")}>
          <Para>
            {t(
              "When you open a file in a tool, your browser reads it into memory on your device. The work is done there by code the page loaded: pdf-lib and PDF.js for PDFs, qpdf compiled to WebAssembly for passwords and permissions, Tesseract for OCR, and the browser's own Web Crypto for encryption and keys. The result is created in memory and saved to your downloads. There is no upload endpoint, so there is nothing to store or delete.",
            )}
          </Para>
          <Para>{t("Four things do reach the network, and they are stated wherever they apply:")}</Para>
          <Bullets
            items={[
              t("Google Analytics counts page visits (and sets its cookies). It never receives your files, text or results."),
              t("The OCR tool downloads its language data from a public CDN the first time you run it. The data comes to you; your pages don't go anywhere."),
              t("Optional AI actions send the content they need straight from your browser to the AI provider you chose, with your own key, and only when you click them."),
              t("P2P File Transfer sends a file, end-to-end encrypted, directly to the other browser you share its link with. Public Nostr relays (not ours) only help the two browsers find each other and see that two IP addresses are connecting, never the file or its key."),
            ]}
          />
          <Para>
            {rich(t("The <a>privacy model</a> has the details, and the home page shows how to <b>verify it yourself</b> in under a minute."), {
              a: linkTo("/privacy"),
              b: linkTo("/#verify"),
            })}
          </Para>
        </LegalSection>

        <LegalSection id="how-tools-are-tested" title={msg("How tools are tested")}>
          <Bullets
            items={[
              tests
                ? t("Tool logic is covered by unit tests ({count} test files at the last build), run with Vitest.", { count: tests })
                : t("Tool logic is covered by unit tests, run with Vitest."),
              t("Every push runs the same checks in continuous integration: type checking, linting, the unit tests and a full production build."),
              t("Tools that create files are tested on their output: the generated PDF is opened again and checked, for example its page size, page count and that every field made it in."),
              t("The build also checks every page's title, description, canonical link and structured data, and fails if a page breaks the rules."),
              rich(t("Exam and ID presets quote the official rule word for word, link the source and show when it was last checked. See <a>exam and ID PDF tools</a>."), {
                a: linkTo("/government-exam-pdf-tools"),
              }),
              rich(t("Found a result that looks wrong? <a>Tell me</a>; bug reports go straight to the person who fixes them."), { a: linkTo("/contact") }),
            ]}
          />
        </LegalSection>

        <LegalSection id="open-source" title={msg("Open source: come build it")}>
          <Para>
            {rich(
              t(
                "KissThePDF is open source under the MIT licence. The full code is on <a>GitHub</a>, so you can read exactly what every tool does with your file. You can also check the main promise without reading any code: open your browser's Network tab while a tool runs, or run a tool in airplane mode, and you can see for yourself that your file never leaves your device (<b>step-by-step check</b>). To run or self-host your own copy, see <c>Open source</c>.",
              ),
              { a: linkTo(siteConfig.contact.github), b: linkTo("/check-if-pdf-tool-uploads-files"), c: linkTo("/open-source") },
            )}
          </Para>
          <Para>
            {rich(
              t(
                "Contributions are welcome, from fixing a typo to building a whole new tool. Pick a <a>good first issue</a>, report a bug or suggest an idea in the <b>issue tracker</b>, or read the <c>contributing guide</c> to send your first pull request.",
              ),
              { a: linkTo(REPO_LINKS.goodFirstIssues), b: linkTo(`${siteConfig.contact.github}/issues`), c: linkTo(REPO_LINKS.contributing) },
            )}
          </Para>
          <Para>
            {rich(
              t("{count} people have shipped code so far: {names}. Everyone who contributes is on the <a>contributor wall</a> on the home page.", {
                count: CONTRIBUTORS.length,
                names: CONTRIBUTORS.map((c) => c.name ?? c.login).join(", "),
              }),
              { a: linkTo("/#open-source") },
            )}
          </Para>
        </LegalSection>

        <LegalSection id="what-it-is-not" title={msg("What KissThePDF is not")}>
          <Bullets
            items={[
              t("Not tax, legal or financial advice. Invoice and GST tools help you lay out a document; check rates, rules and the final PDF yourself or with your accountant."),
              t("Not an e-invoicing (IRP) system. If your business must generate e-invoices, use the official portal."),
              t("Not a cloud service. Nothing is saved on a server, so there is no account history to recover; keep your own copies."),
              rich(t("Not a company with a support team: it is one person. The <a>terms of use</a> explain what that means in practice."), { a: linkTo("/terms") }),
            ]}
          />
        </LegalSection>

        <LegalSection id="contact" title={msg("Contact")}>
          <Para>{t("Bug reports, tool requests and security reports all go to the same inbox.")}</Para>
          <a href={`mailto:${siteConfig.contact.email}`} className="kp-btn-primary w-fit">
            <Mail size={15} aria-hidden="true" /> {siteConfig.contact.email}
          </a>
          <Para>{rich(t("For security issues, read the <a>security policy</a> first."), { a: linkTo("/security") })}</Para>
        </LegalSection>

        <PageCta />
      </div>

      <PageToc headings={headings} />
    </div>
  );
}
