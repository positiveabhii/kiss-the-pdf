import Link from "@/i18n/link";
import { FaInstagram, FaLinkedin } from "react-icons/fa";
import { ArrowRight, Coffee, Lock, Mail, MessageSquare } from "lucide-react";
import { siteConfig } from "@/config/site";
import { localizedMetadata } from "@/i18n/page-meta";
import { getT } from "@/i18n/server";
import { rich } from "@/i18n/rich";
import { msg } from "@/i18n/msg";
import { PAGE_SEO } from "@/config/seo/pages";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";
import { jsonLd as toJsonLd } from "@/lib/json-ld";
import { authorRef } from "@/lib/schema";

const title = msg("Contact the Maker of KissThePDF");

export function generateMetadata() {
  return localizedMetadata({ ...PAGE_SEO.contact, path: "/contact", absoluteTitle: true });
}

const { email, linkedin, instagram, buyMeACoffee } = siteConfig.contact;

const socials = [
  { label: "LinkedIn", handle: "in/abhijain03", href: linkedin, Icon: FaLinkedin },
  { label: "Instagram", handle: "@abhii__jainn", href: instagram, Icon: FaInstagram },
];

export default async function ContactPage() {
  const t = await getT();
  const policyLink = (href: string) =>
    function PolicyLink(c: React.ReactNode) {
      return (
        <Link href={href} className="font-semibold text-violet-deep underline decoration-2 decoration-violet/40 underline-offset-[3px] hover:decoration-violet">
          {c}
        </Link>
      );
    };
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: t(title),
    url: `${siteConfig.url}/contact`,
    // The full Person (location, profiles) is in the root layout's graph, under the Organization's founder.
    mainEntity: { ...authorRef(), email: `mailto:${email}` },
  };

  return (
    <div className="mx-auto max-w-4xl space-y-10 py-2 pb-10">
      <BreadcrumbJsonLd trail={[{ name: t("Contact"), path: "/contact" }]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(jsonLd) }} />

      <div className="space-y-5 border-b-2 border-ink pb-10 text-center sm:text-left">
        <div className="kp-eyebrow">
          <MessageSquare size={13} className="text-violet" aria-hidden="true" />
          <span>{t("Contact")}</span>
        </div>
        <h1 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-6xl">
          {rich(t("Get in <b>touch</b>"), { b: (c) => <span className="kp-highlight">{c}</span> })}
        </h1>
        <p className="max-w-2xl text-lg leading-relaxed text-ink-soft">
          {rich(
            t(
              "KissThePDF is built and maintained by <a>{name}</a> in {place}. Found a bug, want a tool that is missing, or spotted a security problem? Email is the fastest way to reach me.",
              { name: siteConfig.author.name, place: `${siteConfig.author.locality}, ${siteConfig.author.country}` },
            ),
            {
              a: (c) => (
                <Link href="/about" className="font-semibold text-ink underline decoration-violet/50 decoration-2 underline-offset-[3px] hover:decoration-violet">
                  {c}
                </Link>
              ),
            },
          )}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2 sm:justify-start">
          <a
            href={`mailto:${email}`}
            className="kp-btn-primary"
          >
            <Mail size={15} />
            <span>{email}</span>
          </a>
          <Link
            href="/tools"
            className="kp-btn-secondary"
          >
            <span>{t("Explore all tools")}</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {socials.map(({ label, handle, href, Icon }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="kp-card kp-card-hover group flex items-center gap-3 p-5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-lilac"
          >
            <span className="kp-tile h-11 w-11 shrink-0 bg-butter" aria-hidden="true">
              <Icon size={20} />
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-base font-extrabold text-ink">{label}</h2>
              <div className="truncate text-sm text-ink-soft">{handle}</div>
            </div>
          </a>
        ))}
      </div>

      <div className="kp-card flex flex-col gap-4 bg-butter p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="space-y-1.5">
          <h2 className="flex items-center gap-2.5 font-display text-xl font-extrabold tracking-tight text-ink">
            <span className="kp-tile h-8 w-8 bg-white" aria-hidden="true">
              <Coffee size={15} strokeWidth={2.4} />
            </span>
            {t("Support KissThePDF")}
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-ink-soft">
            {t("Every tool is free, with no ads and no account. If KissThePDF saved you some time, a coffee helps cover the hosting and keeps new tools coming.")}
          </p>
        </div>
        <a href={buyMeACoffee} target="_blank" rel="noopener noreferrer" className="kp-btn-ink shrink-0">
          <Coffee size={15} aria-hidden="true" />
          <span>{t("Buy me a coffee")}</span>
        </a>
      </div>

      <div className="kp-card space-y-3 bg-lilac-soft p-6 sm:p-8">
        <h2 className="flex items-center gap-2.5 font-display text-xl font-extrabold tracking-tight text-ink">
          <span className="kp-tile h-8 w-8 bg-lilac" aria-hidden="true">
            <Lock size={15} strokeWidth={2.4} />
          </span>
          {t("Before you send a file")}
        </h2>
        <p className="text-sm leading-relaxed text-ink-soft">
          {t(
            "The tools process PDFs in your browser and never upload them, so I cannot see your documents. If you report a bug, describe what happened and which tool you used. Only attach a PDF if it contains nothing private.",
          )}
        </p>
        <p className="text-sm leading-relaxed text-ink-soft">
          {rich(
            t("For security issues, please email the details privately instead of posting them publicly. See the <a>security policy</a> and <b>privacy model</b>."),
            { a: policyLink("/security"), b: policyLink("/privacy") },
          )}
        </p>
      </div>
    </div>
  );
}
