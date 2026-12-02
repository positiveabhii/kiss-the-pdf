import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { pdfToolIds, tools } from "@/config/tools";
import { categoryStyle } from "@/config/category-style";
import { CATEGORIES, categoryHref } from "@/config/categories";
import { ValueArt, valueKindFor } from "@/components/brand/value-art";
import { ToolIcon } from "@/components/layout/tool-icon";
import { cn } from "@/lib/utils";
import type { ToolCategory, ToolDefinition } from "@/types";
import { EN, type I18n } from "@/i18n/core";
import type { MessageKey } from "@/i18n/messages/en";

const byId = new Map(tools.map((t) => [t.id, t]));

/* ------------------------------------------------------- category sections */

/** Featured tools per category: the first one gets the big illustrated card. */
export const FEATURED: Partial<Record<ToolCategory, string[]>> = {
  Organization: ["merge-pdf", "split-pdf", "organize-pdf"],
  Pages: ["rotate-pdf", "crop-pdf", "resize-pdf"],
  Convert: ["pdf-to-jpg", "jpg-to-pdf", "pdf-to-txt"],
  Edit: ["edit-pdf", "highlight-pdf", "add-text"],
  Security: ["redact-pdf", "protect-pdf", "remove-pdf-password"],
  Forms: ["draw-signature", "fill-pdf-forms", "add-checkbox"],
  Enhancement: ["page-numbers", "watermark-pdf", "header-footer"],
  Reading: ["compress-pdf", "fullscreen-pdf", "diff-pdf"],
  AI: ["chat-with-pdf", "summarize-pdf", "compare-pdf"],
  Design: ["gradient-generator", "color-palette-generator", "favicon-generator"],
  Developer: ["json-formatter", "regex-tester", "jwt-decoder"],
  Data: ["csv-viewer", "csv-to-json", "csv-chart-maker"],
  Business: ["invoice-generator", "gst-calculator", "quotation-generator"],
  Utilities: ["emi-calculator", "qr-code-generator", "unit-converter"],
  Fonts: ["free-fonts", "premium-font-alternatives", "font-pairing"],
};

// Each category's heading and blurb are the messages `home.catHeading.<Category>` and `home.catBlurb.<Category>`.

export function FeaturedCard({ tool: source, big, i18n }: { tool: ToolDefinition; big?: boolean; i18n: I18n }) {
  const tool = i18n.tool(source);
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
          {i18n.t("home.open")} <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
        </p>
      </div>
    </Link>
  );
}

/* ------------------------------------------------------------ PDF spotlight */

/** The PDF categories, in sidebar order: the part of the site people know us for. */
const PDF_CATEGORIES: ToolCategory[] = ["Organization", "Pages", "Convert", "Edit", "Security", "Forms", "Enhancement", "Reading", "AI"];
const PDF_BIG = ["merge-pdf", "compress-pdf", "draw-signature"];
const PDF_MORE = ["split-pdf", "edit-pdf", "redact-pdf", "protect-pdf", "pdf-to-word", "pdf-to-jpg", "jpg-to-pdf", "ocr-pdf", "chat-with-pdf"];

/** Keeps the PDF strength front and centre: three illustrated tools, nine quick links and the PDF category hubs. */
export function PdfSpotlight({ i18n = EN }: { i18n?: I18n }) {
  const { t, href } = i18n;
  const big = PDF_BIG.map((id) => byId.get(id)).filter((tool): tool is ToolDefinition => !!tool);
  const more = PDF_MORE.map((id) => byId.get(id)).filter((tool): tool is ToolDefinition => !!tool);
  return (
    <section aria-labelledby="pdf-toolkit" className="px-4 py-12 sm:px-8">
      <div className="relative mb-5 overflow-hidden rounded-2xl border-2 border-ink bg-sky p-6 shadow-chunky sm:p-7">
        <div className="kp-dot-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="font-mono text-[12px] font-bold uppercase tracking-[0.14em] text-ink">{t("home.pdfEyebrow")}</p>
            <h2 id="pdf-toolkit" className="mt-2 font-display text-4xl font-extrabold uppercase leading-[0.92] tracking-[-0.045em] text-ink sm:text-5xl">
              {t("home.pdfHeading")}
            </h2>
            <p className="mt-2 text-[15px] font-medium text-ink">{t("home.pdfLead")}</p>
          </div>
          <span className="text-right text-ink">
            <span className="block font-display text-5xl font-extrabold leading-none tracking-tight">{pdfToolIds.size}</span>
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em]">{t("home.pdfTools")}</span>
          </span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {big[0] && <FeaturedCard tool={big[0]} big i18n={i18n} />}
        {big.slice(1).map((tool) => (
          <FeaturedCard key={tool.id} tool={tool} i18n={i18n} />
        ))}
      </div>

      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {more.map((source) => {
          const tool = i18n.tool(source);
          return (
            <li key={tool.id}>
              <Link href={tool.href} className="kp-card kp-card-hover flex h-full items-center gap-3 p-3">
                <span className={cn("kp-tile h-10 w-10 shrink-0", categoryStyle(tool.category).tile)}>
                  <ToolIcon name={tool.icon} size={17} strokeWidth={2.2} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block font-display text-[15px] font-extrabold leading-tight text-ink">{tool.name}</span>
                  <span className="mt-0.5 line-clamp-1 block text-xs text-ink-muted">{tool.description}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <p className="mt-5 flex flex-wrap items-center gap-2">
        <span className="mr-1 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-ink-muted">{t("home.pdfByCategory")}</span>
        {PDF_CATEGORIES.map((cat) => (
          <Link
            key={cat}
            href={href(categoryHref(cat))}
            className={cn("rounded-full border-2 border-ink px-3 py-1 font-display text-[13px] font-extrabold text-ink transition-transform hover:-translate-y-px", categoryStyle(cat).soft)}
          >
            {t(`home.catHeading.${cat}` as MessageKey)}
          </Link>
        ))}
      </p>
    </section>
  );
}

/* ------------------------------------------------------------ category grid */

/** Every category as one compact tile: colour, icon, tool count, a line of copy and three example tools. */
export function CategoryGrid({ i18n = EN }: { i18n?: I18n }) {
  const { t, href } = i18n;
  const counts = new Map<string, number>();
  for (const tool of tools) counts.set(tool.category, (counts.get(tool.category) ?? 0) + 1);
  const categories = CATEGORIES.filter((cat) => counts.get(cat));
  return (
    <section id="categories" aria-labelledby="categories-heading" className="scroll-mt-20 px-4 py-12 sm:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="font-mono text-[12px] font-bold uppercase tracking-[0.14em] text-ink-muted">{t("home.catGridEyebrow")}</p>
          <h2 id="categories-heading" className="mt-1 font-display text-4xl font-extrabold uppercase leading-[0.92] tracking-[-0.045em] text-ink sm:text-5xl">
            {t("home.catGridHeading", { count: categories.length })}
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-ink">{t("home.catGridLead", { count: tools.length })}</p>
        </div>
        <Link href={href("/tools")} className="kp-btn-secondary !rounded-xl">
          {t("home.browse")} <ArrowRight size={16} />
        </Link>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
        {categories.map((cat) => {
          const style = categoryStyle(cat);
          const dark = cat === "AI";
          const label = t(`categoryLabel.${cat}` as MessageKey);
          const count = counts.get(cat) ?? 0;
          const examples = (FEATURED[cat] ?? [])
            .map((id) => byId.get(id))
            .filter((tool): tool is ToolDefinition => !!tool)
            .map((tool) => i18n.tool(tool));
          return (
            <li key={cat} className="kp-card flex flex-col overflow-hidden">
              <Link
                href={href(categoryHref(cat))}
                aria-label={t("home.catAll", { count, label })}
                className={cn("group relative flex items-center gap-3 border-b-2 border-ink p-4", style.band, dark && "text-white")}
              >
                <span className={cn("kp-tile h-11 w-11 shrink-0", dark ? "bg-white text-ink" : "bg-white")}>
                  <ToolIcon name={style.icon} size={19} strokeWidth={2.2} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-lg font-extrabold uppercase leading-none tracking-tight">{t(`home.catHeading.${cat}` as MessageKey)}</span>
                  <span className="mt-1 block font-mono text-[11px] font-bold uppercase tracking-[0.14em]">{t("home.catCount", { count })}</span>
                </span>
                <ArrowRight size={18} className="shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
              <div className="flex flex-1 flex-col gap-3 p-4">
                <p className="text-sm leading-relaxed text-ink-soft">{t(`home.catBlurb.${cat}` as MessageKey)}</p>
                {examples.length > 0 && (
                  <ul className="mt-auto flex flex-wrap gap-1.5">
                    {examples.map((tool) => (
                      <li key={tool.id}>
                        <Link href={tool.href} className={cn("inline-block rounded-full border-2 border-ink px-2.5 py-0.5 text-xs font-bold text-ink hover:-translate-y-px", style.soft)}>
                          {tool.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
