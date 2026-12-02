import Link from "next/link";
import { Coffee, Mail } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Wordmark } from "./landing-header";
import { EN, type I18n } from "@/i18n/core";
import type { MessageKey } from "@/i18n/messages/en";

/**
 * `label` is literal text (tool and brand names); `key` is a translated
 * message. A tool link with a translation shows the tool's localized name.
 */
type FooterLink = { href: string; label?: string; key?: MessageKey; vars?: Record<string, string>; locales?: string[] };

const alternative = (name: string, slug: string): FooterLink => ({ key: "footer.alternative", vars: { name }, href: `/${slug}-alternative` });

const COLUMNS: { title: MessageKey; links: FooterLink[] }[] = [
  {
    title: "footer.colPopular",
    links: [
      { label: "Merge PDF", href: "/merge-pdf" },
      { label: "Compress PDF", href: "/compress-pdf" },
      { label: "Compress to 100 KB", href: "/compress-pdf-to-100kb" },
      // Use-case hub; it also has a Hindi version (see src/content/use-cases).
      { key: "footer.govtExamTools", href: "/government-exam-pdf-tools", locales: ["hi"] },
      { label: "Split PDF", href: "/split-pdf" },
      { label: "Edit PDF", href: "/edit-pdf" },
      { label: "Sign PDF", href: "/draw-signature" },
      { label: "PDF to JPG", href: "/pdf-to-jpg" },
      { label: "JPG to PDF", href: "/jpg-to-pdf" },
    ],
  },
  {
    title: "footer.colMore",
    links: [
      { label: "GST Invoice Generator", href: "/gst-invoice-generator" },
      { label: "Free Fonts", href: "/free-fonts" },
      { label: "JSON Formatter", href: "/json-formatter" },
      { label: "QR Code Generator", href: "/qr-code-generator" },
      { label: "EMI Calculator", href: "/emi-calculator" },
      { label: "Encrypt File", href: "/encrypt-file" },
      { key: "common.allTools", href: "/tools" },
    ],
  },
  {
    title: "footer.colLearn",
    links: [
      { key: "common.blog", href: "/blog" },
      { key: "footer.guides", href: "/guides" },
      { key: "footer.documentation", href: "/docs" },
      { key: "footer.faq", href: "/docs/faq" },
      { key: "footer.howItWorks", href: "/docs/how-it-works" },
    ],
  },
  {
    title: "footer.colCompare",
    links: [
      alternative("Adobe Acrobat", "adobe-acrobat"),
      alternative("Smallpdf", "smallpdf"),
      alternative("iLovePDF", "ilovepdf"),
      alternative("Sejda", "sejda"),
      alternative("PDF24", "pdf24"),
      alternative("Stirling-PDF", "stirling-pdf"),
    ],
  },
  {
    title: "footer.colProject",
    links: [
      { key: "common.contact", href: "/contact" },
      { key: "footer.email", href: `mailto:${siteConfig.contact.email}` },
      { label: "LinkedIn", href: siteConfig.contact.linkedin },
      { label: "Instagram", href: siteConfig.contact.instagram },
      { label: "GitHub", href: siteConfig.contact.github },
      { key: "common.coffee", href: siteConfig.contact.buyMeACoffee },
      { key: "footer.architecture", href: "/docs/architecture" },
      { key: "footer.privacy", href: "/docs/privacy" },
      { key: "footer.security", href: "/docs/security" },
    ],
  },
];

export function LandingFooter({ i18n = EN }: { i18n?: I18n }) {
  const { t, href } = i18n;
  const linkHref = (link: FooterLink) => (link.locales?.includes(i18n.locale) ? `/${i18n.locale}${link.href}` : href(link.href));
  const text = (link: FooterLink) => (link.key ? t(link.key, link.vars) : i18n.toolName(link.href.slice(1), link.label ?? ""));
  return (
    <footer className="relative overflow-hidden border-t-2 border-ink bg-ink text-white">
      <div className="kp-dot-grid-light pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
      <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-[1fr_2.4fr]">
          <div className="max-w-xs">
            <Link href={href("/")} aria-label={t("footer.home")}>
              <Wordmark dark />
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-white/65">{t("footer.tagline")}</p>
            <a href={`mailto:${siteConfig.contact.email}`} className="kp-btn-butter mt-6 !px-4 !py-2 text-sm">
              <Mail size={15} /> {siteConfig.contact.email}
            </a>
            <a
              href={siteConfig.contact.buyMeACoffee}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex w-fit items-center gap-2 text-sm font-semibold text-white/75 underline decoration-butter decoration-2 underline-offset-4 transition-colors hover:text-white"
            >
              <Coffee size={15} aria-hidden="true" /> {t("common.coffee")}
            </a>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <h3 className="mb-4 font-display text-xs font-bold uppercase tracking-[0.12em] text-butter">{t(col.title)}</h3>
                <ul className="space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.href}>
                      {link.href.startsWith("http") || link.href.startsWith("mailto:") ? (
                        <a href={link.href} target="_blank" rel="noopener noreferrer" className="text-sm text-white/75 transition-colors hover:text-white">
                          {text(link)}
                        </a>
                      ) : (
                        <Link href={linkHref(link)} className="text-sm text-white/75 transition-colors hover:text-white">
                          {text(link)}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t-2 border-white/15 pt-8 text-sm text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>{t("footer.rights")}</p>
          <p>{t("footer.made")}</p>
        </div>
      </div>
    </footer>
  );
}
