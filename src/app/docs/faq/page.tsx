import type { Metadata } from "next";
import { HelpCircle } from "lucide-react";
import { DocsToc } from "@/components/docs/docs-toc";
import { DocsCTA } from "@/components/docs/docs-cta";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/seo";
import { PAGE_SEO } from "@/config/seo/pages";
import { DOCS_SUFFIX } from "@/config/seo/pages";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";
import { jsonLd } from "@/lib/json-ld";

export const metadata: Metadata = pageMetadata({ ...PAGE_SEO["docs/faq"], path: "/docs/faq", titleSuffix: DOCS_SUFFIX });

export default function FAQDocPage() {
  const faqs = [
    {
      id: "is-it-free",
      question: "Is KissThePDF free?",
      answer:
        "Yes. Every tool is free, with no subscription, paywall, watermark or daily limit. That covers the PDF tools, the invoice and receipt makers, the font library, the developer and data tools, the calculators and the converters.",
    },
    {
      id: "are-files-uploaded",
      question: "Are my files uploaded to a server?",
      answer:
        "No. Files, pasted text and form values are processed in your browser with JavaScript and WebAssembly, and are not sent to a KissThePDF server. Optional AI features are the exception: when you click one, it sends what that action needs (for example the PDF in Chat with PDF, or the SQL you pasted) from your browser straight to the AI provider you choose, using your own API key. The AI tools page (/ai-tools) lists every AI feature.",
    },
    {
      id: "account-required",
      question: "Do I need an account?",
      answer:
        "No. There is no sign-up or login. Recent tools, favorites, invoice drafts and saved business details are stored only in your own browser.",
    },
    {
      id: "what-tools",
      question: "What can KissThePDF do besides PDFs?",
      answer:
        "Make GST invoices, quotations and receipts as PDFs; preview and download free fonts and find free alternatives to premium ones; generate colours, gradients and favicons; format JSON, test regex and decode JWTs; clean and convert CSV files; encrypt files and remove photo metadata; and run calculators, unit converters, date tools, QR codes and timers.",
    },
    {
      id: "fonts-licence",
      question: "Can I use the fonts commercially?",
      answer:
        "The fonts in the library are published under open licences, mostly the SIL Open Font License 1.1 and a few under Apache 2.0. Both allow commercial use in designs, logos, websites, apps and documents. Each font page shows its licence and includes the licence file in the download.",
    },
    {
      id: "invoices-gst",
      question: "Are the GST invoices valid?",
      answer:
        "The GST invoice generator includes the fields a tax invoice needs, such as GSTIN, HSN or SAC codes, place of supply and the CGST, SGST or IGST split, and checks the GSTIN format. It does not file returns or generate e-invoice IRNs, and tax rules change, so confirm rates and requirements with the GST portal or your accountant.",
    },
    {
      id: "supported-browsers",
      question: "Which browsers are supported?",
      answer:
        "Current versions of Chrome, Edge, Firefox, Safari, Brave and Opera on desktop and mobile. The tools need JavaScript and WebAssembly. Very large PDFs and batch jobs work best on a computer with more memory.",
    },
    {
      id: "offline-usage",
      question: "Can I use KissThePDF offline?",
      answer:
        "Once a tool's page has loaded, most tools keep working without a connection because they run on your device. A few need a first download, such as the OCR language model or a font file, and the AI tools always need to reach your provider.",
    },
    {
      id: "analytics",
      question: "Does the site track me?",
      answer:
        "The site uses Google Analytics to count page visits: which pages are opened, from which country and device. It never receives your files, the text you type or the results you make.",
    },
    {
      id: "open-source",
      question: "Is KissThePDF open source?",
      answer:
        "No. KissThePDF is closed source, but you don't need the code to check the privacy claim: open your browser's Network tab, or switch to airplane mode, while a tool runs and you will see that your file is not sent anywhere.",
    },
    {
      id: "contact",
      question: "How do I report a bug or request a tool?",
      answer: `Email ${siteConfig.contact.email} or use the links on the Contact page. Say which tool you used, what you expected and what happened.`,
    },
  ];
  const headings = faqs.map((f) => ({ id: f.id, text: f.question, level: 2 }));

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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(jsonLdFaq) }} />
      <div className="flex-1 min-w-0 space-y-8">
        <div>
          <h1 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-5xl">
            Frequently Asked Questions
          </h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-ink-soft">
            Answers to common questions about KissThePDF: what it costs, what it can do, how your files and data are handled, fonts and invoices, browsers and how to get in touch.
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
