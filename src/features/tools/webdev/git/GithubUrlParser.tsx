"use client";

import { useMemo, useState } from "react";
import { ExternalLink } from "lucide-react";
import { Field, Notice, NumberInput, TextInput } from "@/features/tools/core/ui";
import { CopyButton, Panel, StatGrid } from "@/features/tools/kit/ui";
import { githubLinks, parseGithubUrl, type GithubRef } from "./github-url-core";

const EXAMPLES = [
  "https://github.com/facebook/react/blob/main/packages/react/index.js#L1-L10",
  "git@github.com:vercel/next.js.git",
  "https://raw.githubusercontent.com/twbs/bootstrap/v5.3.3/dist/css/bootstrap.min.css",
  "https://github.com/nodejs/node/pull/50000",
  "https://github.com/octo-org/app/tree/feature/login/src",
];

const KIND_LABEL: Record<GithubRef["kind"], string> = {
  repo: "Repository",
  tree: "Folder (tree)",
  blob: "File (blob)",
  raw: "Raw file",
  blame: "Blame view",
  commit: "Commit",
  pull: "Pull request",
  issue: "Issue",
  release: "Release",
  releases: "Releases page",
  archive: "Archive download",
  compare: "Compare view",
  actions: "Actions",
  gist: "Gist",
  user: "User or organization",
};

/** Parses GitHub URLs into owner/repo/ref/path and generates raw, clone, archive and CDN links. */
export default function GithubUrlParser() {
  const [input, setInput] = useState(EXAMPLES[0]);
  const [refSegments, setRefSegments] = useState(1);
  const [defaultRef, setDefaultRef] = useState("main");

  const result = useMemo(() => {
    try {
      const r = parseGithubUrl(input, refSegments);
      return { r, links: githubLinks(r, defaultRef.trim() || "main"), error: null };
    } catch (e) {
      return { r: null, links: [], error: (e as Error).message };
    }
  }, [input, refSegments, defaultRef]);
  const r = result.r;

  const fields = r
    ? [
        { label: "Type", value: KIND_LABEL[r.kind], copy: false },
        { label: "Owner", value: r.owner },
        ...(r.repo ? [{ label: "Repository", value: r.repo }] : []),
        ...(r.ref ? [{ label: r.kind === "commit" ? "Commit" : r.kind === "release" ? "Tag" : "Branch / tag / commit", value: r.ref }] : []),
        ...(r.path ? [{ label: "Path", value: r.path }] : []),
        ...(r.number ? [{ label: r.kind === "pull" ? "PR number" : "Issue number", value: `#${r.number}` }] : []),
        ...(r.lines ? [{ label: "Lines", value: r.lines }] : []),
        ...(r.gistId ? [{ label: "Gist id", value: r.gistId }] : []),
        ...(r.repo ? [{ label: "owner/repo", value: `${r.owner}/${r.repo}` }] : []),
      ]
    : [];

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="kp-scroll min-w-0 space-y-3 overflow-auto lg:max-h-[calc(100dvh-190px)]">
        <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
          <Field label="GitHub URL" htmlFor="gh-url" hint="Web, raw, SSH, clone, jsDelivr, gist links or owner/repo">
            <TextInput id="gh-url" value={input} onChange={(e) => setInput(e.target.value)} className="font-mono text-[13px]" spellCheck={false} />
          </Field>
          <div className="flex flex-wrap gap-1.5">
            {EXAMPLES.map((ex, i) => (
              <button key={ex} type="button" onClick={() => setInput(ex)} className="rounded-full border-2 border-ink bg-cream px-2.5 py-0.5 text-[11.5px] font-bold text-ink hover:bg-butter-soft">
                Example {i + 1}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-4">
            <Field label="Segments in branch name" htmlFor="gh-seg" hint="2 for feature/login">
              <NumberInput id="gh-seg" value={refSegments} onChange={(v) => setRefSegments(Math.max(1, Math.min(10, Math.round(v))))} min={1} max={10} />
            </Field>
            <Field label="Default branch" htmlFor="gh-def" hint="Used when the URL has none">
              <TextInput id="gh-def" value={defaultRef} onChange={(e) => setDefaultRef(e.target.value)} className="max-w-[140px] font-mono" />
            </Field>
          </div>
        </div>
        {result.error && <Notice tone="error">{result.error}</Notice>}
        {r?.ambiguous && (
          <Notice tone="warning">
            GitHub URLs don&apos;t mark where the branch name ends. This reads the branch as <code className="font-mono font-bold">{r.ref}</code>. If the branch contains a slash (like feature/login), raise “Segments in branch name”.
          </Notice>
        )}
        {r && <StatGrid columns={2} items={fields} />}
      </div>

      <Panel title="Links & commands" bodyClassName="p-0" className="lg:max-h-[calc(100dvh-190px)]">
        <ul className="kp-scroll h-full overflow-auto">
          {result.links.map((l) => (
            <li key={l.label} className="group flex items-start gap-2 border-b border-ink/10 px-3 py-2 last:border-0">
              <div className="min-w-0 flex-1">
                <p className="font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{l.label}</p>
                <code className="block break-all font-mono text-[12.5px] text-ink">{l.value}</code>
                {l.hint && <p className="mt-0.5 text-[11px] text-ink-muted">{l.hint}</p>}
              </div>
              {/^https:\/\//.test(l.value) && (
                <a href={l.value} target="_blank" rel="noopener noreferrer" aria-label={`Open ${l.label}`} className="rounded-md p-1.5 text-ink hover:bg-butter-soft">
                  <ExternalLink size={15} />
                </a>
              )}
              <CopyButton text={l.value} size="icon" label={`Copy ${l.label}`} />
            </li>
          ))}
          {!result.links.length && <li className="px-3 py-6 text-center text-sm text-ink-muted">Links appear here once the URL is understood.</li>}
        </ul>
      </Panel>
    </div>
  );
}
