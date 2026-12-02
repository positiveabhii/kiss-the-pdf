"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, Check, FileText, Loader2 } from "lucide-react";
import { ValueArt, type ValueKind } from "@/components/brand/value-art";
import { cn } from "@/lib/utils";

const POPULAR = [
  { label: "Merge PDF", href: "/merge-pdf" },
  { label: "Compress PDF", href: "/compress-pdf" },
  { label: "Edit PDF", href: "/edit-pdf" },
  { label: "Sign PDF", href: "/draw-signature" },
  { label: "Redact PDF", href: "/redact-pdf" },
  { label: "Chat with PDF", href: "/chat-with-pdf" },
];

/** What the hero demo shows: a real input file, the tool, and the result it sells. */
const SCENARIOS: { tool: string; file: string; kind: ValueKind; tone: string; outcome: string }[] = [
  { tool: "Compress PDF", file: "contract-final.pdf · 4.2 MB", kind: "compress", tone: "bg-butter-soft", outcome: "980 KB · 77% smaller, same sharp text" },
  { tool: "Merge PDF", file: "3 files · 12 pages", kind: "merge", tone: "bg-sky-soft", outcome: "One tidy PDF, in your order" },
  { tool: "Redact PDF", file: "bank-statement.pdf", kind: "redact", tone: "bg-lilac-soft", outcome: "3 details removed · verified, no text left" },
  { tool: "Sign PDF", file: "offer-letter.pdf", kind: "sign", tone: "bg-pink-soft", outcome: "Signed and ready to send" },
  { tool: "Chat with PDF", file: "lease-agreement.pdf · 18 pages", kind: "ai", tone: "bg-violet-soft", outcome: "An answer with the page it came from" },
];

/** Loops through real outcomes: file in → working → result. */
function LiveDemo() {
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState<"in" | "work" | "out">("in");

  useEffect(() => {
    const t = setTimeout(
      () => {
        if (phase === "in") setPhase("work");
        else if (phase === "work") setPhase("out");
        else {
          setPhase("in");
          setI((v) => (v + 1) % SCENARIOS.length);
        }
      },
      phase === "out" ? 3200 : 900
    );
    return () => clearTimeout(t);
  }, [phase]);

  const s = SCENARIOS[i];

  return (
    <div className="relative mx-auto w-full max-w-[480px] lg:mr-0" aria-hidden="true">
      <div className="kp-sticker absolute -right-3 -top-5 z-20 h-[78px] w-[78px] animate-wobble text-[11px] sm:-right-6">
        0 bytes
        <br />
        uploaded
      </div>
      <div className="relative overflow-hidden rounded-2xl border-2 border-ink bg-white shadow-chunky-lg">
        <div className="flex items-center gap-3 border-b-2 border-ink bg-cream px-4 py-3">
          <span className="kp-tile h-9 w-9 bg-butter">
            <FileText size={17} strokeWidth={2.2} />
          </span>
          <div className="min-w-0">
            <p className="font-display text-sm font-extrabold text-ink">{s.tool}</p>
            <p className="truncate text-xs text-ink-muted">{s.file}</p>
          </div>
          <span className="ml-auto flex gap-1">
            {SCENARIOS.map((_, k) => (
              <span key={k} className={cn("h-1.5 rounded-full transition-all", k === i ? "w-5 bg-violet" : "w-1.5 bg-ink/20")} />
            ))}
          </span>
        </div>

        <div className="p-4">
          <ValueArt kind={s.kind} tone={s.tone} className={cn("h-56 transition-opacity duration-300", phase === "in" ? "opacity-40" : "opacity-100")} />
        </div>

        <div className="flex items-center gap-2 border-t-2 border-dashed border-ink/20 px-4 py-3 text-sm">
          {phase === "out" ? (
            <>
              <span className="kp-tile h-6 w-6 bg-mint">
                <Check size={13} strokeWidth={3} />
              </span>
              <span className="font-semibold text-ink">{s.outcome}</span>
            </>
          ) : (
            <>
              <Loader2 size={16} className="animate-spin text-violet" />
              <span className="text-ink-muted">{phase === "in" ? "Reading the file in your browser…" : "Working on your device…"}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export interface FeaturedPost {
  slug: string;
  title: string;
  category: string;
}

interface LandingHeroProps {
  toolCount: number;
  onSearchFocus?: () => void;
  featuredPosts?: FeaturedPost[];
}

export function LandingHero({ toolCount, onSearchFocus, featuredPosts = [] }: LandingHeroProps) {
  const post = featuredPosts[0];
  return (
    <section className="relative -mt-[76px] overflow-hidden border-b-2 border-ink bg-violet pt-[76px] text-white">
      <div className="kp-dot-grid-light pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12 lg:pb-24 lg:pt-20">
        <div>
          <span className="kp-eyebrow kp-hero-reveal">
            <span className="h-2 w-2 rounded-full bg-mint ring-2 ring-ink" />
            Runs in your browser · nothing uploaded
          </span>

          <h1 className="kp-display kp-hero-reveal mt-6" style={{ ["--kp-hero-delay" as string]: "60ms" }}>
            Every PDF tool.
            <br />
            <span className="text-butter">Zero uploads.</span>
          </h1>

          <p className="kp-hero-reveal mt-6 max-w-lg text-lg leading-relaxed text-white/85" style={{ ["--kp-hero-delay" as string]: "120ms" }}>
            Merge, compress, edit, sign, redact and convert PDFs, or chat with them using your own AI key. {toolCount} free tools that work right here
            on your device. No account, no watermark, no waiting.
          </p>

          <div className="kp-hero-reveal mt-8 flex flex-wrap items-center gap-3" style={{ ["--kp-hero-delay" as string]: "180ms" }}>
            <a href="#tools" className="kp-btn-butter">
              Browse all {toolCount} tools <ArrowRight size={16} />
            </a>
            <button type="button" onClick={onSearchFocus} className="kp-btn-secondary">
              Find a tool <kbd className="kp-kbd">/</kbd>
            </button>
          </div>

          <div className="kp-hero-reveal mt-8 flex flex-wrap gap-2" style={{ ["--kp-hero-delay" as string]: "240ms" }}>
            {POPULAR.map((p) => (
              <Link
                key={p.href}
                href={p.href}
                className="rounded-full border-2 border-ink bg-white px-3.5 py-1.5 text-sm font-semibold text-ink shadow-chunky-sm transition-transform hover:-translate-y-0.5"
              >
                {p.label}
              </Link>
            ))}
          </div>

          {post && (
            <Link
              href={`/blog/${post.slug}`}
              className="kp-hero-reveal mt-8 inline-flex max-w-full items-center gap-2 rounded-full border-2 border-white/40 bg-white/10 py-1.5 pl-1.5 pr-4 text-sm text-white transition-colors hover:bg-white/20"
              style={{ ["--kp-hero-delay" as string]: "300ms" }}
            >
              <span className="flex shrink-0 items-center gap-1 rounded-full bg-butter px-2.5 py-0.5 font-display text-xs font-extrabold text-ink">
                <BookOpen size={12} /> New on the blog
              </span>
              <span className="truncate">{post.title}</span>
              <ArrowRight size={14} className="shrink-0" />
            </Link>
          )}
        </div>

        <div className="kp-hero-reveal text-ink" style={{ ["--kp-hero-delay" as string]: "200ms" }}>
          <LiveDemo />
        </div>
      </div>
    </section>
  );
}

/** Marquee of what the tools do + four numbers that are true by construction. */
export function TrustStrip({ toolCount }: { toolCount: number }) {
  const stats = [
    { value: `${toolCount}`, label: "free PDF tools", tone: "bg-butter" },
    { value: "0 B", label: "uploaded to our servers", tone: "bg-mint" },
    { value: "0", label: "accounts or sign-ups needed", tone: "bg-sky" },
    { value: "$0", label: "no plans, no paywall", tone: "bg-coral" },
  ];
  const marquee = ["Merge", "Compress", "Split", "Sign", "Redact", "Protect", "PDF to JPG", "Watermark", "Page numbers", "Rotate", "Crop", "Chat with PDF", "Compare", "Repair", "Fill forms", "PDF to TXT"];
  return (
    <section className="border-b-2 border-ink bg-cream">
      <div className="kp-mask-fade-x overflow-hidden border-b-2 border-ink bg-butter py-3" aria-hidden="true">
        <div className="flex w-max animate-marquee gap-3">
          {[...marquee, ...marquee].map((m, k) => (
            <span key={k} className="flex items-center gap-3 font-display text-lg font-extrabold uppercase tracking-tight text-ink">
              {m} <span className="text-violet">✦</span>
            </span>
          ))}
        </div>
      </div>
      <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-4 py-10 sm:px-6 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="kp-card flex items-center gap-4 p-5">
            <span className={cn("kp-tile h-12 w-12 shrink-0", s.tone)} aria-hidden="true">
              <Check size={20} strokeWidth={3} />
            </span>
            <div>
              <dd className="font-display text-3xl font-extrabold leading-none tracking-tight text-ink">{s.value}</dd>
              <dt className="mt-1 text-xs font-medium text-ink-muted">{s.label}</dt>
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
}
