import Link from "next/link";
import { ArrowRight, BookOpen, Code, Layers, Lock, ShieldCheck, Terminal, Cpu } from "lucide-react";
import { CATEGORY_DETAILS } from "@/config/docs";
import { tools } from "@/config/tools";
import { categoryStyle } from "@/config/category-style";
import { DocsCTA } from "@/components/docs/docs-cta";
import { CategoryTile, DocsPageHeader } from "@/components/docs/docs-ui";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";

const QUICK_START = [
  {
    href: "/docs/getting-started",
    title: "Getting Started",
    text: "Understand how to select PDF tools, upload files, process documents locally, and save output.",
    icon: BookOpen,
    tone: "bg-butter",
  },
  {
    href: "/docs/tools",
    title: `${tools.length} Tools Directory`,
    text: "Browse technical documentation for every PDF tool across all functional categories.",
    icon: Layers,
    tone: "bg-sky",
  },
  {
    href: "/docs/architecture",
    title: "Technical Architecture",
    text: "Explore Next.js 16 App Router, TypeScript engines, pdf-lib, PDF.js, and browser Web Workers.",
    icon: Terminal,
    tone: "bg-lilac",
  },
  {
    href: "/contact",
    title: "Contact",
    text: "Report a bug, request a tool, or send feedback by email or on social media.",
    icon: Code,
    tone: "bg-mint",
  },
];

const CORE = [
  { href: "/docs/how-it-works", title: "How It Works", text: "Browser-first PDF processing, WASM, and memory buffers.", icon: Cpu, tone: "bg-peach-soft" },
  { href: "/docs/privacy", title: "Privacy Model", text: "Zero server upload verification & data security.", icon: Lock, tone: "bg-mint-soft" },
  { href: "/docs/security", title: "Security Policy", text: "Vulnerability reporting & sandboxing principles.", icon: ShieldCheck, tone: "bg-lilac-soft" },
];

export default function DocsPortalPage() {
  const categories = Object.values(CATEGORY_DETAILS);

  return (
    <div className="space-y-14">
      <BreadcrumbJsonLd trail={[{ name: "Documentation", path: "/docs" }]} />
      <DocsPageHeader
        eyebrow="Official developer & product documentation"
        eyebrowIcon={<BookOpen size={13} />}
        title={
          <>
            KissThePDF <span className="kp-highlight">Documentation</span>
          </>
        }
        lead="Welcome to the technical documentation system for KissThePDF—the free, privacy-first PDF toolkit running 100% locally in your web browser."
      />

      {/* Quick start */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {QUICK_START.map(({ href, title, text, icon: Icon, tone }) => (
          <Link key={href} href={href} className="kp-card kp-card-hover group flex flex-col gap-3 p-5">
            <span className={`kp-tile h-10 w-10 ${tone}`}>
              <Icon size={18} strokeWidth={2.2} />
            </span>
            <span className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-extrabold tracking-tight text-ink">{title}</h2>
              <ArrowRight size={17} className="text-ink transition-transform group-hover:translate-x-1" />
            </span>
            <p className="text-[14px] leading-relaxed text-ink-soft">{text}</p>
          </Link>
        ))}
      </div>

      {/* Tool categories */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="kp-label text-ink-muted">Browse by category</p>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-ink">Tool Categories</h2>
          </div>
          <Link href="/docs/tools" className="kp-btn-secondary !px-4 !py-2 text-sm">
            View all {tools.length} tools <ArrowRight size={15} />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => {
            const count = tools.filter((t) => t.category.toLowerCase() === cat.name.toLowerCase()).length;
            const style = categoryStyle(cat.name);
            return (
              <Link key={cat.slug} href={`/docs/tools/${cat.slug}`} className="kp-card kp-card-hover group overflow-hidden">
                <div className={`flex items-center justify-between border-b-2 border-ink px-4 py-3 ${style.soft}`}>
                  <CategoryTile category={cat.name} />
                  <span className="font-display text-3xl font-extrabold leading-none text-ink">{count}</span>
                </div>
                <div className="space-y-1 p-4">
                  <h3 className="flex items-center justify-between font-display text-base font-extrabold text-ink">
                    {cat.name}
                    <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                  </h3>
                  <p className="line-clamp-2 text-[13px] leading-snug text-ink-soft">{cat.description}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Core topics */}
      <section className="space-y-5">
        <div>
          <p className="kp-label text-ink-muted">Under the hood</p>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-ink">Core System Documentation</h2>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {CORE.map(({ href, title, text, icon: Icon, tone }) => (
            <Link key={href} href={href} className={`kp-card kp-card-hover flex flex-col gap-2 p-4 ${tone}`}>
              <span className="kp-tile h-8 w-8 bg-white">
                <Icon size={15} strokeWidth={2.2} />
              </span>
              <span className="font-display text-base font-extrabold text-ink">{title}</span>
              <span className="text-[13px] leading-snug text-ink-soft">{text}</span>
            </Link>
          ))}
        </div>
      </section>

      <DocsCTA />
    </div>
  );
}
