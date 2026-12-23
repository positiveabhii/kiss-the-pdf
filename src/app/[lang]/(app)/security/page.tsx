import { AlertTriangle } from "lucide-react";
import { PageToc } from "@/components/legal/page-toc";
import { PageCta } from "@/components/legal/page-cta";
import { Bullets, LegalSection, Para, PolicyMeta, linkTo } from "@/components/legal/legal-parts";
import { siteConfig } from "@/config/site";
import { localizedMetadata, translatedLocales } from "@/i18n/page-meta";
import { getLocale, getT } from "@/i18n/server";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";
import { DEFAULT_LOCALE, LOCALE_INFO, localizePath } from "@/i18n/locales";
import { PAGE_SEO } from "@/config/seo/pages";
import { BreadcrumbJsonLd, JsonLd } from "@/components/seo/json-ld";
import { authorRef, publisherRef } from "@/lib/schema";
import { CONTENT_REVIEWED } from "@/lib/site-facts";
import { CONTENT_SECURITY_POLICY, SECURITY_HEADERS, USER_CODE_PATHS } from "@/lib/security-headers";

export function generateMetadata() {
  return localizedMetadata({ ...PAGE_SEO["security"], path: "/security" });
}

const strong = (c: React.ReactNode) => <strong className="text-ink">{c}</strong>;

const UPDATED = CONTENT_REVIEWED;

const headings = [
  { id: "reporting-vulnerability", text: msg("Reporting a vulnerability"), level: 2 },
  { id: "security-principles", text: msg("How the design limits risk"), level: 2 },
  { id: "headers", text: msg("Security headers"), level: 2 },
  { id: "untrusted-input", text: msg("Untrusted files"), level: 2 },
  { id: "security-policy", text: msg("Supported versions"), level: 2 },
];

export default async function SecurityPage() {
  const locale = await getLocale();
  const t = await getT(locale);
  const SEO = PAGE_SEO["security"];
  const translated = locale === DEFAULT_LOCALE || (await translatedLocales([SEO.title, SEO.description])).includes(locale);
  return (
    <div className="flex gap-10">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          url: `${siteConfig.url}${translated ? localizePath("/security", locale) : "/security"}`,
          name: t("Security policy and vulnerability reporting"),
          dateModified: UPDATED,
          inLanguage: translated ? LOCALE_INFO[locale].tag : "en",
          author: authorRef(),
          publisher: publisherRef(),
        }}
      />
      <BreadcrumbJsonLd trail={[{ name: t("Security policy"), path: "/security" }]} />
      <div className="min-w-0 flex-1 space-y-8">
        <div>
          <h1 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-5xl">{t("Security Policy & Reporting")}</h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-ink-soft">
            {t(
              "Documents people open here can hold financial, medical or legal details. KissThePDF is designed so those documents never reach a server in the first place, which removes the biggest risks. This page explains what protects you, what doesn't, and how to report a problem.",
            )}
          </p>
          <PolicyMeta updated={UPDATED} />
        </div>

        <LegalSection id="reporting-vulnerability" title={msg("Reporting a vulnerability")}>
          <div className="space-y-2 rounded-xl border-2 border-ink bg-butter-soft p-4 text-[15px] leading-relaxed text-ink shadow-chunky-sm">
            <div className="flex items-center gap-1.5 font-bold text-amber-800">
              <AlertTriangle size={16} aria-hidden="true" />
              <span>{t("Responsible disclosure")}</span>
            </div>
            <p className="leading-relaxed">
              {rich(t("If you find a security vulnerability, please <b>don't</b> post the details publicly. Email them privately; I'll reply and let you know when a fix is live."), {
                b: (c) => <strong>{c}</strong>,
              })}
            </p>
            <p className="rounded-lg border-2 border-ink bg-white p-2 font-mono leading-relaxed">
              {t("Email the details privately to:")}
              <br />
              <a href={`mailto:${siteConfig.contact.email}`} className="font-bold text-violet-deep underline">
                {siteConfig.contact.email}
              </a>
            </p>
          </div>
          <Para>{rich(t("The same contact is published in <a>/.well-known/security.txt</a>."), { a: linkTo("/.well-known/security.txt") })}</Para>
        </LegalSection>

        <LegalSection id="security-principles" title={msg("How the design limits risk")}>
          <Bullets
            items={[
              rich(
                t(
                  "<b>No upload, no file storage.</b> Tools process files inside your browser tab. There is no upload endpoint, file database or storage bucket, so there is nothing on a server to breach or leak.",
                ),
                { b: strong },
              ),
              rich(t("<b>No accounts.</b> There are no passwords or user records to steal."), { b: strong }),
              rich(
                t(
                  "<b>Secrets stay local.</b> Passwords, keys and 2FA codes are generated with the browser's Web Crypto API, and tools that handle secrets never offer AI, so their input is never sent anywhere.",
                ),
                { b: strong },
              ),
              rich(
                t(
                  "<b>Your AI key stays in your browser.</b> It is kept in the tab (or on your device if you choose) and sent only to the provider you picked. See the <a>privacy model</a>.",
                ),
                { b: strong, a: linkTo("/privacy#ai-tools") },
              ),
              rich(
                t(
                  "<b>The code is public.</b> KissThePDF is open source under the MIT licence, so anyone can audit what runs in their browser on <a>GitHub</a>. Please still report vulnerabilities privately, as above.",
                ),
                { b: strong, a: linkTo(siteConfig.contact.github) },
              ),
              rich(
                t(
                  "<b>Dependencies are kept current.</b> Libraries are updated regularly, and every push runs type checks, linting, unit tests and a production build in continuous integration.",
                ),
                { b: strong },
              ),
            ]}
          />
        </LegalSection>

        <LegalSection id="headers" title={msg("Security headers")}>
          <Para>{t("Every page is served over HTTPS with these headers, which you can check in your browser's Network tab:")}</Para>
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
          <Para>{t("What this policy does, in plain words:")}</Para>
          <Bullets
            items={[
              t("Scripts can only come from this site and from Google Analytics. A script injected from another domain is blocked."),
              t("Plugins and embedded objects are blocked, the page's base URL can't be changed, forms can only submit to this site, and other sites can't frame these pages (clickjacking)."),
              t("WebAssembly may compile (the password and OCR engines need it); JavaScript eval stays blocked."),
              t("Network requests may go to any HTTPS address, because the optional AI features call the provider you choose, including your own endpoint or a local server. The tools themselves never send your files."),
            ]}
          />
          <Para>
            {t(
              "What it doesn't do: the pages are static and include inline scripts, so the policy allows inline scripts. Its protection against injected inline code is therefore limited; it relies on the site not rendering untrusted HTML into its own pages. The code playground and HTML to PDF tools ({paths}) also allow scripts, styles and fonts from any HTTPS address, so the code you write can load libraries from a CDN in its preview.",
              { paths: USER_CODE_PATHS.join(", ") },
            )}
          </Para>
        </LegalSection>

        <LegalSection id="untrusted-input" title={msg("Untrusted files")}>
          <Para>
            {t(
              "Every file you open is treated as untrusted input. PDF parsing runs in pdf.js and pdf-lib, mostly in a web worker, inside the browser's sandbox, and a damaged or malformed file produces an error message rather than crashing the page. HTML you preview in HTML to PDF is cleaned first: scripts, event handlers and embedded objects are removed and the preview runs with scripts disabled.",
            )}
          </Para>
        </LegalSection>

        <LegalSection id="security-policy" title={msg("Supported versions")}>
          <Para>
            {t("There is one version: the live site at {url}. Security fixes are deployed there, and everyone gets them on their next visit.", { url: siteConfig.url })}
          </Para>
        </LegalSection>

        <PageCta />
      </div>

      <PageToc headings={headings} />
    </div>
  );
}
