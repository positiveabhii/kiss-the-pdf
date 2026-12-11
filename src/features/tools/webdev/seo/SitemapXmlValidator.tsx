"use client";

import { useMemo, useState } from "react";
import { Notice, SecondaryButton, TextArea } from "@/features/tools/core/ui";
import { DataTable, Panel, ResultHero, StatGrid } from "@/features/tools/kit/ui";
import { validateSitemapXml } from "./seo-core";

const SAMPLE = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://example.com/</loc>
    <lastmod>2026-12-01</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://example.com/pricing</loc>
    <lastmod>2026-11-20</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
</urlset>`;

export default function SitemapXmlValidator() {
  const [xml, setXml] = useState(SAMPLE);
  const res = useMemo(() => validateSitemapXml(xml), [xml]);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title="sitemap.xml input" actions={<SecondaryButton onClick={() => setXml(SAMPLE)}>Sample</SecondaryButton>}>
        <TextArea rows={15} value={xml} onChange={(e) => setXml(e.target.value)} className="kp-scroll font-mono text-xs" spellCheck={false} />
      </Panel>

      <div className="space-y-3">
        <ResultHero
          label="Sitemap status"
          value={res.valid ? "Valid XML Sitemap" : `${res.errors.length} error(s) found`}
          sub={`Type: ${res.kind} · ${res.urls.length} URL entries`}
        />
        <StatGrid
          columns={3}
          items={[
            { label: "URLs", value: String(res.urls.length) },
            { label: "Errors", value: String(res.errors.length) },
            { label: "Warnings", value: String(res.warnings.length) },
          ]}
        />
        {(res.errors.length > 0 || res.warnings.length > 0) && (
          <Panel title="Validation messages">
            <div className="space-y-2">
              {res.errors.map((e, i) => (
                <Notice key={`e-${i}`} tone="warning">{e}</Notice>
              ))}
              {res.warnings.map((w, i) => (
                <Notice key={`w-${i}`} tone="info">{w}</Notice>
              ))}
            </div>
          </Panel>
        )}
        {res.urls.length > 0 && (
          <DataTable
            caption="Parsed URLs"
            columns={["URL", "Last modified", "Freq", "Priority"]}
            rows={res.urls.slice(0, 200).map((u) => [u.loc, u.lastmod ?? "—", u.changefreq ?? "—", u.priority ?? "—"])}
            csvName="sitemap-urls.csv"
          />
        )}
      </div>
    </div>
  );
}
