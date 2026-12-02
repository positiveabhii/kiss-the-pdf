import Link from "next/link";
import { ArrowRight, Landmark } from "lucide-react";
import { casePath, casesIn, type UseCaseLocale } from "@/content/use-cases";

const COPY: Record<UseCaseLocale, { title: string; text: string; cta: string }> = {
  en: {
    title: "Exam forms & ID documents",
    text: "Tools already set to official upload rules: NEET, JEE Main, CUET, GATE, IBPS, RRB, RPSC, scholarships, driving licence, masked Aadhaar. Each quotes the official spec and when it was last checked.",
    cta: "See all {count} pages",
  },
  hi: {
    title: "परीक्षा फ़ॉर्म और पहचान-पत्र",
    text: "आधिकारिक अपलोड नियमों के अनुसार पहले से सेट टूल: परीक्षा फ़ॉर्म, स्कॉलरशिप, ड्राइविंग लाइसेंस, मास्क्ड आधार। हर पेज पर आधिकारिक शर्त और उसकी अंतिम जाँच की तारीख़।",
    cta: "सभी {count} पेज देखें",
  },
};

/** Home page link to the use-case hub (English and Hindi homes only). */
export function GovtExamCallout({ locale }: { locale: UseCaseLocale }) {
  const copy = COPY[locale];
  const count = casesIn(locale).length;
  if (count === 0) return null;
  return (
    <section className="px-4 pb-4 sm:px-8">
      <Link
        href={casePath(locale)}
        className="kp-card kp-card-hover group flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:gap-5"
      >
        <span className="kp-tile h-12 w-12 shrink-0 bg-butter" aria-hidden="true">
          <Landmark size={22} strokeWidth={2.2} />
        </span>
        <span className="min-w-0 flex-1 space-y-1">
          <span className="block font-display text-lg font-extrabold tracking-tight text-ink">{copy.title}</span>
          <span className="block text-sm leading-relaxed text-ink-soft">{copy.text}</span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[12px] font-bold uppercase tracking-wider text-ink group-hover:text-violet">
          {copy.cta.replace("{count}", String(count))} <ArrowRight size={14} aria-hidden="true" />
        </span>
      </Link>
    </section>
  );
}
