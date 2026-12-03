"use client";

import { useMemo, useState } from "react";
import { Eraser, FileText, X } from "lucide-react";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Checkbox, Field, Notice, Select } from "@/features/tools/core/ui";
import { CopyButton, DownloadButton, Panel } from "@/features/tools/kit/ui";
import { AiAssist } from "../ai-kit/AiAssist";
import { dedupe, extractHashtags, extractMentions, formatList, hashtagsFromList, hashtagsFromText, type ListFormat, type TagStyle } from "./hashtag-core";
import { HASHTAG_RULES, HASHTAG_RULE_BY_PLATFORM, PLATFORM_NAMES, type PlatformId } from "./platforms";
import { suggestHashtagsAction } from "./posts-ai";
import { HeaderButton, OptionsBar, PANEL_H, textareaClass } from "./posts-ui";
import { HASHTAG_SETS, addSet, type HashtagSet } from "./hashtag-templates";
import { AppliedNote, TemplatePicker, accentFor, useApplied } from "./template-ui";
import { cn } from "@/lib/utils";

/** Gallery thumbnail: the set's hashtags as chips, in the chosen style. */
function SetThumb({ set, style }: { set: HashtagSet; style: TagStyle }) {
  const tags = hashtagsFromList(set.phrases.join("\n"), style, false);
  return (
    <div className="absolute inset-0 overflow-hidden bg-white p-2" aria-hidden="true">
      <div className={cn("mb-1.5 h-1 w-8 rounded-full", accentFor(set.group))} />
      <div className="flex flex-wrap gap-1">
        {tags.map((t) => (
          <span key={t} className="rounded-full border border-ink/60 bg-cream px-1.5 text-[8.5px] font-semibold leading-[1.5] text-ink">
            #{t}
          </span>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-white to-transparent" />
    </div>
  );
}


type Mode = "generate" | "extract" | "mentions";
type Source = "list" | "text";

const SAMPLES: Record<Mode, string> = {
  generate: "street food\nmumbai\nvada pav\nmonsoon evenings\nfood blogger\nindian snacks",
  extract:
    "Monsoon in Mumbai means one thing: vada pav. #MumbaiFood #StreetFood #monsoon\n\nBest spots near Dadar this week #mumbaifood #VadaPav #StreetFood #FoodBlogger\n\nRaining again. Chai time #monsoon #chai",
  mentions: "Huge thanks to @priya.cooks and @streetbites_mum for the tips! Shot on a phone, edited by @priya.cooks. Questions? Mail hello@example.com or ask @user@mastodon.social.",
};

/** Hashtag generator, formatter and extractor (hashtags or @mentions). */
export default function HashtagGenerator({ mode: initialMode }: { mode?: string }) {
  const [mode, setMode] = useState<Mode>(initialMode === "extract" || initialMode === "mentions" ? initialMode : "generate");
  const [input, setInput] = useState("");
  const [source, setSource] = useState<Source>("list");
  const [style, setStyle] = useState<TagStyle>("camel");
  const [accents, setAccents] = useState(false);
  const [format, setFormat] = useState<ListFormat>("space");
  const [platform, setPlatform] = useState<PlatformId>("instagram");
  const [extra, setExtra] = useState<string[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);

  const prefix = mode === "mentions" ? "@" : "#";
  const found = useMemo(() => (mode === "extract" ? extractHashtags(input) : mode === "mentions" ? extractMentions(input) : []), [mode, input]);
  const tags = useMemo(() => {
    const base = mode === "generate" ? (source === "list" ? hashtagsFromList(input, style, accents) : hashtagsFromText(input, style, accents)) : found.map((f) => f.value);
    const drop = new Set(removed.map((r) => r.toLocaleLowerCase()));
    return dedupe([...base, ...(mode === "mentions" ? [] : extra)]).filter((t) => !drop.has(t.toLocaleLowerCase()));
  }, [mode, source, input, style, accents, found, extra, removed]);
  const counts = new Map(found.map((f) => [f.value.toLocaleLowerCase(), f.count]));
  const output = formatList(tags, format, prefix);
  const rule = HASHTAG_RULE_BY_PLATFORM.get(platform);
  const over = mode !== "mentions" && rule?.max !== undefined && tags.length > rule.max;

  const { applied, setApplied, clear } = useApplied<{ input: string; source: Source; mode: Mode }>();
  const switchMode = (m: Mode) => {
    setMode(m);
    setRemoved([]);
  };

  return (
    <div className="w-full space-y-3 text-left">
      <OptionsBar>
        <SegmentedControl
          label="Mode"
          size="sm"
          value={mode}
          onChange={switchMode}
          options={[
            { value: "generate", label: "Make hashtags" },
            { value: "extract", label: "Extract hashtags" },
            { value: "mentions", label: "Extract mentions" },
          ]}
        />
        {mode === "generate" && (
          <>
            <Field label="Input is" htmlFor="hg-source">
              <Select
                id="hg-source"
                value={source}
                onChange={setSource}
                options={[
                  { value: "list", label: "A list of words or phrases" },
                  { value: "text", label: "Free text (pick keywords)" },
                ]}
              />
            </Field>
            <Field label="Style" htmlFor="hg-style">
              <Select
                id="hg-style"
                value={style}
                onChange={setStyle}
                options={[
                  { value: "camel", label: "CamelCase (#StreetFood)" },
                  { value: "lower", label: "lowercase (#streetfood)" },
                  { value: "keep", label: "Keep my casing" },
                ]}
              />
            </Field>
          </>
        )}
        <Field label="Output" htmlFor="hg-format">
          <Select
            id="hg-format"
            value={format}
            onChange={setFormat}
            options={[
              { value: "space", label: "Space-separated" },
              { value: "lines", label: "One per line" },
              { value: "comma", label: "Comma-separated" },
            ]}
          />
        </Field>
        {mode !== "mentions" && (
          <Field label="Platform" htmlFor="hg-platform">
            <Select id="hg-platform" value={platform} onChange={setPlatform} options={HASHTAG_RULES.map((r) => ({ value: r.platform, label: PLATFORM_NAMES[r.platform] }))} />
          </Field>
        )}
        {mode === "generate" && (
          <div className="pb-2">
            <Checkbox id="hg-accents" label="Remove accents (é → e)" checked={accents} onChange={setAccents} />
          </div>
        )}
        {mode !== "mentions" && (
          <div className="ml-auto flex items-end gap-2 pb-0.5">
            <TemplatePicker
              title="Starter hashtag sets"
              buttonLabel="Niche sets"
              templates={HASHTAG_SETS}
              selectedId={applied?.id}
              previewClassName="aspect-[4/3]"
              renderPreview={(t) => <SetThumb set={t} style={style} />}
              onSelect={(t) => {
                setApplied({ id: t.id, name: t.name, prev: { input, source, mode } });
                if (mode !== "generate" || source !== "list") {
                  setMode("generate");
                  setSource("list");
                  setRemoved([]);
                  setInput(t.phrases.join("\n"));
                } else setInput(addSet(input, t.phrases));
              }}
            />
            <AiAssist
              title="AI hashtag ideas"
              actions={[
                suggestHashtagsAction({
                  text: input,
                  existing: tags,
                  platform: PLATFORM_NAMES[platform],
                  cap: rule?.max,
                  apply: (t) => {
                    setExtra((p) => dedupe([...p, ...t]));
                    setRemoved((p) => p.filter((r) => !t.some((x) => x.toLocaleLowerCase() === r.toLocaleLowerCase())));
                  },
                }),
              ]}
            />
          </div>
        )}
      </OptionsBar>

      {applied && (
        <AppliedNote
          name={`the ${applied.name} set`}
          left={0}
          onUndo={() => (setInput(applied.prev.input), setSource(applied.prev.source), setMode(applied.prev.mode), clear())}
          onDismiss={clear}
        />
      )}
      <div className="grid gap-3 lg:grid-cols-2">
        <Panel
          title={mode === "generate" ? (source === "list" ? "Words or phrases" : "Your text") : "Posts to scan"}
          className={PANEL_H}
          bodyClassName="p-0"
          actions={
            <>
              <HeaderButton onClick={() => (setInput(SAMPLES[mode]), mode === "generate" && setSource("list"))}>
                <FileText size={13} aria-hidden="true" /> Sample
              </HeaderButton>
              <HeaderButton onClick={() => (setInput(""), setExtra([]), setRemoved([]))} disabled={!input && !extra.length} ariaLabel="Clear">
                <Eraser size={14} aria-hidden="true" />
              </HeaderButton>
            </>
          }
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            aria-label={mode === "generate" ? "Words, phrases or text to turn into hashtags" : "Text to scan"}
            placeholder={
              mode === "generate"
                ? source === "list"
                  ? "One word or phrase per line, or separated by commas: street food, monsoon, vada pav"
                  : "Paste a caption, description or article. The most frequent meaningful words become hashtags."
                : mode === "extract"
                  ? "Paste one or more posts or captions. Every #hashtag is collected and counted."
                  : "Paste posts or comments. Every @handle is collected; email addresses are ignored."
            }
            className={textareaClass}
          />
        </Panel>
        <Panel
          title={`${tags.length} ${mode === "mentions" ? "mention" : "hashtag"}${tags.length === 1 ? "" : "s"}`}
          className={PANEL_H}
          bodyClassName="flex flex-col p-0"
          actions={
            <>
              <DownloadButton data={output} fileName={mode === "mentions" ? "mentions.txt" : "hashtags.txt"} />
              <CopyButton text={output} label="Copy all" />
            </>
          }
        >
          <div className="kp-scroll min-h-0 flex-1 overflow-auto p-3">
            {tags.length ? (
              <ul className="flex flex-wrap gap-1.5" aria-label={mode === "mentions" ? "Mentions" : "Hashtags"}>
                {tags.map((t) => (
                  <li key={t} className="inline-flex max-w-full items-center gap-1 rounded-full border-2 border-ink bg-cream py-0.5 pl-2.5 pr-1 text-[13px] font-semibold text-ink">
                    <span className="min-w-0 break-all">
                      {prefix}
                      {t}
                    </span>
                    {counts.get(t.toLocaleLowerCase()) && counts.get(t.toLocaleLowerCase())! > 1 && (
                      <span className="rounded-full bg-butter px-1.5 font-mono text-[10px]" title="Times used">
                        ×{counts.get(t.toLocaleLowerCase())}
                      </span>
                    )}
                    <button type="button" aria-label={`Remove ${prefix}${t}`} onClick={() => setRemoved((p) => [...p, t])} className="rounded-full p-0.5 hover:bg-coral-soft">
                      <X size={12} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[13px] text-ink-muted">
                {mode === "generate" ? "Hashtags appear here as you type." : mode === "extract" ? "No hashtags found yet." : "No @mentions found yet."}
              </p>
            )}
          </div>
          {output && (
            <pre className="kp-scroll max-h-24 shrink-0 overflow-auto whitespace-pre-wrap break-words border-t-2 border-ink/15 bg-cream/60 p-3 font-mono text-[12px] text-ink" aria-label="Copy-ready text">
              {output}
            </pre>
          )}
        </Panel>
      </div>

      {mode !== "mentions" && rule && (
        <Notice tone={over ? "warning" : "info"}>
          {over ? <strong>{tags.length} hashtags is over the limit of {rule.max}. </strong> : null}
          {rule.advice} (At the time of writing.)
        </Notice>
      )}
    </div>
  );
}
