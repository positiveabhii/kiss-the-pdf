"use client";

import { useMemo, useState } from "react";
import { Notice, SecondaryButton, TextArea } from "@/features/tools/core/ui";
import { Panel, StatGrid } from "@/features/tools/kit/ui";
import { extractHeadings } from "./seo-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = `<h1>Complete Guide to Browser PDF Tools</h1>
<h2>1. Merging & Splitting PDFs</h2>
<h3>Preserve Bookmarks Safely</h3>
<h2>2. Compressing Scanned Documents</h2>
<h4>Lossless Stream Optimization</h4>
<h2>Frequently Asked Questions</h2>`;

export default function HeadingStructureChecker() {
  const t = useT();
  const [html, setHtml] = useState(SAMPLE);
  const { headings, warnings } = useMemo(() => extractHeadings(html, t), [html, t]);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title={msg("HTML markup")} actions={<SecondaryButton onClick={() => setHtml(SAMPLE)}>{t("Sample")}</SecondaryButton>}>
        <TextArea rows={14} value={html} onChange={(e) => setHtml(e.target.value)} className="kp-scroll font-mono text-xs" spellCheck={false} />
      </Panel>

      <div className="space-y-3">
        <StatGrid
          columns={3}
          items={[
            { label: msg("Total headings"), value: String(headings.length) },
            { label: msg("H1 count"), value: String(headings.filter((h) => h.level === 1).length) },
            { label: msg("Hierarchy warnings"), value: String(warnings.length) },
          ]}
        />

        {warnings.length > 0 ? (
          <div className="space-y-2">
            {warnings.map((w, i) => (
              <Notice key={i} tone="warning">{w}</Notice>
            ))}
          </div>
        ) : (
          headings.length > 0 && <Notice tone="info">{t("Heading hierarchy follows sequential H1 → H2 → H3 nesting with no skipped levels.")}</Notice>
        )}

        <Panel title={msg("Document outline")}>
          {headings.length === 0 ? (
            <p className="text-sm text-ink-muted">{t("No <h1>–<h6> tags detected yet.")}</p>
          ) : (
            <ul className="space-y-1.5">
              {headings.map((h, i) => (
                <li
                  key={i}
                  style={{ paddingLeft: `${(h.level - 1) * 16 + 8}px` }}
                  className="flex items-center gap-2 rounded border border-ink/15 bg-cream py-1.5 pr-3 text-sm"
                >
                  <span className="rounded bg-ink px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">H{h.level}</span>
                  <span className="font-medium text-ink">{h.text}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
