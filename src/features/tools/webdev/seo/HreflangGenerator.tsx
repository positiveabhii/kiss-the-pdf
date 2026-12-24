"use client";

import { useMemo, useState } from "react";
import { Field, TextArea } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, Panel } from "@/features/tools/kit/ui";
import { generateHreflangTags } from "./seo-core";
import { msg } from "@/i18n/msg";

const SAMPLE = `x-default  https://example.com/
en         https://example.com/en/
en-GB      https://example.com/uk/
de         https://example.com/de/
es-MX      https://example.com/es-mx/`;

export default function HreflangGenerator() {
  const [mode, setMode] = useState<"html" | "xml">("html");
  const [raw, setRaw] = useState(SAMPLE);

  const output = useMemo(() => {
    const entries = raw
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [hreflang = "", url = ""] = line.split(/\s+|,|->/).filter(Boolean);
        return { hreflang, url };
      });
    return generateHreflangTags(entries, mode);
  }, [raw, mode]);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title={msg("Language & region URLs")}>
        <div className="space-y-3">
          <SegmentedControl
            size="sm"
            label={msg("Output format")}
            value={mode}
            onChange={setMode}
            options={[
              { value: "html", label: msg("HTML <head> link tags") },
              { value: "xml", label: msg("XML Sitemap xhtml:link") },
            ]}
          />
          <Field label={msg("Locale & URL pairs (one per line: lang-REGION  https://...)")} htmlFor="hl-raw">
            <TextArea id="hl-raw" rows={10} value={raw} onChange={(e) => setRaw(e.target.value)} className="font-mono text-xs" />
          </Field>
        </div>
      </Panel>

      <Panel title={msg("Generated hreflang markup")} actions={<CopyButton text={output} label={msg("Copy tags")} />}>
        <pre className="kp-scroll max-h-[400px] overflow-auto rounded-lg border-2 border-ink bg-cream p-3 font-mono text-xs text-ink">{output}</pre>
      </Panel>
    </div>
  );
}
