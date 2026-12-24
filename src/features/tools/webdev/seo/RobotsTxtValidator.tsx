"use client";

import { useMemo, useState } from "react";
import { Field, Notice, SecondaryButton, TextArea, TextInput } from "@/features/tools/core/ui";
import { Panel, ResultHero, StatGrid } from "@/features/tools/kit/ui";
import { parseRobotsTxt, testRobotsUrl } from "./seo-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = `User-agent: *
Disallow: /admin/
Allow: /admin/public-guide
Disallow: /tmp/
Disallow: /*?sort=

User-agent: Googlebot
Disallow: /private-beta/

Sitemap: https://example.com/sitemap.xml`;

export default function RobotsTxtValidator() {
  const t = useT();
  const [content, setContent] = useState(SAMPLE);
  const [userAgent, setUserAgent] = useState("Googlebot");
  const [testPath, setTestPath] = useState("/admin/public-guide");

  const parsed = useMemo(() => parseRobotsTxt(content, t), [content, t]);
  const testResult = useMemo(() => testRobotsUrl(content, userAgent || "*", testPath || "/"), [content, userAgent, testPath]);

  const errors = parsed.issues.filter((i) => i.level === "error");
  const warnings = parsed.issues.filter((i) => i.level === "warning");

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <Panel
        title={msg("robots.txt content")}
        actions={<SecondaryButton onClick={() => setContent(SAMPLE)}>{t("Sample")}</SecondaryButton>}
      >
        <TextArea rows={14} value={content} onChange={(e) => setContent(e.target.value)} className="kp-scroll font-mono text-xs" spellCheck={false} />
      </Panel>

      <div className="space-y-3">
        <Panel title={msg("URL access tester")}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="User-agent" htmlFor="rb-agent">
              <TextInput id="rb-agent" value={userAgent} onChange={(e) => setUserAgent(e.target.value)} placeholder="Googlebot" />
            </Field>
            <Field label={msg("URL or path")} htmlFor="rb-path">
              <TextInput id="rb-path" value={testPath} onChange={(e) => setTestPath(e.target.value)} placeholder="/admin/login" />
            </Field>
          </div>
          <div className="mt-3">
            <ResultHero
              label={t("Verdict for {agent}", { agent: userAgent || "*" })}
              value={testResult.allowed ? t("Allowed") : t("Blocked (Disallow)")}
              sub={
                testResult.matchedRule
                  ? t("Matched line {line}: {rule} (in User-agent: {agent})", { line: testResult.matchedRule.line, rule: `${testResult.matchedRule.type} ${testResult.matchedRule.path}`, agent: testResult.matchedAgent ?? "" })
                  : t("No matching rule — allowed by default")
              }
            />
          </div>
        </Panel>

        <StatGrid
          columns={4}
          items={[
            { label: msg("Groups"), value: String(parsed.groups.length) },
            { label: msg("Sitemaps"), value: String(parsed.sitemaps.length) },
            { label: msg("Errors"), value: String(errors.length) },
            { label: msg("Warnings"), value: String(warnings.length) },
          ]}
        />

        <Panel title={msg("Syntax & directive audit")}>
          {parsed.issues.length === 0 ? (
            <Notice tone="info">{t("No syntax errors or warnings detected.")}</Notice>
          ) : (
            <ul className="space-y-1.5 text-sm">
              {parsed.issues.map((issue, idx) => (
                <li
                  key={idx}
                  className={`rounded-lg border px-3 py-1.5 font-mono text-xs ${
                    issue.level === "error" ? "border-coral bg-coral/15 text-ink" : "border-butter bg-butter-soft text-ink"
                  }`}
                >
                  {t("Line {line}", { line: issue.line })} [{issue.level === "error" ? t("ERROR") : t("WARNING")}]: {issue.message}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
