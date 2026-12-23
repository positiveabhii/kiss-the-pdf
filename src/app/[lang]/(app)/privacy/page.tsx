import Link from "@/i18n/link";
import { ShieldCheck } from "lucide-react";
import { PageToc } from "@/components/legal/page-toc";
import { PageCta } from "@/components/legal/page-cta";
import { PAGE_SEO } from "@/config/seo/pages";
import { BreadcrumbJsonLd, JsonLd } from "@/components/seo/json-ld";
import { PolicyMeta } from "@/components/legal/legal-parts";
import { siteConfig } from "@/config/site";
import { authorRef, publisherRef } from "@/lib/schema";
import { CONTENT_REVIEWED } from "@/lib/site-facts";
import { localizedMetadata, translatedLocales } from "@/i18n/page-meta";
import { getLocale, getT } from "@/i18n/server";
import { rich } from "@/i18n/rich";
import { DEFAULT_LOCALE, LOCALE_INFO, localizePath } from "@/i18n/locales";

const UPDATED = CONTENT_REVIEWED;
const SEO = PAGE_SEO["privacy"];

export function generateMetadata() {
  return localizedMetadata({ ...SEO, path: "/privacy" });
}

/** rich() tags used on this page. */
const violetLink = (href: string) =>
  function VioletLink(c: React.ReactNode) {
    return (
      <Link href={href} className="font-semibold text-violet underline">
        {c}
      </Link>
    );
  };
const strong = (c: React.ReactNode) => <strong className="text-ink">{c}</strong>;
const code = (c: React.ReactNode) => <code>{c}</code>;

export default async function PrivacyPage() {
  const locale = await getLocale();
  const t = await getT(locale);
  const translated = locale === DEFAULT_LOCALE || (await translatedLocales([SEO.title, SEO.description])).includes(locale);
  const headings = [
    { id: "core-philosophy", text: t("Privacy philosophy"), level: 2 },
    { id: "file-data-flow", text: t("Where your data goes"), level: 2 },
    { id: "stored-locally", text: t("What is kept in your browser"), level: 2 },
    { id: "ai-tools", text: t("AI features and your API key"), level: 2 },
    { id: "p2p-transfer", text: t("Sending a file to another device"), level: 2 },
    { id: "zero-uploads", text: t("Verify it yourself"), level: 2 },
    { id: "third-parties", text: t("Hosting and third parties"), level: 2 },
    { id: "cookies-analytics", text: t("Cookies and analytics"), level: 2 },
    { id: "no-accounts", text: t("No accounts, no file tracking"), level: 2 },
    { id: "who-runs-it", text: t("Who runs KissThePDF"), level: 2 },
  ];
  const h2 = (id: string) => headings.find((h) => h.id === id)!.text;

  return (
    <div className="flex gap-10">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          url: `${siteConfig.url}${translated ? localizePath("/privacy", locale) : "/privacy"}`,
          name: t("Privacy model and policy"),
          dateModified: UPDATED,
          inLanguage: translated ? LOCALE_INFO[locale].tag : "en",
          author: authorRef(),
          publisher: publisherRef(),
        }}
      />
      <BreadcrumbJsonLd trail={[{ name: t("Privacy policy"), path: "/privacy" }]} />
      <div className="flex-1 min-w-0 space-y-8">
        <div>
          <h1 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-5xl">{t("Privacy Model & Policy")}</h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-ink-soft">
            {rich(
              t(
                "KissThePDF is built on one principle: <em>the safest way to handle someone's files is never to receive them.</em> That applies to every tool, from Merge PDF to the GST invoice generator, the JSON formatter and the file encryptor.",
              ),
              { em: (c) => <em>{c}</em> },
            )}
          </p>
          <PolicyMeta updated={UPDATED} />
        </div>

        <section id="core-philosophy" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">{h2("core-philosophy")}</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            {t(
              "Upload-based tools receive, store and process your files on their servers. That exposes contracts, IDs, invoices with client details, API responses with tokens, customer CSVs and family photos to server logs, breaches and subprocessors. KissThePDF removes the server from the job.",
            )}
          </p>
          <div className="space-y-1 rounded-xl border-2 border-ink bg-mint-soft p-4 text-[15px] leading-relaxed text-ink shadow-chunky-sm">
            <div className="flex items-center gap-1.5 font-bold text-emerald-800">
              <ShieldCheck size={16} />
              <span>{t("Client-side by design")}</span>
            </div>
            <p className="leading-relaxed">
              {t(
                "Every tool runs inside your web browser. Files, pasted text, form values and results are processed on your device and are not sent to a KissThePDF server. The only exceptions are the optional AI features and P2P File Transfer, which sends a file to another device you choose; both are described below.",
              )}
            </p>
          </div>
        </section>

        <section id="file-data-flow" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">{h2("file-data-flow")}</h2>
          <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
            <div className="space-y-1 rounded-xl border-2 border-ink bg-mint-soft p-4 shadow-chunky-sm">
              <span className="block text-sm font-bold text-emerald-900">{t("Your device's memory")}</span>
              <p className="leading-relaxed text-ink-soft">
                {rich(
                  t("A file you add is read into the browser's memory (an <code>ArrayBuffer</code>); text you paste stays in the page. Both are cleared when you close or reload the tab."),
                  { code },
                )}
              </p>
            </div>
            <div className="space-y-1 rounded-xl border-2 border-ink bg-coral-soft p-4 shadow-chunky-sm">
              <span className="block text-sm font-bold text-red-900">{t("Servers")}</span>
              <p className="leading-relaxed text-ink-soft">
                {rich(t("Your files and text are <strong>not</strong> sent to any KissThePDF server, database or storage bucket. The site has no upload endpoint."), {
                  strong: (c) => <strong>{c}</strong>,
                })}
              </p>
            </div>
          </div>
        </section>

        <section id="stored-locally" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">{h2("stored-locally")}</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            {t("Some conveniences are saved in your browser's local storage on this device only. KissThePDF cannot read them:")}
          </p>
          <ul className="list-inside list-disc space-y-1 text-[15px] leading-relaxed text-ink-soft">
            <li>{t("recently used tools, favorites and theme;")}</li>
            <li>{t("invoice, quotation and receipt drafts, and the business details you choose to save;")}</li>
            <li>{t("AI API keys, for the current tab by default, or on this device if you tick \"Remember\".")}</li>
          </ul>
          <p className="text-[16px] leading-[1.75] text-ink-soft">{t("Clearing this site's data in your browser settings removes all of it.")}</p>
        </section>

        <section id="ai-tools" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">{h2("ai-tools")}</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            {rich(
              t(
                "AI is optional and works across the site (see <a>AI tools</a>). It is the one case where content leaves your device, because a language model has to read it. This is exactly what happens:",
              ),
              { a: violetLink("/ai-tools") },
            )}
          </p>
          <ul className="list-inside list-disc space-y-1.5 text-[15px] leading-relaxed text-ink-soft">
            <li>
              {rich(
                t(
                  "<b>You connect your own key once</b> in AI settings, for Anthropic Claude, OpenAI, Google Gemini, DeepSeek, OpenRouter or an OpenAI-compatible endpoint (including a local Ollama or LM Studio server). KissThePDF has no account system, backend or database, and never sees or stores the key.",
                ),
                { b: strong },
              )}
            </li>
            <li>
              {rich(
                t(
                  "<b>The key stays in your browser.</b> By default it is kept in this tab's memory and session storage and is erased when the tab closes. If you tick \"Remember keys on this device\" it is saved in local storage until you click \"Forget all keys\".",
                ),
                { b: strong },
              )}
            </li>
            <li>
              {rich(
                t(
                  "<b>Only what an AI action needs is sent, and only when you click it:</b> for example the PDF in Chat with PDF, the SQL in SQL Formatter, a bounded sample of CSV rows, or the description you type. The panel shows roughly how many tokens will be sent first. Nothing is sent in the background.",
                ),
                { b: strong },
              )}
            </li>
            <li>
              {rich(
                t(
                  "<b>It goes straight from your browser to the provider you chose</b>, signed with your key. It does not pass through a KissThePDF server, and the site does not save prompts, answers or conversations.",
                ),
                { b: strong },
              )}
            </li>
            <li>
              {rich(
                t(
                  "<b>The provider's terms apply.</b> It bills your key and handles what you send under its own privacy policy (for example, Google may use content sent on the Gemini free tier to improve its products, and DeepSeek stores data in China). You can revoke the key at any time in the provider's dashboard.",
                ),
                { b: strong },
              )}
            </li>
            <li>
              {rich(
                t(
                  "<b>Some tools never offer AI:</b> password, passphrase, key, TOTP, hash, JWT and encryption tools handle secrets that must not reach any third party.",
                ),
                { b: strong },
              )}
            </li>
          </ul>
          <p className="text-[16px] leading-[1.75] text-ink-soft">{t("Without a key, nothing changes: every tool works fully and makes no network request for your data.")}</p>
        </section>

        <section id="p2p-transfer" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">{h2("p2p-transfer")}</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            {rich(
              t(
                "<a>P2P File Transfer</a> is the one tool built to send a file off your device, and only to the other browser you share the link with. The file travels directly between the two browsers over WebRTC, and every piece is encrypted with AES-256-GCM using a key that exists only in the link after the #, which browsers never send to any server. To find each other, the two browsers exchange encrypted connection details through a few public Nostr relays that KissThePDF doesn't run: a relay can see that two IP addresses are connecting, never the file, its name or the key. Each browser also asks Google's public STUN server for its own public address, and the two devices see each other's IP address. There is no TURN server, so the file is never routed through anyone; if a direct connection isn't possible, the transfer fails. Nothing is stored online, and both tabs must stay open until it finishes. The QR / codes option connects without the relays.",
              ),
              { a: violetLink("/p2p-file-transfer") },
            )}
          </p>
        </section>

        <section id="zero-uploads" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">{h2("zero-uploads")}</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">{t("The claims on this page are checkable:")}</p>
          <ul className="list-inside list-disc space-y-1 text-[15px] leading-relaxed text-ink-soft">
            <li>{t("Watch the browser's Network tab while a tool processes a file: no request contains it.")}</li>
            <li>{t("Load a tool, switch to airplane mode, and run it: it still works.")}</li>
            <li>
              {rich(t("Read the code: KissThePDF is open source under the MIT licence <a>on GitHub</a>, so you can see exactly what each tool does with a file."), {
                a: (c) => (
                  <a href={siteConfig.contact.github} className="font-semibold text-violet underline">
                    {c}
                  </a>
                ),
              })}
            </li>
          </ul>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            {rich(t("The full steps, for this site or any other PDF tool, are in <a>how to check whether a PDF tool uploads your file</a>."), {
              a: violetLink("/check-if-pdf-tool-uploads-files"),
            })}
          </p>
        </section>

        <section id="third-parties" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">{h2("third-parties")}</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            {rich(
              t(
                "The site's pages, scripts, WebAssembly engines and the font library are served over HTTPS by a static hosting provider; they deliver code and assets, not your files. The fonts are self-hosted rather than loaded from a third-party font CDN. Two downloads come from elsewhere: the OCR tool fetches its language model from a public CDN the first time you run it (the model, never your pages), and the optional AI features talk directly to the provider you pick. One embed is opt-in: if you paste a YouTube link into the <a>Video Player</a> and agree, YouTube's own player loads from youtube-nocookie.com (its privacy-enhanced mode), and YouTube receives your IP address and what you watch under its privacy policy. Videos on your device never involve YouTube.",
              ),
              {
                a: (c) => (
                  <Link href="/video-player" className="font-semibold text-ink underline underline-offset-2">
                    {c}
                  </Link>
                ),
              },
            )}
          </p>
        </section>

        <section id="cookies-analytics" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">{h2("cookies-analytics")}</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            {rich(
              t(
                "The site uses <b>Google Analytics</b> to count visits. It sets Google Analytics cookies (named <code>_ga</code> and <code2>_ga_…</code2>) in your browser so that repeat visits can be counted, and Google receives the page address, an approximate location derived from your IP address, and your device and browser type. It does not receive your files, the text you type or the results you make, because those never leave the page. Google processes this data under its own privacy policy.",
              ),
              { b: strong, code, code2: code },
            )}
          </p>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            {t(
              "KissThePDF sets no advertising cookies and has no ads. You can block or delete the analytics cookies in your browser settings, or use a content blocker; every tool keeps working without them.",
            )}
          </p>
        </section>

        <section id="no-accounts" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">{h2("no-accounts")}</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            {t("KissThePDF needs no registration, sign-up or password. No script reads the contents of your files, and there is no user database.")}
          </p>
        </section>

        <section id="who-runs-it" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">{h2("who-runs-it")}</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            {rich(
              t(
                "KissThePDF is run by {name}, {place} (see <a>About</a>). For any privacy question or request, email <mail>{email}</mail>. The <terms>terms of use</terms> cover the rest.",
                {
                  name: siteConfig.author.name,
                  place: `${siteConfig.author.locality}, ${siteConfig.author.country}`,
                  email: siteConfig.contact.email,
                },
              ),
              {
                a: violetLink("/about"),
                mail: (c) => (
                  <a href={`mailto:${siteConfig.contact.email}`} className="font-semibold text-violet underline">
                    {c}
                  </a>
                ),
                terms: violetLink("/terms"),
              },
            )}
          </p>
        </section>

        <PageCta />
      </div>

      <PageToc headings={headings} />
    </div>
  );
}
