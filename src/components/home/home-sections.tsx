import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { tools } from "@/config/tools";
import { CATEGORY_STYLE, categoryStyle } from "@/config/category-style";
import { ValueArt, valueKindFor } from "@/components/brand/value-art";
import { ToolIcon, toolIcon } from "@/components/layout/tool-icon";
import { cn } from "@/lib/utils";
import type { ToolCategory, ToolDefinition } from "@/types";

const byId = new Map(tools.map((t) => [t.id, t]));

/* ---------------------------------------------------------------- most used */

const MOST_USED = ["merge-pdf", "compress-pdf", "edit-pdf", "split-pdf", "draw-signature", "pdf-to-jpg", "jpg-to-pdf", "redact-pdf", "protect-pdf", "rotate-pdf", "chat-with-pdf", "fill-pdf-forms"];

export function MostUsed() {
  const list = MOST_USED.map((id) => byId.get(id)).filter((t): t is ToolDefinition => !!t);
  return (
    <section className="grid gap-8 px-4 py-12 sm:px-8 lg:grid-cols-[0.55fr_1.45fr]">
      <div>
        <p className="font-mono text-[12px] font-bold uppercase tracking-[0.14em] text-ink-muted">Curated</p>
        <h2 className="mt-1 font-display text-5xl font-extrabold uppercase leading-[0.92] tracking-[-0.045em] text-ink sm:text-6xl">Most used</h2>
        <p className="mt-4 max-w-xs text-[16px] leading-relaxed text-ink">The tools people reach for every day. Hand-picked; we don&apos;t track what you open.</p>
      </div>
      <ol className="kp-card grid p-2 sm:grid-cols-2 sm:gap-x-6 sm:p-3">
        {list.map((t, i) => {
          const Icon = toolIcon(t.icon);
          const style = categoryStyle(t.category);
          return (
            <li key={t.id} className="border-b-2 border-ink/10 last:border-0 sm:[&:nth-last-child(2)]:border-0">
              <Link href={t.href} className="group flex items-center gap-4 rounded-lg px-2 py-3 transition-colors hover:bg-cream">
                <span className="w-7 font-mono text-xl font-bold tabular-nums text-ink-muted">{String(i + 1).padStart(2, "0")}</span>
                <span className={cn("kp-tile h-10 w-10 shrink-0", style.tile)}>
                  <Icon size={17} strokeWidth={2.2} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display text-[16px] font-extrabold text-ink">{t.name}</span>
                  <span className="block text-xs font-semibold text-ink-muted">{style.label}</span>
                </span>
                <ArrowRight size={16} className="shrink-0 text-ink opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/* ------------------------------------------------------- category sections */

/** Featured tools per category: the first one gets the big illustrated card. */
const FEATURED: Partial<Record<ToolCategory, string[]>> = {
  Organization: ["merge-pdf", "split-pdf", "organize-pdf"],
  Pages: ["rotate-pdf", "crop-pdf", "resize-pdf"],
  Convert: ["pdf-to-jpg", "jpg-to-pdf", "pdf-to-txt"],
  Edit: ["edit-pdf", "highlight-pdf", "add-text"],
  Security: ["redact-pdf", "protect-pdf", "remove-pdf-password"],
  Forms: ["draw-signature", "fill-pdf-forms", "add-checkbox"],
  Enhancement: ["page-numbers", "watermark-pdf", "header-footer"],
  Reading: ["compress-pdf", "fullscreen-pdf", "diff-pdf"],
  AI: ["chat-with-pdf", "summarize-pdf", "compare-pdf"],
};

const HEADINGS: Record<ToolCategory, string> = {
  Organization: "Organize PDFs",
  Pages: "Page tools",
  Convert: "Convert",
  Edit: "Edit & annotate",
  Security: "Security",
  Forms: "Forms & sign",
  Enhancement: "Enhance",
  Reading: "Read & compress",
  AI: "AI tools",
};

const BLURBS: Record<ToolCategory, string> = {
  Organization: "Merge, split, reorder and extract pages across documents.",
  Pages: "Rotate, crop, resize and fix individual pages.",
  Convert: "Turn PDFs into images and text, and images into PDFs.",
  Edit: "Add text, highlight, draw, shapes and comments.",
  Security: "Redact, protect, unlock and set permissions.",
  Forms: "Sign, fill and build fillable forms.",
  Enhancement: "Page numbers, watermarks, headers and bookmarks.",
  Reading: "View, present, search, compare and compress.",
  AI: "Chat, summarize, search and compare with your own AI key.",
};

function FeaturedCard({ tool, big }: { tool: ToolDefinition; big?: boolean }) {
  const style = categoryStyle(tool.category);
  return (
    <Link href={tool.href} className={cn("kp-card kp-card-hover group flex flex-col overflow-hidden", big && "md:row-span-2")}>
      <div className={cn("relative border-b-2 border-ink", big ? "h-56 md:h-auto md:flex-1" : "h-40")}>
        <ValueArt kind={valueKindFor(tool.id, tool.category)} tone={style.soft} size={big ? "lg" : "sm"} className="h-full min-h-full rounded-none border-0" />
      </div>
      <div className="p-4">
        <p className="flex items-center gap-2.5">
          <span className={cn("kp-tile h-9 w-9 shrink-0", style.tile)}>
            <ToolIcon name={tool.icon} size={16} strokeWidth={2.2} aria-hidden="true" />
          </span>
          <span className={cn("font-display font-extrabold uppercase leading-none tracking-tight text-ink", big ? "text-2xl" : "text-lg")}>{tool.name}</span>
        </p>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">{tool.description}</p>
        <p className="mt-3 flex items-center justify-end gap-1.5 font-mono text-[12px] font-bold uppercase tracking-wider text-ink">
          Open <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
        </p>
      </div>
    </Link>
  );
}

export function CategorySections() {
  const categories = Object.keys(CATEGORY_STYLE) as ToolCategory[];
  return (
    <div id="categories" className="scroll-mt-20 space-y-16 px-4 py-12 sm:px-8">
      {categories.map((cat, n) => {
        const style = categoryStyle(cat);
        const list = tools.filter((t) => t.category === cat);
        if (!list.length) return null;
        const featured = (FEATURED[cat] ?? []).map((id) => byId.get(id)).filter((t): t is ToolDefinition => !!t);
        const rest = list.filter((t) => !featured.includes(t)).slice(0, 6);
        const slug = cat.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        const dark = cat === "AI";
        return (
          <section key={cat} aria-labelledby={`cat-${slug}`}>
            <div className={cn("relative mb-5 overflow-hidden rounded-2xl border-2 border-ink p-6 shadow-chunky sm:p-7", style.band, dark && "text-white")}>
              <div className={cn("pointer-events-none absolute inset-0", dark ? "kp-dot-grid-light" : "kp-dot-grid")} aria-hidden="true" />
              <div className="relative flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="flex items-center gap-2 font-mono text-[12px] font-bold uppercase tracking-[0.14em]">
                    <span className={cn("rounded-md border-2 px-1.5", dark ? "border-white" : "border-ink bg-white text-ink")}>{String(n + 1).padStart(2, "0")}</span>
                    {style.label}
                  </p>
                  <h2 id={`cat-${slug}`} className="mt-2 font-display text-4xl font-extrabold uppercase leading-[0.92] tracking-[-0.045em] sm:text-5xl">
                    {HEADINGS[cat]}
                  </h2>
                  <p className={cn("mt-2 text-[15px] font-medium", dark ? "text-white/85" : "text-ink")}>{BLURBS[cat]}</p>
                </div>
                <Link href={`/tools#${slug}`} className="flex items-center gap-3" aria-label={`All ${list.length} ${style.label} tools`}>
                  <span className="text-right">
                    <span className="block font-display text-5xl font-extrabold leading-none tracking-tight">{list.length}</span>
                    <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em]">Tools</span>
                  </span>
                  <span className="kp-tile h-12 w-12 bg-white text-ink">
                    <ArrowRight size={20} />
                  </span>
                </Link>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {featured[0] && <FeaturedCard tool={featured[0]} big />}
              {featured.slice(1).map((t) => (
                <FeaturedCard key={t.id} tool={t} />
              ))}
            </div>

            {rest.length > 0 && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {rest.map((t) => {
                  const Icon = toolIcon(t.icon);
                  return (
                    <Link key={t.id} href={t.href} className="kp-card kp-card-hover flex items-start gap-3 p-3.5">
                      <span className={cn("kp-tile h-10 w-10 shrink-0", style.tile)}>
                        <Icon size={17} strokeWidth={2.2} aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-display text-[15px] font-extrabold leading-tight text-ink">{t.name}</span>
                        <span className="mt-0.5 line-clamp-2 block text-xs text-ink-muted">{t.description}</span>
                      </span>
                    </Link>
                  );
                })}
                {list.length > featured.length + rest.length && (
                  <Link href={`/tools#${slug}`} className={cn("kp-card kp-card-hover flex items-center justify-between p-4 font-display text-[15px] font-extrabold uppercase tracking-tight text-ink", style.soft)}>
                    All {list.length} {style.label} tools <ArrowRight size={18} />
                  </Link>
                )}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
