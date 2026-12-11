import { describe, expect, it } from "vitest";
import {
  analyzeKeywordDensity,
  analyzeOnPageSeo,
  buildRobotsTxt,
  buildSitemapXml,
  domainToASCII,
  domainToUnicode,
  estimateWebsiteBandwidth,
  extractHeadings,
  extractLinks,
  generateHreflangTags,
  generateRedirectRules,
  punycodeDecode,
  punycodeEncode,
  testRobotsUrl,
  validateSitemapXml,
} from "./seo-core";

describe("seo-core", () => {
  it("encodes and decodes RFC 3492 Punycode and IDN domains", () => {
    expect(punycodeEncode("münchen")).toBe("mnchen-3ya");
    expect(punycodeDecode("mnchen-3ya")).toBe("münchen");
    expect(domainToASCII("bücher.example")).toBe("xn--bcher-kva.example");
    expect(domainToUnicode("xn--bcher-kva.example")).toBe("bücher.example");
  });

  it("analyzes keyword density and extracts phrases", () => {
    const res = analyzeKeywordDensity("SEO tools help optimize SEO titles and SEO descriptions.", {
      targetKeyword: "SEO",
      ignoreStopwords: true,
    });
    expect(res.totalWords).toBe(9);
    expect(res.targetStats?.count).toBe(3);
    expect(res.unigrams[0].term).toBe("seo");
  });

  it("parses and tests robots.txt precedence accurately", () => {
    const robots = buildRobotsTxt({
      defaultAccess: "allow",
      disallowPaths: ["/admin/"],
      allowPaths: ["/admin/public"],
      sitemapUrl: "https://example.com/sitemap.xml",
    });
    expect(testRobotsUrl(robots, "Googlebot", "/admin/secret").allowed).toBe(false);
    expect(testRobotsUrl(robots, "Googlebot", "/admin/public").allowed).toBe(true);
    expect(testRobotsUrl(robots, "Googlebot", "/blog").allowed).toBe(true);
  });

  it("validates and builds sitemap.xml", () => {
    const xml = buildSitemapXml([
      { loc: "https://example.com/", changefreq: "daily", priority: "1.0", lastmod: "2026-12-01" },
      { loc: "https://example.com/about", changefreq: "monthly", priority: "0.8" },
    ]);
    const v = validateSitemapXml(xml);
    expect(v.valid).toBe(true);
    expect(v.urls).toHaveLength(2);
  });

  it("audits HTML SEO, headings, links, redirects, hreflang and bandwidth", () => {
    const html = `<html lang="en"><head><title>Fast PDF Tools Online - Free Suite</title><meta name="description" content="Convert, merge, split and compress PDF files online in your browser without uploading anything to a server. Fast and private."><meta name="viewport" content="width=device-width"><link rel="canonical" href="https://example.com/"></head><body><h1>PDF Tools</h1><h3>Sub</h3><a href="/merge">Merge</a><a href="https://other.test" rel="nofollow">Other</a></body></html>`;
    const audit = analyzeOnPageSeo(html, "pdf tools");
    expect(audit.score).toBeGreaterThanOrEqual(70);
    expect(extractHeadings(html).warnings.length).toBeGreaterThan(0);
    const links = extractLinks(html, "https://example.com/");
    expect(links.map((l) => l.kind)).toEqual(["internal", "external"]);

    expect(generateRedirectRules([{ from: "/old", to: "/new", code: "301" }], "nginx")).toContain("permanent");
    expect(generateHreflangTags([{ hreflang: "en", url: "https://example.com/" }], "html")).toContain('hreflang="en"');
    expect(estimateWebsiteBandwidth(100000, 2, 1).monthlyGb).toBe(200);
  });
});
