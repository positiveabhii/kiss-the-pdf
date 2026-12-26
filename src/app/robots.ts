import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

/**
 * AI search and assistant crawlers, named explicitly so it is unambiguous that
 * they may read the site (some only act on a rule addressed to them).
 */
const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "Amazonbot",
  "Meta-ExternalAgent",
  "MistralAI-User",
  "DuckAssistBot",
  "CCBot",
];

/**
 * SEO-tool and data-mining crawlers. They crawl every page in every language
 * (each a render and a cache write on the host) and send no visitors.
 * Search engines and the AI crawlers above stay allowed.
 */
const NO_VISITOR_CRAWLERS = ["AhrefsBot", "SemrushBot", "MJ12bot", "DotBot", "BLEXBot", "DataForSeoBot", "serpstatbot", "Barkrowler", "Bytespider"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/api/"] },
      { userAgent: AI_CRAWLERS, allow: "/", disallow: ["/api/"] },
      { userAgent: NO_VISITOR_CRAWLERS, disallow: "/" },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}
