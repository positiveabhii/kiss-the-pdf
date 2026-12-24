"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Chip, CopyButton, DownloadButton, Panel } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { ISSUE_LABEL, linkReport, type LinkRow } from "./md-tools";
import { InputPanel, OptionsBar, StatusLine, paneHeight, useUndoableText } from "./shell";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = `# Docs

See the [installation guide](#installation), the [API](#api-reference) and the [changelog][log].

![Architecture diagram](images/arch.png)
![](images/no-alt.png)

Contact <team@example.com> or visit http://example.com/old-page.

## Installation

Download from [the releases page](https://github.com/example/app/releases "Releases").

[log]: https://example.com/changelog
[unused]: https://example.com/never-linked
`;

type Filter = "all" | "web" | "image" | "anchor" | "relative" | "issues";
const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: msg("All") },
  { value: "web", label: msg("Web") },
  { value: "image", label: msg("Images") },
  { value: "anchor", label: msg("Anchors") },
  { value: "relative", label: msg("Relative") },
  { value: "issues", label: msg("Problems") },
];

const KIND: Record<LinkRow["kind"], string> = { link: msg("Link"), image: msg("Image"), autolink: msg("Autolink"), reference: msg("Ref link"), definition: msg("Definition") };

const csvCell = (v: string | number) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));

/** List every link, image and reference in a Markdown file and flag broken anchors and other problems. */
export default function MarkdownLinkExtractor() {
  const t = useT();
  const input = useUndoableText();
  const [filter, setFilter] = useState<Filter>("all");
  const deferred = useDeferredValue(input.text);
  const { rows } = useMemo(() => linkReport(deferred), [deferred]);
  const shown = rows.filter((r) => (filter === "all" ? true : filter === "issues" ? r.issues.length > 0 : r.type === filter));
  const urls = [...new Set(shown.filter((r) => r.kind !== "definition" || r.issues.length).map((r) => r.url).filter(Boolean))].join("\n");
  const csv = () => [["Line", "Kind", "Type", "Text", "URL", "Title", "Problems"], ...shown.map((r) => [r.line, KIND[r.kind], r.type, r.text, r.url, r.title ?? "", r.issues.map((i) => ISSUE_LABEL[i]).join("; ")])].map((r) => r.map(csvCell).join(",")).join("\n");
  const problems = rows.filter((r) => r.issues.length).length;
  const TYPE: Record<string, string> = { web: msg("web"), image: msg("image"), anchor: msg("anchor"), relative: msg("relative"), email: msg("email"), other: msg("other") };

  return (
    <div className="w-full space-y-3 text-left">
      <OptionsBar className="items-center">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={t("Filter links")}>
          {FILTERS.map((f) => {
            const n = f.value === "all" ? rows.length : f.value === "issues" ? problems : rows.filter((r) => r.type === f.value).length;
            return (
              <Chip key={f.value} active={filter === f.value} onClick={() => setFilter(f.value)}>
                {t(f.label)} <span className="opacity-70">{n}</span>
              </Chip>
            );
          })}
        </div>
      </OptionsBar>
      <div className="grid gap-3 lg:grid-cols-2">
        <InputPanel title="Markdown" value={input.text} onChange={input.set} sample={SAMPLE} canUndo={input.canUndo} onUndo={input.undo} mono accept=".md,.markdown,.txt,text/markdown" id="mle-input" />
        <Panel
          title={shown.length === 1 ? t("1 link") : t("{count} links", { count: shown.length })}
          bodyClassName="p-0"
          className={paneHeight}
          actions={
            <>
              <DownloadButton data={csv} fileName="links.csv" mime="text/csv;charset=utf-8" label="CSV" />
              <CopyButton text={urls} label={msg("Copy URLs")} />
            </>
          }
        >
          {shown.length ? (
            <ul className="kp-scroll h-full divide-y-2 divide-ink/10 overflow-auto" aria-label={t("Links found")}>
              {shown.map((r, i) => (
                <li key={`${r.line}-${i}`} className={cn("px-3 py-2", r.issues.length && "bg-coral-soft/50")}>
                  <div className="flex items-center gap-2 font-mono text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink-muted">
                    <span>L{r.line}</span>
                    <span>{t(KIND[r.kind])}</span>
                    <span>{t(TYPE[r.type] ?? r.type)}</span>
                  </div>
                  <p className="truncate text-sm font-semibold text-ink">{r.text || <span className="italic text-ink-muted">{t("(no text)")}</span>}</p>
                  <p className="break-all font-mono text-[12px] text-ink-soft">{r.url || t("(empty)")}</p>
                  {r.issues.length > 0 && <p className="mt-0.5 text-xs font-bold text-ink">{r.issues.map((x) => t(ISSUE_LABEL[x])).join(" · ")}</p>}
                </li>
              ))}
            </ul>
          ) : (
            <p className="p-3 text-sm text-ink-muted">{deferred ? t("No links match this filter.") : t("Links, images and reference definitions appear here.")}</p>
          )}
        </Panel>
      </div>
      <StatusLine>
        {t("{links} links · {problems} with problems · anchors are checked against this document\'s headings", { links: rows.length, problems })}
      </StatusLine>
    </div>
  );
}
