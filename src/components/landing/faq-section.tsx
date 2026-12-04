"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";
import { jsonLd as serializeJsonLd } from "@/lib/json-ld";

const FAQ_ITEMS = [
  {
    question: "Is KissThePDF free?",
    answer: "Yes. Every tool is free: PDF tools, invoice and receipt makers, fonts, developer and data tools, calculators and converters. There is no subscription, no paywall, no watermark and no daily limit.",
  },
  {
    question: "Do I need to create an account?",
    answer: "No. There is no sign-up or login. Open a tool and start working. Recent tools, favorites and saved business details are kept only in your own browser.",
  },
  {
    question: "Are my files uploaded?",
    answer: "No. Every tool processes files and text in your browser, and nothing is uploaded to a KissThePDF server. Optional AI features are the one exception by design: when you click one, it sends what that action needs from your browser straight to the AI provider you choose, using your own API key.",
  },
  {
    question: "What can I do besides PDFs?",
    answer: "Plenty. Make GST invoices, quotations and receipts as PDFs, download free fonts and find free alternatives to paid ones, format JSON and test regex, clean CSV files, encrypt files, remove photo location data, and use calculators, unit converters, QR codes and timers.",
  },
  {
    question: "Can I make a GST invoice here?",
    answer: "Yes. The GST invoice generator builds a tax invoice with GSTIN, HSN or SAC codes and CGST, SGST or IGST, and downloads it as a PDF made in your browser. Confirm rates and rules for your business with the GST portal or your accountant.",
  },
  {
    question: "Are the fonts free for commercial use?",
    answer: "The fonts in the library are published under open licences, mostly the SIL Open Font License and a few under Apache 2.0, which allow commercial use in designs, websites and documents. Each font page shows its licence.",
  },
  {
    question: "Does KissThePDF work on mobile?",
    answer: "Yes. It works in modern mobile browsers on Android and iPhone. Very large PDFs and heavy batch jobs run best on a computer with more memory.",
  },
  {
    question: "Can I use it offline?",
    answer: "Once a tool's page has loaded, many tools keep working without a connection because the work happens on your device. Full offline support is not guaranteed for every tool.",
  },
  {
    question: "Is there a file-size limit?",
    answer: "There is no server-side limit because nothing is uploaded. The practical limit is your device's memory; most phones and computers handle everyday PDFs, photos and CSV files easily.",
  },
  {
    question: "Do you track what I do?",
    answer: "The site uses Google Analytics to count page visits. It never sees your files, the text you type or the results you download, because those never leave your browser.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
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
            <span className="kp-eyebrow mb-5">{"Questions"}</span>
            <h2 className="kp-heading text-ink">
              {"Straight"} <span className="kp-highlight">{"answers."}</span>
            </h2>
            <p className="mt-4 max-w-sm leading-relaxed text-ink-soft">
              {"Still curious? Each tool page explains how it works, and the contact page reaches a real person."}
            </p>
            <div className="mt-6 flex flex-wrap gap-4 text-sm font-semibold">
              <Link href={"/guides"} className="kp-btn-secondary !px-4 !py-2 text-sm">{"How-to guides"}</Link>
            </div>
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
