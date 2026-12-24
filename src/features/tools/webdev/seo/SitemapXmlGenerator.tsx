"use client";

import { useMemo, useState } from "react";
import { Field, Select, TextArea, TextInput, SecondaryButton } from "@/features/tools/core/ui";
import { CopyButton, Panel, downloadFile } from "@/features/tools/kit/ui";
import { buildSitemapXml } from "./seo-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE_URLS = `https://example.com/
https://example.com/features
https://example.com/pricing
https://example.com/blog`;

export default function SitemapXmlGenerator() {
  const t = useT();
  const [urlsText, setUrlsText] = useState(SAMPLE_URLS);
  const [lastmod, setLastmod] = useState(() => new Date().toISOString().slice(0, 10));
  const [changefreq, setChangefreq] = useState("weekly");
  const [priority, setPriority] = useState("0.8");

  const urls = useMemo(
    () =>
      urlsText
        .split(/\r?\n/)
        .map((u) => u.trim())
        .filter(Boolean)
        .map((loc, idx) => ({
          loc,
          lastmod: lastmod.trim() || undefined,
          changefreq: changefreq === "none" ? undefined : changefreq,
          priority: idx === 0 && priority !== "none" ? "1.0" : priority === "none" ? undefined : priority,
        })),
    [urlsText, lastmod, changefreq, priority]
  );

  const xml = useMemo(() => buildSitemapXml(urls), [urls]);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title={msg("URLs & defaults")}>
        <div className="space-y-3">
          <Field label={msg("URLs (one full https:// URL per line)")} htmlFor="smg-urls">
            <TextArea id="smg-urls" rows={10} value={urlsText} onChange={(e) => setUrlsText(e.target.value)} className="kp-scroll font-mono text-xs" />
          </Field>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label={msg("Last modified")} htmlFor="smg-mod">
              <TextInput id="smg-mod" type="date" value={lastmod} onChange={(e) => setLastmod(e.target.value)} />
            </Field>
            <Field label={msg("Change frequency")} htmlFor="smg-freq">
              <Select
                id="smg-freq"
                value={changefreq}
                onChange={setChangefreq}
                options={[
                  { value: "none", label: msg("Omit") },
                  { value: "always", label: "always" },
                  { value: "hourly", label: "hourly" },
                  { value: "daily", label: "daily" },
                  { value: "weekly", label: "weekly" },
                  { value: "monthly", label: "monthly" },
                  { value: "yearly", label: "yearly" },
                  { value: "never", label: "never" },
                ]}
              />
            </Field>
            <Field label={msg("Default priority")} htmlFor="smg-prio">
              <Select
                id="smg-prio"
                value={priority}
                onChange={setPriority}
                options={[
                  { value: "none", label: msg("Omit") },
                  { value: "1.0", label: "1.0" },
                  { value: "0.8", label: "0.8" },
                  { value: "0.6", label: "0.6" },
                  { value: "0.5", label: "0.5" },
                ]}
              />
            </Field>
          </div>
        </div>
      </Panel>

      <Panel
        title={t("Generated sitemap.xml ({count} URLs)", { count: urls.length })}
        actions={
          <div className="flex gap-2">
            <CopyButton text={xml} label={msg("Copy XML")} />
            <SecondaryButton onClick={() => downloadFile(xml, "sitemap.xml", "application/xml")}>{t("Download")}</SecondaryButton>
          </div>
        }
      >
        <pre className="kp-scroll max-h-[440px] overflow-auto rounded-lg border-2 border-ink bg-cream p-3 font-mono text-xs text-ink">{xml}</pre>
      </Panel>
    </div>
  );
}
