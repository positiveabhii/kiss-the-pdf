import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { PageToc } from "@/components/legal/page-toc";
import { PageCta } from "@/components/legal/page-cta";
import { pageMetadata } from "@/lib/seo";
import { PAGE_SEO } from "@/config/seo/pages";
import { BreadcrumbJsonLd, JsonLd } from "@/components/seo/json-ld";
import { PolicyMeta } from "@/components/legal/legal-parts";
import { siteConfig } from "@/config/site";
import { authorRef, publisherRef } from "@/lib/schema";
import { CONTENT_REVIEWED } from "@/lib/site-facts";

const UPDATED = CONTENT_REVIEWED;

export const metadata: Metadata = pageMetadata({ ...PAGE_SEO["privacy"], path: "/privacy" });

const headings = [
  { id: "core-philosophy", text: "Privacy philosophy", level: 2 },
  { id: "file-data-flow", text: "Where your data goes", level: 2 },
  { id: "stored-locally", text: "What is kept in your browser", level: 2 },
  { id: "ai-tools", text: "AI features and your API key", level: 2 },
  { id: "p2p-transfer", text: "Sending a file to another device", level: 2 },
  { id: "zero-uploads", text: "Verify it yourself", level: 2 },
  { id: "third-parties", text: "Hosting and third parties", level: 2 },
  { id: "cookies-analytics", text: "Cookies and analytics", level: 2 },
  { id: "no-accounts", text: "No accounts, no file tracking", level: 2 },
  { id: "who-runs-it", text: "Who runs KissThePDF", level: 2 },
];

export default function PrivacyPage() {
  return (
    <div className="flex gap-10">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          url: `${siteConfig.url}/privacy`,
          name: "Privacy model and policy",
          dateModified: UPDATED,
          inLanguage: "en",
          author: authorRef(),
          publisher: publisherRef(),
        }}
      />
      <BreadcrumbJsonLd trail={[{ name: "Privacy policy", path: "/privacy" }]} />
      <div className="flex-1 min-w-0 space-y-8">
        <div>
          <h1 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-5xl">Privacy Model &amp; Policy</h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-ink-soft">
            KissThePDF is built on one principle: <em>the safest way to handle someone&apos;s files is never to receive them.</em> That applies to every tool, from Merge PDF to the GST invoice generator, the JSON formatter and the file encryptor.
          </p>
          <PolicyMeta updated={UPDATED} />
        </div>

        <section id="core-philosophy" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Privacy philosophy</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            Upload-based tools receive, store and process your files on their servers. That exposes contracts, IDs, invoices with client details, API responses with tokens, customer CSVs and family photos to server logs, breaches and subprocessors. KissThePDF removes the server from the job.
          </p>
          <div className="space-y-1 rounded-xl border-2 border-ink bg-mint-soft p-4 text-[15px] leading-relaxed text-ink shadow-chunky-sm">
            <div className="flex items-center gap-1.5 font-bold text-emerald-800">
              <ShieldCheck size={16} />
              <span>Client-side by design</span>
            </div>
            <p className="leading-relaxed">
              Every tool runs inside your web browser. Files, pasted text, form values and results are processed on your device and are not sent to a KissThePDF server. The only exceptions are the optional AI features and P2P File Transfer, which sends a file to another device you choose; both are described below.
            </p>
          </div>
        </section>

        <section id="file-data-flow" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Where your data goes</h2>
          <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
            <div className="space-y-1 rounded-xl border-2 border-ink bg-mint-soft p-4 shadow-chunky-sm">
              <span className="block text-sm font-bold text-emerald-900">Your device&apos;s memory</span>
              <p className="leading-relaxed text-ink-soft">
                A file you add is read into the browser&apos;s memory (an <code>ArrayBuffer</code>); text you paste stays in the page. Both are cleared when you close or reload the tab.
              </p>
            </div>
            <div className="space-y-1 rounded-xl border-2 border-ink bg-coral-soft p-4 shadow-chunky-sm">
              <span className="block text-sm font-bold text-red-900">Servers</span>
              <p className="leading-relaxed text-ink-soft">
                Your files and text are <strong>not</strong> sent to any KissThePDF server, database or storage bucket. The site has no upload endpoint.
              </p>
            </div>
          </div>
        </section>

        <section id="stored-locally" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">What is kept in your browser</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            Some conveniences are saved in your browser&apos;s local storage on this device only. KissThePDF cannot read them:
          </p>
          <ul className="list-inside list-disc space-y-1 text-[15px] leading-relaxed text-ink-soft">
            <li>recently used tools, favorites and theme;</li>
            <li>invoice, quotation and receipt drafts, and the business details you choose to save;</li>
            <li>AI API keys, for the current tab by default, or on this device if you tick &quot;Remember&quot;.</li>
          </ul>
          <p className="text-[16px] leading-[1.75] text-ink-soft">Clearing this site&apos;s data in your browser settings removes all of it.</p>
        </section>

        <section id="ai-tools" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">AI features and your API key</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            AI is optional and works across the site (see <Link href="/ai-tools" className="font-semibold text-violet underline">AI tools</Link>). It is the one case where content leaves your device, because a language model has to read it. This is exactly what happens:
          </p>
          <ul className="list-inside list-disc space-y-1.5 text-[15px] leading-relaxed text-ink-soft">
            <li>
              <strong className="text-ink">You connect your own key once</strong> in AI settings, for Anthropic Claude, OpenAI, Google Gemini, DeepSeek, OpenRouter or an OpenAI-compatible endpoint (including a local Ollama or LM Studio server). KissThePDF has no account system, backend or database, and never sees or stores the key.
            </li>
            <li>
              <strong className="text-ink">The key stays in your browser.</strong> By default it is kept in this tab&apos;s memory and session storage and is erased when the tab closes. If you tick &quot;Remember keys on this device&quot; it is saved in local storage until you click &quot;Forget all keys&quot;.
            </li>
            <li>
              <strong className="text-ink">Only what an AI action needs is sent, and only when you click it:</strong> for example the PDF in Chat with PDF, the SQL in SQL Formatter, a bounded sample of CSV rows, or the description you type. The panel shows roughly how many tokens will be sent first. Nothing is sent in the background.
            </li>
            <li>
              <strong className="text-ink">It goes straight from your browser to the provider you chose</strong>, signed with your key. It does not pass through a KissThePDF server, and the site does not save prompts, answers or conversations.
            </li>
            <li>
              <strong className="text-ink">The provider&apos;s terms apply.</strong> It bills your key and handles what you send under its own privacy policy (for example, Google may use content sent on the Gemini free tier to improve its products, and DeepSeek stores data in China). You can revoke the key at any time in the provider&apos;s dashboard.
            </li>
            <li>
              <strong className="text-ink">Some tools never offer AI:</strong> password, passphrase, key, TOTP, hash, JWT and encryption tools handle secrets that must not reach any third party.
            </li>
          </ul>
          <p className="text-[16px] leading-[1.75] text-ink-soft">Without a key, nothing changes: every tool works fully and makes no network request for your data.</p>
        </section>

        <section id="p2p-transfer" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Sending a file to another device</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            <Link href="/p2p-file-transfer" className="font-semibold text-violet underline">P2P File Transfer</Link> is the one tool built to send a file off your device, and only to the other browser you share the link with. The file travels directly between the two browsers over WebRTC, and every piece is encrypted with AES-256-GCM using a key that exists only in the link after the #, which browsers never send to any server. To find each other, the two browsers exchange encrypted connection details through a few public Nostr relays that KissThePDF doesn&apos;t run: a relay can see that two IP addresses are connecting, never the file, its name or the key. Each browser also asks Google&apos;s public STUN server for its own public address, and the two devices see each other&apos;s IP address. There is no TURN server, so the file is never routed through anyone; if a direct connection isn&apos;t possible, the transfer fails. Nothing is stored online, and both tabs must stay open until it finishes. The QR / codes option connects without the relays.
          </p>
        </section>

        <section id="zero-uploads" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Verify it yourself</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">The claims on this page are checkable:</p>
          <ul className="list-inside list-disc space-y-1 text-[15px] leading-relaxed text-ink-soft">
            <li>Watch the browser&apos;s Network tab while a tool processes a file: no request contains it.</li>
            <li>Load a tool, switch to airplane mode, and run it: it still works.</li>
            <li>
              Read the code: KissThePDF is open source under the MIT licence{" "}
              <a href={siteConfig.contact.github} className="font-semibold text-violet underline">on GitHub</a>, so you can see exactly what each tool does with a file.
            </li>
          </ul>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            The full steps, for this site or any other PDF tool, are in{" "}
            <Link href="/check-if-pdf-tool-uploads-files" className="font-semibold text-violet underline">how to check whether a PDF tool uploads your file</Link>.
          </p>
        </section>

        <section id="third-parties" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Hosting and third parties</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            The site&apos;s pages, scripts, WebAssembly engines and the font library are served over HTTPS by a static hosting provider; they deliver code and assets, not your files. The fonts are self-hosted rather than loaded from a third-party font CDN. Two downloads come from elsewhere: the OCR tool fetches its language model from a public CDN the first time you run it (the model, never your pages), and the optional AI features talk directly to the provider you pick. One embed is opt-in: if you paste a YouTube link into the <Link href="/video-player" className="font-semibold text-ink underline underline-offset-2">Video Player</Link> and agree, YouTube&apos;s own player loads from youtube-nocookie.com (its privacy-enhanced mode), and YouTube receives your IP address and what you watch under its privacy policy. Videos on your device never involve YouTube.
          </p>
        </section>

        <section id="cookies-analytics" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Cookies and analytics</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            The site uses <strong className="text-ink">Google Analytics</strong> to count visits. It sets Google Analytics cookies (named <code>_ga</code> and{" "}
            <code>_ga_…</code>) in your browser so that repeat visits can be counted, and Google receives the page address, an approximate location derived from your
            IP address, and your device and browser type. It does not receive your files, the text you type or the results you make, because those never leave the
            page. Google processes this data under its own privacy policy.
          </p>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            KissThePDF sets no advertising cookies and has no ads. You can block or delete the analytics cookies in your browser settings, or use a content blocker;
            every tool keeps working without them.
          </p>
        </section>

        <section id="no-accounts" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">No accounts, no file tracking</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            KissThePDF needs no registration, sign-up or password. No script reads the contents of your files, and there is no user database.
          </p>
        </section>

        <section id="who-runs-it" className="kp-card scroll-mt-24 space-y-4 p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Who runs KissThePDF</h2>
          <p className="text-[16px] leading-[1.75] text-ink-soft">
            KissThePDF is run by {siteConfig.author.name}, {siteConfig.author.locality}, {siteConfig.author.country} (see{" "}
            <Link href="/about" className="font-semibold text-violet underline">About</Link>). For any privacy question or request, email{" "}
            <a href={`mailto:${siteConfig.contact.email}`} className="font-semibold text-violet underline">{siteConfig.contact.email}</a>. The{" "}
            <Link href="/terms" className="font-semibold text-violet underline">terms of use</Link> cover the rest.
          </p>
        </section>

        <PageCta />
      </div>

      <PageToc headings={headings} />
    </div>
  );
}
