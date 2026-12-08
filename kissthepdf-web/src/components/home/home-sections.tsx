import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { tools } from "@/config/tools";
import { categoryStyle } from "@/config/category-style";
import { CATEGORIES, PDF_CATEGORIES, categoryHref, isPdfCategory } from "@/config/categories";
import { ValueArt, valueKindFor } from "@/components/brand/value-art";
import { ToolIcon } from "@/components/layout/tool-icon";
import { cn } from "@/lib/utils";
import type { ToolCategory, ToolDefinition } from "@/types";
import { categoryBlurb, categoryHeading, categoryLabel } from "@/config/category-copy";
import { PROMPTS } from "@/features/tools/prompts/prompt-library-data";
import { NEW_TAB } from "@/lib/new-tab";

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
  Privacy: ["password-generator", "exif-remover", "encrypt-file"],
  Design: ["gradient-generator", "color-palette-generator", "favicon-generator"],
  Developer: ["json-formatter", "regex-tester", "jwt-decoder"],
  Data: ["csv-viewer", "csv-to-json", "csv-chart-maker"],
  Business: ["invoice-generator", "gst-calculator", "quotation-generator"],
  Utilities: ["emi-calculator", "qr-code-generator", "unit-converter"],
  Fonts: ["free-fonts", "premium-font-alternatives", "font-pairing"],
};


export function FeaturedCard({ tool: source, big}: { tool: ToolDefinition; big?: boolean}) {
  const tool = source;
  const style = categoryStyle(tool.category);
  return (
    <Link href={tool.href} {...NEW_TAB} className={cn("kp-card kp-card-hover group flex flex-col overflow-hidden", big && "md:row-span-2")}>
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
          {"Open"} <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
        </p>
      </div>
    </Link>
  );
}

/* ----------------------------------------------------------------- toolbox */

const PDF_COUNT = tools.filter((t) => isPdfCategory(t.category)).length;
/** The PDF jobs people come for most, as chips on the PDF tile. */
const PDF_POPULAR = [
  "merge-pdf",
  "compress-pdf",
  "edit-pdf",
  "fullscreen-pdf",
  "photo-album-pdf",
  "duplicate-pages",
  "highlight-pdf",
  "draw-signature",
  "split-pdf",
  "pdf-to-word",
  "jpg-to-pdf",
  "remove-pdf-password",
  "redact-pdf",
  "protect-pdf",
  "ocr-pdf",
];
/** Short chip labels for the hero; the full names are on the tiles below. */
const AREA_LABEL: Partial<Record<ToolCategory, string>> = { Privacy: "Privacy", Design: "Design", Developer: "Developer", Data: "Data", Business: "Business", Fonts: "Fonts", Text: "Text", Social: "Social", Utilities: "Utilities" };

const countIn = (cat: ToolCategory) => tools.filter((t) => t.category === cat).length;
/** What a category's count shows: the Prompts category counts its prompts, not its one library tool. */
const itemCount = (cat: ToolCategory) => (cat === "Prompts" ? PROMPTS.length : countIn(cat));
const itemUnit = (cat: ToolCategory) => (cat === "Prompts" ? "prompts" : "tools");
/** The categories outside the PDF toolkit that have tools, in display order. */
const GENERAL = CATEGORIES.filter((cat) => !isPdfCategory(cat) && countIn(cat) > 0);

/** What the site offers, one entry per kind of tool: PDF as a whole, then each general category. For the hero chips. */
export function homeAreas(): { label: string; count: number; href: string; tile: string; icon: string }[] {
  return [
    { label: "PDF", count: PDF_COUNT, href: "#pdf-tools", tile: "bg-sky", icon: "FileText" },
    ...GENERAL.map((cat) => ({ label: AREA_LABEL[cat] ?? categoryLabel(cat), count: itemCount(cat), href: categoryHref(cat), tile: categoryStyle(cat).tile, icon: categoryStyle(cat).icon })),
  ];
}

/**
 * Everything on the site in one screen: the PDF toolkit as one wide tile (its
 * most-used tools and its eight task hubs), then one compact tile per general
 * category with its count and three example tools.
 */
export function Toolbox() {
  const pdfPopular = PDF_POPULAR.map((id) => byId.get(id)).filter((tool): tool is ToolDefinition => !!tool);
  return (
    <section id="categories" aria-labelledby="categories-heading" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-8 sm:px-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="font-mono text-[12px] font-bold uppercase tracking-[0.14em] text-ink-muted">{"The toolbox"}</p>
          <h2 id="categories-heading" className="mt-2 font-display text-[clamp(1.75rem,3.4vw,2.5rem)] font-extrabold leading-[1.02] tracking-[-0.04em] text-ink">
            {`${tools.length} free PDF & web tools, by category`}
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{"Pick a PDF or web tool below. Every tool opens instantly in your browser with no sign-up, no upload and no watermark."}</p>
        </div>
        <Link href={"/tools"} className="kp-btn-secondary !rounded-xl">
          {"Browse all tools"} <ArrowRight size={16} />
        </Link>
      </div>

      {/* PDF: one wide tile */}
      <div id="pdf-tools" className="kp-card scroll-mt-20 overflow-hidden">
        <div className="relative flex flex-wrap items-center gap-x-4 gap-y-2 border-b-2 border-ink bg-sky p-4">
          <span className="kp-tile h-11 w-11 shrink-0 bg-white">
            <ToolIcon name="FileText" size={19} strokeWidth={2.2} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-xl font-extrabold uppercase leading-none tracking-tight text-ink">{"Free Online PDF Editor & Toolkit"}</h3>
            <p className="mt-1 text-sm font-medium text-ink">{"Merge, compress, edit, highlight, sign, convert, unlock and view PDFs full screen in your browser — no upload."}</p>
          </div>
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-ink">{`${PDF_COUNT} tools`}</span>
        </div>
        <div className="space-y-3 p-4">
          <ul className="flex flex-wrap gap-1.5">
            {pdfPopular.map((tool) => (
              <li key={tool.id}>
                <Link href={tool.href} {...NEW_TAB} className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-white py-0.5 pl-1 pr-2.5 text-[13px] font-bold text-ink hover:-translate-y-px">
                  <span className={cn("kp-tile h-5 w-5 rounded-full !shadow-none", categoryStyle(tool.category).tile)}>
                    <ToolIcon name={tool.icon} size={11} strokeWidth={2.4} aria-hidden="true" />
                  </span>
                  {tool.name}
                </Link>
              </li>
            ))}
          </ul>
          <p className="flex flex-wrap items-center gap-1.5 border-t-2 border-dashed border-ink/15 pt-3">
            <span className="mr-1 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-ink-muted">{"By task"}</span>
            {PDF_CATEGORIES.map((cat) => (
              <Link key={cat} href={categoryHref(cat)} className={cn("rounded-full border-2 border-ink px-2.5 py-0.5 text-xs font-bold text-ink hover:-translate-y-px", categoryStyle(cat).soft)}>
                {categoryHeading(cat)} <span className="font-mono text-[10px] text-ink-muted">{itemCount(cat)}</span>
              </Link>
            ))}
          </p>
        </div>
      </div>

      {/* Everything else: one tile per category */}
      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GENERAL.map((cat) => {
          const style = categoryStyle(cat);
          const label = categoryLabel(cat);
          const count = itemCount(cat);
          const examples = (FEATURED[cat] ?? []).map((id) => byId.get(id)).filter((tool): tool is ToolDefinition => !!tool);
          return (
            <li key={cat} className="kp-card flex flex-col overflow-hidden">
              <Link href={categoryHref(cat)} aria-label={`${label}: all ${count} ${itemUnit(cat)}`} className={cn("group flex items-center gap-3 border-b-2 border-ink p-3", style.band)}>
                <span className="kp-tile h-9 w-9 shrink-0 bg-white">
                  <ToolIcon name={style.icon} size={16} strokeWidth={2.2} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-[16px] font-extrabold uppercase leading-none tracking-tight">{label}</span>
                  <span className="mt-1 block font-mono text-[11px] font-bold uppercase tracking-[0.14em]">{`${count} ${itemUnit(cat)}`}</span>
                </span>
                <ArrowRight size={16} className="shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
              <div className="flex flex-1 flex-col gap-2.5 p-3">
                <p className="text-[13px] leading-relaxed text-ink-soft">{categoryBlurb(cat)}</p>
                {examples.length > 0 && (
                  <ul className="mt-auto flex flex-wrap gap-1.5">
                    {examples.map((tool) => (
                      <li key={tool.id}>
                        <Link href={tool.href} {...NEW_TAB} className={cn("inline-block rounded-full border-2 border-ink px-2.5 py-0.5 text-xs font-bold text-ink hover:-translate-y-px", style.soft)}>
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
