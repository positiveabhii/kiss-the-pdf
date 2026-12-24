"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Eraser, FileText, Plus, X, XCircle } from "lucide-react";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Field, TextInput } from "@/features/tools/core/ui";
import { CopyButton, Panel } from "@/features/tools/kit/ui";
import { num } from "@/features/tools/kit/format";
import { cn } from "@/lib/utils";
import { AiAssist } from "../ai-kit/AiAssist";
import { graphemeCount } from "../everyday/text-core";
import { youtubeDescriptionAction, youtubeTagsAction, youtubeTitlesAction } from "./profiles-ai";
import { HeaderButton, LimitMeter, OptionsBar, textareaClass } from "./posts-ui";
import {
  DESCRIPTION_LIMIT,
  DESCRIPTION_VISIBLE,
  TAGS_LIMIT,
  TITLE_LIMIT,
  TITLE_VISIBLE,
  chapterProblems,
  descriptionChecks,
  descriptionHashtags,
  formatChapters,
  formatTime,
  mergeTags,
  parseChapters,
  parseTags,
  parseTime,
  putChaptersInDescription,
  suggestTags,
  tagCost,
  tagsLength,
  titleChecks,
  truncateAt,
  type Check,
} from "./youtube-core";
import { YOUTUBE_TEMPLATES, applyYoutubeTemplate } from "./youtube-templates";
import { fillTemplateAction } from "./template-ai";
import { placeholdersIn } from "./template-core";
import { AppliedNote, TemplatePicker, TextCardPreview, useApplied } from "./template-ui";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";

type Tab = "tags" | "title" | "description" | "chapters";

const SAMPLE = {
  title: "Mumbai Vada Pav at Home: Easy Street Food Recipe",
  description:
    "Make crisp, spicy Mumbai vada pav at home in about 30 minutes, with green chutney and dry garlic chutney from scratch.\n\nWhat you'll learn:\n- How to keep the potato filling soft but not mushy\n- The right batter for a crisp coating\n- Two chutneys that make it taste like the street stalls\n\nIngredients and printable recipe: https://example.com/vada-pav\n\n#vadapav #streetfood #mumbaifood",
  tags: ["vada pav", "vada pav recipe", "mumbai street food"],
  chapters: "0:00 Intro\n0:42 Potato filling\n3:15 Green chutney\n5:30 Dry garlic chutney\n7:05 Batter and frying\n10:20 Assembling and tasting",
  length: "12:08",
};

const TAB_ACTION: Record<Tab, string> = { tags: "tags", title: "titles", description: "description", chapters: "description" };

function Checks({ items }: { items: Check[] }) {
  const t = useT();
  return (
    <ul className="space-y-1.5" aria-live="polite">
      {items.map((c, i) => {
        const Icon = c.level === "ok" ? CheckCircle2 : c.level === "warn" ? AlertTriangle : XCircle;
        return (
          <li key={i} className={cn("flex items-start gap-2 rounded-lg border-2 border-ink px-2.5 py-1.5 text-xs text-ink", c.level === "ok" ? "bg-mint-soft" : c.level === "warn" ? "bg-butter-soft" : "bg-coral-soft")}>
            <Icon size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span className="sr-only">{c.level === "ok" ? t("OK:") : c.level === "warn" ? t("Warning:") : t("Problem:")}</span>
            <span className="min-w-0">{c.text}</span>
          </li>
        );
      })}
    </ul>
  );
}

/** A generic search-result card: grey thumbnail with a duration badge, the title cut where YouTube cuts it. */
function SearchCard({ title, description, length }: { title: string; description: string; length: string }) {
  const t = useT();
  const shownTitle = truncateAt(title || t("Your video title"), TITLE_VISIBLE);
  const d = truncateAt(description.replace(/\s+/g, " ") || t("The start of your description appears here."), 120);
  return (
    <div className="grid gap-3 sm:grid-cols-[minmax(0,180px)_minmax(0,1fr)]">
      <div className="relative aspect-video w-full overflow-hidden rounded-lg border-2 border-ink bg-stone-soft" aria-hidden="true">
        <span className="absolute bottom-1 right-1 rounded bg-ink px-1 font-mono text-[10px] font-bold text-white">{length || "10:00"}</span>
      </div>
      <div className="min-w-0 space-y-1">
        <p className="break-words font-display text-[15px] font-bold leading-snug text-ink">{shownTitle.shown}</p>
        <p className="text-[11px] text-ink-muted">{t("Your channel · 1.2K views · 1 day ago")}</p>
        <p className="break-words text-[12px] leading-snug text-ink-soft">{d.shown}</p>
      </div>
    </div>
  );
}

/** YouTube title, description, tag and chapter helper with YouTube's own limits. */
export default function YoutubeHelper({ focus }: { focus?: string }) {
  const t = useT();
  const [tab, setTab] = useState<Tab>(focus === "title" || focus === "description" || focus === "chapters" ? focus : "tags");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagDraft, setTagDraft] = useState("");
  const [chapters, setChapters] = useState("");
  const [length, setLength] = useState("");
  const [note, setNote] = useState("");

  const video = { title, description, tags };
  const tagLen = tagsLength(tags);
  const tagText = tags.join(", ");
  const ideas = useMemo(() => suggestTags(title, description).filter((s) => !tags.some((t) => t.toLocaleLowerCase() === s.toLocaleLowerCase())), [title, description, tags]);
  const tChecks = useMemo(() => titleChecks(title, t), [title, t]);
  const dChecks = useMemo(() => descriptionChecks(description, t), [description, t]);
  const hashtags = useMemo(() => descriptionHashtags(description), [description]);
  const parsed = useMemo(() => parseChapters(chapters), [chapters]);
  const videoSeconds = parseTime(length) ?? undefined;
  const chProblems = useMemo(() => (chapters.trim() ? chapterProblems(parsed.entries, videoSeconds, t) : []), [chapters, parsed, videoSeconds, t]);
  const chapterBlock = formatChapters(parsed.entries);

  const addTags = (list: string[]) => {
    const r = mergeTags(tags, list);
    setTags(r.tags);
    setNote(
      !r.skipped.length
        ? ""
        : r.skipped.length === 1
          ? t("1 tag didn't fit in the {limit}-character budget: {tags}", { limit: TAGS_LIMIT, tags: r.skipped.join(", ") })
          : t("{count} tags didn't fit in the {limit}-character budget: {tags}", { count: r.skipped.length, limit: TAGS_LIMIT, tags: r.skipped.join(", ") })
    );
  };
  const sample = () => {
    setTitle(SAMPLE.title);
    setDescription(SAMPLE.description);
    setTags(SAMPLE.tags);
    setChapters(SAMPLE.chapters);
    setLength(SAMPLE.length);
    setNote("");
  };
  const clearAll = () => {
    setTitle("");
    setDescription("");
    setTags([]);
    setChapters("");
    setLength("");
    setNote("");
  };

  const { applied, setApplied, clear } = useApplied<string>();
  const ai = [
    youtubeTitlesAction({ video, apply: setTitle }),
    youtubeDescriptionAction({ video, chapters, apply: setDescription }),
    youtubeTagsAction({ video, apply: (list) => addTags(list) }),
    fillTemplateAction({
      text: description,
      target: { label: msg("YouTube description"), limit: DESCRIPTION_LIMIT, rule: "Keep the Chapters block exactly as it is, with its timestamps; only replace bracketed chapter names." },
      apply: setDescription,
    }),
  ];
  const templatePicker = (
    <TemplatePicker
      title={msg("YouTube description templates")}
      buttonLabel={msg("Description templates")}
      templates={YOUTUBE_TEMPLATES}
      selectedId={applied?.id}
      previewClassName="aspect-[4/5]"
      renderPreview={(tpl) => <TextCardPreview text={applyYoutubeTemplate(tpl, { title: title || "How to make crisp dosa at home", tags, chapters })} group={tpl.group} label={tpl.group} />}
      onSelect={(tpl) => {
        setApplied({ id: tpl.id, name: tpl.name, prev: description });
        setDescription(applyYoutubeTemplate(tpl, { title, tags, chapters }));
        setTab("description");
      }}
    />
  );

  const titleField = (
    <Field label={t("Video title ({count}/{limit})", { count: num(graphemeCount(title)), limit: TITLE_LIMIT })} htmlFor="yt-title">
      <TextInput id="yt-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t("e.g. Mumbai vada pav at home")} />
    </Field>
  );

  return (
    <div className="w-full space-y-3 text-left">
      <OptionsBar>
        <SegmentedControl
          label={msg("Section")}
          size="sm"
          value={tab}
          onChange={setTab}
          options={[
            { value: "tags", label: msg("Tags") },
            { value: "title", label: msg("Title") },
            { value: "description", label: msg("Description") },
            { value: "chapters", label: msg("Chapters") },
          ]}
        />
        <div className="flex flex-wrap items-center gap-1">
          <HeaderButton onClick={sample}>
            <FileText size={13} aria-hidden="true" /> {t("Sample")}
          </HeaderButton>
          <HeaderButton onClick={clearAll}>
            <Eraser size={13} aria-hidden="true" /> {t("Clear all")}
          </HeaderButton>
        </div>
        {templatePicker}
        <div className="ml-auto pb-0.5">
          <AiAssist key={tab} title={msg("AI for YouTube")} actions={ai} initialAction={TAB_ACTION[tab]} />
        </div>
      </OptionsBar>

      {applied && tab === "description" && <AppliedNote name={applied.name} left={placeholdersIn(description).length} onUndo={() => (setDescription(applied.prev), clear())} onDismiss={clear} />}

      {tab === "tags" && (
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <Panel
            title={msg("Tags")}
            actions={
              <>
                <HeaderButton onClick={() => (setTags([]), setNote(""))} disabled={!tags.length}>
                  <Eraser size={13} aria-hidden="true" /> {t("Clear")}
                </HeaderButton>
                <CopyButton text={tagText} label={msg("Copy tags")} />
              </>
            }
            bodyClassName="space-y-3"
          >
            {titleField}
            <form
              className="flex items-end gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                addTags(parseTags(tagDraft));
                setTagDraft("");
              }}
            >
              <div className="min-w-0 flex-1">
                <Field label={msg("Add tags (separate with commas)")} htmlFor="yt-tag-draft">
                  <TextInput id="yt-tag-draft" value={tagDraft} onChange={(e) => setTagDraft(e.target.value)} placeholder={t("vada pav, street food recipe")} />
                </Field>
              </div>
              <button type="submit" className="inline-flex h-[40px] items-center gap-1 rounded-lg border-2 border-ink bg-violet px-3 text-xs font-bold text-white hover:bg-violet-deep disabled:opacity-40" disabled={!tagDraft.trim()}>
                <Plus size={14} aria-hidden="true" /> {t("Add")}
              </button>
            </form>
            <LimitMeter count={tagLen} limit={TAGS_LIMIT} label={msg("Tag budget")} note={msg("Commas count, and a tag with a space counts 2 extra for its quotes.")} />
            <div className="kp-scroll flex max-h-[min(30dvh,260px)] min-h-[60px] flex-wrap content-start gap-1.5 overflow-auto rounded-lg border-2 border-dashed border-ink/30 p-2">
              {tags.length ? (
                tags.map((tag) => (
                  <span key={tag} className="inline-flex max-w-full items-center gap-1 rounded-full border-2 border-ink bg-white py-0.5 pl-2.5 pr-1 text-[12px] font-semibold text-ink">
                    <span className="min-w-0 truncate">{tag}</span>
                    <span className="font-mono text-[10px] text-ink-muted">{tagCost(tag)}</span>
                    <button type="button" aria-label={t("Remove tag {name}", { name: tag })} onClick={() => setTags(tags.filter((x) => x !== tag))} className="rounded-full p-0.5 hover:bg-coral-soft">
                      <X size={12} aria-hidden="true" />
                    </button>
                  </span>
                ))
              ) : (
                <p className="text-xs text-ink-muted">{t("No tags yet. Type some above, or add suggestions from your title and description.")}</p>
              )}
            </div>
            {note && <p className="rounded-lg border-2 border-ink bg-butter-soft px-2.5 py-1.5 text-xs text-ink">{note}</p>}
          </Panel>
          <Panel
            title={msg("Suggestions")}
            actions={
              <HeaderButton onClick={() => addTags(ideas)} disabled={!ideas.length}>
                <Plus size={13} aria-hidden="true" /> {t("Add all")}
              </HeaderButton>
            }
            bodyClassName="space-y-2"
          >
            <p className="text-xs text-ink-soft">{t("Phrases from your title and the words your description repeats. Click one to add it.")}</p>
            <div className="kp-scroll flex max-h-[min(40dvh,340px)] flex-wrap gap-1.5 overflow-auto">
              {ideas.length ? (
                ideas.map((s) => (
                  <button key={s} type="button" onClick={() => addTags([s])} className="inline-flex max-w-full items-center gap-1 rounded-full border-2 border-ink bg-cream px-2.5 py-0.5 text-[12px] font-semibold text-ink hover:bg-butter-soft">
                    <Plus size={11} aria-hidden="true" />
                    <span className="min-w-0 truncate">{s}</span>
                  </button>
                ))
              ) : (
                <p className="text-xs text-ink-muted">{title || description ? t("Every suggestion is already in your tags.") : t("Add a title (and a description in the Description tab) to get suggestions.")}</p>
              )}
            </div>
          </Panel>
        </div>
      )}

      {tab === "title" && (
        <div className="grid gap-3 lg:grid-cols-2">
          <Panel title={msg("Title")} actions={<CopyButton text={title} />} bodyClassName="space-y-3">
            {titleField}
            <LimitMeter count={graphemeCount(title)} limit={TITLE_LIMIT} label={msg("Title length")} note={t("Search results usually show about {count} characters.", { count: TITLE_VISIBLE })} />
            <Checks items={tChecks} />
          </Panel>
          <Panel title={msg("Search result preview")} bodyClassName="space-y-2">
            <SearchCard title={title} description={description} length={length} />
            <p className="text-[11px] text-ink-muted">{t("An approximate preview. YouTube cuts by width, so wide letters cut sooner.")}</p>
          </Panel>
        </div>
      )}

      {tab === "description" && (
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
          <Panel
            title={msg("Description")}
            actions={
              <>
                <CopyButton text={description} />
              </>
            }
            bodyClassName="flex flex-col gap-2 p-0"
          >
            <label htmlFor="yt-desc" className="sr-only">
              {t("Description")}
            </label>
            <textarea
              id="yt-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t("Start with a sentence about what the viewer gets…")}
              className={cn(textareaClass, "h-[clamp(200px,calc(100dvh-470px),520px)]")}
              spellCheck
            />
            <div className="border-t-2 border-ink/10 px-3 pb-3 pt-2">
              <LimitMeter count={graphemeCount(description)} limit={DESCRIPTION_LIMIT} label={msg("Description length")} />
            </div>
          </Panel>
          <div className="kp-scroll min-w-0 space-y-3 lg:max-h-[calc(100dvh-330px)] lg:overflow-auto">
            <Panel title={msg("Above “…more”")} bodyClassName="space-y-1">
              <p className="whitespace-pre-wrap break-words text-[13px] leading-snug text-ink">
                {truncateAt(description.split("\n").slice(0, 3).join("\n") || t("Nothing yet."), DESCRIPTION_VISIBLE).shown}
              </p>
              <p className="text-[11px] text-ink-muted">{t("About the first {count} characters show before viewers expand it.", { count: DESCRIPTION_VISIBLE })}</p>
            </Panel>
            <Panel title={t("Hashtags ({count})", { count: hashtags.length })} bodyClassName="space-y-1">
              {hashtags.length ? (
                <p className="break-words text-[12px] text-ink">
                  <span className="font-bold">{hashtags.slice(0, 3).join(" ")}</span>
                  {hashtags.length > 3 && <span className="text-ink-muted"> {hashtags.slice(3).join(" ")}</span>}
                </p>
              ) : (
                <p className="text-xs text-ink-muted">{t("None. Hashtags in the description can appear above the title.")}</p>
              )}
              <p className="text-[11px] text-ink-muted">{t("The first three (bold) can appear above your title.")}</p>
            </Panel>
            <Checks items={dChecks} />
          </div>
        </div>
      )}

      {tab === "chapters" && (
        <div className="grid gap-3 lg:grid-cols-2">
          <Panel title={msg("Timestamps")} bodyClassName="flex flex-col gap-3">
            <label htmlFor="yt-chapters" className="sr-only">
              {t("Timestamps, one per line")}
            </label>
            <textarea
              id="yt-chapters"
              value={chapters}
              onChange={(e) => setChapters(e.target.value)}
              placeholder={"0:00 Intro\n1:20 First step\nTitle - 4:05"}
              className={cn(textareaClass, "h-[clamp(160px,calc(100dvh-520px),440px)] rounded-lg border-2 border-ink font-mono")}
            />
            <Field label={msg("Video length (optional, e.g. 12:08)")} htmlFor="yt-length" hint={msg("Used to check the last chapter.")}>
              <TextInput id="yt-length" value={length} onChange={(e) => setLength(e.target.value)} placeholder="12:08" className="max-w-[160px] font-mono" aria-invalid={Boolean(length.trim()) && videoSeconds === undefined} />
            </Field>
          </Panel>
          <Panel
            title={t("Chapters ({count})", { count: parsed.entries.length })}
            actions={
              <>
                <HeaderButton onClick={() => (setDescription(putChaptersInDescription(description, parsed.entries)), setTab("description"))} disabled={!parsed.entries.length}>
                  {t("Add to description")}
                </HeaderButton>
                <CopyButton text={chapterBlock} />
              </>
            }
            bodyClassName="space-y-3"
          >
            {parsed.entries.length ? (
              <ol className="kp-scroll max-h-[min(34dvh,300px)] space-y-1 overflow-auto">
                {parsed.entries.map((c, i) => {
                  const next = parsed.entries[i + 1]?.seconds ?? videoSeconds;
                  const dur = next !== undefined ? next - c.seconds : undefined;
                  return (
                    <li key={i} className="flex items-baseline gap-2 border-b border-ink/10 pb-1 text-[13px] text-ink last:border-0">
                      <span className="w-16 shrink-0 font-mono font-bold">{formatTime(c.seconds, parsed.entries.some((e) => e.seconds >= 3600))}</span>
                      <span className="min-w-0 flex-1 break-words">{c.title || <em className="text-coral">{t("missing title")}</em>}</span>
                      {dur !== undefined && <span className={cn("shrink-0 font-mono text-[11px]", dur < 10 ? "font-bold text-coral" : "text-ink-muted")}>{formatTime(Math.max(0, dur))}</span>}
                    </li>
                  );
                })}
              </ol>
            ) : (
              <p className="text-xs text-ink-muted">{t("Paste lines with a timestamp, such as “0:00 Intro” or “Intro - 0:00”. Press Sample to try it.")}</p>
            )}
            {chapters.trim() && <Checks items={chProblems.length ? chProblems.map((problem) => ({ level: "error" as const, text: problem })) : [{ level: "ok", text: t("YouTube will show these as chapters.") }]} />}
            {parsed.ignored.length > 0 && <p className="text-[11px] text-ink-muted">{parsed.ignored.length === 1 ? t("Skipped 1 line without a timestamp.") : t("Skipped {count} lines without a timestamp.", { count: parsed.ignored.length })}</p>}
          </Panel>
        </div>
      )}
    </div>
  );
}
