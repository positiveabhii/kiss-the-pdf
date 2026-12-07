import Link from "next/link";
import { Coffee, GitPullRequest, Mail } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Wordmark } from "./landing-header";

type FooterLink = { href: string; label: string };

const COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: "Popular tools",
    links: [
      { label: "Merge PDF", href: "/merge-pdf" },
      { label: "Compress PDF", href: "/compress-pdf" },
      { label: "Compress to 100 KB", href: "/compress-pdf-to-100kb" },
      // Use-case hub (see src/content/use-cases).
      { label: "Govt exam & ID PDF tools", href: "/government-exam-pdf-tools" },
      { label: "Split PDF", href: "/split-pdf" },
      { label: "Edit PDF", href: "/edit-pdf" },
      { label: "Sign PDF", href: "/draw-signature" },
      { label: "PDF to JPG", href: "/pdf-to-jpg" },
      { label: "JPG to PDF", href: "/jpg-to-pdf" },
    ],
  },
  {
    title: "Beyond PDF",
    links: [
      { label: "GST Invoice Generator", href: "/gst-invoice-generator" },
      { label: "Free Fonts", href: "/free-fonts" },
      { label: "JSON Formatter", href: "/json-formatter" },
      { label: "QR Code Generator", href: "/qr-code-generator" },
      { label: "EMI Calculator", href: "/emi-calculator" },
      { label: "Encrypt File", href: "/encrypt-file" },
      { label: "Claude Prompts", href: "/claude-prompts" },
      { label: "All tools", href: "/tools" },
    ],
  },
  {
    title: "About",
    links: [
      { label: "About KissThePDF", href: "/about" },
      { label: "How it works", href: "/#how-it-works" },
      { label: "Verify it yourself", href: "/#verify" },
      { label: "AI tools (your own key)", href: "/ai-tools" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Policies",
    links: [
      { label: "Privacy", href: "/privacy" },
      { label: "Security", href: "/security" },
      { label: "Terms of use", href: "/terms" },
    ],
  },
  {
    title: "Elsewhere",
    links: [
      { label: "Email", href: `mailto:${siteConfig.contact.email}` },
      { label: "LinkedIn", href: siteConfig.contact.linkedin },
      { label: "Instagram", href: siteConfig.contact.instagram },
      { label: "GitHub (open source)", href: siteConfig.contact.github },
      { label: "Buy me a coffee", href: siteConfig.contact.buyMeACoffee },
    ],
  },
];

export function LandingFooter() {
  return (
    <footer className="relative overflow-hidden border-t-2 border-ink bg-ink text-white">
      <div className="kp-dot-grid-light pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
      <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-[1fr_2.4fr]">
          <div className="max-w-xs">
            <Link href={"/"} aria-label={"KissThePDF home"}>
              <Wordmark dark />
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-white/65">{"Free PDF, business, design, developer and everyday tools that run entirely in your browser. No uploads, no accounts, no watermarks."}</p>
            <a href={`mailto:${siteConfig.contact.email}`} className="kp-btn-butter mt-6 !px-4 !py-2 text-sm">
              <Mail size={15} /> {siteConfig.contact.email}
            </a>
            <a
              href={siteConfig.contact.buyMeACoffee}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex w-fit items-center gap-2 text-sm font-semibold text-white/75 underline decoration-butter decoration-2 underline-offset-4 transition-colors hover:text-white"
            >
              <Coffee size={15} aria-hidden="true" /> {"Buy me a coffee"}
            </a>
            <a
              href={siteConfig.contact.github}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex w-fit items-center gap-2 text-sm font-semibold text-white/75 underline decoration-butter decoration-2 underline-offset-4 transition-colors hover:text-white"
            >
              <GitPullRequest size={15} aria-hidden="true" /> {"Open source on GitHub: contributions welcome"}
            </a>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <p className="mb-4 font-display text-xs font-bold uppercase tracking-[0.12em] text-butter">{col.title}</p>
                <ul className="space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.href}>
                      {link.href.startsWith("http") || link.href.startsWith("mailto:") ? (
                        <a href={link.href} target="_blank" rel="noopener noreferrer" className="text-sm text-white/75 transition-colors hover:text-white">
                          {link.label}
                        </a>
                      ) : (
                        <Link href={link.href} className="text-sm text-white/75 transition-colors hover:text-white">
                          {link.label}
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
          <p>{"© 2026 KissThePDF · All rights reserved"}</p>
          <p>
            {"Made by "}
            <Link href="/about" className="font-semibold text-white/80 underline decoration-butter decoration-2 underline-offset-4 hover:text-white">
              {siteConfig.author.name}
            </Link>
            {` in ${siteConfig.author.locality}, ${siteConfig.author.country}, for people who would rather not upload their documents.`}
          </p>
        </div>
      </div>
    </footer>
  );
}
