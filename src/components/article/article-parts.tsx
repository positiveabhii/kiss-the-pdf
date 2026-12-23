import Link from "@/i18n/link";
import { ArrowRight, ShieldCheck, Sparkles } from "lucide-react";

import { GuideText } from "@/components/guides/guide-text";
import { NEW_TAB } from "@/lib/new-tab";
import { getT } from "@/i18n/server";

/**
 * Shared article chrome for blog posts and how-to guides, in the chunky
 * design system: breadcrumb, quick answer, table of contents, FAQ and the
 * violet "try the tool" call to action.
 */

export const anchor = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const focusRing = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-lilac";

/** Labels are English source strings or already-translated text; either way they are run through t(). */
export async function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  const t = await getT();
  return (
    <nav aria-label={t("Breadcrumb")} className="flex flex-wrap items-center gap-1.5 font-display text-xs font-bold text-ink-muted">
      {items.map((it, i) => (
        <span key={`${it.label}-${i}`} className="flex items-center gap-1.5">
          {i > 0 && <span aria-hidden="true">/</span>}
          {it.href ? (
            <Link href={it.href} className={`rounded hover:text-ink hover:underline ${focusRing}`}>
              {t(it.label)}
            </Link>
          ) : (
            <span className="text-ink">{t(it.label)}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function ArticleTitle({ children }: { children: React.ReactNode }) {
  return <h1 className="font-display text-4xl font-extrabold leading-[1.04] tracking-tight text-ink sm:text-5xl">{children}</h1>;
}

export function SectionHeading({ children }: { children: React.ReactNode }) {
  return <h2 className="font-display text-[28px] font-extrabold leading-tight tracking-tight text-ink sm:text-3xl">{children}</h2>;
}

export function QuickAnswer({ label, text }: { label: string; text: string }) {
  return (
    <div className="relative rounded-2xl border-2 border-ink bg-butter-soft px-6 pb-5 pt-6 shadow-chunky">
      <span className="absolute -top-3.5 left-5 inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-butter px-3 py-0.5 font-display text-[11px] font-extrabold uppercase tracking-wide text-ink">
        <Sparkles size={12} strokeWidth={2.5} aria-hidden="true" /> {label}
      </span>
      <p className="text-[17px] leading-relaxed text-ink">
        <GuideText text={text} />
      </p>
    </div>
  );
}

export async function TableOfContents({ title, headings, faqLabel }: { title: string; headings: string[]; faqLabel?: string }) {
  const t = await getT();
  return (
    <nav aria-label={t("Contents")} className="kp-card px-6 py-5">
      <p className="kp-label mb-3 text-ink-muted">{title}</p>
      <ol className="grid gap-1.5 text-sm sm:grid-cols-2">
        {[...headings, ...(faqLabel ? [faqLabel] : [])].map((h, i) => (
          <li key={h}>
            <a
              href={h === faqLabel ? "#faq" : `#${anchor(h)}`}
              className={`group flex items-start gap-2 rounded-lg px-2 py-1 font-semibold text-ink-soft hover:bg-butter-soft hover:text-ink ${focusRing}`}
            >
              <span className="mt-px inline-flex h-5 min-w-5 items-center justify-center rounded-md border-2 border-ink bg-white px-1 font-display text-[10px] font-extrabold text-ink">
                {i + 1}
              </span>
              {h}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export async function FaqList({ faqs }: { faqs: { question: string; answer: string }[] }) {
  const t = await getT();
  return (
    <section id="faq" className="scroll-mt-20 space-y-5">
      <SectionHeading>{t("Frequently asked questions")}</SectionHeading>
      <div className="space-y-3">
        {faqs.map((f) => (
          <div key={f.question} className="kp-card space-y-1.5 px-6 py-5">
            <h3 className="font-display text-lg font-extrabold tracking-tight text-ink">{f.question}</h3>
            <p className="leading-relaxed text-ink-soft">
              <GuideText text={f.answer} />
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

/** Big violet call to action for one tool. */
export async function ToolCta({ href, name }: { href: string; name: string }) {
  const t = await getT();
  return (
    <Link
      href={href}
      className={`group relative flex items-center justify-between gap-4 overflow-hidden rounded-2xl border-2 border-ink bg-violet px-6 py-5 text-white shadow-chunky transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-chunky-lg active:translate-x-1 active:translate-y-1 active:shadow-none ${focusRing}`}
    >
      <span className="kp-dot-grid-light pointer-events-none absolute inset-0" aria-hidden="true" />
      <span className="relative space-y-1">
        <span className="block font-display text-xl font-extrabold tracking-tight">{t("Open the {name} tool", { name })}</span>
        <span className="flex items-center gap-1.5 text-xs font-semibold text-white/85">
          <ShieldCheck size={13} aria-hidden="true" /> {t("Free · No upload · No sign-up")}
        </span>
      </span>
      <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-butter text-ink shadow-chunky-sm transition-transform group-hover:translate-x-0.5">
        <ArrowRight size={18} strokeWidth={2.5} aria-hidden="true" />
      </span>
    </Link>
  );
}

/** Violet panel listing several tools (blog posts). */
export function ToolsPanel({ title, subtitle, tools }: { title: string; subtitle: string; tools: { id: string; name: string; href: string }[] }) {
  return (
    <section className="relative space-y-4 overflow-hidden rounded-2xl border-2 border-ink bg-violet p-6 text-white shadow-chunky sm:p-8">
      <div className="kp-dot-grid-light pointer-events-none absolute inset-0" aria-hidden="true" />
      <h2 className="relative font-display text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h2>
      <p className="relative text-sm text-white/85">{subtitle}</p>
      <div className="relative grid gap-3 sm:grid-cols-2">
        {tools.map((t) => (
          <Link
            key={t.id}
            href={t.href}
            className={`group flex items-center justify-between rounded-xl border-2 border-ink bg-white px-4 py-3 font-display text-sm font-extrabold text-ink shadow-chunky-sm transition-transform hover:-translate-y-0.5 hover:bg-butter ${focusRing}`}
          >
            {t.name}
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        ))}
      </div>
    </section>
  );
}

export function TagChip({ label, href, newTab }: { label: string; href?: string; newTab?: boolean }) {
  const cls = "inline-flex items-center rounded-full border-2 border-ink px-3 py-1 font-display text-sm font-bold";
  return href ? (
    <Link href={href} {...(newTab ? NEW_TAB : {})} className={`${cls} bg-white text-ink shadow-chunky-sm transition-transform hover:-translate-y-0.5 hover:bg-butter ${focusRing}`}>
      {label}
    </Link>
  ) : (
    <span className={`${cls} bg-cream text-ink-muted`}>{label}</span>
  );
}
