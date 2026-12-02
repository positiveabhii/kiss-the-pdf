import { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { Check, X } from "lucide-react";
import Link from "next/link";
import { baseOpenGraph } from "@/lib/og";

export const metadata: Metadata = {
  title: "Free Sejda PDF Alternative (Local & Private)",
  description: "Looking for a free Sejda PDF alternative? KissThePDF processes PDFs locally in your browser with no 3 tasks/hour limit and zero file uploads.",
  alternates: {
    canonical: `${siteConfig.url}/sejda-alternative`,
  },
  openGraph: {
    ...baseOpenGraph,
    title: `Free Sejda PDF Alternative (Local & Private) | ${siteConfig.name}`,
    description: "Looking for a free Sejda PDF alternative? KissThePDF processes PDFs locally in your browser with no 3 tasks/hour limit and zero file uploads.",
    url: `${siteConfig.url}/sejda-alternative`,
    siteName: siteConfig.name,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `Free Sejda PDF Alternative (Local & Private) | ${siteConfig.name}`,
    description: "Looking for a free Sejda PDF alternative? KissThePDF processes PDFs locally in your browser with no 3 tasks/hour limit and zero file uploads.",
  },
};

export default function CompetitorAlternativePage() {
  const jsonLdArticle = {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": "Free Sejda PDF Alternative (Local & Private)",
    "description": "Looking for a free Sejda PDF alternative? KissThePDF processes PDFs locally in your browser with no 3 tasks/hour limit and zero file uploads.",
  };

  const jsonLdFaq = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Why switch from Sejda PDF to KissThePDF?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Sejda enforces a 3 tasks per hour limit and 50MB file size caps on free users, while uploading documents to cloud servers. KissThePDF has unlimited usage and runs 100% locally in your browser without uploads."
      }
    },
    {
      "@type": "Question",
      "name": "Is KissThePDF really completely free?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. All 100+ PDF tools are free with no subscriptions or paywalls."
      }
    },
    {
      "@type": "Question",
      "name": "Are my files safer than on Sejda?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. While Sejda uploads files to remote servers, KissThePDF executes all processing inside your browser sandbox via WebAssembly. Your files never leave your computer."
      }
    }
  ]
};

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col space-y-14 px-4 py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdArticle) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdFaq) }}
      />
      
      {/* Header */}
      <div className="space-y-5 text-center">
        <span className="kp-eyebrow"><span className="h-2 w-2 rounded-full bg-mint ring-2 ring-ink" aria-hidden="true" /> Free · No sign-up · No upload</span>
        <h1 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-6xl">
          The Best Free Alternative to <span className="kp-highlight">Sejda PDF</span>
        </h1>
        <p className="mx-auto max-w-3xl text-lg leading-relaxed text-ink-soft">
          Tired of file size limits, daily usage caps, and uploading sensitive documents to third-party servers? 
          <strong> {siteConfig.name}</strong> is a free alternative that processes everything securely on your device.
        </p>
      </div>

      {/* Comparison Table */}
      <section className="kp-card overflow-x-auto">
        <div className="grid min-w-[560px] grid-cols-3 border-b-2 border-ink bg-butter p-4 font-display font-extrabold text-ink">
          <div>Feature</div>
          <div className="text-center">Sejda PDF</div>
          <div className="text-center">{siteConfig.name}</div>
        </div>
        
        <div className="grid min-w-[560px] grid-cols-3 items-center border-b-2 border-ink/10 p-4">
          <div className="font-display font-bold text-ink">Privacy & Security</div>
          <div className="flex items-center justify-center gap-2 text-center text-sm text-ink-soft"><span className="kp-tile h-6 w-6 shrink-0 bg-coral" aria-hidden="true"><X className="h-3.5 w-3.5" strokeWidth={3} /></span> Uploads to cloud server</div>
          <div className="flex items-center justify-center gap-2 text-center text-sm font-bold text-ink"><span className="kp-tile h-6 w-6 shrink-0 bg-mint" aria-hidden="true"><Check className="h-3.5 w-3.5" strokeWidth={3} /></span> 100% Local (Browser)</div>
        </div>
        
        <div className="grid min-w-[560px] grid-cols-3 items-center border-b-2 border-ink/10 p-4">
          <div className="font-display font-bold text-ink">Pricing</div>
          <div className="flex items-center justify-center gap-2 text-center text-sm text-ink-soft"><span className="kp-tile h-6 w-6 shrink-0 bg-coral" aria-hidden="true"><X className="h-3.5 w-3.5" strokeWidth={3} /></span> Freemium / $5+ monthly</div>
          <div className="flex items-center justify-center gap-2 text-center text-sm font-bold text-ink"><span className="kp-tile h-6 w-6 shrink-0 bg-mint" aria-hidden="true"><Check className="h-3.5 w-3.5" strokeWidth={3} /></span> 100% Free</div>
        </div>

        <div className="grid min-w-[560px] grid-cols-3 items-center border-b-2 border-ink/10 p-4">
          <div className="font-display font-bold text-ink">Usage Limits</div>
          <div className="flex items-center justify-center gap-2 text-center text-sm text-ink-soft"><span className="kp-tile h-6 w-6 shrink-0 bg-coral" aria-hidden="true"><X className="h-3.5 w-3.5" strokeWidth={3} /></span> 3 tasks/hour, 50MB limits</div>
          <div className="flex items-center justify-center gap-2 text-center text-sm font-bold text-ink"><span className="kp-tile h-6 w-6 shrink-0 bg-mint" aria-hidden="true"><Check className="h-3.5 w-3.5" strokeWidth={3} /></span> Unlimited Usage</div>
        </div>

        <div className="grid min-w-[560px] grid-cols-3 items-center p-4">
          <div className="font-display font-bold text-ink">Architecture</div>
          <div className="flex items-center justify-center gap-2 text-center text-sm text-ink-soft"><span className="kp-tile h-6 w-6 shrink-0 bg-coral" aria-hidden="true"><X className="h-3.5 w-3.5" strokeWidth={3} /></span> Closed source proprietary</div>
          <div className="flex items-center justify-center gap-2 text-center text-sm font-bold text-ink"><span className="kp-tile h-6 w-6 shrink-0 bg-mint" aria-hidden="true"><Check className="h-3.5 w-3.5" strokeWidth={3} /></span> Client-Side WebAssembly</div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="space-y-6">
        <h2 className="font-display text-3xl font-extrabold tracking-tight text-ink">Why choose {siteConfig.name} over Sejda PDF?</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="kp-card bg-sky-soft p-6">
            <h3 className="mb-2 font-display text-lg font-extrabold text-ink">1. Your Files Never Leave Your Device</h3>
            <p className="text-sm leading-relaxed text-ink-soft">
              Unlike cloud services that require uploading documents to remote web servers, {siteConfig.name} uses advanced client-side WebAssembly to process PDFs directly in your web browser. This ensures maximum privacy for sensitive legal, financial, and personal records.
            </p>
          </div>
          <div className="kp-card bg-mint-soft p-6">
            <h3 className="mb-2 font-display text-lg font-extrabold text-ink">2. No Usage Quotas or Paywalls</h3>
            <p className="text-sm leading-relaxed text-ink-soft">
              We do not limit how many files you can merge, compress, or edit per day. There are no hourly task quotas, premium subscriptions, or watermarks added to your exported files.
            </p>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="space-y-6">
        <h2 className="font-display text-3xl font-extrabold tracking-tight text-ink">Frequently Asked Questions</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="kp-card p-5">
            <h3 className="mb-2 font-display font-extrabold text-ink">Why switch from Sejda PDF to KissThePDF?</h3>
            <p className="text-sm leading-relaxed text-ink-soft">Sejda enforces a 3 tasks per hour limit and 50MB file size caps on free users, while uploading documents to cloud servers. KissThePDF has unlimited usage and runs 100% locally in your browser without uploads.</p>
          </div>
          <div className="kp-card p-5">
            <h3 className="mb-2 font-display font-extrabold text-ink">Is KissThePDF really completely free?</h3>
            <p className="text-sm leading-relaxed text-ink-soft">Yes. All 100+ PDF tools are free with no subscriptions or paywalls.</p>
          </div>
          <div className="kp-card p-5">
            <h3 className="mb-2 font-display font-extrabold text-ink">Are my files safer than on Sejda?</h3>
            <p className="text-sm leading-relaxed text-ink-soft">Yes. While Sejda uploads files to remote servers, KissThePDF executes all processing inside your browser sandbox via WebAssembly. Your files never leave your computer.</p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="kp-card relative space-y-6 overflow-hidden bg-violet p-8 text-center text-white sm:p-12">
        <div className="kp-dot-grid-light pointer-events-none absolute inset-0" aria-hidden="true" />
        <h2 className="relative font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Ready to make the switch?</h2>
        <p className="relative mx-auto max-w-2xl text-white/85">Try our suite of 100+ free PDF tools. No sign-up required, no installation, and completely free forever.</p>
        <Link href="/tools" className="kp-btn-butter relative">
          Explore All 100+ Free PDF Tools
        </Link>
      </section>
    </div>
  );
}
