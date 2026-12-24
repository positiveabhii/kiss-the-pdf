"use client";

import { useMemo, useState } from "react";
import { Field, SecondaryButton, TextArea, TextInput } from "@/features/tools/core/ui";
import { Panel, ResultHero, StatGrid } from "@/features/tools/kit/ui";
import { analyzeOnPageSeo } from "./seo-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Free Online PDF Compressor - Shrink PDFs Fast</title>
  <meta name="description" content="Compress PDF files online without uploading them to a server. Fast, free, and 100% browser-based compression for forms and applications." />
  <link rel="canonical" href="https://kissthepdf.space/compress-pdf" />
  <meta property="og:title" content="Free Online PDF Compressor" />
</head>
<body>
  <h1>Compress PDF Online in Seconds</h1>
  <p>Reduce PDF file size locally in your browser without losing sharp text quality.</p>
  <img src="/diagram.png" alt="PDF compression diagram" />
  <h2>How PDF Compression Works</h2>
</body>
</html>`;

const STATUS_LABELS = { pass: msg("pass"), warn: msg("warn"), fail: msg("fail") };

export default function SeoAnalyzer() {
  const t = useT();
  const [html, setHtml] = useState(SAMPLE_HTML);
  const [keyword, setKeyword] = useState("compress pdf");

  const audit = useMemo(() => analyzeOnPageSeo(html, keyword, t), [html, keyword, t]);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel
        title={msg("Page HTML source")}
        actions={<SecondaryButton onClick={() => setHtml(SAMPLE_HTML)}>{t("Sample HTML")}</SecondaryButton>}
      >
        <div className="space-y-3">
          <Field label={msg("Target focus keyword (optional)")} htmlFor="seo-kw">
            <TextInput id="seo-kw" value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder={t("e.g. compress pdf")} />
          </Field>
          <TextArea rows={14} value={html} onChange={(e) => setHtml(e.target.value)} className="kp-scroll font-mono text-xs" spellCheck={false} />
        </div>
      </Panel>

      <div className="space-y-3">
        <ResultHero
          label={msg("On-page SEO score")}
          value={`${audit.score} / 100`}
          sub={t("{words} visible words · Title {title} chars · Description {description} chars", { words: audit.wordCount, title: audit.title.length, description: audit.description.length })}
        />

        <StatGrid
          columns={3}
          items={[
            { label: msg("Passed"), value: String(audit.checks.filter((c) => c.status === "pass").length) },
            { label: msg("Warnings"), value: String(audit.checks.filter((c) => c.status === "warn").length) },
            { label: msg("Issues"), value: String(audit.checks.filter((c) => c.status === "fail").length) },
          ]}
        />

        <Panel title={msg("SEO checklist")}>
          <ul className="space-y-2">
            {audit.checks.map((c) => (
              <li
                key={c.label}
                className={`rounded-lg border-2 px-3 py-2 text-xs ${
                  c.status === "pass"
                    ? "border-mint bg-mint/15 text-ink"
                    : c.status === "warn"
                      ? "border-butter bg-butter-soft text-ink"
                      : "border-coral bg-coral/20 text-ink"
                }`}
              >
                <div className="flex items-center justify-between font-display font-bold">
                  <span>{c.label}</span>
                  <span className="font-mono uppercase">{t(STATUS_LABELS[c.status])}</span>
                </div>
                <p className="mt-0.5 text-ink-soft">{c.detail}</p>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
