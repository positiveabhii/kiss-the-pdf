"use client";

import { useMemo, useState } from "react";
import { Checkbox, Field, Notice, Select, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, Panel } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { buildMessage, COMMIT_TYPES, gitCommand, header, impliedBump, lint, type CommitInput } from "./commit-core";
import { AiAssist } from "@/features/tools/ai-kit/AiAssist";
import { commitAction, type CommitSuggestion } from "./git-ai";
import { TemplateGallery } from "@/features/tools/kit/templates/TemplateGallery";
import { COMMIT_TEMPLATES, type CommitTemplate } from "./commit-templates";
import { TemplateDrawer } from "./TemplateDrawer";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const TYPE_TONE: Record<string, string> = { feat: "bg-mint", fix: "bg-coral-soft", perf: "bg-sky-soft", build: "bg-butter", ci: "bg-butter", refactor: "bg-lilac-soft", docs: "bg-sky-soft", test: "bg-sky-soft", style: "bg-stone-soft", chore: "bg-stone-soft", revert: "bg-peach-soft" };

/** Thumbnail: the header line, body as bars and the footer kind. */
function CommitThumb({ template }: { template: CommitTemplate }) {
  const k = template.commit;
  const foot = k.breaking ? "BREAKING CHANGE" : k.issues ? `${k.issueKeyword} ${k.issues.split(/[\s,]+/)[0].replace(/^(\d)/, "#$1")}` : "";
  return (
    <div className="flex h-full flex-col gap-1 bg-white p-2 text-left">
      <div className="flex min-w-0 items-center gap-1">
        <span className={cn("shrink-0 rounded border border-ink px-1 font-mono text-[9px] font-bold text-ink", TYPE_TONE[k.type] ?? "bg-cream")}>
          {k.type}
          {k.breaking ? "!" : ""}
        </span>
        {k.scope && <span className="truncate font-mono text-[9px] text-ink-muted">({k.scope})</span>}
      </div>
      <p className="line-clamp-2 font-mono text-[10px] font-bold leading-tight text-ink">{k.subject}</p>
      {k.body && (
        <div className="space-y-0.5" aria-hidden="true">
          <span className="block h-1 w-full rounded bg-ink/10" />
          <span className="block h-1 w-3/4 rounded bg-ink/10" />
        </div>
      )}
      {foot && <span className={cn("mt-auto self-start truncate rounded px-1 font-mono text-[8.5px] font-bold", k.breaking ? "bg-coral text-white" : "bg-cream text-ink-soft")}>{foot}</span>}
    </div>
  );
}

const areaClass =
  "kp-scroll w-full resize-y rounded-lg border-2 border-ink bg-white p-2 text-[13px] text-ink placeholder:text-ink-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-violet";

/** Conventional Commits message builder with lint hints and a ready git command. */
export default function ConventionalCommitGenerator() {
  const t = useT();
  const [c, setC] = useState<CommitInput>({
    type: "feat",
    scope: "auth",
    subject: "add password reset by email",
    body: "Users can request a reset link from the sign-in page. The link expires after 30 minutes and can be used once.",
    breaking: false,
    breakingNote: "",
    issues: "142",
    issueKeyword: "Closes",
    coAuthors: "",
    wrap: 72,
  });
  const set = <K extends keyof CommitInput>(k: K, v: CommitInput[K]) => setC((s) => ({ ...s, [k]: v }));
  const [templateId, setTemplateId] = useState<string>();
  const template = COMMIT_TEMPLATES.find((tpl) => tpl.id === templateId);

  const message = useMemo(() => buildMessage(c), [c]);
  const issues = useMemo(() => lint(c, t), [c, t]);
  const cmd = gitCommand(message);
  const headLen = header(c).length;
  const bump = impliedBump(c);
  const aiActions = [
    {
      ...commitAction((s) => setC((cur) => ({ ...cur, ...s }))),
      render: (s: CommitSuggestion) => (
        <pre className="whitespace-pre-wrap font-mono text-[12.5px] text-ink">
          <span className="font-bold">{header(s)}</span>
          {s.body && `\n\n${s.body}`}
          {s.breaking && s.breakingNote && `\n\nBREAKING CHANGE: ${s.breakingNote}`}
        </pre>
      ),
    },
  ];

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="kp-scroll space-y-3 overflow-auto rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm lg:max-h-[calc(100dvh-190px)]">
        <TemplateDrawer label={msg("Commit templates")} count={COMMIT_TEMPLATES.length} current={template?.name}>
          <TemplateGallery
            templates={COMMIT_TEMPLATES}
            selectedId={templateId}
            onSelect={(tpl) => {
              setTemplateId(tpl.id);
              // Keep the person's co-authors and wrap width; the rest is the worked example.
              setC((cur) => ({ ...cur, ...tpl.commit }));
            }}
            renderPreview={(tpl) => <CommitThumb template={tpl} />}
            title={msg("Scenarios")}
            columns="grid-cols-2 sm:grid-cols-3"
            previewClassName="h-[84px]"
          />
        </TemplateDrawer>
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t("Type")}</span>
            <AiAssist actions={aiActions} title={msg("Write the commit message")} />
          </div>
          <div className="grid grid-cols-3 gap-1 sm:grid-cols-4" role="group" aria-label={t("Commit type")}>
            {COMMIT_TYPES.map((ct) => (
              <button
                key={ct.type}
                type="button"
                title={t(ct.desc)}
                aria-pressed={c.type === ct.type}
                onClick={() => set("type", ct.type)}
                className={cn("rounded-lg border-2 border-ink px-2 py-1 font-mono text-xs font-bold", c.type === ct.type ? "bg-ink text-white" : "bg-white text-ink hover:bg-butter-soft")}
              >
                {ct.type}
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-[11.5px] text-ink-muted">{t(COMMIT_TYPES.find((x) => x.type === c.type)?.desc ?? "")}</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-[minmax(0,0.6fr)_minmax(0,1.4fr)]">
          <Field label={msg("Scope (optional)")} htmlFor="cc-scope">
            <TextInput id="cc-scope" value={c.scope} onChange={(e) => set("scope", e.target.value)} placeholder="api" className="font-mono" />
          </Field>
          <Field label={t("Subject · {length}/72", { length: headLen })} htmlFor="cc-subject">
            <TextInput id="cc-subject" value={c.subject} onChange={(e) => set("subject", e.target.value)} placeholder="add password reset by email" className={cn(headLen > 72 && "ring-2 ring-coral")} />
          </Field>
        </div>

        <Field label={msg("Body (optional)")} htmlFor="cc-body" hint={msg("Explain what and why. Wrapped automatically; blank lines start new paragraphs, - starts a list.")}>
          <textarea id="cc-body" value={c.body} onChange={(e) => set("body", e.target.value)} rows={4} className={areaClass} />
        </Field>

        <div className="space-y-2 rounded-lg border-2 border-ink/20 p-3">
          <Checkbox id="cc-breaking" label={msg("Breaking change (adds ! and a BREAKING CHANGE footer)")} checked={c.breaking} onChange={(v) => set("breaking", v)} />
          {c.breaking && (
            <Field label={msg("What breaks and how to migrate")} htmlFor="cc-breaking-note">
              <TextInput id="cc-breaking-note" value={c.breakingNote} onChange={(e) => set("breakingNote", e.target.value)} placeholder={t("The token query parameter is no longer accepted; send it in the Authorization header.")} />
            </Field>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-[auto_minmax(0,1fr)]">
          <Field label={msg("Issue footer")} htmlFor="cc-kw">
            <Select id="cc-kw" value={c.issueKeyword} onChange={(v) => set("issueKeyword", v)} options={["Closes", "Fixes", "Resolves", "Refs"].map((k) => ({ value: k, label: k }))} />
          </Field>
          <Field label={msg("Issues")} htmlFor="cc-issues" hint={msg("Numbers or keys, separated by commas or spaces")}>
            <TextInput id="cc-issues" value={c.issues} onChange={(e) => set("issues", e.target.value)} placeholder="142, PROJ-7" className="font-mono" />
          </Field>
        </div>

        <Field label={msg("Co-authors (one per line)")} htmlFor="cc-co" hint={msg("Name <email>. GitHub credits each one on the commit.")}>
          <textarea id="cc-co" value={c.coAuthors} onChange={(e) => set("coAuthors", e.target.value)} rows={2} placeholder="Ana Lima <ana@example.com>" className={cn(areaClass, "font-mono")} />
        </Field>

        <SegmentedControl
          label={msg("Wrap body at")}
          size="sm"
          value={String(c.wrap)}
          onChange={(v) => set("wrap", Number(v))}
          options={[
            { value: "72", label: "72" },
            { value: "100", label: "100" },
            { value: "0", label: msg("Don't wrap") },
          ]}
        />
      </div>

      <div className="flex min-w-0 flex-col gap-3">
        <Panel title={msg("Commit message")} bodyClassName="p-0" actions={<CopyButton text={message.full} />}>
          <pre className="kp-scroll max-h-[min(34vh,300px)] overflow-auto whitespace-pre p-3 font-mono text-[13px] leading-relaxed text-ink">
            <span className="font-bold">{message.header}</span>
            {message.body && `\n\n${message.body}`}
            {message.footer && `\n\n${message.footer}`}
          </pre>
        </Panel>
        <Panel title={msg("Terminal command")} bodyClassName="p-0" actions={<CopyButton text={cmd} />}>
          <pre className="kp-scroll max-h-[min(22vh,180px)] overflow-auto whitespace-pre-wrap break-all p-3 font-mono text-[12.5px] text-ink">{cmd}</pre>
          <p className="border-t-2 border-ink/10 px-3 py-1.5 text-[11px] text-ink-muted">{t("Quoted for bash, zsh and Git Bash. In PowerShell or cmd, paste the message into your editor instead.")}</p>
        </Panel>
        <div className="space-y-2">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted">
            {t("Release impact (semantic-release): {impact}", { impact: bump === "none" ? t("no version bump") : t("{bump} version bump", { bump }) })}
          </p>
          {issues.length === 0 ? (
            <Notice>{t("Looks good: valid Conventional Commits format.")}</Notice>
          ) : (
            issues.map((i) => (
              <Notice key={i.message} tone={i.level === "error" ? "error" : "warning"}>
                {i.message}
              </Notice>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
