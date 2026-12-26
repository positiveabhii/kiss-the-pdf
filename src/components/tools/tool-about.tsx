import Link from "@/i18n/link";
import { ArrowLeft, ArrowRight, Check, ServerOff } from "lucide-react";
import { siteConfig } from "@/config/site";
import { categoryStyle } from "@/config/category-style";
import { GuideText } from "@/components/guides/guide-text";
import { ToolIcon } from "@/components/layout/tool-icon";
import { ToolProof } from "@/components/tools/tool-proof";
import { formatDate } from "@/lib/site-facts";
import { cn } from "@/lib/utils";
import type { ToolChange } from "@/lib/tool-dates";
import type { ToolDefinition } from "@/types";
import type { GuideSection } from "@/content/guides/types";
import { NEW_TAB } from "@/lib/new-tab";
import { getLocale, getT } from "@/i18n/server";
import { LOCALE_INFO } from "@/i18n/locales";
import { rich } from "@/i18n/rich";
import { SpriteIcon } from "@/components/icons/sprite-icon";

export type AboutStep = { name: string; text: string };
export type AboutFaq = { question: string; answer: string };
export type PresetLink = { href: string; name: string };
export type AboutTable = NonNullable<ToolDefinition["tables"]>[number];

/**
 * The indexable copy of a tool page, shown below the tool: summary, steps,
 * FAQ, presets and related tools. The editor above keeps the first screen;
 * this section is where the page scrolls to (and what "About & FAQ" in the
 * top bar jumps to). Server component: the text is in the HTML, visible.
 */
export async function ToolAbout({
  tool,
  aboutHeading,
  intro,
  guideSections = [],
  steps,
  stepsHeading,
  faqs,
  faqHeading,
  presets,
  presetsHeading,
  backToBase,
  related,
  relatedHeading,
  updated,
  changes = [],
  tables = [],
}: {
  tool: ToolDefinition;
  aboutHeading?: string;
  intro: string;
  guideSections?: GuideSection[];
  steps: AboutStep[];
  stepsHeading: string;
  faqs: AboutFaq[];
  faqHeading: string;
  presets: PresetLink[];
  presetsHeading: string;
  /** On a preset page: the tool it is built on. */
  backToBase?: PresetLink;
  related: ToolDefinition[];
  relatedHeading: string;
  /** ISO date of the page's last real change; no date is shown without one. */
  updated?: string;
  /** The last few changes to this tool (from git history), newest first. */
  changes?: ToolChange[];
  /** Reference tables, rendered as HTML tables after the summary. */
  tables?: AboutTable[];
}) {
  const style = categoryStyle(tool.category);
  const locale = await getLocale();
  const t = await getT(locale);
  const tag = LOCALE_INFO[locale].tag;
  return (
    <section id="about-tool" aria-labelledby="about-tool-heading" className="scroll-mt-[74px] border-t-2 border-ink bg-cream px-4 py-10 sm:px-8 sm:py-14">
      <div className="mx-auto max-w-6xl space-y-10">
        {/* Summary */}
        <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr] lg:items-start">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-ink-muted">{t("About this tool")}</p>
            <h2 id="about-tool-heading" className="mt-2 font-display text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl">
              {aboutHeading || t("About {name}", { name: tool.name })}
            </h2>
            <p className="mt-4 max-w-3xl text-[16px] leading-[1.75] text-ink-soft">
              <GuideText text={intro} />
            </p>
            {tool.features && tool.features.length > 0 && (
              <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                {tool.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-[14.5px] font-medium text-ink">
                    <span className={cn("kp-tile mt-0.5 h-5 w-5 shrink-0 !rounded-md !shadow-none", style.tile)}>
                      <Check size={12} strokeWidth={3} aria-hidden="true" />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-semibold text-ink-muted">
              <span>
                {rich(t("Built and maintained by <a>{author}</a>", { author: siteConfig.author.name }), {
                  a: (c) => (
                    <Link href="/about" className="text-ink underline decoration-violet/50 decoration-2 underline-offset-[3px] hover:decoration-violet">
                      {c}
                    </Link>
                  ),
                })}
              </span>
              {updated && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    {rich(t("Updated <d>{date}</d>", { date: formatDate(updated, tag) }), { d: (c) => <time dateTime={updated}>{c}</time> })}
                  </span>
                </>
              )}
            </p>
            {changes.length > 0 && (
              <div className="mt-3 text-[13px] text-ink-muted">
                <p className="font-semibold">{t("Recent changes")}</p>
                <ul className="mt-1 space-y-0.5">
                  {changes.map((c) => (
                    <li key={`${c.date}-${c.subject}`} className="flex gap-2">
                      <time dateTime={c.date} className="shrink-0 tabular-nums">
                        {formatDate(c.date, tag)}
                      </time>
                      <span className="text-ink-soft">{c.subject}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Proof of the no-upload claim, the same two checks on every tool. */}
          <aside aria-label={t("Check that nothing is uploaded")} className="kp-card bg-mint-soft p-5">
            <p className="flex items-center gap-2 font-display text-[17px] font-extrabold text-ink">
              <ServerOff size={18} aria-hidden="true" /> {t("Your file stays on this device")}
            </p>
            <p className="mt-2 text-[14px] leading-relaxed text-ink-soft">
              {t("{name} runs in this browser tab. There is no upload step, so you can check it yourself:", { name: tool.name })}
            </p>
            <ol className="mt-3 space-y-2 text-[14px] leading-relaxed text-ink">
              <li className="flex gap-2.5">
                <span className="kp-tile h-6 w-6 shrink-0 rounded-full bg-white font-display text-[12px] font-extrabold">1</span>
                <span>{t("Open your browser's developer tools, go to the Network tab, then use the tool. No request carries your file.")}</span>
              </li>
              <li className="flex gap-2.5">
                <span className="kp-tile h-6 w-6 shrink-0 rounded-full bg-white font-display text-[12px] font-extrabold">2</span>
                <span>{t("Or load this page, switch on airplane mode, and run it. It still works.")}</span>
              </li>
            </ol>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
              <Link href="/check-if-pdf-tool-uploads-files" className="inline-flex items-center gap-1 text-[13px] font-bold text-violet-deep underline-offset-4 hover:underline">
                {t("How to check any tool for uploads")} <ArrowRight size={13} aria-hidden="true" />
              </Link>
              <Link href="/privacy" className="inline-flex items-center gap-1 text-[13px] font-bold text-violet-deep underline-offset-4 hover:underline">
                {t("How your data is handled")} <ArrowRight size={13} aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>

        {/* Measured results, screenshots and template galleries (generated by `npm run proof`). */}
        <ToolProof toolId={tool.id} toolName={tool.name} />

        {/* Reference tables (tool data such as modes, limits or rates), as real tables. */}
        {tables.map((table) => (
          <ReferenceTable key={table.caption} table={table} />
        ))}

        {/* How to */}
        {steps.length > 0 && (
          <div>
            <SectionHeading>{stepsHeading}</SectionHeading>
            <ol className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {steps.map((step, i) => (
                <li key={`${i}-${step.name}`} className="kp-card flex gap-3 p-4">
                  <span className="kp-tile h-8 w-8 shrink-0 rounded-full bg-butter font-display text-sm font-extrabold">{i + 1}</span>
                  <div className="min-w-0">
                    <h3 className="font-display text-[15.5px] font-extrabold leading-snug text-ink">{step.name}</h3>
                    <p className="mt-1 text-[14px] leading-relaxed text-ink-soft">
                      <GuideText text={step.text} />
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* Guide sections for tools whose detailed guidance lives in src/content/guides */}
        {guideSections.map((section) => {
          const blocks = section.blocks.filter((b) => b.type !== "steps");
          if (blocks.length === 0) return null;
          return (
            <div key={section.heading}>
              <SectionHeading>{section.heading}</SectionHeading>
              <div className="kp-card space-y-3 p-5 sm:p-6">
                {blocks.map((block, idx) => {
                  if (block.type === "p") {
                    return (
                      <p key={idx} className="text-[15px] leading-relaxed text-ink-soft">
                        <GuideText text={block.text} />
                      </p>
                    );
                  }
                  if (block.type === "list") {
                    return (
                      <ul key={idx} className="list-inside list-disc space-y-1.5 text-[14.5px] leading-relaxed text-ink-soft">
                        {block.items.map((item) => (
                          <li key={item}>
                            <GuideText text={item} />
                          </li>
                        ))}
                      </ul>
                    );
                  }
                  if (block.type === "tip") {
                    return (
                      <p key={idx} className="rounded-xl border-2 border-ink bg-butter-soft px-4 py-3 text-[14px] font-medium leading-relaxed text-ink">
                        <strong className="mr-1 font-extrabold">{t("Tip:")}</strong>
                        <GuideText text={block.text} />
                      </p>
                    );
                  }
                  return null;
                })}
              </div>
            </div>
          );
        })}

        {/* FAQ: open by default so the answers are visible; each can be folded. */}
        {faqs.length > 0 && (
          <div>
            <SectionHeading>{faqHeading}</SectionHeading>
            <div className="grid gap-3 lg:grid-cols-2">
              {faqs.map((faq) => (
                <details key={faq.question} open className="kp-card group self-start p-0 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-4 rounded-2xl px-4 py-3.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-lilac">
                    <h3 className="font-display text-[15.5px] font-extrabold leading-snug text-ink">{faq.question}</h3>
                    <span aria-hidden="true" className="mt-0.5 font-display text-lg font-extrabold leading-none text-ink transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="px-4 pb-4 text-[14.5px] leading-relaxed text-ink-soft">
                    <GuideText text={faq.answer} />
                  </p>
                </details>
              ))}
            </div>
          </div>
        )}

        {/* Preset pages built on this tool */}
        {(presets.length > 0 || backToBase) && (
          <div>
            <SectionHeading>{presetsHeading}</SectionHeading>
            <ul className="flex flex-wrap gap-2">
              {backToBase && (
                <li>
                  <Link href={backToBase.href} {...NEW_TAB} className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-ink px-3 py-1 text-sm font-bold text-white shadow-chunky-sm hover:-translate-y-px">
                    <ArrowLeft size={14} aria-hidden="true" /> {backToBase.name}
                  </Link>
                </li>
              )}
              {presets.map((p) => (
                <li key={p.href}>
                  <Link href={p.href} {...NEW_TAB} className={cn("inline-block rounded-full border-2 border-ink px-3 py-1 text-sm font-semibold text-ink shadow-chunky-sm hover:-translate-y-px", style.soft)}>
                    {p.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Related tools */}
        {related.length > 0 && (
          <div>
            <SectionHeading>{relatedHeading}</SectionHeading>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((rt) => {
                const s = categoryStyle(rt.category);
                return (
                  <li key={rt.id}>
                    <Link href={rt.href} {...NEW_TAB} className="kp-card kp-card-hover group flex h-full items-start gap-3 p-4">
                      <span className={cn("kp-tile h-10 w-10 shrink-0", s.tile)}>
                        <ToolIcon name={rt.icon} size={17} strokeWidth={2.2} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className="font-display text-[15.5px] font-extrabold tracking-tight text-ink">{rt.name}</span>
                          <SpriteIcon name="ArrowRight" size={15} className="shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
                        </span>
                        <span className="mt-1 block text-[13px] leading-relaxed text-ink-soft">{rt.description}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

/** An accessible data table: caption, column headers, and the first cell of each row as its row header. Scrolls sideways on narrow screens. */
function ReferenceTable({ table }: { table: AboutTable }) {
  return (
    <div className="kp-card overflow-x-auto p-0" role="region" aria-label={table.caption} tabIndex={0}>
      <table className="w-full min-w-[480px] border-collapse text-left text-[14px]">
        <caption className="px-4 pb-2 pt-4 text-left font-display text-[17px] font-extrabold tracking-tight text-ink">{table.caption}</caption>
        <thead>
          <tr className="border-y-2 border-ink bg-paper">
            {table.columns.map((col) => (
              <th key={col} scope="col" className="px-4 py-2 font-display text-[13px] font-extrabold uppercase tracking-wide text-ink">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, r) => (
            <tr key={`${r}-${row[0]}`} className="border-b border-ink/15 last:border-b-0">
              {row.map((cell, c) =>
                c === 0 ? (
                  <th key={c} scope="row" className="px-4 py-2 align-top font-semibold text-ink">
                    <GuideText text={cell} />
                  </th>
                ) : (
                  <td key={c} className="px-4 py-2 align-top text-ink-soft">
                    <GuideText text={cell} />
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-center gap-4">
      <h2 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-[28px]">{children}</h2>
      <span className="h-0.5 flex-1 bg-ink" aria-hidden="true" />
    </div>
  );
}
