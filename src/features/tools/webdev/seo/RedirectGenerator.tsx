"use client";

import { useMemo, useState } from "react";
import { Field, Select, TextArea } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, Panel } from "@/features/tools/kit/ui";
import { generateRedirectRules, type RedirectPlatform } from "./seo-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = `/old-page  /new-page
/blog/2020-post  /guides/updated-post`;

export default function RedirectGenerator() {
  const t = useT();
  const [platform, setPlatform] = useState<RedirectPlatform>("htaccess");
  const [code, setCode] = useState<"301" | "302">("301");
  const [rulesText, setRulesText] = useState(SAMPLE);

  const output = useMemo(() => {
    const parsed = rulesText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const parts = line.split(/\s+|,|->/).filter(Boolean);
        return { from: parts[0] ?? "", to: parts[1] ?? "", code };
      })
      .filter((r) => r.from && r.to);
    return generateRedirectRules(parsed, platform);
  }, [rulesText, platform, code]);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title={msg("Redirect rules")}>
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={msg("Target server / host")} htmlFor="rd-plat">
              <Select
                id="rd-plat"
                value={platform}
                onChange={(v) => setPlatform(v as RedirectPlatform)}
                options={[
                  { value: "htaccess", label: "Apache (.htaccess)" },
                  { value: "nginx", label: "Nginx (nginx.conf)" },
                  { value: "netlify", label: "Netlify (_redirects)" },
                  { value: "cloudflare", label: "Cloudflare Pages (_redirects)" },
                  { value: "vercel", label: "Vercel (vercel.json)" },
                ]}
              />
            </Field>
            <div className="flex items-end">
              <SegmentedControl
                size="sm"
                label={msg("HTTP status")}
                value={code}
                onChange={setCode}
                options={[
                  { value: "301", label: msg("301 Permanent") },
                  { value: "302", label: msg("302 Temporary") },
                ]}
              />
            </div>
          </div>

          <Field label={msg("Source & target paths (one pair per line: /old  /new)")} htmlFor="rd-text">
            <TextArea id="rd-text" rows={9} value={rulesText} onChange={(e) => setRulesText(e.target.value)} className="font-mono text-xs" />
          </Field>
        </div>
      </Panel>

      <Panel title={msg("Generated server rules")} actions={<CopyButton text={output} label={msg("Copy rules")} />}>
        <pre className="kp-scroll max-h-[380px] overflow-auto rounded-lg border-2 border-ink bg-cream p-3 font-mono text-xs text-ink">
          {output || t("# Enter at least one /old  /new path pair")}
        </pre>
      </Panel>
    </div>
  );
}
