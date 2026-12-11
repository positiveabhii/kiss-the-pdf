"use client";

import { useMemo, useState } from "react";
import { Field, Notice, SecondaryButton, TextArea, TextInput } from "@/features/tools/core/ui";
import { Panel, ResultHero, StatGrid } from "@/features/tools/kit/ui";
import { parseRobotsTxt, testRobotsUrl } from "./seo-core";

const SAMPLE = `User-agent: *
Disallow: /admin/
Allow: /admin/public-guide
Disallow: /tmp/
Disallow: /*?sort=

User-agent: Googlebot
Disallow: /private-beta/

Sitemap: https://example.com/sitemap.xml`;

export default function RobotsTxtValidator() {
  const [content, setContent] = useState(SAMPLE);
  const [userAgent, setUserAgent] = useState("Googlebot");
  const [testPath, setTestPath] = useState("/admin/public-guide");

  const parsed = useMemo(() => parseRobotsTxt(content), [content]);
  const testResult = useMemo(() => testRobotsUrl(content, userAgent || "*", testPath || "/"), [content, userAgent, testPath]);

  const errors = parsed.issues.filter((i) => i.level === "error");
  const warnings = parsed.issues.filter((i) => i.level === "warning");

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <Panel
        title="robots.txt content"
        actions={<SecondaryButton onClick={() => setContent(SAMPLE)}>Sample</SecondaryButton>}
      >
        <TextArea rows={14} value={content} onChange={(e) => setContent(e.target.value)} className="kp-scroll font-mono text-xs" spellCheck={false} />
      </Panel>

      <div className="space-y-3">
        <Panel title="URL access tester">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="User-agent" htmlFor="rb-agent">
              <TextInput id="rb-agent" value={userAgent} onChange={(e) => setUserAgent(e.target.value)} placeholder="Googlebot" />
            </Field>
            <Field label="URL or path" htmlFor="rb-path">
              <TextInput id="rb-path" value={testPath} onChange={(e) => setTestPath(e.target.value)} placeholder="/admin/login" />
            </Field>
          </div>
          <div className="mt-3">
            <ResultHero
              label={`Verdict for ${userAgent || "*"}`}
              value={testResult.allowed ? "Allowed" : "Blocked (Disallow)"}
              sub={
                testResult.matchedRule
                  ? `Matched line ${testResult.matchedRule.line}: ${testResult.matchedRule.type} ${testResult.matchedRule.path} (in User-agent: ${testResult.matchedAgent})`
                  : "No matching rule — allowed by default"
              }
            />
          </div>
        </Panel>

        <StatGrid
          columns={4}
          items={[
            { label: "Groups", value: String(parsed.groups.length) },
            { label: "Sitemaps", value: String(parsed.sitemaps.length) },
            { label: "Errors", value: String(errors.length) },
            { label: "Warnings", value: String(warnings.length) },
          ]}
        />

        <Panel title="Syntax & directive audit">
          {parsed.issues.length === 0 ? (
            <Notice tone="info">No syntax errors or warnings detected.</Notice>
          ) : (
            <ul className="space-y-1.5 text-sm">
              {parsed.issues.map((issue, idx) => (
                <li
                  key={idx}
                  className={`rounded-lg border px-3 py-1.5 font-mono text-xs ${
                    issue.level === "error" ? "border-coral bg-coral/15 text-ink" : "border-butter bg-butter-soft text-ink"
                  }`}
                >
                  Line {issue.line} [{issue.level.toUpperCase()}]: {issue.message}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
