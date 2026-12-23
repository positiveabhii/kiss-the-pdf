import Link from "@/i18n/link";
import { CalendarCheck } from "lucide-react";
import { siteConfig } from "@/config/site";
import { formatDate } from "@/lib/site-facts";
import { cn } from "@/lib/utils";
import { getLocale, getT } from "@/i18n/server";
import { LOCALE_INFO } from "@/i18n/locales";
import { rich } from "@/i18n/rich";

/** Shared building blocks for /about, /privacy, /security and /terms. */

/** `title` is an English source string (msg()-marked by the page), translated here. */
export async function LegalSection({ id, title, children, className }: { id: string; title: string; children: React.ReactNode; className?: string }) {
  const t = await getT();
  return (
    <section id={id} className={cn("kp-card scroll-mt-24 space-y-4 p-5 sm:p-7", className)}>
      <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">{t(title)}</h2>
      {children}
    </section>
  );
}

export function Para({ children }: { children: React.ReactNode }) {
  return <p className="text-[16px] leading-[1.75] text-ink-soft">{children}</p>;
}

export function Bullets({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed text-ink-soft marker:text-ink">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

export function InlineLink({ href, children }: { href: string; children: React.ReactNode }) {
  const cls = "font-semibold text-violet-deep underline decoration-2 decoration-violet/40 underline-offset-[3px] hover:decoration-violet";
  return /^(https?:|mailto:)/.test(href) ? (
    <a href={href} className={cls} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {children}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}

/** For rich(): renders a tag's text as an InlineLink, e.g. rich(t("See <a>AI tools</a>."), { a: linkTo("/ai-tools") }). */
export const linkTo = (href: string) => function LinkTag(children: React.ReactNode) {
  return <InlineLink href={href}>{children}</InlineLink>;
};

/** "Last updated 4 December 2026 · Operated by Abhi Jain, Jaipur, India" under a policy's H1. */
export async function PolicyMeta({ updated }: { updated: string }) {
  const a = siteConfig.author;
  const locale = await getLocale();
  const t = await getT(locale);
  return (
    <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[12px] font-bold uppercase tracking-[0.12em] text-ink-muted">
      <span className="flex items-center gap-1.5">
        <CalendarCheck size={14} aria-hidden="true" />{" "}
        {rich(t("Last updated <d>{date}</d>", { date: formatDate(updated, LOCALE_INFO[locale].tag) }), { d: (c) => <time dateTime={updated}>{c}</time> })}
      </span>
      <span aria-hidden="true">·</span>
      <span>
        {rich(t("Operated by <a>{name}</a>, {place}", { name: a.name, place: `${a.locality}, ${a.country}` }), {
          a: (c) => (
            <Link href="/about" className="text-ink underline decoration-violet/50 decoration-2 underline-offset-[3px]">
              {c}
            </Link>
          ),
        })}
      </span>
    </p>
  );
}
