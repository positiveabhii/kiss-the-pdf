"use client";

import { useMemo, useState } from "react";
import { Eraser, FileText } from "lucide-react";
import { Field, NumberInput, Select } from "@/features/tools/core/ui";
import { CopyButton, DownloadButton, Panel } from "@/features/tools/kit/ui";
import { num } from "@/features/tools/kit/format";
import { cn } from "@/lib/utils";
import { AiAssist } from "../ai-kit/AiAssist";
import { threadFromNotesAction, threadHookAction } from "./posts-ai";
import { HeaderButton, OptionsBar, PANEL_H, textareaClass } from "./posts-ui";
import { THREAD_PLATFORMS, counter, label, splitThread, type Numbering, type ThreadPlatform } from "./thread-core";
import { THREAD_TEMPLATES, type ThreadTemplate } from "./thread-templates";
import { fillTemplateAction } from "./template-ai";
import { placeholdersIn } from "./template-core";
import { AppliedNote, MarkPlaceholders, TemplatePicker, accentFor, useApplied } from "./template-ui";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";

/** Gallery thumbnail: the first posts of the thread as stacked cards. */
function ThreadThumb({ template }: { template: ThreadTemplate }) {
  const posts = template.body.split(/\n---\n/);
  return (
    <div className="absolute inset-0 flex flex-col gap-1 overflow-hidden bg-cream p-1.5" aria-hidden="true">
      {posts.slice(0, 4).map((p, i) => (
        <div key={i} className="relative shrink-0 overflow-hidden rounded-md border border-ink/70 bg-white py-1 pl-2.5 pr-1.5">
          <span className={cn("absolute inset-y-0 left-0 w-1", accentFor(template.group))} />
          <p className="line-clamp-3 whitespace-pre-wrap break-words text-[8.5px] leading-[1.3] text-ink">
            <MarkPlaceholders text={p} />
          </p>
          <span className="absolute bottom-0 right-1 font-mono text-[7px] font-bold text-ink-muted">
            {i + 1}/{posts.length}
          </span>
        </div>
      ))}
    </div>
  );
}

const SAMPLE = `Most people think a budget is about cutting back. It isn't. A budget is a plan for where your money goes before it goes there.

Start with what actually came in last month, after tax. Not what you hope to earn. The real number.

Then list the fixed costs: rent, EMIs, insurance, school fees, phone and internet. These are the bills you can't skip.

Whatever is left is what you get to decide on. Split it into three buckets: needs like groceries and fuel, wants like eating out and shopping, and future you, which means savings and investments.

A simple rule of thumb is 50/30/20, but treat it as a starting point. If rent eats half your income, the ratio has to bend.

The trick that makes it stick: move the savings on payday, automatically. If the money never sits in your spending account, you never miss it.
---
Track for one month without judging yourself. You'll be surprised where the small amounts go. Then adjust, and do it again next month.`;

/** Splits long text into a numbered thread for X, Threads, Bluesky or Mastodon. */
export default function ThreadSplitter({ platform: initialPlatform }: { platform?: string }) {
  const t = useT();
  const [platform, setPlatform] = useState<ThreadPlatform>(initialPlatform && initialPlatform in THREAD_PLATFORMS ? (initialPlatform as ThreadPlatform) : "x");
  const [custom, setCustom] = useState(280);
  const [numbering, setNumbering] = useState<Numbering>("slash");
  const [position, setPosition] = useState<"start" | "end">("end");
  const [input, setInput] = useState("");

  const p = platform === "custom" ? { label: msg("Custom"), limit: custom, weighted: false } : THREAD_PLATFORMS[platform];
  const limit = Math.max(20, Math.min(100_000, Math.round(p.limit)));
  const posts = useMemo(() => splitThread(input, { limit, weighted: p.weighted, numbering, position }), [input, limit, p.weighted, numbering, position]);
  const all = posts.map((x) => x.text).join("\n\n");
  const reserve = numbering === "none" ? 0 : counter(p.weighted)(label(numbering, 99, 99)) + 1;
  const aiOpts = { text: input, platform: p.label, limit, weighted: p.weighted, reserve };
  const { applied, setApplied, clear } = useApplied<string>();

  return (
    <div className="w-full space-y-3 text-left">
      <OptionsBar>
        <Field label={msg("Platform")} htmlFor="ts-platform">
          <Select
            id="ts-platform"
            value={platform}
            onChange={setPlatform}
            options={[
              ...Object.entries(THREAD_PLATFORMS).map(([k, v]) => ({ value: k as ThreadPlatform, label: `${v.label} · ${v.limit}` })),
              { value: "custom" as ThreadPlatform, label: msg("Custom limit") },
            ]}
          />
        </Field>
        {platform === "custom" && (
          <Field label={msg("Characters per post")} htmlFor="ts-limit">
            <NumberInput id="ts-limit" value={custom} min={20} max={100000} step={10} onChange={(v) => setCustom(Math.max(20, Math.round(v)))} />
          </Field>
        )}
        <Field label={msg("Numbering")} htmlFor="ts-numbering">
          <Select
            id="ts-numbering"
            value={numbering}
            onChange={setNumbering}
            options={[
              { value: "slash", label: "1/7" },
              { value: "paren", label: "(1/7)" },
              { value: "short", label: "1/" },
              { value: "none", label: msg("None") },
            ]}
          />
        </Field>
        {numbering !== "none" && (
          <Field label={msg("Number goes")} htmlFor="ts-position">
            <Select
              id="ts-position"
              value={position}
              onChange={setPosition}
              options={[
                { value: "end", label: msg("At the end") },
                { value: "start", label: msg("At the start") },
              ]}
            />
          </Field>
        )}
        <div className="ml-auto flex items-end gap-2 pb-0.5">
          <TemplatePicker
            title={msg("Thread templates")}
            templates={THREAD_TEMPLATES}
            selectedId={applied?.id}
            previewClassName="aspect-[4/5]"
            renderPreview={(tpl) => <ThreadThumb template={tpl} />}
            onSelect={(tpl) => {
              setApplied({ id: tpl.id, name: tpl.name, prev: input });
              setInput(tpl.body);
            }}
          />
          <AiAssist
            title={msg("AI thread help")}
            actions={[
              threadFromNotesAction({ ...aiOpts, apply: (list) => setInput(list.join("\n---\n")) }),
              threadHookAction({ ...aiOpts, apply: (hook) => setInput((cur) => `${hook}\n---\n${cur}`) }),
              fillTemplateAction({
                text: input,
                target: { label: `${p.label} thread`, rule: `Keep every line that has only --- (each marks a new post), and keep each post under ${limit} characters.` },
                apply: setInput,
              }),
            ]}
          />
        </div>
      </OptionsBar>
      {applied && <AppliedNote name={applied.name} left={placeholdersIn(input).length} onUndo={() => (setInput(applied.prev), clear())} onDismiss={clear} />}

      <div className="grid gap-3 lg:grid-cols-2">
        <Panel
          title={msg("Your text")}
          className={PANEL_H}
          bodyClassName="p-0"
          actions={
            <>
              <HeaderButton onClick={() => setInput(SAMPLE)}>
                <FileText size={13} aria-hidden="true" /> {t("Sample")}
              </HeaderButton>
              <HeaderButton onClick={() => setInput("")} disabled={!input} ariaLabel={t("Clear text")}>
                <Eraser size={14} aria-hidden="true" />
              </HeaderButton>
            </>
          }
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            aria-label={t("Text to split into a thread")}
            placeholder={t("Paste your long post, notes or article.\n\nBlank lines mark paragraphs. A line with only --- starts a new post.")}
            className={textareaClass}
          />
        </Panel>
        <Panel
          title={posts.length === 1 ? t("1 post") : posts.length ? t("{count} posts", { count: posts.length }) : msg("Thread")}
          className={PANEL_H}
          bodyClassName="p-0"
          actions={
            <>
              <DownloadButton data={all} fileName="thread.txt" />
              <CopyButton text={all} label={msg("Copy all")} />
            </>
          }
        >
          <div className="kp-scroll h-full overflow-auto p-3">
            {posts.length ? (
              <ol className="space-y-2.5">
                {posts.map((post, i) => {
                  const pct = post.length / limit;
                  return (
                    <li key={i} className="rounded-lg border-2 border-ink bg-white">
                      <div className="flex items-center gap-2 border-b-2 border-ink/10 bg-cream/70 px-2.5 py-1">
                        <span className="font-mono text-[11px] font-bold text-ink">{t("Post {n}", { n: i + 1 })}</span>
                        <span className={cn("ml-auto rounded px-1.5 font-mono text-[11px] font-bold text-ink", pct > 1 ? "bg-coral-soft" : pct > 0.9 ? "bg-butter-soft" : "bg-mint-soft")}>
                          {num(post.length)} / {num(limit)}
                        </span>
                        <CopyButton size="icon" text={post.text} label={t("Copy post {n}", { n: i + 1 })} />
                      </div>
                      <p className="whitespace-pre-wrap break-words px-2.5 py-2 text-[13px] leading-relaxed text-ink">{post.text}</p>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <p className="text-[13px] text-ink-muted">{t("Each post appears here with its own length and copy button.")}</p>
            )}
          </div>
        </Panel>
      </div>
      <p className="text-[11px] leading-snug text-ink-muted">
        {t("Posts break at paragraphs first, then lines, sentences and words; links and words are never cut unless a single word is longer than a post.")}
        {p.weighted ? ` ${t("X counting applies: every link counts as 23 characters, and emoji and CJK characters as 2.")}` : ""} {t("Limits are the defaults at the time of writing.")}
      </p>
    </div>
  );
}
