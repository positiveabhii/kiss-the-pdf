import Link from "next/link";
import { Coffee, Mail } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Wordmark } from "./landing-header";

const COLUMNS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Popular tools",
    links: [
      { label: "Merge PDF", href: "/merge-pdf" },
      { label: "Compress PDF", href: "/compress-pdf" },
      { label: "Compress to 100 KB", href: "/compress-pdf-to-100kb" },
      { label: "Split PDF", href: "/split-pdf" },
      { label: "Edit PDF", href: "/edit-pdf" },
      { label: "Sign PDF", href: "/draw-signature" },
      { label: "Full screen viewer", href: "/fullscreen-pdf" },
    ],
  },
  {
    title: "Convert",
    links: [
      { label: "PDF to JPG", href: "/pdf-to-jpg" },
      { label: "PDF to PNG", href: "/pdf-to-png" },
      { label: "JPG to PDF", href: "/jpg-to-pdf" },
      { label: "Photo album PDF", href: "/photo-album-pdf" },
      { label: "PDF to TIFF", href: "/pdf-to-tiff" },
      { label: "All tools", href: "/tools" },
    ],
  },
  {
    title: "Learn",
    links: [
      { label: "Blog", href: "/blog" },
      { label: "How-to guides", href: "/guides" },
      { label: "Documentation", href: "/docs" },
      { label: "FAQ", href: "/docs/faq" },
      { label: "How it works", href: "/docs/how-it-works" },
    ],
  },
  {
    title: "Compare",
    links: [
      { label: "Adobe Acrobat alternative", href: "/adobe-acrobat-alternative" },
      { label: "Smallpdf alternative", href: "/smallpdf-alternative" },
      { label: "iLovePDF alternative", href: "/ilovepdf-alternative" },
      { label: "Sejda alternative", href: "/sejda-alternative" },
      { label: "PDF24 alternative", href: "/pdf24-alternative" },
      { label: "Stirling-PDF alternative", href: "/stirling-pdf-alternative" },
    ],
  },
  {
    title: "Project",
    links: [
      { label: "Contact", href: "/contact" },
      { label: "Email", href: `mailto:${siteConfig.contact.email}` },
      { label: "LinkedIn", href: siteConfig.contact.linkedin },
      { label: "Instagram", href: siteConfig.contact.instagram },
      { label: "GitHub", href: siteConfig.contact.github },
      { label: "Buy me a coffee", href: siteConfig.contact.buyMeACoffee },
      { label: "Architecture", href: "/docs/architecture" },
      { label: "Privacy", href: "/docs/privacy" },
      { label: "Security", href: "/docs/security" },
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
            <Link href="/" aria-label="KissThePDF home">
              <Wordmark dark />
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-white/65">Free PDF tools that run entirely in your browser. No uploads, no accounts, no watermarks.</p>
            <a href={`mailto:${siteConfig.contact.email}`} className="kp-btn-butter mt-6 !px-4 !py-2 text-sm">
              <Mail size={15} /> {siteConfig.contact.email}
            </a>
            <a
              href={siteConfig.contact.buyMeACoffee}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex w-fit items-center gap-2 text-sm font-semibold text-white/75 underline decoration-butter decoration-2 underline-offset-4 transition-colors hover:text-white"
            >
              <Coffee size={15} aria-hidden="true" /> Buy me a coffee
            </a>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <h3 className="mb-4 font-display text-xs font-bold uppercase tracking-[0.12em] text-butter">{col.title}</h3>
                <ul className="space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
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
          <p>© 2026 KissThePDF · All rights reserved</p>
          <p>Made for people who would rather not upload their documents.</p>
        </div>
      </div>
    </footer>
  );
}
