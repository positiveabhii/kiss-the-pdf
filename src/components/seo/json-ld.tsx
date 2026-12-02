import { breadcrumbJsonLd, type Crumb } from "@/lib/seo";

/** Emits a JSON-LD block. `<` is escaped so page copy can never close the script tag. */
export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

/** BreadcrumbList for the trail below Home, ending at the current page. */
export function BreadcrumbJsonLd({ trail }: { trail: Crumb[] }) {
  return <JsonLd data={breadcrumbJsonLd(trail)} />;
}
