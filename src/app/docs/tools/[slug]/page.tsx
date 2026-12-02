import type { Metadata } from "next";
import { jsonLd as serializeJsonLd } from "@/lib/json-ld";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Cpu, ExternalLink, Layers, ShieldCheck } from "lucide-react";
import { tools } from "@/config/tools";
import { siteConfig } from "@/config/site";
import { CATEGORY_DETAILS as CategoryMap } from "@/config/docs";
import { categoryHref } from "@/config/categories";
import { findCategoryBySlug, slugifyCategory } from "@/lib/docs-utils";
import { getToolDoc, isToolDocIndexable } from "@/lib/tool-docs";
import { baseOpenGraph } from "@/lib/og";
import { DocsToc } from "@/components/docs/docs-toc";
import { DocsCTA } from "@/components/docs/docs-cta";
import { CategoryTile, DocsCallout, DocsCard, DocsPageHeader } from "@/components/docs/docs-ui";
import type { ToolDefinition } from "@/types";
import { pageMetadata, pickDescription, pickTitle } from "@/lib/seo";
import { DOCS_SUFFIX } from "@/config/seo/pages";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";

/**
 * /docs/tools/<slug>: a category index or one tool's reference page.
 *
 * The tool page (/merge-pdf) is where the task gets done; this page is the
 * reference: how the tool works, its settings and defaults, its limits and its
 * error messages. That content comes from src/content/tool-docs/data/<id>.json,
 * which is derived from the tool's code. A tool with no such file (or one
 * marked `index: false`) is served noindex and left out of the sitemap, so the
 * site never asks search engines to index a page that only repeats the tool page.
 */

interface Props {
  params: Promise<{ slug: string }>;
}

// Every valid slug is known at build time (the reference data is read from disk then).
export const dynamicParams = false;

export function generateStaticParams() {
  return [...Object.keys(CategoryMap).map((slug) => ({ slug })), ...tools.map((t) => ({ slug: t.id }))];
}

const NOINDEX = { index: false, follow: true } as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const path = `/docs/tools/${slug}`;

  const cat = findCategoryBySlug(slug);
  if (cat) {
    const lead = `What each ${cat.name} tool runs on, the files it accepts and the limits it enforces`;
    return pageMetadata({
      title: `${cat.name} Tools Reference: Engines & Limits`,
      description: pickDescription([
        `${lead}, with a link to every tool's own settings and troubleshooting page.`,
        `${lead}, with a link to every tool's settings and troubleshooting page.`,
        `${lead}, with a link to each tool's settings and troubleshooting notes.`,
        `${lead}, plus links to each tool's settings and troubleshooting.`,
      ]),
      path,
      titleSuffix: DOCS_SUFFIX,
      // A category whose tools have no reference data yet would only repeat the /tools hub.
      noindex: !tools.some((t) => t.category.toLowerCase() === cat.name.toLowerCase() && isToolDocIndexable(t.id)),
    });
  }

  const tool = tools.find((t) => t.id === slug);
  if (tool) {
    const doc = getToolDoc(tool.id);
    return pageMetadata({
      title: pickTitle([`${tool.name} – Settings, Limits & Troubleshooting`, `${tool.name} – Settings, Limits & Fixes`, `${tool.name} – Settings & Limits`, `${tool.name} Reference`]),
      // The reference data's own description, topped up when it is a little short of a full snippet.
      description: doc?.metaDescription
        ? pickDescription([
            doc.metaDescription,
            `${doc.metaDescription} Runs in your browser, no upload.`,
            `${doc.metaDescription} Runs in your browser.`,
            `${doc.metaDescription} No upload.`,
          ])
        : `Reference page for ${tool.name}. Open the tool to use it.`,
      path,
      titleSuffix: DOCS_SUFFIX,
      noindex: !isToolDocIndexable(tool.id),
    });
  }

  return { title: "Documentation Page Not Found", robots: NOINDEX };
}

const H2 = "font-display text-2xl font-extrabold tracking-tight text-ink";
const PROSE = "text-[15.5px] leading-[1.75] text-ink-soft";

export default async function ToolOrCategoryDocPage({ params }: Props) {
  const { slug } = await params;

  const cat = findCategoryBySlug(slug);
  if (cat) return <CategoryReference cat={cat} />;

  const tool = tools.find((t) => t.id === slug);
  if (tool) return <ToolReference tool={tool} />;

  notFound();
}

/* ------------------------------------------------------------- category */

function CategoryReference({ cat }: { cat: { name: string; slug: string } }) {
  const categoryTools = tools.filter((t) => t.category.toLowerCase() === cat.name.toLowerCase());
  const documented = categoryTools.filter((t) => getToolDoc(t.id));
  // The engines behind this category, most used first.
  const engineCounts = new Map<string, number>();
  for (const t of documented) for (const engine of getToolDoc(t.id)!.howItWorks.engine) engineCounts.set(engine, (engineCounts.get(engine) ?? 0) + 1);
  const engines = [...engineCounts].sort((a, b) => b[1] - a[1]);

  const headings = [
    { id: "reference", text: "Tool reference", level: 2 },
    ...(engines.length ? [{ id: "engines", text: "What these tools run on", level: 2 }] : []),
    { id: "other-categories", text: "Other categories", level: 2 },
  ];

  return (
    <div className="flex gap-10">
      <BreadcrumbJsonLd trail={[{ name: "Documentation", path: "/docs" }, { name: "Tools reference", path: "/docs/tools" }, { name: `${cat.name} tools`, path: `/docs/tools/${cat.slug}` }]} />
      <div className="min-w-0 flex-1 space-y-8">
        <DocsPageHeader
          eyebrow="Category reference"
          eyebrowIcon={<Layers size={13} />}
          title={
            <span className="flex items-center gap-4">
              <CategoryTile category={cat.name} size="lg" />
              {cat.name} tools reference
            </span>
          }
          lead={
            documented.length
              ? `A lookup table for the ${categoryTools.length} ${cat.name} tools: the engine each one runs on, the files it accepts and the size limit it enforces. Each row links to that tool's settings, limits and troubleshooting page.`
              : `The ${categoryTools.length} ${cat.name} tools, each with a one-line summary and a link to the tool. Every one runs in your browser; detailed reference pages are being added.`
          }
        >
          <Link href={categoryHref(cat.name)} className="kp-btn-primary">
            Use the {cat.name} tools <ExternalLink size={15} />
          </Link>
        </DocsPageHeader>

        <section id="reference" className="scroll-mt-24 space-y-4">
          <h2 className={H2}>Tool reference</h2>
          <div className="space-y-3">
            {categoryTools.map((t) => {
              const doc = getToolDoc(t.id);
              return (
                <div key={t.id} className="kp-card space-y-3 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-[17px] font-extrabold text-ink">{t.name}</h3>
                    <span className="flex flex-wrap gap-x-4 gap-y-1 font-display text-[12px] font-bold uppercase tracking-wide">
                      <Link href={`/docs/tools/${t.id}`} className="flex items-center gap-1 text-ink hover:text-violet">
                        Reference <ArrowRight size={13} />
                      </Link>
                      <Link href={t.href} className="flex items-center gap-1 text-violet hover:underline">
                        Open tool <ExternalLink size={12} />
                      </Link>
                    </span>
                  </div>
                  {doc ? (
                    <dl className="grid gap-x-6 gap-y-2 text-[13.5px] leading-relaxed sm:grid-cols-[7rem_1fr]">
                      <dt className="font-bold text-ink">Runs on</dt>
                      <dd className="text-ink-soft">{doc.howItWorks.engine.join(", ")}</dd>
                      <dt className="font-bold text-ink">Accepts</dt>
                      <dd className="text-ink-soft">{doc.limits.inputs}</dd>
                      <dt className="font-bold text-ink">Produces</dt>
                      <dd className="text-ink-soft">{doc.limits.output}</dd>
                      <dt className="font-bold text-ink">Size limit</dt>
                      <dd className="text-ink-soft">{doc.limits.fileSize}</dd>
                    </dl>
                  ) : (
                    <p className="text-[13.5px] leading-relaxed text-ink-soft">{t.description}</p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {engines.length > 0 && (
          <DocsCard id="engines" title="What these tools run on" icon={<Cpu size={18} />}>
            <ul className="space-y-1.5 text-[14.5px] text-ink-soft">
              {engines.map(([engine, count]) => (
                <li key={engine} className="flex items-baseline justify-between gap-4 border-b-2 border-dashed border-ink/10 pb-1.5 last:border-0">
                  <span className="font-semibold text-ink">{engine}</span>
                  <span className="shrink-0 font-mono text-[12px]">
                    {count} of {documented.length} tools
                  </span>
                </li>
              ))}
            </ul>
          </DocsCard>
        )}

        <section id="other-categories" className="scroll-mt-24 space-y-4">
          <h2 className={H2}>Other categories</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Object.values(CategoryMap)
              .filter((c) => c.slug !== cat.slug)
              .map((c) => (
                <Link key={c.slug} href={`/docs/tools/${c.slug}`} className="kp-card kp-card-hover flex items-center gap-2 p-3 text-[13px] font-bold text-ink">
                  <CategoryTile category={c.name} size="sm" className="shadow-none" />
                  <span className="truncate">{c.name}</span>
                </Link>
              ))}
          </div>
        </section>

        <DocsCTA />
      </div>

      <DocsToc headings={headings} />
    </div>
  );
}

/* ----------------------------------------------------------------- tool */

function ToolReference({ tool }: { tool: ToolDefinition }) {
  const doc = getToolDoc(tool.id);
  const categorySlug = slugifyCategory(tool.category);
  const byId = new Map(tools.map((t) => [t.id, t]));

  const backLink = (
    <Link href={`/docs/tools/${categorySlug}`} className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-soft hover:text-ink hover:underline">
      <ArrowLeft size={14} />
      {tool.category} tools reference
    </Link>
  );

  // No reference data: a signpost to the tool, served noindex (see generateMetadata).
  if (!doc) {
    return (
      <div className="max-w-2xl space-y-6">
        {backLink}
        <h1 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-ink">{tool.name} reference</h1>
        <p className={PROSE}>The reference for this tool has not been written yet. The tool itself is available.</p>
        <Link href={tool.href} className="kp-btn-primary">
          Open {tool.name} <ExternalLink size={15} />
        </Link>
      </div>
    );
  }

  const related = doc.related.map((id) => byId.get(id)).filter((t): t is ToolDefinition => !!t);
  const headings = [
    { id: "how-it-works", text: "How it works", level: 2 },
    ...(doc.options.length ? [{ id: "options", text: "Options and defaults", level: 2 }] : []),
    { id: "limits", text: "Limits and supported inputs", level: 2 },
    ...(doc.errors.length ? [{ id: "errors", text: "Errors and fixes", level: 2 }] : []),
    { id: "privacy", text: "What happens to your file", level: 2 },
    { id: "when-to-use", text: "When to use it", level: 2 },
    { id: "related-tools", text: "Related tools", level: 2 },
  ];

  const url = `${siteConfig.url}/docs/tools/${tool.id}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        "@id": url,
        url,
        headline: `${tool.name}: settings, limits and troubleshooting`,
        description: doc.metaDescription,
        about: { "@type": "SoftwareApplication", name: `${siteConfig.name} ${tool.name}`, url: `${siteConfig.url}${tool.href}`, applicationCategory: "UtilityApplication", operatingSystem: "Any (web browser)" },
        publisher: { "@type": "Organization", name: siteConfig.name, url: siteConfig.url },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Documentation", item: `${siteConfig.url}/docs` },
          { "@type": "ListItem", position: 2, name: "Tools", item: `${siteConfig.url}/docs/tools` },
          { "@type": "ListItem", position: 3, name: `${tool.category} tools`, item: `${siteConfig.url}/docs/tools/${categorySlug}` },
          { "@type": "ListItem", position: 4, name: tool.name, item: url },
        ],
      },
    ],
  };

  const limitRows: [string, string][] = [
    ["Accepts", doc.limits.inputs],
    ["Produces", doc.limits.output],
    ["Size limits", doc.limits.fileSize],
    ["Browser requirements", doc.limits.browsers],
    ["Phones and tablets", doc.limits.mobile],
  ];

  return (
    <div className="flex gap-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      <div className="min-w-0 flex-1 space-y-8">
        {backLink}

        <header className="space-y-4">
          <span className="kp-eyebrow">
            <BookOpen size={12} aria-hidden="true" />
            Reference
          </span>
          <h1 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-5xl">
            {tool.name}: settings, limits and troubleshooting
          </h1>
          <p className="text-[17px] leading-relaxed text-ink-soft">{doc.intro}</p>
          <Link href={tool.href} className="kp-btn-primary">
            Open {tool.name} <ExternalLink size={15} />
          </Link>
        </header>

        <DocsCard id="how-it-works" title="How it works" icon={<Cpu size={18} />}>
          <ul className="mb-4 flex flex-wrap gap-2" aria-label="Runs on">
            {doc.howItWorks.engine.map((engine) => (
              <li key={engine} className="rounded-full border-2 border-ink bg-cream px-2.5 py-0.5 font-mono text-[12px] font-bold text-ink">
                {engine}
              </li>
            ))}
          </ul>
          <div className="space-y-3">
            {doc.howItWorks.body.map((paragraph) => (
              <p key={paragraph} className={PROSE}>
                {paragraph}
              </p>
            ))}
          </div>
        </DocsCard>

        {doc.options.length > 0 && (
          <section id="options" className="scroll-mt-24 space-y-4">
            <h2 className={H2}>Options and defaults</h2>
            <div className="space-y-3">
              {doc.options.map((option) => (
                <div key={option.name} className="kp-card space-y-1.5 p-4">
                  <h3 className="font-display text-[16px] font-extrabold text-ink">{option.name}</h3>
                  <p className="text-[13.5px] text-ink">
                    <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted">Default </span>
                    {option.default}
                  </p>
                  <p className="text-[14.5px] leading-relaxed text-ink-soft">{option.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <DocsCard id="limits" title="Limits and supported inputs">
          <dl className="grid gap-x-6 gap-y-3 text-[14.5px] leading-relaxed sm:grid-cols-[11rem_1fr]">
            {limitRows.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="font-bold text-ink">{label}</dt>
                <dd className="text-ink-soft">{value}</dd>
              </div>
            ))}
          </dl>
          {doc.limits.notes.length > 0 && (
            <ul className="mt-5 space-y-2 border-t-2 border-dashed border-ink/15 pt-4 text-[14.5px] leading-relaxed text-ink-soft">
              {doc.limits.notes.map((note) => (
                <li key={note} className="flex items-start gap-2.5">
                  <AlertTriangle size={15} className="mt-1 shrink-0 text-ink" aria-hidden="true" />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          )}
        </DocsCard>

        {doc.errors.length > 0 && (
          <section id="errors" className="scroll-mt-24 space-y-4">
            <h2 className={H2}>Errors and fixes</h2>
            <div className="space-y-3">
              {doc.errors.map((error) => (
                <div key={error.message} className="kp-card space-y-2 p-4">
                  <h3 className="rounded-lg border-2 border-ink bg-coral-soft px-3 py-2 font-mono text-[13px] font-bold leading-relaxed text-ink">{error.message}</h3>
                  <p className="text-[14.5px] leading-relaxed text-ink-soft">
                    <strong className="text-ink">Why: </strong>
                    {error.cause}
                  </p>
                  <p className="text-[14.5px] leading-relaxed text-ink-soft">
                    <strong className="text-ink">Fix: </strong>
                    {error.fix}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section id="privacy" className="scroll-mt-24 space-y-4">
          <h2 className={H2}>What happens to your file</h2>
          <DocsCallout tone="success" icon={<ShieldCheck size={17} />}>
            {doc.privacy.summary}
          </DocsCallout>
          <ol className="space-y-2">
            {doc.privacy.steps.map((step, i) => (
              <li key={step} className="flex items-start gap-3 text-[14.5px] leading-relaxed text-ink-soft">
                <span className="kp-tile h-6 w-6 shrink-0 bg-butter font-display text-[11px] font-extrabold shadow-none">{i + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <DocsCard id="when-to-use" title="When to use it">
          <ul className="space-y-2 text-[14.5px] leading-relaxed text-ink-soft">
            {doc.useCases.map((useCase) => (
              <li key={useCase} className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-700" aria-hidden="true" />
                <span>{useCase}</span>
              </li>
            ))}
          </ul>
        </DocsCard>

        <section id="related-tools" className="scroll-mt-24 space-y-4">
          <h2 className={H2}>Related tools</h2>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {related.map((rel) => (
              <li key={rel.id} className="kp-card flex items-center justify-between gap-3 p-4">
                <span className="font-display text-[15px] font-extrabold text-ink">{rel.name}</span>
                <span className="flex shrink-0 gap-3 font-display text-[12px] font-bold uppercase tracking-wide">
                  <Link href={`/docs/tools/${rel.id}`} className="text-ink hover:text-violet">
                    Reference
                  </Link>
                  <Link href={rel.href} className="text-violet hover:underline">
                    Open
                  </Link>
                </span>
              </li>
            ))}
          </ul>
          <div className="kp-card flex flex-wrap items-center justify-between gap-4 bg-butter p-5">
            <p className="font-display text-lg font-extrabold text-ink">Ready to use {tool.name}?</p>
            <Link href={tool.href} className="kp-btn-ink">
              Open the tool <ExternalLink size={15} />
            </Link>
          </div>
        </section>
      </div>

      <DocsToc headings={headings} />
    </div>
  );
}
