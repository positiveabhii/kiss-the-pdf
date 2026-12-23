"use client";

import { useState } from "react";
import Link from "@/i18n/link";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";
import { jsonLd as serializeJsonLd } from "@/lib/json-ld";
import { siteConfig } from "@/config/site";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";

const { author } = siteConfig;

const BASE_FAQ = [
  {
    question: msg("Is KissThePDF free?"),
    answer: msg("Yes. Every tool is free: PDF tools, invoice and receipt makers, fonts, developer and data tools, calculators and converters. There is no subscription, no paywall, no watermark and no daily limit."),
  },
  {
    question: msg("Do I need to create an account?"),
    answer: msg("No. There is no sign-up or login. Open a tool and start working. Recent tools, favorites and saved business details are kept only in your own browser."),
  },
  {
    question: msg("Are my files uploaded?"),
    answer: msg("No. Every tool processes files and text in your browser, and nothing is uploaded to a KissThePDF server. Optional AI features are the one exception by design: when you click one, it sends what that action needs from your browser straight to the AI provider you choose, using your own API key."),
  },
  {
    question: msg("Is KissThePDF open source?"),
    answer: msg("Yes. The whole site is open source under the MIT licence on GitHub, so you can read how each tool handles your file, run it yourself or contribute. Issues labelled \"good first issue\" are a good place to start, and new tool ideas are welcome."),
  },
  {
    question: msg("What can I do besides PDFs?"),
    answer: msg("Plenty. Make GST invoices, quotations and receipts as PDFs, download free fonts and find free alternatives to paid ones, format JSON and test regex, clean CSV files, encrypt files, remove photo location data, and use calculators, unit converters, QR codes and timers."),
  },
  {
    question: msg("Can I make a GST invoice here?"),
    answer: msg("Yes. The GST invoice generator builds a tax invoice with GSTIN, HSN or SAC codes and CGST, SGST or IGST, and downloads it as a PDF made in your browser. Confirm rates and rules for your business with the GST portal or your accountant."),
  },
  {
    question: msg("Are the fonts free for commercial use?"),
    answer: msg("The fonts in the library are published under open licences, mostly the SIL Open Font License and a few under Apache 2.0, which allow commercial use in designs, websites and documents. Each font page shows its licence."),
  },
  {
    question: msg("Does KissThePDF work on mobile?"),
    answer: msg("Yes. It works in modern mobile browsers on Android and iPhone. Very large PDFs and heavy batch jobs run best on a computer with more memory."),
  },
  {
    question: msg("Can I use it offline?"),
    answer: msg("Yes, for most tools. A tool page you have opened keeps working without a connection, because the work happens on your device. To prepare, open All tools and choose \"Make all tools available offline\". AI actions, P2P File Transfer and the first OCR run in each language need a connection. The Offline PDF tools page has the steps."),
  },
  {
    question: msg("Do you track what I do?"),
    answer: msg("The site uses Google Analytics, which sets cookies to count page visits (which pages are opened, from which country and device). It never sees your files, the text you type or the results you download, because those never leave your browser."),
  },
  {
    question: msg("Who makes KissThePDF?"),
    answer: msg("{name}, a developer in {place}, started KissThePDF and maintains it, with fixes and features from open-source contributors on GitHub. The About page explains how the tools are built and tested, and the contact page reaches him directly."),
  },
];

/** `fileSizeAnswer` comes from the server (src/lib/site-facts.ts) so the limit stated here matches the tools. */
export function FaqSection({ fileSizeAnswer }: { fileSizeAnswer: string }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const t = useT();
  const place = `${author.locality}, ${author.country}`;
  const FAQ_ITEMS = [...BASE_FAQ.slice(0, 9), { question: msg("Is there a file-size limit?"), answer: fileSizeAnswer }, ...BASE_FAQ.slice(9)].map((f) => ({
    question: t(f.question),
    answer: t(f.answer, { name: author.name, place }),
  }));
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };

  return (
    <section id="faq" className="relative scroll-mt-24 border-b-2 border-ink bg-sky-soft py-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <Reveal>
          <div className="lg:sticky lg:top-28">
            <span className="kp-eyebrow mb-5">{t("Questions")}</span>
            <h2 className="kp-heading text-ink">
              {rich(t("Free PDF tools, <h>straight answers.</h>"), { h: (c) => <span className="kp-highlight">{c}</span> })}
            </h2>
            <p className="mt-4 max-w-sm leading-relaxed text-ink-soft">
              {t("Privacy, limits, accounts and who is behind it. Each tool page also explains how that tool works, and the contact page reaches a real person.")}
            </p>
            <div className="mt-6 flex flex-wrap gap-3 text-sm font-semibold">
              <Link href={"/about"} className="kp-btn-secondary !px-4 !py-2 text-sm">{t("About the maker")}</Link>
              <Link href={"/privacy"} className="kp-btn-secondary !px-4 !py-2 text-sm">{t("Privacy model")}</Link>
            </div>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-ink-soft">
              {rich(t("Started and maintained by <a>{name}</a>, a developer in {place}, and <g>open to contributors</g>.", { name: author.name, place }), {
                a: (c) => (
                  <Link href="/about" className="font-bold text-ink underline decoration-violet/50 decoration-2 underline-offset-[3px] hover:decoration-violet">
                    {c}
                  </Link>
                ),
                g: (c) => (
                  <a href={siteConfig.contact.github} target="_blank" rel="noopener noreferrer" className="font-bold text-ink underline decoration-violet/50 decoration-2 underline-offset-[3px] hover:decoration-violet">
                    {c}
                  </a>
                ),
              })}
            </p>
          </div>
        </Reveal>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <div key={item.question} className="kp-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-6 px-5 py-4 text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-lilac"
                >
                  <span className="font-display text-[17px] font-bold text-ink">{item.question}</span>
                  <Plus
                    className={cn(
                      "h-5 w-5 shrink-0 text-ink transition-transform duration-300 ease-out motion-reduce:transition-none",
                      isOpen && "rotate-45 text-violet"
                    )}
                    aria-hidden="true"
                  />
                </button>
                <div
                  className={cn(
                    "grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none",
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  )}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-2xl px-5 pb-5 leading-relaxed text-ink-soft">{item.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
