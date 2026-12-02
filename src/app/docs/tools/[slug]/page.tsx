import type { Metadata } from "next";
import { baseOpenGraph } from "@/lib/og";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Layers, ArrowRight, ShieldCheck, CheckCircle2, AlertCircle, ArrowLeft, ExternalLink, Sparkles } from "lucide-react";
import { tools } from "@/config/tools";
import { siteConfig } from "@/config/site";
import { CATEGORY_DETAILS as CategoryMap } from "@/config/docs";
import { findCategoryBySlug, getToolDocDetails, slugifyCategory } from "@/lib/docs-utils";
import { DocsToc } from "@/components/docs/docs-toc";
import { DocsCTA } from "@/components/docs/docs-cta";
import { CategoryTile, DocsCallout, DocsCard, DocsPageHeader } from "@/components/docs/docs-ui";
import { ValueArt, valueKindFor } from "@/components/brand/value-art";
import { categoryStyle } from "@/config/category-style";

interface ToolOrCategoryDocPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const categoryParams = Object.keys(CategoryMap).map((slug) => ({ slug }));
  const toolParams = tools.map((t) => ({ slug: t.id }));
  return [...categoryParams, ...toolParams];
}

export async function generateMetadata({ params }: ToolOrCategoryDocPageProps): Promise<Metadata> {
  const { slug } = await params;

  // Check if category first
  const cat = findCategoryBySlug(slug);
  if (cat) {
    const title = `${cat.name} PDF Tools Reference`;
    const description = `${cat.description} Browse each tool's docs and common workflows.`;
    return { title, description, openGraph: { ...baseOpenGraph, title, description } };
  }

  // Check if tool
  const tool = tools.find((t) => t.id === slug);
  if (tool) {
    // Keep the description inside the ~120-160 character range search engines display.
    const full = `${tool.description} ${tool.name} docs: how to use it, supported formats, privacy, and limitations.`;
    const compact = `${tool.description} ${tool.name} docs: usage steps, formats, and privacy.`;
    const title = `${tool.name} Reference`;
    const description = full.length <= 158 ? full : compact;
    return { title, description, openGraph: { ...baseOpenGraph, title, description } };
  }

  return { title: "Documentation Page Not Found" };
}

export default async function ToolOrCategoryDocPage({ params }: ToolOrCategoryDocPageProps) {
  const { slug } = await params;

  // 1. Category page
  const cat = findCategoryBySlug(slug);
  if (cat) {
    const categoryTools = tools.filter((t) => t.category.toLowerCase() === cat.name.toLowerCase());
    const style = categoryStyle(cat.name);

    const headings = [
      { id: "overview", text: `What ${cat.name} Tools Do`, level: 2 },
      { id: "tools-list", text: `Tools in this Category (${categoryTools.length})`, level: 2 },
      { id: "workflows", text: "Common Workflows", level: 2 },
      { id: "other-categories", text: "Related Categories", level: 2 },
    ];

    return (
      <div className="flex gap-10">
        <div className="min-w-0 flex-1 space-y-8">
          <DocsPageHeader
            eyebrow="Category documentation"
            eyebrowIcon={<Layers size={13} />}
            title={
              <span className="flex items-center gap-4">
                <CategoryTile category={cat.name} size="lg" />
                {cat.name} PDF Tools
              </span>
            }
            lead={cat.description}
          />

          <DocsCard id="overview" title={`What ${cat.name} Tools Do`} className={style.soft}>
            <p className="text-[16px] leading-[1.75] text-ink-soft">{cat.summary}</p>
          </DocsCard>

          <section id="tools-list" className="scroll-mt-24 space-y-4">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Tools in this Category ({categoryTools.length})</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {categoryTools.map((t) => {
                const isImplemented = t.status === "implemented";
                return (
                  <Link key={t.id} href={`/docs/tools/${t.id}`} className="kp-card kp-card-hover group flex flex-col gap-2 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-[15px] font-extrabold text-ink">{t.name}</h3>
                      {isImplemented ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border-2 border-ink bg-mint px-1.5 text-[10px] font-bold text-ink">
                          <CheckCircle2 size={10} /> Active
                        </span>
                      ) : (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border-2 border-ink bg-butter px-1.5 text-[10px] font-bold text-ink">
                          <AlertCircle size={10} /> Roadmap
                        </span>
                      )}
                    </div>
                    <p className="line-clamp-2 text-[13px] leading-relaxed text-ink-soft">{t.description}</p>
                    <span className="flex items-center justify-between border-t-2 border-dashed border-ink/15 pt-2 font-display text-[11px] font-bold uppercase tracking-wide text-ink">
                      View specifications & step-by-step
                      <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>

          <DocsCard id="workflows" title="Common Workflows">
            <ol className="space-y-2.5">
              {cat.workflows.map((wf, idx) => (
                <li key={idx} className="flex items-start gap-3 rounded-xl border-2 border-ink bg-cream p-3 text-[15px] leading-relaxed text-ink-soft">
                  <span className="kp-tile h-7 w-7 shrink-0 bg-butter font-display text-xs font-extrabold shadow-none">{idx + 1}</span>
                  <span>{wf}</span>
                </li>
              ))}
            </ol>
          </DocsCard>

          <section id="other-categories" className="scroll-mt-24 space-y-4">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Related Tool Categories</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {Object.values(CategoryMap)
                .filter((c) => c.slug !== cat.slug)
                .slice(0, 4)
                .map((c) => (
                  <Link key={c.slug} href={`/docs/tools/${c.slug}`} className="kp-card kp-card-hover flex items-center gap-2 p-3 text-[13px] font-bold text-ink">
                    <CategoryTile category={c.name} size="sm" className="shadow-none" />
                    <span className="truncate">{c.name} Tools</span>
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

  // 2. Tool page
  const tool = tools.find((t) => t.id === slug);
  if (tool) {
    const details = getToolDocDetails(tool);
    const isImplemented = tool.status === "implemented";
    const style = categoryStyle(tool.category);

    const headings = [
      { id: "what-it-does", text: "What It Does", level: 2 },
      { id: "when-to-use", text: "When to Use It", level: 2 },
      { id: "how-to-use", text: "How to Use It", level: 2 },
      { id: "inputs-and-outputs", text: "Input & Output Formats", level: 2 },
      { id: "privacy", text: "Privacy & Data Security", level: 2 },
      { id: "limitations", text: "Known Limitations", level: 2 },
      { id: "related-tools", text: "Related Tools", level: 2 },
    ];

    const jsonLdBreadcrumbs = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Documentation", item: `${siteConfig.url}/docs` },
        { "@type": "ListItem", position: 2, name: "Tools", item: `${siteConfig.url}/docs/tools` },
        { "@type": "ListItem", position: 3, name: `${tool.category} tools`, item: `${siteConfig.url}/docs/tools/${slugifyCategory(tool.category)}` },
        { "@type": "ListItem", position: 4, name: tool.name, item: `${siteConfig.url}/docs/tools/${tool.id}` },
      ],
    };

    return (
      <div className="flex gap-10">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdBreadcrumbs) }} />
        <div className="min-w-0 flex-1 space-y-8">
          <Link
            href={`/docs/tools/${tool.category.toLowerCase()}`}
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-soft hover:text-ink hover:underline"
          >
            <ArrowLeft size={14} />
            Back to {tool.category} Tools
          </Link>

          {/* Header + "what you get" */}
          <div className="grid items-center gap-6 md:grid-cols-[1.2fr_1fr]">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="kp-eyebrow">
                  <CategoryTile category={tool.category} size="sm" className="h-5 w-5 rounded-md shadow-none" />
                  {tool.category}
                </span>
                {isImplemented ? (
                  <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-mint px-2.5 py-0.5 text-xs font-bold text-ink">
                    <CheckCircle2 size={13} /> Implementation Available
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-butter px-2.5 py-0.5 text-xs font-bold text-ink">
                    <AlertCircle size={13} /> Documentation Placeholder — Implementation pending
                  </span>
                )}
              </div>
              <h1 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-5xl">{tool.name}</h1>
              <p className="text-[17px] leading-relaxed text-ink-soft">{tool.description}</p>
              <Link href={tool.href} className="kp-btn-primary">
                Open the tool <ExternalLink size={15} />
              </Link>
            </div>
            <div className="space-y-2">
              <p className="kp-label flex items-center gap-1.5 text-ink-muted">
                <Sparkles size={12} /> What you get
              </p>
              <ValueArt kind={valueKindFor(tool.id, tool.category)} tone={style.soft} className="min-h-52 shadow-chunky" />
            </div>
          </div>

          {!isImplemented && (
            <DocsCallout tone="warning" title="Implementation Status Notice" icon={<AlertCircle size={16} />}>
              Documentation placeholder — implementation not yet available. This tool definition is registered in the centralized tool registry, but the
              client-side WebAssembly execution module is under active community development.
            </DocsCallout>
          )}

          <DocsCard id="what-it-does" title="What It Does">
            <p className="text-[16px] leading-[1.75] text-ink-soft">
              The <strong className="text-ink">{tool.name}</strong> tool allows users to {tool.description.toLowerCase()} All operations take place in memory
              inside your browser window without uploading files to any external remote server.
            </p>
          </DocsCard>

          <DocsCard id="when-to-use" title="When to Use It">
            <ul className="space-y-2 text-[15px] leading-relaxed text-ink-soft">
              {[
                `When you need to ${tool.description.toLowerCase()} quickly and privately.`,
                "When working with confidential documents that must not be uploaded to third-party cloud tools.",
                "When you require instant processing without queue wait times or daily file caps.",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-700" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </DocsCard>

          <DocsCard id="how-to-use" title="How to Use It">
            <ol className="space-y-2.5">
              {details.steps.map((step, idx) => (
                <li key={idx} className="flex items-start gap-3 rounded-xl border-2 border-ink bg-cream p-3 text-[15px] leading-relaxed text-ink-soft">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-violet font-display text-xs font-extrabold text-white">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </DocsCard>

          <DocsCard id="inputs-and-outputs" title="Input & Output Formats">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1 rounded-xl border-2 border-ink bg-sky-soft p-4">
                <span className="kp-label text-ink-muted">Supported Input</span>
                <span className="block font-display text-base font-extrabold text-ink">PDF Documents (.pdf)</span>
                <span className="block text-[13px] text-ink-soft">Loaded directly into browser memory buffers.</span>
              </div>
              <div className="space-y-1 rounded-xl border-2 border-ink bg-mint-soft p-4">
                <span className="kp-label text-ink-muted">Target Output</span>
                <span className="block font-display text-base font-extrabold text-ink">Processed PDF or Images</span>
                <span className="block text-[13px] text-ink-soft">Generated locally and downloaded directly.</span>
              </div>
            </div>
          </DocsCard>

          <section id="privacy" className="scroll-mt-24 space-y-4">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Privacy Information</h2>
            <DocsCallout tone="success" title="100% Client-Side Browser Guarantee" icon={<ShieldCheck size={17} />}>
              {details.privacy}
            </DocsCallout>
          </section>

          <DocsCard id="limitations" title="Known Limitations">
            <p className="rounded-xl border-2 border-ink bg-cream p-4 font-mono text-[13px] leading-relaxed text-ink">{details.limitations}</p>
          </DocsCard>

          <section id="related-tools" className="scroll-mt-24 space-y-4">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Related Tools</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {details.relatedTools.map((rel) => (
                <Link key={rel.id} href={`/docs/tools/${rel.id}`} className="kp-card kp-card-hover group space-y-1 p-4">
                  <span className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-[15px] font-extrabold text-ink">{rel.name}</h3>
                    <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
                  </span>
                  <p className="line-clamp-1 text-[13px] text-ink-soft">{rel.description}</p>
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

  notFound();
}
