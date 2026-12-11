import type { ToolLoaders } from "../../types";

export const seoLoaders: ToolLoaders = {
  "punycode-converter": () => import("./PunycodeConverter"),
  "keyword-density-calculator": () => import("./KeywordDensityCalculator"),
  "robots-txt-validator": () => import("./RobotsTxtValidator"),
  "robots-txt-generator": () => import("./RobotsTxtGenerator"),
  "sitemap-xml-validator": () => import("./SitemapXmlValidator"),
  "sitemap-xml-generator": () => import("./SitemapXmlGenerator"),
  "seo-analyzer": () => import("./SeoAnalyzer"),
  "heading-structure-checker": () => import("./HeadingStructureChecker"),
  "link-extractor": () => import("./LinkExtractor"),
  "schema-markup-generator": () => import("./SchemaMarkupGenerator"),
  "redirect-generator": () => import("./RedirectGenerator"),
  "hreflang-generator": () => import("./HreflangGenerator"),
  "meta-tag-generator": () => import("./MetaTagGenerator"),
  "web-manifest-generator": () => import("./WebManifestGenerator"),
  "bandwidth-calculator": () => import("./BandwidthCalculator"),
};
