"use client";

import { useMemo, useState } from "react";
import { Checkbox, Field, NumberInput, TextArea, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, Panel, downloadFile } from "@/features/tools/kit/ui";
import { SecondaryButton } from "@/features/tools/core/ui";
import { buildRobotsTxt } from "./seo-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

export default function RobotsTxtGenerator() {
  const t = useT();
  const [defaultAccess, setDefaultAccess] = useState<"allow" | "disallow">("allow");
  const [disallowText, setDisallowText] = useState("/admin/\n/api/private/\n/search?");
  const [allowText, setAllowText] = useState("/api/public/");
  const [sitemapUrl, setSitemapUrl] = useState("https://example.com/sitemap.xml");
  const [crawlDelay, setCrawlDelay] = useState(0);
  const [blockAiBots, setBlockAiBots] = useState(false);

  const output = useMemo(
    () =>
      buildRobotsTxt({
        defaultAccess,
        disallowPaths: disallowText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
        allowPaths: allowText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
        sitemapUrl,
        crawlDelay,
        aiBotsAction: blockAiBots ? "block" : "keep",
      }),
    [defaultAccess, disallowText, allowText, sitemapUrl, crawlDelay, blockAiBots]
  );

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title={msg("Crawl rules")}>
        <div className="space-y-3">
          <SegmentedControl
            size="sm"
            label={msg("Default crawler rule")}
            value={defaultAccess}
            onChange={setDefaultAccess}
            options={[
              { value: "allow", label: msg("Allow all by default") },
              { value: "disallow", label: msg("Disallow all (block site)") },
            ]}
          />
          <Field label={msg("Disallowed paths (one per line)")} htmlFor="rbg-dis">
            <TextArea id="rbg-dis" rows={4} value={disallowText} onChange={(e) => setDisallowText(e.target.value)} className="font-mono text-xs" />
          </Field>
          <Field label={msg("Explicitly allowed paths (one per line)")} htmlFor="rbg-allow">
            <TextArea id="rbg-allow" rows={3} value={allowText} onChange={(e) => setAllowText(e.target.value)} className="font-mono text-xs" />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={msg("Sitemap URL")} htmlFor="rbg-sm">
              <TextInput id="rbg-sm" value={sitemapUrl} onChange={(e) => setSitemapUrl(e.target.value)} />
            </Field>
            <Field label={msg("Crawl-delay (seconds, 0 = none)")} htmlFor="rbg-cd">
              <NumberInput id="rbg-cd" min={0} max={120} value={crawlDelay} onChange={(val) => setCrawlDelay(Math.max(0, val || 0))} />
            </Field>
          </div>
          <Checkbox label={msg("Block AI training crawlers (GPTBot, ClaudeBot, CCBot, Google-Extended)")} checked={blockAiBots} onChange={setBlockAiBots} />
        </div>
      </Panel>

      <Panel
        title={msg("Generated robots.txt")}
        actions={
          <div className="flex gap-2">
            <CopyButton text={output} label={msg("Copy")} />
            <SecondaryButton onClick={() => downloadFile(output, "robots.txt", "text/plain")}>{t("Download")}</SecondaryButton>
          </div>
        }
      >
        <pre className="kp-scroll max-h-[420px] overflow-auto rounded-lg border-2 border-ink bg-cream p-3 font-mono text-xs text-ink">{output}</pre>
      </Panel>
    </div>
  );
}
