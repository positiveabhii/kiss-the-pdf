"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";
import { useI18n } from "@/i18n/client";
import { jsonLd as serializeJsonLd } from "@/lib/json-ld";
import type { MessageKey } from "@/i18n/messages/en";

/** Questions and answers are the messages `faq.q1`…`faq.q10` and `faq.a1`…`faq.a10`. */
const FAQ_COUNT = 10;

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const { t, href } = useI18n();
  const FAQ_ITEMS = Array.from({ length: FAQ_COUNT }, (_, i) => ({
    question: t(`faq.q${i + 1}` as MessageKey),
    answer: t(`faq.a${i + 1}` as MessageKey),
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
            <span className="kp-eyebrow mb-5">{t("faq.eyebrow")}</span>
            <h2 className="kp-heading text-ink">
              {t("faq.heading")} <span className="kp-highlight">{t("faq.headingAccent")}</span>
            </h2>
            <p className="mt-4 max-w-sm leading-relaxed text-ink-soft">
              {t("faq.lead")}
            </p>
            <div className="mt-6 flex flex-wrap gap-4 text-sm font-semibold">
              <Link href={href("/docs/faq")} className="kp-btn-secondary !px-4 !py-2 text-sm">{t("faq.full")}</Link>
              <Link href={href("/blog")} className="kp-btn-secondary !px-4 !py-2 text-sm">{t("faq.blog")}</Link>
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
