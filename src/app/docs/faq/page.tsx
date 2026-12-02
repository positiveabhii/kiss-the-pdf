import type { Metadata } from "next";
import { HelpCircle } from "lucide-react";
import { DocsToc } from "@/components/docs/docs-toc";
import { DocsCTA } from "@/components/docs/docs-cta";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/seo";
import { PAGE_SEO } from "@/config/seo/pages";
import { DOCS_SUFFIX } from "@/config/seo/pages";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";

export const metadata: Metadata = pageMetadata({ ...PAGE_SEO["docs/faq"], path: "/docs/faq", titleSuffix: DOCS_SUFFIX });

const headings = [
  { id: "is-it-free", text: "Is KissThePDF free?", level: 2 },
  { id: "are-files-uploaded", text: "Are my PDFs uploaded to a server?", level: 2 },
  { id: "account-required", text: "Do I need an account to use KissThePDF?", level: 2 },
  { id: "supported-browsers", text: "Which browsers are supported?", level: 2 },
  { id: "offline-usage", text: "Can I use KissThePDF offline?", level: 2 },
  { id: "is-it-free", text: "Is KissThePDF free to use?", level: 2 },
  { id: "contact", text: "How do I report a bug or request a tool?", level: 2 },
];

export default function FAQDocPage() {
  const faqs = [
    {
      id: "is-it-free",
      question: "Is KissThePDF free?",
      answer:
        "Yes, 100% free! There are no subscription tiers, hidden fees, premium paywalls, or daily file processing limits. Every tool is freely accessible to everyone.",
    },
    {
      id: "are-files-uploaded",
      question: "Are my PDFs uploaded to a server?",
      answer:
        "No. KissThePDF processes documents 100% locally inside your web browser via JavaScript and WebAssembly. Your files never leave your device.",
    },
    {
      id: "account-required",
      question: "Do I need an account to use KissThePDF?",
      answer:
        "No. There is no user registration, sign-up form, or login required. Simply navigate to any tool and process your documents immediately.",
    },
    {
      id: "supported-browsers",
      question: "Which browsers are supported?",
      answer:
        "All modern web browsers supporting WebAssembly and HTML5 File API are supported, including Google Chrome, Mozilla Firefox, Apple Safari, Microsoft Edge, Brave, and Opera on Desktop, Tablet, and Mobile devices.",
    },
    {
      id: "offline-usage",
      question: "Can I use KissThePDF offline?",
      answer:
        "Yes! Because all PDF processing libraries are downloaded with the application bundle, once the page is loaded (or cached), you can disconnect from the internet or use Airplane Mode to process your files completely offline.",
    },
    {
      id: "is-it-free",
      question: "Is KissThePDF free to use?",
      answer:
        "Yes. Every tool is free, with no account, no watermark and no paid tier. KissThePDF is not open source, but you can confirm for yourself that files stay on your device by watching the browser's Network tab while a tool runs.",
    },
    {
      id: "contact",
      question: "How do I report a bug or request a tool?",
      answer: `Email ${siteConfig.contact.email} or use the links on the Contact page. Describe what happened and which tool you used.`,
    },
  ];

  const jsonLdFaq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };

  return (
    <div className="flex gap-10">
      <BreadcrumbJsonLd trail={[{ name: "Documentation", path: "/docs" }, { name: "FAQ", path: "/docs/faq" }]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdFaq) }} />
      <div className="flex-1 min-w-0 space-y-8">
        <div>
          <h1 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-5xl">
            Frequently Asked Questions
          </h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-ink-soft">
            Find answers to common questions about KissThePDF features, privacy guarantees, supported browsers, and how to get in touch.
          </p>
        </div>

        {/* FAQ Items */}
        <div className="space-y-6">
          {faqs.map((faq) => (
            <section key={faq.id} id={faq.id} className="kp-card scroll-mt-24 space-y-3 p-5 sm:p-7">
              <h2 className="flex items-center gap-2 font-display text-lg font-extrabold tracking-tight text-ink">
                <HelpCircle size={16} className="text-violet shrink-0" />
                <span>{faq.question}</span>
              </h2>
              <p className="pl-6 text-[15px] leading-[1.7] text-ink-soft">
                {faq.answer}
              </p>
            </section>
          ))}
        </div>

        <DocsCTA />
      </div>

      <DocsToc headings={headings} />
    </div>
  );
}
