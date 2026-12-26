import Link from "@/i18n/link";
import { ArrowRight, Download } from "lucide-react";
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
import { getAllTemplates, templatePath } from "@/lib/templates";
import { getLocale, getT } from "@/i18n/server";
import { msg } from "@/i18n/msg";
import { applyToolTranslation, loadToolTranslations } from "@/i18n/tool-content";
import { SpriteIcon } from "@/components/icons/sprite-icon";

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
  Images: ["compress-image", "resize-image", "image-converter"],
  Video: ["video-editor", "video-trimmer", "compress-video"],
  Privacy: ["password-generator", "exif-remover", "encrypt-file"],
  Design: ["gradient-generator", "color-palette-generator", "favicon-generator"],
  Developer: ["json-formatter", "regex-tester", "jwt-decoder"],
  Data: ["csv-viewer", "csv-to-json", "csv-chart-maker"],
  Business: ["invoice-generator", "gst-calculator", "quotation-generator"],
  Utilities: ["emi-calculator", "qr-code-generator", "unit-converter"],
  Fonts: ["free-fonts", "premium-font-alternatives", "font-pairing"],
};


export async function FeaturedCard({ tool: source, big}: { tool: ToolDefinition; big?: boolean}) {
  const locale = await getLocale();
  const t = await getT(locale);
  // Shown in the page's language (re-applying a translation to an already translated tool is harmless).
  const tool = applyToolTranslation(source, (await loadToolTranslations(locale))[source.id]);
  const style = categoryStyle(tool.category);
  return (
    <Link href={tool.href} {...NEW_TAB} className={cn("kp-card kp-card-hover group flex flex-col overflow-hidden", big && "md:row-span-2")}>
      <div className={cn("relative border-b-2 border-ink", big ? "h-56 md:h-auto md:flex-1" : "h-40")}>
        <ValueArt kind={valueKindFor(tool.id, tool.category)} tone={style.soft} size={big ? "lg" : "sm"} className="h-full min-h-full rounded-none border-0" t={t} />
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
          {t("Open")} <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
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
const AREA_LABEL: Partial<Record<ToolCategory, string>> = {
  Privacy: msg("Privacy"),
  Images: msg("Images"),
  Audio: msg("Audio"),
  Video: msg("Video"),
  Design: msg("Design"),
  Developer: msg("Developer"),
  Data: msg("Data"),
  Business: msg("Business"),
  Fonts: msg("Fonts"),
  Text: msg("Text"),
  Social: msg("Social"),
  Utilities: msg("Utilities"),
};

const countIn = (cat: ToolCategory) => tools.filter((t) => t.category === cat).length;
/** What a category's count shows: the Prompts category counts its prompts, not its one library tool. */
const itemCount = (cat: ToolCategory) => (cat === "Prompts" ? PROMPTS.length : countIn(cat));
/** "12 tools" / "40 prompts" as one translatable phrase. */
const itemCountLabel = (cat: ToolCategory, count: number, t: (s: string, v?: Record<string, number>) => string) =>
  cat === "Prompts" ? t("{count} prompts", { count }) : t("{count} tools", { count });
/** The categories outside the PDF toolkit that have tools, in display order. */
const GENERAL = CATEGORIES.filter((cat) => !isPdfCategory(cat) && countIn(cat) > 0);

/** What the site offers, one entry per kind of tool: PDF as a whole, then each general category. For the hero chips. Labels are English (msg-marked); translate where shown. */
export function homeAreas(): { label: string; count: number; href: string; tile: string; icon: string }[] {
  return [
    { label: "PDF", count: PDF_COUNT, href: "#pdf-tools", tile: "bg-sky", icon: "FileText" },
    ...GENERAL.map((cat) => ({ label: AREA_LABEL[cat] ?? categoryLabel(cat), count: itemCount(cat), href: categoryHref(cat), tile: categoryStyle(cat).tile, icon: categoryStyle(cat).icon })),
    { label: msg("Templates"), count: getAllTemplates().length, href: "#templates-assets", tile: "bg-butter", icon: "FileSpreadsheet" },
  ];
}

/**
 * Everything on the site in one screen: the PDF toolkit as one wide tile (its
 * most-used tools and its eight task hubs), then one compact tile per general
 * category with its count and three example tools.
 */
export async function Toolbox() {
  const locale = await getLocale();
  const t = await getT(locale);
  const trs = await loadToolTranslations(locale);
  const local = (tool: ToolDefinition) => applyToolTranslation(tool, trs[tool.id]);
  const pdfPopular = PDF_POPULAR.map((id) => byId.get(id)).filter((tool): tool is ToolDefinition => !!tool).map(local);
  const templates = getAllTemplates();
  return (
    <section id="categories" aria-labelledby="categories-heading" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-8 sm:px-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="font-mono text-[12px] font-bold uppercase tracking-[0.14em] text-ink-muted">{t("The toolbox")}</p>
          <h2 id="categories-heading" className="mt-2 font-display text-[clamp(1.75rem,3.4vw,2.5rem)] font-extrabold leading-[1.02] tracking-[-0.04em] text-ink">
            {t("{count} free PDF & web tools, by category", { count: tools.length })}
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{t("Pick a PDF or web tool below. Every tool opens instantly in your browser with no sign-up, no upload and no watermark.")}</p>
        </div>
        <Link href={"/tools"} className="kp-btn-secondary !rounded-xl">
          {t("Browse all tools")} <ArrowRight size={16} />
        </Link>
      </div>

      {/* PDF: one wide tile */}
      <div id="pdf-tools" className="kp-card scroll-mt-20 overflow-hidden">
        <div className="relative flex flex-wrap items-center gap-x-4 gap-y-2 border-b-2 border-ink bg-sky p-4">
          <span className="kp-tile h-11 w-11 shrink-0 bg-white">
            <ToolIcon name="FileText" size={19} strokeWidth={2.2} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-xl font-extrabold uppercase leading-none tracking-tight text-ink">{t("Free Online PDF Editor & Toolkit")}</h3>
            <p className="mt-1 text-sm font-medium text-ink">{t("Merge, compress, edit, highlight, sign, convert, unlock and view PDFs full screen in your browser — no upload.")}</p>
          </div>
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-ink">{t("{count} tools", { count: PDF_COUNT })}</span>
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
            <span className="mr-1 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-ink-muted">{t("By task")}</span>
            {PDF_CATEGORIES.map((cat) => (
              <Link key={cat} href={categoryHref(cat)} className={cn("rounded-full border-2 border-ink px-2.5 py-0.5 text-xs font-bold text-ink hover:-translate-y-px", categoryStyle(cat).soft)}>
                {t(categoryHeading(cat))} <span className="font-mono text-[10px] text-ink-muted">{itemCount(cat)}</span>
              </Link>
            ))}
          </p>
        </div>
      </div>

      {/* Everything else: one tile per category */}
      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GENERAL.map((cat) => {
          const style = categoryStyle(cat);
          const label = t(categoryLabel(cat));
          const count = itemCount(cat);
          const countLabel = itemCountLabel(cat, count, t);
          const examples = (FEATURED[cat] ?? []).map((id) => byId.get(id)).filter((tool): tool is ToolDefinition => !!tool).map(local);
          return (
            <li key={cat} className="kp-card flex flex-col overflow-hidden">
              <Link href={categoryHref(cat)} aria-label={t("{label}: all {items}", { label, items: countLabel })} className={cn("group flex items-center gap-3 border-b-2 border-ink p-3", style.band)}>
                <span className="kp-tile h-9 w-9 shrink-0 bg-white">
                  <ToolIcon name={style.icon} size={16} strokeWidth={2.2} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-[16px] font-extrabold uppercase leading-none tracking-tight">{label}</span>
                  <span className="mt-1 block font-mono text-[11px] font-bold uppercase tracking-[0.14em]">{countLabel}</span>
                </span>
                <SpriteIcon name="ArrowRight" size={16} className="shrink-0 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <div className="flex flex-1 flex-col gap-2.5 p-3">
                <p className="text-[13px] leading-relaxed text-ink-soft">{t(categoryBlurb(cat))}</p>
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

      {/* Free Downloadable Assets & Templates category tile + preview strip */}
      <div id="templates-assets" className="kp-card mt-6 scroll-mt-20 overflow-hidden">
        <div className="relative flex flex-wrap items-center gap-x-4 gap-y-2 border-b-2 border-ink bg-butter p-4">
          <span className="kp-tile h-11 w-11 shrink-0 bg-white">
            <ToolIcon name="FileSpreadsheet" size={19} strokeWidth={2.2} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-xl font-extrabold uppercase leading-none tracking-tight text-ink">
              {t("Templates & Free Downloadable Assets")}
            </h3>
            <p className="mt-1 text-sm font-medium text-ink">
              {t("Excel & Google Sheets (.xlsx) templates with Indian ₹ formats, open-source fonts, AI prompt packs, and official exam presets.")}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href={templatePath()} className="inline-flex items-center gap-1 rounded-xl border-2 border-ink bg-violet px-3.5 py-1.5 font-display text-xs font-extrabold text-white shadow-chunky-sm hover:-translate-y-px">
              {t("All Templates ({count})", { count: templates.length })} <ArrowRight size={13} aria-hidden="true" />
            </Link>
            <Link href={"/assets"} className="inline-flex items-center gap-1 rounded-xl border-2 border-ink bg-white px-3.5 py-1.5 font-display text-xs font-extrabold text-ink shadow-chunky-sm hover:-translate-y-px">
              {t("All Free Assets")} <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((tpl) => (
            <div key={tpl.slug} className="flex flex-col justify-between gap-3 rounded-xl border-2 border-ink bg-cream/40 p-3.5">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="rounded-full border border-ink bg-white px-2 py-0.5 text-ink">{tpl.category}</span>
                  <span className="font-mono text-ink-muted">{tpl.size} · .xlsx</span>
                </div>
                <h4 className="font-display text-base font-extrabold leading-tight text-ink">
                  <Link href={templatePath(tpl.slug)} className="hover:underline">
                    {tpl.title}
                  </Link>
                </h4>
                <p className="line-clamp-2 text-xs leading-relaxed text-ink-soft">{tpl.description}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Link href={templatePath(tpl.slug)} className="inline-flex items-center gap-1 rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink hover:bg-butter">
                  {t("Preview & Open")} <ArrowRight size={12} aria-hidden="true" />
                </Link>
                <a href={`/templates/${tpl.slug}.xlsx`} download className="inline-flex items-center gap-1 rounded-lg border-2 border-ink bg-mint px-2.5 py-1 text-xs font-bold text-ink hover:-translate-y-px">
                  <Download size={12} aria-hidden="true" /> .xlsx
                </a>
              </div>
            </div>
          ))}
          <Link href={"/assets"} className="flex flex-col justify-between gap-2 rounded-xl border-2 border-dashed border-ink bg-white p-3.5 transition-colors hover:bg-butter-soft">
            <div className="space-y-1">
              <span className="inline-block rounded-full border border-ink bg-lilac-soft px-2 py-0.5 text-[11px] font-bold text-ink">
                {t("Full Inventory")}
              </span>
              <h4 className="font-display text-base font-extrabold text-ink">{t("Browse Every Free Asset →")}</h4>
              <p className="text-xs leading-relaxed text-ink-soft">
                {t("Open-source fonts, Claude prompt packs, GST invoice & resume builders, plus all spreadsheet downloads in one view.")}
              </p>
            </div>
            <span className="font-mono text-xs font-bold text-ink underline">/assets →</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
