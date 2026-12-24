"use client";

import { useMemo, useState } from "react";
import { Notice, SecondaryButton, TextArea } from "@/features/tools/core/ui";
import { DataTable, Panel, ResultHero, StatGrid } from "@/features/tools/kit/ui";
import { validateSitemapXml } from "./seo-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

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
  const t = useT();
  const [xml, setXml] = useState(SAMPLE);
  const res = useMemo(() => validateSitemapXml(xml, t), [xml, t]);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title={msg("sitemap.xml input")} actions={<SecondaryButton onClick={() => setXml(SAMPLE)}>{t("Sample")}</SecondaryButton>}>
        <TextArea rows={15} value={xml} onChange={(e) => setXml(e.target.value)} className="kp-scroll font-mono text-xs" spellCheck={false} />
      </Panel>

      <div className="space-y-3">
        <ResultHero
          label={msg("Sitemap status")}
          value={res.valid ? t("Valid XML Sitemap") : t("{count} error(s) found", { count: res.errors.length })}
          sub={t("Type: {type} · {count} URL entries", { type: res.kind, count: res.urls.length })}
        />
        <StatGrid
          columns={3}
          items={[
            { label: msg("URLs"), value: String(res.urls.length) },
            { label: msg("Errors"), value: String(res.errors.length) },
            { label: msg("Warnings"), value: String(res.warnings.length) },
          ]}
        />
        {(res.errors.length > 0 || res.warnings.length > 0) && (
          <Panel title={msg("Validation messages")}>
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
            caption={msg("Parsed URLs")}
            columns={[msg("URL"), msg("Last modified"), msg("Freq"), msg("Priority")]}
            rows={res.urls.slice(0, 200).map((u) => [u.loc, u.lastmod ?? "—", u.changefreq ?? "—", u.priority ?? "—"])}
            csvName="sitemap-urls.csv"
          />
        )}
      </div>
    </div>
  );
}
