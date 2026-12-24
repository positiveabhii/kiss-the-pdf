"use client";

import { useMemo, useState } from "react";
import { Checkbox, Field, Notice, NumberInput, Select, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, Panel, ResultHero } from "@/features/tools/kit/ui";
import { buildBranch, validateBranch, type BranchOptions } from "./branch-core";
import { AiAssist } from "@/features/tools/ai-kit/AiAssist";
import { branchAction } from "./git-ai";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const PREFIXES = ["feature", "bugfix", "hotfix", "release", "chore", "docs", "refactor", "test", "experiment"];

/** Turns a ticket and title into a clean git branch name, and checks any name against git's rules. */
export default function GitBranchNameGenerator() {
  const t = useT();
  const [o, setO] = useState<BranchOptions>({
    prefix: "feature",
    ticket: "PROJ-142",
    title: "Add password reset via e-mail for café owners",
    user: "",
    separator: "-",
    prefixSeparator: "/",
    lowercase: true,
    maxLength: 60,
    stopWords: false,
  });
  const set = <K extends keyof BranchOptions>(k: K, v: BranchOptions[K]) => setO((s) => ({ ...s, [k]: v }));
  const [check, setCheck] = useState("Feature/fix login..page");

  const name = buildBranch(o);
  const alternatives = useMemo(() => {
    const variants: { label: string; o: Partial<BranchOptions> }[] = [
      { label: msg("Short type prefix"), o: { prefix: o.prefix === "feature" ? "feat" : o.prefix === "bugfix" ? "fix" : o.prefix } },
      { label: msg("No stop words"), o: { stopWords: true } },
      { label: msg("Ticket only"), o: { title: "" } },
      { label: msg("Without ticket"), o: { ticket: "" } },
      { label: msg("Underscores"), o: { separator: "_" } },
      { label: msg("Flat (no slash)"), o: { prefixSeparator: "-" } },
      { label: msg("Ticket in upper case"), o: { lowercase: false, title: o.title.toLowerCase() } },
    ];
    const seen = new Set([name]);
    return variants
      .map((v) => ({ label: v.label, name: buildBranch({ ...o, ...v.o }) }))
      .filter((v) => v.name && !seen.has(v.name) && (seen.add(v.name), true));
  }, [o, name]);

  const aiActions = [
    {
      ...branchAction(o, (s) => setO((cur) => ({ ...cur, ...s }))),
      render: (r: { name: string; prefix: string; ticket: string; title: string }) => (
        <div className="space-y-1 text-[12.5px] text-ink">
          <code className="block break-all font-mono text-[14px] font-bold">{r.name}</code>
          <p className="text-ink-soft">
            {t("Type {type}", { type: r.prefix })}
            {r.ticket ? ` · ${t("ticket {ticket}", { ticket: r.ticket })}` : ""} · {t("title “{title}”", { title: r.title })}
          </p>
        </div>
      ),
    },
  ];

  const checked = validateBranch(check.trim(), t);
  const titleEmpty = o.title.trim() !== "" && !buildBranch({ ...o, prefix: "", ticket: "", user: "" });

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
      <div className="kp-scroll space-y-3 overflow-auto rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm lg:max-h-[calc(100dvh-190px)]">
        <div className="flex justify-end">
          <AiAssist actions={aiActions} title={msg("Branch name from a task")} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={msg("Type")} htmlFor="br-type">
            <Select id="br-type" value={o.prefix} onChange={(v) => set("prefix", v)} options={[...PREFIXES.map((p) => ({ value: p, label: p })), { value: "", label: msg("(no prefix)") }]} />
          </Field>
          <Field label={msg("Ticket / issue (optional)")} htmlFor="br-ticket">
            <TextInput id="br-ticket" value={o.ticket} onChange={(e) => set("ticket", e.target.value)} placeholder={t("PROJ-142 or 42")} className="font-mono" />
          </Field>
        </div>
        <Field label={msg("Title or summary")} htmlFor="br-title">
          <TextInput id="br-title" value={o.title} onChange={(e) => set("title", e.target.value)} placeholder={t("Paste the issue title")} />
        </Field>
        <Field label={msg("Your name or handle (optional)")} htmlFor="br-user" hint={msg("Some teams prefix branches with the owner, e.g. ana/feature/…")}>
          <TextInput id="br-user" value={o.user} onChange={(e) => set("user", e.target.value)} placeholder="ana" />
        </Field>
        <div className="flex flex-wrap gap-4">
          <SegmentedControl label={msg("Word separator")} size="sm" value={o.separator} onChange={(v) => set("separator", v)} options={[{ value: "-", label: "kebab-case" }, { value: "_", label: "snake_case" }]} />
          <SegmentedControl label={msg("After type")} size="sm" value={o.prefixSeparator} onChange={(v) => set("prefixSeparator", v)} options={[{ value: "/", label: "feature/…" }, { value: "-", label: "feature-…" }]} />
        </div>
        <div className="flex flex-wrap items-end gap-4">
          <Field label={msg("Max length")} htmlFor="br-max" hint={msg("0 = no limit")}>
            <NumberInput id="br-max" value={o.maxLength} onChange={(v) => set("maxLength", Math.max(0, Math.round(v)))} min={0} max={250} suffix={t("chars")} />
          </Field>
          <div className="flex flex-col gap-2 pb-1">
            <Checkbox id="br-lower" label={msg("Lower case")} checked={o.lowercase} onChange={(v) => set("lowercase", v)} />
            <Checkbox id="br-stop" label={msg("Drop filler words (the, a, for…)")} checked={o.stopWords} onChange={(v) => set("stopWords", v)} />
          </div>
        </div>
        {titleEmpty && <Notice tone="warning">{t("The title has no Latin letters or digits, so only the type and ticket are used. Add an English summary for a readable branch name.")}</Notice>}
      </div>

      <div className="flex min-w-0 flex-col gap-3">
        <ResultHero label={t("Branch name")} value={<span className="break-all font-mono text-[clamp(1rem,2.2vw,1.5rem)]">{name || "—"}</span>} sub={name ? t("{count} characters · valid git ref", { count: name.length }) : t("Add a title or ticket")} />
        <div className="flex flex-wrap gap-2">
          <CopyButton text={name} label={msg("Copy name")} />
          <CopyButton text={name ? `git switch -c ${name}` : ""} label={msg("Copy git switch -c")} />
          <CopyButton text={name ? `git push -u origin ${name}` : ""} label={msg("Copy push command")} />
        </div>
        {alternatives.length > 0 && (
          <Panel title={msg("Other styles")} bodyClassName="p-0">
            <ul className="kp-scroll max-h-[min(28vh,230px)] overflow-auto">
              {alternatives.map((a) => (
                <li key={a.label} className="flex items-center gap-2 border-b border-ink/10 px-3 py-1.5 last:border-0">
                  <span className="w-36 shrink-0 text-[11.5px] font-bold text-ink-soft">{t(a.label)}</span>
                  <code className="min-w-0 flex-1 break-all font-mono text-[12.5px] text-ink">{a.name}</code>
                  <CopyButton text={a.name} size="icon" label={t("Copy {label}", { label: a.name })} />
                </li>
              ))}
            </ul>
          </Panel>
        )}
        <Panel title={msg("Check a branch name")}>
          <label htmlFor="br-check" className="sr-only">
            {t("Branch name to check")}
          </label>
          <TextInput id="br-check" value={check} onChange={(e) => setCheck(e.target.value)} className="font-mono" spellCheck={false} />
          <div className="mt-2 space-y-1.5">
            {checked.errors.length === 0 && checked.warnings.length === 0 && <Notice>{t("Valid: git accepts this branch name.")}</Notice>}
            {checked.errors.length > 0 && (
              <Notice tone="error">
                <p className="font-bold">{t("git would reject this name:")}</p>
                <ul className="mt-1 list-disc pl-4">
                  {checked.errors.map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                </ul>
              </Notice>
            )}
            {checked.warnings.map((w) => (
              <Notice key={w} tone="warning">
                {w}
              </Notice>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
