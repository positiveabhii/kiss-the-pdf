import Image from "next/image";
import Link from "@/i18n/link";
import { ArrowRight, Coffee, GitPullRequest, Mail } from "lucide-react";
import { siteConfig } from "@/config/site";
import { CONTRIBUTORS, REPO_LINKS, SNAPSHOT_DATE, displayName } from "@/components/home/repo-snapshot";
import { Wordmark } from "./landing-header";
import { msg } from "@/i18n/msg";
import { getT } from "@/i18n/server";
import { rich } from "@/i18n/rich";
import { LanguageMenu } from "@/components/i18n/language-menu";

type FooterLink = { href: string; label: string };

const COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: msg("Popular tools"),
    links: [
      { label: msg("Merge PDF"), href: "/merge-pdf" },
      { label: msg("Compress PDF"), href: "/compress-pdf" },
      { label: msg("Compress to 100 KB"), href: "/compress-pdf-to-100kb" },
      // Use-case hub (see src/content/use-cases).
      { label: msg("Govt exam & ID PDF tools"), href: "/government-exam-pdf-tools" },
      { label: msg("Split PDF"), href: "/split-pdf" },
      { label: msg("Edit PDF"), href: "/edit-pdf" },
      { label: msg("Sign PDF"), href: "/draw-signature" },
      { label: msg("PDF to JPG"), href: "/pdf-to-jpg" },
      { label: msg("JPG to PDF"), href: "/jpg-to-pdf" },
    ],
  },
  {
    title: msg("Beyond PDF"),
    links: [
      { label: msg("GST Invoice Generator"), href: "/gst-invoice-generator" },
      { label: msg("Excel & Sheets Templates"), href: "/templates" },
      { label: msg("All Free Assets"), href: "/assets" },
      { label: msg("Free Fonts"), href: "/free-fonts" },
      { label: msg("JSON Formatter"), href: "/json-formatter" },
      { label: msg("QR Code Generator"), href: "/qr-code-generator" },
      { label: msg("EMI Calculator"), href: "/emi-calculator" },
      { label: msg("Encrypt File"), href: "/encrypt-file" },
      { label: msg("Claude Prompts"), href: "/claude-prompts" },
      { label: msg("All tools"), href: "/tools" },
    ],
  },
  {
    title: msg("About"),
    links: [
      { label: msg("About KissThePDF"), href: "/about" },
      { label: msg("How it works"), href: "/#how-it-works" },
      { label: msg("Check a tool doesn't upload"), href: "/check-if-pdf-tool-uploads-files" },
      { label: msg("Open source (MIT)"), href: "/open-source" },
      { label: msg("Use the tools offline"), href: "/offline-pdf-tools" },
      { label: msg("AI tools (your own key)"), href: "/ai-tools" },
      { label: msg("MCP server for AI apps"), href: "/mcp" },
      { label: msg("Contact"), href: "/contact" },
    ],
  },
  {
    title: msg("Policies"),
    links: [
      { label: msg("Privacy"), href: "/privacy" },
      { label: msg("Security"), href: "/security" },
      { label: msg("Terms of use"), href: "/terms" },
      { label: msg("Are online PDF tools safe?"), href: "/are-online-pdf-tools-safe" },
    ],
  },
  {
    title: msg("Elsewhere"),
    links: [
      { label: msg("Email"), href: `mailto:${siteConfig.contact.email}` },
      { label: msg("LinkedIn"), href: siteConfig.contact.linkedin },
      { label: msg("Instagram"), href: siteConfig.contact.instagram },
      { label: msg("GitHub (MIT licence)"), href: siteConfig.contact.github },
      { label: msg("Buy me a coffee"), href: siteConfig.contact.buyMeACoffee },
    ],
  },
];

export async function LandingFooter() {
  const t = await getT();
  return (
    <footer className="relative overflow-hidden border-t-2 border-ink bg-ink text-white">
      <div className="kp-dot-grid-light pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
      <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-[1fr_2.4fr]">
          <div className="max-w-xs">
            <Link href={"/"} aria-label={t("KissThePDF home")}>
              <Wordmark dark />
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-white/65">{t("Free, open-source PDF, business, design, developer and everyday tools that run entirely in your browser. No uploads, no accounts, no watermarks.")}</p>
            <a href={`mailto:${siteConfig.contact.email}`} className="kp-btn-butter mt-6 !px-4 !py-2 text-sm">
              <Mail size={15} /> {siteConfig.contact.email}
            </a>
            <a
              href={siteConfig.contact.buyMeACoffee}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex w-fit items-center gap-2 text-sm font-semibold text-white/75 underline decoration-butter decoration-2 underline-offset-4 transition-colors hover:text-white"
            >
              <Coffee size={15} aria-hidden="true" /> {t("Buy me a coffee")}
            </a>
            <a
              href={siteConfig.contact.github}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex w-fit items-center gap-2 text-sm font-semibold text-white/75 underline decoration-butter decoration-2 underline-offset-4 transition-colors hover:text-white"
            >
              <GitPullRequest size={15} aria-hidden="true" /> {t("Open source on GitHub: contributions welcome")}
            </a>
            <div className="mt-5 flex items-center gap-3">
              <span className="text-sm font-semibold text-white/75">{t("Language")}</span>
              <LanguageMenu align="left" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <p className="mb-4 font-display text-xs font-bold uppercase tracking-[0.12em] text-butter">{t(col.title)}</p>
                <ul className="space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.href}>
                      {link.href.startsWith("http") || link.href.startsWith("mailto:") ? (
                        <a href={link.href} target="_blank" rel="noopener noreferrer" className="text-sm text-white/75 transition-colors hover:text-white">
                          {t(link.label)}
                        </a>
                      ) : (
                        <Link href={link.href} className="text-sm text-white/75 transition-colors hover:text-white">
                          {t(link.label)}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Everyone who has shipped code, from the GitHub snapshot (src/content/contributors.json). */}
        <div className="mt-14 flex flex-col gap-4 rounded-2xl border-2 border-white/20 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex min-w-0 items-center gap-4">
            <ul className="flex shrink-0 -space-x-2">
              {CONTRIBUTORS.map((c) => (
                <li key={c.login}>
                  <a href={c.profile} target="_blank" rel="noopener noreferrer" title={t("{name} (@{login}): {count} commits", { name: displayName(c), login: c.login, count: c.contributions })}>
                    <Image src={c.avatar} alt={displayName(c)} width={36} height={36} unoptimized className="h-9 w-9 rounded-full border-2 border-ink bg-white ring-2 ring-white/80" />
                  </a>
                </li>
              ))}
            </ul>
            <p className="text-sm leading-snug text-white/75">
              <span className="font-semibold text-white">{t("Built in the open by {count} contributors.", { count: CONTRIBUTORS.length })}</span>{" "}
              {t("You could be next. (Updated {date}.)", { date: SNAPSHOT_DATE })}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <a href={REPO_LINKS.goodFirstIssues} target="_blank" rel="noopener noreferrer" className="kp-btn-butter !px-3.5 !py-1.5 text-sm">
              {t("Good first issues")} <ArrowRight size={14} aria-hidden="true" />
            </a>
            <Link href={"/#open-source"} className="inline-flex items-center gap-1.5 rounded-xl border-2 border-white/40 px-3.5 py-1.5 text-sm font-bold text-white hover:border-white">
              {t("All contributors")}
            </Link>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t-2 border-white/15 pt-8 text-sm text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            {rich(t("© 2026 KissThePDF · Code under the <a>MIT licence</a>"), {
              a: (c) => (
                <a href={REPO_LINKS.licence} target="_blank" rel="noopener noreferrer" className="underline decoration-white/30 underline-offset-4 hover:text-white">
                  {c}
                </a>
              ),
            })}
          </p>
          <p>
            {rich(
              t("Made by <a>{author}</a> in {place}, for people who would rather not upload their documents.", {
                author: siteConfig.author.name,
                place: `${siteConfig.author.locality}, ${siteConfig.author.country}`,
              }),
              {
                a: (c) => (
                  <Link href="/about" className="font-semibold text-white/80 underline decoration-butter decoration-2 underline-offset-4 hover:text-white">
                    {c}
                  </Link>
                ),
              },
            )}
          </p>
        </div>
      </div>
    </footer>
  );
}
