import Link from "next/link";
import { ArrowRight, BookOpen, Mail } from "lucide-react";
import { ValueArt, type ValueKind } from "@/components/brand/value-art";
import { UniversalDrop } from "./universal-drop";

const OUTPUTS: { label: string; sub: string; href: string; kind: ValueKind; tone: string }[] = [
  { label: "Compress PDF", sub: "4.2 MB → 980 KB", href: "/compress-pdf", kind: "compress", tone: "bg-butter-soft" },
  { label: "Redact PDF", sub: "Removed, verified", href: "/redact-pdf", kind: "redact", tone: "bg-lilac-soft" },
  { label: "Merge PDF", sub: "3 files → 1 PDF", href: "/merge-pdf", kind: "merge", tone: "bg-sky-soft" },
  { label: "Chat with PDF", sub: "Answers with pages", href: "/chat-with-pdf", kind: "ai", tone: "bg-violet-soft" },
];

export interface HomePost {
  slug: string;
  title: string;
  category: string;
}

/** Dashboard hero: headline, universal drop, stats; right column sells the output and links the blog. */
export function HomeHero({ toolCount, categoryCount, posts }: { toolCount: number; categoryCount: number; posts: HomePost[] }) {
  return (
    <section className="grid gap-10 px-4 pb-14 pt-10 sm:px-8 lg:pt-12 xl:grid-cols-[1.15fr_0.85fr] xl:gap-12">
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-3 font-mono text-[12px] font-bold uppercase tracking-[0.14em] text-ink">
          <span className="h-3 w-3 rounded-full border-2 border-ink bg-mint" aria-hidden="true" />
          KissThePDF · runs in your browser
          <span className="rounded-full border-2 border-ink bg-butter px-3 py-0.5 shadow-chunky-sm">{toolCount} free tools</span>
        </p>

        <h1 className="mt-5 font-display font-extrabold uppercase leading-[0.9] tracking-[-0.045em] text-ink">
          <span className="block text-[clamp(2.8rem,6.4vw,5.4rem)]">Every PDF tool</span>
          <span className="block text-[clamp(2.8rem,6.4vw,5.4rem)]">you need.</span>
          <span className="mt-3 block text-[clamp(1.9rem,4vw,3.4rem)] tracking-[-0.04em]">
            Right in your{" "}
            <span className="inline-block -rotate-1 border-[3px] border-ink bg-butter px-2 shadow-chunky">browser.</span>
          </span>
        </h1>

        <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-ink">
          Merge. Compress. Edit. Sign. Redact. Convert. <strong className="font-extrabold">All processed directly on your device</strong>, so your PDFs never
          leave it. Free, no account, no watermark.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <a href="#categories" className="kp-btn-butter !rounded-xl">
            Browse all tools <ArrowRight size={16} />
          </a>
          <Link href="/contact" className="kp-btn-secondary !rounded-xl">
            <Mail size={16} /> Contact
          </Link>
        </div>

        <div className="mt-8">
          <UniversalDrop />
        </div>

        <dl className="mt-8 grid grid-cols-3 border-y-2 border-ink">
          {[
            { k: "Tools", v: toolCount },
            { k: "Categories", v: categoryCount },
            { k: "Uploads", v: 0 },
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
          <p className="mb-3 font-mono text-[12px] font-bold uppercase tracking-[0.14em] text-ink">What you get</p>
          <div className="grid grid-cols-2 gap-3">
            {OUTPUTS.map((o) => (
              <Link key={o.href} href={o.href} className="kp-card kp-card-hover group overflow-hidden">
                <div className="relative h-32 overflow-hidden border-b-2 border-ink">
                  <ValueArt kind={o.kind} tone={o.tone} size="sm" className="h-full rounded-none border-0" />
                </div>
                <div className="flex items-center justify-between gap-2 p-3">
                  <span className="min-w-0">
                    <span className="block truncate font-display text-[15px] font-extrabold text-ink">{o.label}</span>
                    <span className="block truncate text-xs font-semibold text-ink-muted">{o.sub}</span>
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
              <BookOpen size={14} /> New on the blog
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
              All articles <ArrowRight size={14} />
            </Link>
          </div>
        )}
      </aside>
    </section>
  );
}
