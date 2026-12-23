import { siteConfig } from "@/config/site";
import { PageToc } from "@/components/legal/page-toc";
import { PageCta } from "@/components/legal/page-cta";
import { Bullets, LegalSection, Para, PolicyMeta, linkTo } from "@/components/legal/legal-parts";
import { BreadcrumbJsonLd, JsonLd } from "@/components/seo/json-ld";
import { localizedMetadata, translatedLocales } from "@/i18n/page-meta";
import { getLocale, getT } from "@/i18n/server";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";
import { DEFAULT_LOCALE, LOCALE_INFO, localizePath } from "@/i18n/locales";
import { PAGE_SEO } from "@/config/seo/pages";
import { authorRef, publisherRef } from "@/lib/schema";
import { CONTENT_REVIEWED } from "@/lib/site-facts";

export function generateMetadata() {
  return localizedMetadata({ ...PAGE_SEO.terms, path: "/terms" });
}

const UPDATED = CONTENT_REVIEWED;

/**
 * OWNER PLACEHOLDER: the law and courts that govern these terms, e.g.
 * "These terms are governed by the laws of India, and the courts of Jaipur,
 * Rajasthan have jurisdiction." Confirm the wording (ideally with a lawyer)
 * before filling it in. The section is hidden while this is empty.
 */
const GOVERNING_LAW = "";

const headings = [
  { id: "summary", text: msg("The short version"), level: 2 },
  { id: "the-service", text: msg("The service"), level: 2 },
  { id: "your-files", text: msg("Your files and content"), level: 2 },
  { id: "check-results", text: msg("Check your results"), level: 2 },
  { id: "ai-features", text: msg("AI features and your API key"), level: 2 },
  { id: "acceptable-use", text: msg("Acceptable use"), level: 2 },
  { id: "fonts-templates", text: msg("Fonts, templates and other content"), level: 2 },
  { id: "no-warranty", text: msg("No warranty"), level: 2 },
  { id: "liability", text: msg("Limitation of liability"), level: 2 },
  { id: "privacy", text: msg("Privacy and cookies"), level: 2 },
  { id: "changes", text: msg("Changes and contact"), level: 2 },
];

export default async function TermsPage() {
  const a = siteConfig.author;
  const locale = await getLocale();
  const t = await getT(locale);
  const translated = locale === DEFAULT_LOCALE || (await translatedLocales([PAGE_SEO.terms.title, PAGE_SEO.terms.description])).includes(locale);
  const url = `${siteConfig.url}${translated ? localizePath("/terms", locale) : "/terms"}`;
  const pageJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": url,
    url,
    name: t("Terms of use"),
    description: t(PAGE_SEO.terms.description),
    dateModified: UPDATED,
    inLanguage: translated ? LOCALE_INFO[locale].tag : "en",
    author: authorRef(),
    publisher: publisherRef(),
  };

  return (
    <div className="flex gap-10">
      <JsonLd data={pageJsonLd} />
      <BreadcrumbJsonLd trail={[{ name: t("Terms of use"), path: "/terms" }]} />
      <div className="min-w-0 flex-1 space-y-8">
        <div>
          <h1 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-5xl">{t("Terms of use")}</h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-ink-soft">
            {t(
              "These terms cover your use of {site} ({domain}), which is run by {name} in {place}. They are written in plain language. By using the site you agree to them; if you don't, please don't use it.",
              { site: siteConfig.name, domain: siteConfig.url.replace(/^https?:\/\//, ""), name: a.name, place: `${a.locality}, ${a.country}` },
            )}
          </p>
          <PolicyMeta updated={UPDATED} />
        </div>

        <LegalSection id="summary" title={msg("The short version")} className="bg-butter-soft">
          <Bullets
            items={[
              t("The tools are free, need no account and run in your browser. Your files are not uploaded to us."),
              t("You are responsible for what you do with the tools and for checking the results before you rely on them."),
              t("Optional AI features use your own API key; your AI provider's terms and charges apply."),
              t("The site is provided as is, without warranties, by one person."),
            ]}
          />
        </LegalSection>

        <LegalSection id="the-service" title={msg("The service")}>
          <Para>
            {t(
              "{site} is a set of free web tools. You don't need an account, and there is no paid plan. The tools run as code in your browser on your device. I may add, change or remove tools, or take the site offline, at any time and without notice, although I try not to break things people rely on.",
              { site: siteConfig.name },
            )}
          </Para>
        </LegalSection>

        <LegalSection id="your-files" title={msg("Your files and content")}>
          <Bullets
            items={[
              t("Your files, text and results stay yours. They are processed in your browser and are not sent to or stored on a KissThePDF server (the optional AI features are the exception described below)."),
              t("Use the tools only on files and content you have the right to use. For example, remove a password or restriction only from a document you own or are allowed to change."),
              t("Because nothing is stored on a server, there is no history to recover. Keep your own copies of anything important, including invoice drafts saved in your browser."),
            ]}
          />
        </LegalSection>

        <LegalSection id="check-results" title={msg("Check your results")}>
          <Para>
            {t(
              "The tools are built and tested with care, but any software can make mistakes, and browsers and files vary. Before you rely on a result, check it. This matters most for:",
            )}
          </Para>
          <Bullets
            items={[
              t("invoices, GST and other tax or financial calculations: they are not tax, legal or financial advice, and rates and rules change, so confirm them with the official source or your accountant. The invoice tools are not an e-invoicing (IRP) system;"),
              t("exam, job and ID uploads: confirm the current requirements in the official notice before you submit;"),
              t("conversions, OCR, compression and redaction: open the output and confirm it looks right and that removed content is really gone before you share it."),
            ]}
          />
        </LegalSection>

        <LegalSection id="ai-features" title={msg("AI features and your API key")}>
          <Bullets
            items={[
              t("AI is optional. To use it, you connect your own API key from a provider you choose (such as Anthropic, OpenAI, Google, DeepSeek or OpenRouter) or your own endpoint."),
              t("When you click an AI action, the content it needs is sent from your browser directly to that provider. It does not pass through a KissThePDF server."),
              t("Your agreement with that provider applies: it bills your key and handles what you send under its own terms and privacy policy. You are responsible for your key, its spending limits and the content you send."),
              t("AI output can be wrong or incomplete. Review it before you apply or use it."),
            ]}
          />
          <Para>{rich(t("More detail is on the <a>AI tools</a> page and in the <b>privacy model</b>."), { a: linkTo("/ai-tools"), b: linkTo("/privacy#ai-tools") })}</Para>
        </LegalSection>

        <LegalSection id="acceptable-use" title={msg("Acceptable use")}>
          <Para>{t("Please don't use the site to:")}</Para>
          <Bullets
            items={[
              t("break the law or anyone else's rights, including copyright and privacy;"),
              t("forge documents, invoices or signatures, or mislead anyone with what you create;"),
              t("attack, overload or probe the site in a way that disrupts it for others (security research is welcome under the security policy);"),
              t("copy the site, its design or its code, or present it as your own."),
            ]}
          />
        </LegalSection>

        <LegalSection id="fonts-templates" title={msg("Fonts, templates and other content")}>
          <Para>
            {rich(
              t(
                "The fonts in the font library are published by their designers under open licences, mostly the SIL Open Font License and some under the Apache License 2.0. Each font page shows its licence; follow it. Templates (invoices, resumes and others) are yours to use for your own documents. The source code, including the site's design and text, is open source under the MIT licence and <a>published on GitHub</a>. The {site} name and logo belong to {name} and are not licensed for use by other projects.",
                { site: siteConfig.name, name: a.name },
              ),
              { a: linkTo(siteConfig.contact.github) },
            )}
          </Para>
        </LegalSection>

        <LegalSection id="no-warranty" title={msg("No warranty")}>
          <Para>
            {t(
              "The site and every tool are provided \"as is\" and \"as available\", free of charge, without warranties of any kind, whether express or implied, including that they will be accurate, uninterrupted, error-free or fit for a particular purpose.",
            )}
          </Para>
        </LegalSection>

        <LegalSection id="liability" title={msg("Limitation of liability")}>
          <Para>
            {t(
              "To the fullest extent the law allows, {name} is not liable for any indirect, incidental or consequential loss, or for lost data, profits or business, arising from your use of the site or its results, or from AI providers and other third-party services you choose to use with it. Nothing in these terms limits liability that cannot be limited by law.",
              { name: a.name },
            )}
          </Para>
          {GOVERNING_LAW && <Para>{GOVERNING_LAW}</Para>}
        </LegalSection>

        <LegalSection id="privacy" title={msg("Privacy and cookies")}>
          <Para>
            {rich(
              t(
                "How your data is handled is explained in the <a>privacy model</a>. In short: your files stay on your device, some preferences are saved in your browser's local storage, and Google Analytics sets cookies to count page visits.",
              ),
              { a: linkTo("/privacy") },
            )}
          </Para>
        </LegalSection>

        <LegalSection id="changes" title={msg("Changes and contact")}>
          <Para>
            {rich(
              t(
                "I may update these terms. The date at the top shows the latest version, and using the site after a change means you accept it. Questions: <a>{email}</a> or the <b>contact page</b>.",
                { email: siteConfig.contact.email },
              ),
              { a: linkTo(`mailto:${siteConfig.contact.email}`), b: linkTo("/contact") },
            )}
          </Para>
        </LegalSection>

        <PageCta />
      </div>

      <PageToc headings={headings} />
    </div>
  );
}
