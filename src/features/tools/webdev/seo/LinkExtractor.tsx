"use client";

import { useMemo, useState } from "react";
import { Field, SecondaryButton, TextArea, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, DataTable, Panel, StatGrid } from "@/features/tools/kit/ui";
import { extractLinks } from "./seo-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = `<nav>
  <a href="/compress-pdf">Compress PDF</a>
  <a href="/merge-pdf">Merge PDF</a>
  <a href="https://developer.mozilla.org/en-US/docs/Web" rel="noopener">MDN Web Docs</a>
  <a href="https://partner.example/deal" rel="nofollow sponsored">Sponsored Tool</a>
</nav>`;

export default function LinkExtractor() {
  const t = useT();
  const [input, setInput] = useState(SAMPLE);
  const [baseUrl, setBaseUrl] = useState("https://kissthepdf.space/");
  const [filter, setFilter] = useState<"all" | "internal" | "external">("all");

  const links = useMemo(() => extractLinks(input, baseUrl, t), [input, baseUrl, t]);
  const visible = links.filter((l) => filter === "all" || l.kind === filter);
  const kindLabels = { internal: msg("internal"), external: msg("external"), other: msg("other") };
  const urlList = visible.map((l) => l.url).join("\n");

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title={msg("HTML or text containing URLs")} actions={<SecondaryButton onClick={() => setInput(SAMPLE)}>{t("Sample")}</SecondaryButton>}>
        <div className="space-y-3">
          <Field label={msg("Base site URL (for classifying internal vs external links)")} htmlFor="le-base">
            <TextInput id="le-base" value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} />
          </Field>
          <TextArea rows={12} value={input} onChange={(e) => setInput(e.target.value)} className="kp-scroll font-mono text-xs" spellCheck={false} />
        </div>
      </Panel>

      <div className="space-y-3">
        <StatGrid
          columns={3}
          items={[
            { label: msg("Total links"), value: String(links.length) },
            { label: msg("Internal"), value: String(links.filter((l) => l.kind === "internal").length) },
            { label: msg("External"), value: String(links.filter((l) => l.kind === "external").length) },
          ]}
        />

        <Panel
          title={msg("Extracted links")}
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <SegmentedControl
                size="sm"
                value={filter}
                onChange={setFilter}
                options={[
                  { value: "all", label: msg("All") },
                  { value: "internal", label: msg("Internal") },
                  { value: "external", label: msg("External") },
                ]}
              />
              <CopyButton text={urlList} label={msg("Copy URLs")} />
            </div>
          }
        >
          <DataTable
            columns={[msg("URL"), msg("Anchor text"), msg("Type"), "rel"]}
            rows={visible.map((l) => [l.url, l.text, t(kindLabels[l.kind]), l.rel || "—"])}
            csvName="extracted-links.csv"
          />
        </Panel>
      </div>
    </div>
  );
}
