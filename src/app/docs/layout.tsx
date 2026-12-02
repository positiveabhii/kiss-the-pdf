import type { Metadata } from "next";
import { DocsLayout } from "@/components/docs/docs-layout";
import { siteConfig } from "@/config/site";
import { baseOpenGraph } from "@/lib/og";
import { pageMetadata } from "@/lib/seo";
import { DOCS_SUFFIX, PAGE_SEO } from "@/config/seo/pages";

// Every docs page sets its own metadata through pageMetadata(); this is the fallback for /docs itself.
export const metadata: Metadata = pageMetadata({ ...PAGE_SEO.docs, path: "/docs", titleSuffix: DOCS_SUFFIX });

export default function Layout({ children }: { children: React.ReactNode }) {
  return <DocsLayout>{children}</DocsLayout>;
}
