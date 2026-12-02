import Link from "next/link";
import { ArrowRight, BookOpen, LayoutGrid } from "lucide-react";
import { ValueArt, type ValueKind } from "@/components/brand/value-art";
import { UniversalDrop } from "./universal-drop";
import { OutcomeArt, type OutcomeKind } from "./outcome-art";
import { EN, type I18n } from "@/i18n/core";
import type { MessageKey } from "@/i18n/messages/en";

/** One result per kind of work: the PDF strength first, then business, fonts and developer outcomes. */
const OUTPUTS: { id: string; label: string; sub: MessageKey; href: string; art: { value: ValueKind } | { outcome: OutcomeKind }; tone: string }[] = [
  { id: "compress-pdf", label: "Compress PDF", sub: "home.outCompress", href: "/compress-pdf", art: { value: "compress" }, tone: "bg-butter-soft" },
  { id: "gst-invoice-generator", label: "GST Invoice", sub: "home.outInvoice", href: "/gst-invoice-generator", art: { outcome: "invoice" }, tone: "bg-cobalt-soft" },
  { id: "gotham-font-alternative", label: "Gotham alternatives", sub: "home.outFonts", href: "/gotham-font-alternative", art: { outcome: "font" }, tone: "bg-plum-soft" },
  { id: "json-formatter", label: "JSON Formatter", sub: "home.outJson", href: "/json-formatter", art: { outcome: "code" }, tone: "bg-stone-soft" },
];

export interface HomePost {
  slug: string;
  title: string;
  category: string;
}

/** Dashboard hero: "every tool you need" headline, universal drop, stats; right column shows four concrete results (PDF, invoice, fonts, JSON) and links the blog. */
export function HomeHero({ toolCount, categoryCount, posts, i18n = EN }: { toolCount: number; categoryCount: number; posts: HomePost[]; i18n?: I18n }) {
  const { t, href } = i18n;
  return (
    <section className="grid gap-10 px-4 pb-14 pt-10 sm:px-8 lg:pt-12 xl:grid-cols-[1.15fr_0.85fr] xl:gap-12">
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-3 font-mono text-[12px] font-bold uppercase tracking-[0.14em] text-ink">
          <span className="h-3 w-3 rounded-full border-2 border-ink bg-mint" aria-hidden="true" />
          {t("home.eyebrow")}
          <span className="rounded-full border-2 border-ink bg-butter px-3 py-0.5 shadow-chunky-sm">{t("home.freeTools", { count: toolCount })}</span>
        </p>

        <h1 className="mt-5 font-display font-extrabold uppercase leading-[0.9] tracking-[-0.045em] text-ink">
          <span className="block text-[clamp(2.8rem,6.4vw,5.4rem)]">{t("home.h1a")}</span>
          <span className="block text-[clamp(2.8rem,6.4vw,5.4rem)]">{t("home.h1b")}</span>
          <span className="mt-3 block text-[clamp(1.9rem,4vw,3.4rem)] tracking-[-0.04em]">
            {t("home.h1c")}{" "}
            <span className="inline-block -rotate-1 border-[3px] border-ink bg-butter px-2 shadow-chunky">{t("home.h1d")}</span>
          </span>
        </h1>

        <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-ink">
          {t("home.lead")} <strong className="font-extrabold">{t("home.leadStrong")}</strong>
          {t("home.leadEnd")}
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <a href="#use-cases" className="kp-btn-butter !rounded-xl">
            {t("home.findYourTools")} <ArrowRight size={16} />
          </a>
          <Link href={href("/tools")} className="kp-btn-secondary !rounded-xl">
            <LayoutGrid size={16} /> {t("home.browse")}
          </Link>
        </div>

        <div className="mt-8">
          <UniversalDrop />
        </div>

        <dl className="mt-8 grid grid-cols-3 border-y-2 border-ink">
          {[
            { k: t("common.tools"), v: toolCount },
            { k: t("home.statCategories"), v: categoryCount },
            { k: t("home.statUploads"), v: 0 },
          ].map((s, i) => (
            <div key={s.k} className={i ? "border-l-2 border-ink px-4 py-3" : "py-3 pr-4"}>
              <dt className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-ink-muted">{s.k}</dt>
              <dd className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">{s.v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <aside className="min-w-0 space-y-8">
        <div>
          <p className="mb-3 font-mono text-[12px] font-bold uppercase tracking-[0.14em] text-ink">{t("home.whatYouGet")}</p>
          <div className="grid grid-cols-2 gap-3">
            {OUTPUTS.map((o) => (
              <Link key={o.href} href={href(o.href)} className="kp-card kp-card-hover group overflow-hidden">
                <div className="relative h-32 overflow-hidden border-b-2 border-ink">
                  {"value" in o.art ? (
                    <ValueArt kind={o.art.value} tone={o.tone} size="sm" className="h-full rounded-none border-0" />
                  ) : (
                    <OutcomeArt kind={o.art.outcome} tone={o.tone} className="h-full rounded-none border-0" />
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 p-3">
                  <span className="min-w-0">
                    <span className="block truncate font-display text-[15px] font-extrabold text-ink">{i18n.toolName(o.id, o.label)}</span>
                    <span className="block truncate text-xs font-semibold text-ink-muted">{t(o.sub)}</span>
                  </span>
                  <ArrowRight size={16} className="shrink-0 text-ink transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {posts.length > 0 && (
          <div className="relative overflow-hidden rounded-2xl border-2 border-ink bg-butter p-5 shadow-chunky">
            <div className="kp-dot-grid pointer-events-none absolute inset-0" aria-hidden="true" />
            <p className="relative flex items-center gap-2 font-mono text-[12px] font-bold uppercase tracking-[0.14em] text-ink">
              <BookOpen size={14} /> {t("home.newOnBlog")}
            </p>
            <ul className="relative mt-3 space-y-2">
              {posts.map((p) => (
                <li key={p.slug}>
                  <Link href={`/blog/${p.slug}`} className="group flex items-start gap-3 rounded-xl border-2 border-ink bg-white p-3 transition-transform hover:-translate-x-px hover:-translate-y-px">
                    <span className="min-w-0 flex-1">
                      <span className="block font-mono text-[10px] font-bold uppercase tracking-wider text-violet">{p.category}</span>
                      <span className="mt-0.5 block font-display text-[15px] font-extrabold leading-snug text-ink">{p.title}</span>
                    </span>
                    <ArrowRight size={16} className="mt-1 shrink-0 text-ink" />
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/blog" className="relative mt-3 inline-flex items-center gap-1 font-display text-sm font-extrabold text-ink hover:underline">
              {t("home.allArticles")} <ArrowRight size={14} />
            </Link>
          </div>
        )}
      </aside>
    </section>
  );
}
