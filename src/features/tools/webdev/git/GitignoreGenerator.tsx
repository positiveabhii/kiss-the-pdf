"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { Checkbox, Field } from "@/features/tools/core/ui";
import { CopyButton, DownloadButton, Panel } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { mergeGitignore } from "./gitignore-core";
import { GITIGNORE_TEMPLATES, type GitignoreGroup } from "./gitignore-templates";
import { AiAssist } from "@/features/tools/ai-kit/AiAssist";
import { gitignoreAction, type GitignoreSuggestion } from "./git-ai";

const GROUPS: GitignoreGroup[] = ["Language", "Framework", "Platform", "Editor", "Tooling"];

const STACKS: { label: string; ids: string[] }[] = [
  { label: "Node + macOS + VS Code", ids: ["node", "macos", "vscode"] },
  { label: "Next.js app", ids: ["nextjs", "node", "macos", "windows", "vscode", "jetbrains"] },
  { label: "Python + Jupyter", ids: ["python", "macos", "windows", "vscode", "jetbrains"] },
  { label: "Android app", ids: ["android", "kotlin", "jetbrains", "macos"] },
  { label: "Go service", ids: ["go", "docker", "env", "linux", "vscode"] },
];

/** Builds a combined, de-duplicated .gitignore from bundled templates. */
export default function GitignoreGenerator() {
  const [selected, setSelected] = useState<string[]>(["node", "macos", "vscode"]);
  const [query, setQuery] = useState("");
  const [headers, setHeaders] = useState(true);
  const [comments, setComments] = useState(true);
  const [custom, setCustom] = useState("");

  const q = query.trim().toLowerCase();
  const visible = useMemo(
    () => GITIGNORE_TEMPLATES.filter((t) => !q || t.name.toLowerCase().includes(q) || t.id.includes(q) || t.aliases?.some((a) => a.includes(q))),
    [q]
  );

  const aiActions = [
    {
      ...gitignoreAction((s) => {
        setSelected(s.templates);
        if (s.custom.length) setCustom(s.custom.join("\n"));
      }),
      render: (s: GitignoreSuggestion) => (
        <div className="space-y-2 text-[12.5px] text-ink">
          <div className="flex flex-wrap gap-1.5">
            {s.templates.map((id) => (
              <span key={id} className="rounded-full border-2 border-ink bg-butter px-2 py-0.5 text-[11.5px] font-bold">
                {GITIGNORE_TEMPLATES.find((t) => t.id === id)?.name ?? id}
              </span>
            ))}
          </div>
          {s.custom.length > 0 && <pre className="kp-scroll max-h-40 overflow-auto rounded-md bg-cream p-2 font-mono text-[11.5px]">{s.custom.join("\n")}</pre>}
          {s.unknown.length > 0 && <p className="text-ink-muted">Not bundled here, so skipped: {s.unknown.join(", ")}.</p>}
          {s.notes && <p className="text-ink-soft">{s.notes}</p>}
        </div>
      ),
    },
  ];

  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const result = useMemo(() => {
    const sections = selected.map((id) => GITIGNORE_TEMPLATES.find((t) => t.id === id)!).filter(Boolean).map((t) => ({ name: t.name, body: t.body }));
    if (custom.trim()) sections.push({ name: "Custom", body: custom });
    return mergeGitignore(sections, { headers, comments });
  }, [selected, custom, headers, comments]);

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
      <div className="flex min-w-0 flex-col gap-3 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm lg:max-h-[calc(100dvh-190px)]">
        <div className="relative">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search: python, unity, intellij, terraform…"
            aria-label="Search templates"
            className="w-full rounded-lg border-2 border-ink bg-white py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          <AiAssist actions={aiActions} title="Pick templates for my stack" className="!py-0.5 !text-[11.5px]" />
          <span className="self-center font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">Stacks:</span>
          {STACKS.map((s) => (
            <button key={s.label} type="button" onClick={() => setSelected(s.ids)} className="rounded-full border-2 border-ink bg-cream px-2.5 py-0.5 text-[11.5px] font-bold text-ink hover:bg-butter-soft">
              {s.label}
            </button>
          ))}
        </div>

        <div className="kp-scroll min-h-[160px] flex-1 space-y-3 overflow-auto pr-1">
          {GROUPS.map((g) => {
            const items = visible.filter((t) => t.group === g);
            if (!items.length) return null;
            return (
              <div key={g}>
                <h3 className="mb-1.5 font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{g}</h3>
                <div className="flex flex-wrap gap-1.5">
                  {items.map((t) => {
                    const on = selected.includes(t.id);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        aria-pressed={on}
                        onClick={() => toggle(t.id)}
                        className={cn("rounded-lg border-2 border-ink px-2.5 py-1 text-xs font-bold transition-colors", on ? "bg-violet text-white" : "bg-white text-ink hover:bg-butter-soft")}
                      >
                        {t.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
          {!visible.length && <p className="text-sm text-ink-muted">No template matches “{query}”. Add your own lines under Custom patterns.</p>}
        </div>

        <Field label="Custom patterns" htmlFor="gi-custom" hint="One per line, added last. # for comments, ! to re-include.">
          <textarea
            id="gi-custom"
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            rows={3}
            spellCheck={false}
            placeholder={"# Local scratch\n/scratch/\n*.sqlite"}
            className="kp-scroll w-full resize-y rounded-lg border-2 border-ink bg-white p-2 font-mono text-[12.5px] text-ink placeholder:text-ink-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
          />
        </Field>
        <div className="flex flex-wrap gap-4">
          <Checkbox id="gi-headers" label="Section headers" checked={headers} onChange={setHeaders} />
          <Checkbox id="gi-comments" label="Keep comments" checked={comments} onChange={setComments} />
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-3">
        {selected.length > 0 && (
          <div className="flex flex-wrap gap-1.5" aria-label="Selected templates">
            {selected.map((id) => {
              const t = GITIGNORE_TEMPLATES.find((x) => x.id === id);
              if (!t) return null;
              return (
                <button key={id} type="button" onClick={() => toggle(id)} aria-label={`Remove ${t.name}`} className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-butter px-2.5 py-0.5 text-[11.5px] font-bold text-ink hover:bg-coral-soft">
                  {t.name} <X size={11} />
                </button>
              );
            })}
            <button type="button" onClick={() => setSelected([])} className="rounded-full px-2 py-0.5 text-[11.5px] font-bold text-ink-soft hover:text-ink">
              Clear all
            </button>
          </div>
        )}
        <Panel
          title=".gitignore"
          className="min-h-0 flex-1"
          bodyClassName="p-0"
          actions={
            <>
              <DownloadButton data={result.text} fileName=".gitignore" label="Download" />
              <CopyButton text={result.text} />
            </>
          }
        >
          <pre className="kp-scroll h-[clamp(240px,calc(100dvh-300px),640px)] overflow-auto whitespace-pre p-3 font-mono text-[12.5px] leading-relaxed text-ink">
            {result.text || <span className="text-ink-muted">Pick one or more templates on the left.</span>}
          </pre>
        </Panel>
        <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted">
          {result.patterns} patterns · {result.duplicates} duplicate{result.duplicates === 1 ? "" : "s"} removed · {result.text ? result.text.split("\n").length - 1 : 0} lines
        </p>
      </div>
    </div>
  );
}
