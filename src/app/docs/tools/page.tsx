import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, ArrowRight, CheckCircle2, Layers } from "lucide-react";
import { tools } from "@/config/tools";
import { CATEGORY_DETAILS } from "@/config/docs";
import { categoryStyle } from "@/config/category-style";
import { DocsCTA } from "@/components/docs/docs-cta";
import { CategoryTile, DocsPageHeader } from "@/components/docs/docs-ui";
import { pageMetadata } from "@/lib/seo";
import { PAGE_SEO } from "@/config/seo/pages";
import { DOCS_SUFFIX } from "@/config/seo/pages";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";

export const metadata: Metadata = pageMetadata({ ...PAGE_SEO["docs/tools"], path: "/docs/tools", titleSuffix: DOCS_SUFFIX });

export default function AllToolsDocsPage() {
  const categoryKeys = Object.keys(CATEGORY_DETAILS);

  return (
    <div className="space-y-14">
      <BreadcrumbJsonLd trail={[{ name: "Documentation", path: "/docs" }, { name: "Tools reference", path: "/docs/tools" }]} />
      <DocsPageHeader
        eyebrow="Centralized tool registry"
        eyebrowIcon={<Layers size={13} />}
        title={`All ${tools.length} Tools Documentation`}
        lead={
          <>
            Documentation definitions are dynamically synchronized from the project&apos;s centralized tool registry (
            <code className="rounded border border-ink/20 bg-white px-1 font-mono text-[0.88em] text-ink">src/config/tools.ts</code>). Every tool includes
            detailed usage steps, inputs, outputs, and privacy specs.
          </>
        }
      />

      {categoryKeys.map((catKey, index) => {
        const catInfo = CATEGORY_DETAILS[catKey];
        const catTools = tools.filter((t) => t.category.toLowerCase() === catInfo.name.toLowerCase());
        const style = categoryStyle(catInfo.name);

        return (
          <section key={catKey} id={catInfo.slug} className="scroll-mt-24 space-y-4">
            {/* Category band */}
            <div className={`kp-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6 ${style.band}`}>
              <div className="flex items-start gap-4">
                <CategoryTile category={catInfo.name} size="lg" />
                <div>
                  <span className="mb-1 inline-flex items-center gap-1.5 rounded-md border-2 border-ink bg-white px-1.5 font-mono text-[11px] font-bold">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h2 className={`font-display text-3xl font-extrabold leading-none tracking-tight sm:text-4xl ${catInfo.name === "AI" ? "text-white" : "text-ink"}`}>
                    {catInfo.name} Tools
                  </h2>
                  <p className={`mt-1.5 max-w-xl text-[14px] leading-snug ${catInfo.name === "AI" ? "text-white/90" : "text-ink-soft"}`}>{catInfo.description}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-3 self-end sm:self-center">
                <span className={`text-right ${catInfo.name === "AI" ? "text-white" : "text-ink"}`}>
                  <span className="block font-display text-4xl font-extrabold leading-none">{catTools.length}</span>
                  <span className="kp-label">tools</span>
                </span>
                <Link
                  href={`/docs/tools/${catInfo.slug}`}
                  className="kp-tile h-11 w-11 bg-white transition-transform hover:-translate-y-0.5"
                  aria-label={`${catInfo.name} category guide`}
                >
                  <ArrowRight size={18} strokeWidth={2.5} />
                </Link>
              </div>
            </div>

            {/* Tool cards */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
              {catTools.map((tool) => {
                const isImplemented = tool.status === "implemented";
                return (
                  <Link
                    key={tool.id}
                    href={`/docs/tools/${tool.id}`}
                    className="kp-card kp-card-hover group flex flex-col justify-between gap-3 p-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-[15px] font-extrabold leading-tight text-ink">{tool.name}</h3>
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
                      <p className="line-clamp-2 text-[13px] leading-snug text-ink-soft">{tool.description}</p>
                    </div>
                    <span className="flex items-center justify-between border-t-2 border-dashed border-ink/15 pt-2 font-display text-[11px] font-bold uppercase tracking-wide text-ink">
                      Docs & specifications
                      <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}

      <DocsCTA />
    </div>
  );
}
