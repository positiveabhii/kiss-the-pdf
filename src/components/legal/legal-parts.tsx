import Link from "next/link";
import { CalendarCheck } from "lucide-react";
import { siteConfig } from "@/config/site";
import { formatDate } from "@/lib/site-facts";
import { cn } from "@/lib/utils";

/** Shared building blocks for /about, /privacy, /security and /terms. */

export function LegalSection({ id, title, children, className }: { id: string; title: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={cn("kp-card scroll-mt-24 space-y-4 p-5 sm:p-7", className)}>
      <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">{title}</h2>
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

/** "Last updated 4 December 2026 · Operated by Abhi Jain, Jaipur, India" under a policy's H1. */
export function PolicyMeta({ updated }: { updated: string }) {
  const a = siteConfig.author;
  return (
    <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[12px] font-bold uppercase tracking-[0.12em] text-ink-muted">
      <span className="flex items-center gap-1.5">
        <CalendarCheck size={14} aria-hidden="true" /> Last updated <time dateTime={updated}>{formatDate(updated)}</time>
      </span>
      <span aria-hidden="true">·</span>
      <span>
        Operated by{" "}
        <Link href="/about" className="text-ink underline decoration-violet/50 decoration-2 underline-offset-[3px]">
          {a.name}
        </Link>
        , {a.locality}, {a.country}
      </span>
    </p>
  );
}
