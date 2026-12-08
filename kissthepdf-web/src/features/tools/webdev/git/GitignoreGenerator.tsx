"use client";

import { useMemo, useState } from "react";
import { Check, X } from "lucide-react";
import { Checkbox, Field } from "@/features/tools/core/ui";
import { CopyButton, DownloadButton, Panel } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { mergeGitignore } from "./gitignore-core";
import { GITIGNORE_TEMPLATES, type GitignoreGroup, type GitignoreTemplate } from "./gitignore-templates";
import { TemplateGallery } from "@/features/tools/kit/templates/TemplateGallery";
import { AiAssist } from "@/features/tools/ai-kit/AiAssist";
import { gitignoreAction, type GitignoreSuggestion } from "./git-ai";

const GROUP_TONE: Record<GitignoreGroup, string> = { Language: "bg-mint", Framework: "bg-sky", Platform: "bg-butter", Editor: "bg-lilac", Tooling: "bg-peach" };

const templates = GITIGNORE_TEMPLATES.map((t) => ({ ...t, tags: [t.id, ...(t.aliases ?? [])] }));

/** Thumbnail: the template's first patterns, and a tick when it's in the file. */
function GitignoreThumb({ t, on }: { t: GitignoreTemplate; on: boolean }) {
  const lines = t.body.split("\n").filter((l) => l.trim() && !l.startsWith("#")).slice(0, 3);
  return (
    <div className={cn("relative h-full px-2 py-1.5", on ? "bg-violet-soft" : "bg-white")}>
      <span className={cn("absolute left-0 top-0 h-full w-1", GROUP_TONE[t.group])} aria-hidden="true" />
      <pre className="overflow-hidden whitespace-pre pl-1 font-mono text-[9.5px] leading-[1.35] text-ink-soft">{lines.join("\n")}</pre>
      {on ? (
        <span className="absolute right-1.5 top-1.5 inline-flex items-center gap-0.5 rounded-full bg-violet px-1.5 py-0.5 text-[9.5px] font-bold text-white">
          <Check size={10} aria-hidden="true" /> Added
        </span>
      ) : (
        <span className="sr-only">Not added</span>
      )}
    </div>
  );
}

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
  const [headers, setHeaders] = useState(true);
  const [comments, setComments] = useState(true);
  const [custom, setCustom] = useState("");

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
        <div className="flex flex-wrap gap-1.5">
          <AiAssist actions={aiActions} title="Pick templates for my stack" className="!py-0.5 !text-[11.5px]" />
          <span className="self-center font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">Stacks:</span>
          {STACKS.map((s) => (
            <button key={s.label} type="button" onClick={() => setSelected(s.ids)} className="rounded-full border-2 border-ink bg-cream px-2.5 py-0.5 text-[11.5px] font-bold text-ink hover:bg-butter-soft">
              {s.label}
            </button>
          ))}
        </div>

        <div className="kp-scroll min-h-[160px] flex-1 overflow-auto pr-1">
          <TemplateGallery
            templates={templates}
            onSelect={(t) => toggle(t.id)}
            renderPreview={(t) => <GitignoreThumb t={t} on={selected.includes(t.id)} />}
            title="Templates · tap to add or remove"
            columns="grid-cols-2 sm:grid-cols-3"
            previewClassName="h-[62px]"
          />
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
