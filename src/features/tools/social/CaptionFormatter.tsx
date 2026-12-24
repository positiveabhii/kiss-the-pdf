"use client";

import { useState } from "react";
import { Eraser, FileText } from "lucide-react";
import { Checkbox, Field, Notice, Select } from "@/features/tools/core/ui";
import { CopyButton, Panel } from "@/features/tools/kit/ui";
import { AiAssist } from "../ai-kit/AiAssist";
import { DEFAULT_CAPTION_OPTIONS, SPACERS, countFor, formatCaption, visiblePart, type SpacerKind } from "./caption-core";
import { countHashtags } from "./hashtag-core";
import { DATA_CHECKED, HASHTAG_RULE_BY_PLATFORM, LIMIT_BY_ID, type TextLimitId } from "./platforms";
import { captionToneAction, hookCtaAction, shortenCaptionAction } from "./posts-ai";
import { HeaderButton, LimitMeter, OptionsBar, PANEL_H, ShowSpacers, textareaClass } from "./posts-ui";
import { CAPTION_TEMPLATES } from "./caption-templates";
import { fillTemplateAction } from "./template-ai";
import { placeholdersIn } from "./template-core";
import { AppliedNote, TemplatePicker, TextCardPreview, useApplied } from "./template-ui";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";
import { rich } from "@/i18n/rich";

const TARGETS: TextLimitId[] = ["instagram-caption", "linkedin-post", "tiktok-caption", "facebook-post", "threads-post", "x-post"];

const SAMPLE = `Three things I wish I knew before my first solo trip

1. Pack half of what you think you need.
2. Book the first night, wing the rest.


3. Talk to the people running your guesthouse. They know everything.

Which one surprised you? Tell me below #travel #SoloTravel #travel #backpacking #TravelTips #India #wanderlust`;

/** Instagram / LinkedIn caption formatter: line breaks that survive, tidy hashtags, length check. */
export default function CaptionFormatter({ platform, spacer }: { platform?: string; spacer?: string }) {
  const t = useT();
  const initialTarget = TARGETS.includes(platform as TextLimitId) ? (platform as TextLimitId) : "instagram-caption";
  const [target, setTarget] = useState<TextLimitId>(initialTarget);
  const [input, setInput] = useState("");
  const [o, setO] = useState({ ...DEFAULT_CAPTION_OPTIONS, spacer: (spacer && spacer in SPACERS ? spacer : DEFAULT_CAPTION_OPTIONS.spacer) as SpacerKind });
  const [capTags, setCapTags] = useState(true);
  const [showSpacers, setShowSpacers] = useState(true);

  const limit = LIMIT_BY_ID.get(target)!;
  const tagRule = HASHTAG_RULE_BY_PLATFORM.get(limit.platform);
  const cap = tagRule?.max;
  const result = formatCaption(input, { ...o, maxHashtags: o.hashtagsToEnd && capTags ? cap : undefined });
  const length = countFor(limit, result.text);
  const tagCount = o.hashtagsToEnd ? result.hashtags.length : countHashtags(result.text);
  const preview = limit.visible ? visiblePart(result.text, limit.visible) : { shown: result.text, hidden: "" };
  const target4ai = { label: limit.label, limit: limit.limit, visible: limit.visible, weighted: limit.weighted };
  const set = <K extends keyof typeof o>(k: K, v: (typeof o)[K]) => setO((p) => ({ ...p, [k]: v }));
  const { applied, setApplied, clear } = useApplied<string>();

  return (
    <div className="w-full space-y-3 text-left">
      <OptionsBar>
        <Field label={msg("Platform")} htmlFor="cf-platform">
          <Select id="cf-platform" value={target} onChange={setTarget} options={TARGETS.map((id) => ({ value: id, label: LIMIT_BY_ID.get(id)!.label }))} />
        </Field>
        <Field label={msg("Blank-line spacer")} htmlFor="cf-spacer">
          <Select id="cf-spacer" value={o.spacer} onChange={(v) => set("spacer", v)} options={(Object.keys(SPACERS) as SpacerKind[]).map((k) => ({ value: k, label: SPACERS[k].label }))} />
        </Field>
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 pb-1">
          <Checkbox id="cf-trim" label={msg("Trim line ends")} checked={o.trimLines} onChange={(v) => set("trimLines", v)} />
          <Checkbox id="cf-collapse" label={msg("One blank line max")} checked={o.collapseBlank} onChange={(v) => set("collapseBlank", v)} />
          <Checkbox id="cf-dedupe" label={msg("Remove duplicate hashtags")} checked={o.dedupeHashtags} onChange={(v) => set("dedupeHashtags", v)} />
          <Checkbox id="cf-end" label={msg("Move hashtags to the end")} checked={o.hashtagsToEnd} onChange={(v) => set("hashtagsToEnd", v)} />
          {o.hashtagsToEnd && <Checkbox id="cf-gap" label={msg("Dotted gap before hashtags")} checked={o.hashtagGap} onChange={(v) => set("hashtagGap", v)} />}
          {o.hashtagsToEnd && cap !== undefined && <Checkbox id="cf-cap" label={t("Keep only {count}", { count: cap })} checked={capTags} onChange={setCapTags} />}
        </div>
        <div className="ml-auto flex items-end gap-2 pb-0.5">
          <TemplatePicker
            title={msg("Caption templates")}
            templates={CAPTION_TEMPLATES}
            selectedId={applied?.id}
            previewClassName="aspect-square"
            renderPreview={(tpl) => <TextCardPreview text={tpl.body} group={tpl.group} label={tpl.group} />}
            onSelect={(tpl) => {
              setApplied({ id: tpl.id, name: tpl.name, prev: input });
              setInput(tpl.body);
            }}
          />
          <AiAssist
            title={msg("AI caption help")}
            actions={[
              captionToneAction({ text: input, target: target4ai, apply: setInput }),
              shortenCaptionAction({ text: input, target: target4ai, length, apply: setInput }),
              hookCtaAction({ text: input, target: target4ai, apply: setInput }),
              fillTemplateAction({ text: input, target: { label: limit.label, limit: limit.limit }, apply: setInput }),
            ]}
          />
        </div>
      </OptionsBar>
      {applied && <AppliedNote name={applied.name} left={placeholdersIn(input).length} onUndo={() => (setInput(applied.prev), clear())} onDismiss={clear} />}

      <div className="grid gap-3 lg:grid-cols-2">
        <Panel
          title={msg("Your caption")}
          className={PANEL_H}
          bodyClassName="p-0"
          actions={
            <>
              <HeaderButton onClick={() => setInput(SAMPLE)}>
                <FileText size={13} aria-hidden="true" /> {t("Sample")}
              </HeaderButton>
              <HeaderButton onClick={() => setInput("")} disabled={!input} ariaLabel={t("Clear caption")}>
                <Eraser size={14} aria-hidden="true" />
              </HeaderButton>
            </>
          }
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            aria-label={t("Your caption")}
            placeholder={t("Paste or type your caption. Blank lines, hashtags and emoji are all fine.")}
            className={textareaClass}
          />
        </Panel>
        <Panel
          title={msg("Formatted caption")}
          className={PANEL_H}
          bodyClassName="p-0"
          actions={
            <>
              <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-bold text-ink">
                <input type="checkbox" checked={showSpacers} onChange={(e) => setShowSpacers(e.target.checked)} className="h-3.5 w-3.5 accent-violet" />
                {t("Show spacers")}
              </label>
              <CopyButton text={result.text} label={msg("Copy caption")} />
            </>
          }
        >
          <div className="kp-scroll h-full overflow-auto whitespace-pre-wrap break-words p-3 text-[13px] leading-relaxed text-ink" aria-live="polite">
            {result.text ? (
              <>
                {showSpacers ? <ShowSpacers text={preview.shown} /> : preview.shown}
                {preview.hidden && (
                  <>
                    <span className="mx-1 rounded bg-butter px-1 font-mono text-[10px] font-bold text-ink" title={t("About {count} characters show before “more”", { count: limit.visible! })}>
                      {t("…more")}
                    </span>
                    <span className="text-ink-muted">{showSpacers ? <ShowSpacers text={preview.hidden} /> : preview.hidden}</span>
                  </>
                )}
              </>
            ) : (
              <span className="text-ink-muted">{t("The formatted caption appears here. Copy it and paste it straight into the app.")}</span>
            )}
          </div>
        </Panel>
      </div>

      <div className="grid gap-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <LimitMeter count={length} limit={limit.limit} label={limit.label} note={limit.note ?? t("Limit at the time of writing (checked {date}).", { date: t(DATA_CHECKED) })} />
        <div className="space-y-1 text-xs text-ink">
          <p>
            {rich(tagCount === 1 ? t("<b>1</b> hashtag") : t("<b>{count}</b> hashtags", { count: tagCount }), { b: (c) => <span className="font-bold">{c}</span> })} ·{" "}
            {rich(result.spacedLines === 1 ? t("<b>1</b> blank line kept with a spacer") : t("<b>{count}</b> blank lines kept with a spacer", { count: result.spacedLines }), { b: (c) => <span className="font-bold">{c}</span> })}
            {result.duplicates.length > 0 && (
              <>
                {" "}
                · {result.duplicates.length === 1 ? t("removed 1 duplicate") : t("removed {count} duplicates", { count: result.duplicates.length })}
              </>
            )}
          </p>
          {tagRule && <p className="text-[11px] leading-snug text-ink-muted">{t(tagRule.advice)}</p>}
        </div>
      </div>
      {result.overCap.length > 0 && (
        <Notice tone="warning">
          {result.overCap.length === 1
            ? t("Left out 1 hashtag over the {cap}-tag limit: {tags}", { cap: cap!, tags: result.overCap.map((tag) => `#${tag}`).join(" ") })
            : t("Left out {count} hashtags over the {cap}-tag limit: {tags}", { count: result.overCap.length, cap: cap!, tags: result.overCap.map((tag) => `#${tag}`).join(" ") })}
        </Notice>
      )}
      {!o.hashtagsToEnd && cap !== undefined && tagCount > cap && (
        <Notice tone="warning">
          {t("This caption has {count} hashtags; {platform} accepts at most {cap} at the time of writing. Tick “Move hashtags to the end” to keep only the first {cap}.", { count: tagCount, platform: limit.label.split(" ")[0], cap })}
        </Notice>
      )}
    </div>
  );
}
