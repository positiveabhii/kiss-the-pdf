/**
 * AI actions for the YouTube helper, bio generator and link-in-bio builder.
 * Prompt building and reply parsing only; the UI is AiAssist. Unit-tested
 * with mocked replies in profiles-ai.test.ts.
 */

import { AiError } from "../ai-kit/providers";
import { AiInputError, asArray, asObject, asStringArray, dataBlock, defineAiAction, optString } from "../ai-kit/core";
import { graphemeCount } from "../everyday/text-core";
import { cleanTag, TITLE_LIMIT, TITLE_VISIBLE, DESCRIPTION_LIMIT, TAGS_LIMIT } from "./youtube-core";
import type { BioFields } from "./bio-core";
import { msg } from "@/i18n/msg";
import { useT } from "@/i18n/client";

const TEXT_LIMIT = 8_000;
const unquote = (s: string) =>
  s
    .trim()
    .replace(/^["“'‘]([\s\S]*)["”'’]$/, "$1")
    .trim();

function Chars({ count }: { count: number }) {
  const t = useT();
  return <>{t("{count} chars", { count })}</>;
}

function UseList({ items, onUse, meta }: { items: string[]; onUse: (s: string) => void; meta?: (s: string) => React.ReactNode }) {
  const t = useT();
  return (
    <ol className="space-y-2">
      {items.map((item, i) => (
        <li key={`${i}-${item}`} className="flex items-start gap-2 rounded-lg border-2 border-ink bg-white p-2">
          <p className="min-w-0 flex-1 whitespace-pre-wrap break-words text-[13px] leading-snug text-ink">{item}</p>
          <div className="flex shrink-0 flex-col items-end gap-1">
            <button type="button" onClick={() => onUse(item)} className="rounded-md border-2 border-ink bg-butter px-2 py-0.5 text-[11px] font-bold text-ink hover:bg-butter-soft">
              {t("Use")}
            </button>
            {meta && <span className="font-mono text-[10px] text-ink-muted">{meta(item)}</span>}
          </div>
        </li>
      ))}
    </ol>
  );
}

/* ------------------------------------------------------------------ YouTube */

export type VideoState = { title: string; description: string; tags: string[] };

const videoContext = (v: VideoState) =>
  [
    v.title.trim() ? dataBlock("Current title", v.title, 300) : "",
    v.description.trim() ? dataBlock("Current description", v.description, TEXT_LIMIT) : "",
    v.tags.length ? dataBlock("Current tags", v.tags.join(", "), 1000) : "",
  ]
    .filter(Boolean)
    .join("\n\n");

const needVideo = (v: VideoState, input: string) => {
  if (!input.trim() && !v.title.trim() && !v.description.trim()) throw new AiInputError(msg("Describe the video, or add a title or description first."));
};

/** Validates `{ titles: [...] }`: unquoted, within the limit, no angle brackets. */
export function parseTitles(v: unknown): string[] {
  const titles = asStringArray(asObject(v, "a list of titles").titles, "a list of titles")
    .map((t) => unquote(t).replace(/[<>]/g, "").replace(/\s+/g, " "))
    .filter((t) => t && graphemeCount(t) <= TITLE_LIMIT);
  if (!titles.length) throw new AiError(msg("The model didn't return any usable titles. Try again."), "format");
  return [...new Set(titles)];
}

export function youtubeTitlesAction(opts: { video: VideoState; apply: (title: string) => void }) {
  return defineAiAction<string[]>({
    id: "titles",
    label: msg("Write titles"),
    description: msg("Sends your title, description and tags (whatever is filled in) and your note; you get title options that fit YouTube's limit."),
    input: { label: msg("What is the video about? (optional if the fields are filled)"), placeholder: msg("e.g. a 10-minute vada pav recipe for beginners"), examples: ["Make it more curious, not clickbait", "Include the keyword 'budget travel'", "Shorter titles for Shorts"] },
    system: [
      "You write YouTube video titles that are specific, honest and searchable.",
      `Each title must be at most ${TITLE_LIMIT} characters, and should put the main keyword in the first ${TITLE_VISIBLE} characters.`,
      "No clickbait that the video can't deliver, no all-caps sentences, no hashtags, no angle brackets. Write in the language of the user's material.",
      "Give 5 distinct options with different angles (how-to, benefit, curiosity, list, question).",
    ].join(" "),
    prompt: (input) => {
      needVideo(opts.video, input);
      return [input ? `Notes from the creator: ${input}` : "Write titles for this video.", videoContext(opts.video)].filter(Boolean).join("\n\n");
    },
    output: {
      schema: { type: "object", properties: { titles: { type: "array", items: { type: "string" }, description: `5 title options, each ≤ ${TITLE_LIMIT} characters` } }, required: ["titles"] },
      parse: parseTitles,
    },
    apply: (r) => opts.apply(r[0]),
    applyLabel: msg("Use the first title"),
    render: (r) => <UseList items={r} onUse={opts.apply} meta={(s) => <Chars count={graphemeCount(s)} />} />,
    maxOutput: 1200,
  });
}

export function youtubeDescriptionAction(opts: { video: VideoState; chapters: string; apply: (description: string) => void }) {
  return defineAiAction<string>({
    id: "description",
    label: msg("Write description"),
    description: msg("Sends the title, current description, tags and chapters; you get a full description you can edit."),
    input: { label: msg("Key points, links or tone (optional)"), placeholder: msg("e.g. mention the free checklist at example.com/list"), examples: ["Friendly and short", "Add a section on gear used", "Keep my links and chapters"] },
    system: [
      "You write YouTube video descriptions in plain text (no Markdown symbols such as ** or #headings).",
      "Start with one or two sentences that say what the viewer gets, using the main keyword naturally: only about 150 characters show above “…more”.",
      "Then short sections with simple labels where they fit: what's covered (a few lines starting with '- '), chapters if given, links if given, a one-line call to subscribe, and 2–3 relevant hashtags on the last line.",
      "Keep any links, timestamps and credits from the user's material exactly. Never invent links, timestamps, prices or facts.",
      `Stay well under ${DESCRIPTION_LIMIT} characters. No angle brackets.`,
    ].join(" "),
    prompt: (input) => {
      needVideo(opts.video, input);
      return [
        input ? `Notes from the creator: ${input}` : "Write a description for this video.",
        videoContext(opts.video),
        opts.chapters.trim() ? dataBlock("Chapters", opts.chapters, 3000) : "",
      ]
        .filter(Boolean)
        .join("\n\n");
    },
    apply: (r) => opts.apply(r.replace(/[<>]/g, "")),
    applyLabel: msg("Replace my description"),
    maxOutput: 2500,
  });
}

/** Validates `{ tags: [...] }` into clean, de-duplicated tags. */
export function parseTags(v: unknown): string[] {
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const raw of asStringArray(asObject(v, "a list of tags").tags, "a list of tags")) {
    const t = cleanTag(raw);
    const k = t.toLocaleLowerCase();
    if (!t || graphemeCount(t) > 100 || seen.has(k)) continue;
    seen.add(k);
    tags.push(t);
  }
  if (!tags.length) throw new AiError(msg("The model didn't return any usable tags. Try again."), "format");
  return tags;
}

export function youtubeTagsAction(opts: { video: VideoState; apply: (tags: string[]) => void }) {
  return defineAiAction<string[]>({
    id: "tags",
    label: msg("Suggest tags"),
    description: msg("Sends the title, description and current tags; you get relevant tags to add within the 500-character budget."),
    input: { label: msg("Focus (optional)"), placeholder: msg("e.g. Hindi viewers, beginners"), examples: ["Include common misspellings", "More specific long-tail tags", "Hindi and English"] },
    system: [
      "You suggest YouTube video tags: specific search phrases a viewer would type, from broad to long-tail, plus the channel or series name if given.",
      `Tags together must fit YouTube's ${TAGS_LIMIT}-character budget, so suggest 10–20 short tags. No hashtags (#), no commas inside a tag, no duplicates of current tags.`,
      "Only tags that truly describe this video.",
    ].join(" "),
    prompt: (input) => {
      needVideo(opts.video, input);
      return [input ? `Focus: ${input}` : "Suggest tags for this video.", videoContext(opts.video)].filter(Boolean).join("\n\n");
    },
    output: { schema: { type: "object", properties: { tags: { type: "array", items: { type: "string" } } }, required: ["tags"] }, parse: parseTags },
    apply: opts.apply,
    applyLabel: (r) => `Add ${r.length} tags`,
    render: (r) => (
      <div className="flex flex-wrap gap-1.5">
        {r.map((t) => (
          <span key={t} className="rounded-full border-2 border-ink bg-white px-2 py-0.5 text-[12px] font-semibold text-ink">
            {t}
          </span>
        ))}
      </div>
    ),
    maxOutput: 1000,
  });
}

/* ------------------------------------------------------------------ Bios */

/** Validates `{ bios: [...] }`, keeping those within `limit`. */
export function parseBios(v: unknown, limit: number): string[] {
  const all = asStringArray(asObject(v, "a list of bios").bios, "a list of bios").map(unquote).filter(Boolean);
  const fit = [...new Set(all.filter((b) => graphemeCount(b) <= limit))];
  if (!fit.length) {
    throw new AiError(all.length ? `Every suggestion was over ${limit} characters. Try again or ask for shorter bios.` : "The model didn't return any bios. Try again.", "format");
  }
  return fit;
}

const describeFields = (f: BioFields) =>
  [
    f.role && `Role: ${f.role}`,
    f.topics && `Topics: ${f.topics}`,
    f.audience && `Audience: ${f.audience}`,
    f.location && `Location: ${f.location}`,
    f.proof && `Credentials: ${f.proof}`,
    f.cta && `Call to action: ${f.cta}`,
  ]
    .filter(Boolean)
    .join("\n");

export function bioAction(opts: { fields: BioFields; current: string; target: { label: string; limit: number }; apply: (bio: string) => void }) {
  return defineAiAction<string[]>({
    id: "bio",
    label: msg("Write bios"),
    description: msg("Sends the details you filled in and your current bio; you get several bios that fit the limit."),
    input: { label: msg("Tone or extra details (optional)"), placeholder: msg("e.g. witty, mention I post every Friday"), examples: ["Warm and friendly", "Professional", "Witty", "Minimal, no emoji", "With a few emoji"] },
    system: [
      "You write short social media profile bios and headlines.",
      `Each must be at most ${opts.target.limit} characters (count emoji as one). Use line breaks only if they help scanning.`,
      "Only use facts the user gave; never invent employers, numbers or awards. No hashtags unless the user's details contain them. Write in the language of the user's details.",
      "Give 5 options with different structures.",
    ].join(" "),
    prompt: (input) => {
      const facts = describeFields(opts.fields);
      if (!facts && !opts.current.trim() && !input.trim()) throw new AiInputError(msg("Fill in at least your role or topics first."));
      return [
        `Write bios for: ${opts.target.label} (limit ${opts.target.limit} characters).`,
        input ? `Tone and notes: ${input}` : "",
        facts ? dataBlock("About me", facts, 2000) : "",
        opts.current.trim() ? dataBlock("My current bio", opts.current, 1000) : "",
      ]
        .filter(Boolean)
        .join("\n\n");
    },
    output: {
      schema: { type: "object", properties: { bios: { type: "array", items: { type: "string" }, description: `5 bios, each ≤ ${opts.target.limit} characters` } }, required: ["bios"] },
      parse: (v) => parseBios(v, opts.target.limit),
    },
    apply: (r) => opts.apply(r[0]),
    applyLabel: msg("Use the first bio"),
    render: (r) => <UseList items={r} onUse={opts.apply} meta={(t) => `${graphemeCount(t)}/${opts.target.limit}`} />,
    maxOutput: 1200,
  });
}

/* ------------------------------------------------------------- Link labels */

/** Validates `{ labels: [...] }`: exactly one short label per link. */
export function parseLabels(v: unknown, count: number): string[] {
  const labels = asArray(asObject(v, "a list of labels").labels, "a list of labels").map((x) => unquote(optString(x)).slice(0, 60));
  if (labels.length !== count || labels.some((l) => !l)) throw new AiError(`The model returned ${labels.length} labels for ${count} links. Try again.`, "format");
  return labels;
}

export function linkLabelsAction(opts: { links: { label: string; url: string }[]; apply: (labels: string[]) => void }) {
  return defineAiAction<string[]>({
    id: "labels",
    label: msg("Improve button labels"),
    description: msg("Sends your link labels and addresses; you get clearer, shorter button text, one per link."),
    input: { label: msg("Style (optional)"), placeholder: msg("e.g. action verbs, under 4 words"), examples: ["Action verbs", "Short and plain", "Friendly"] },
    system:
      "You write button labels for a link-in-bio page. One label per link, in the same order, at most 30 characters each, saying what the visitor gets (\"Watch the latest video\", \"Book a call\"). No emoji unless asked. Don't change what a link is for.",
    prompt: (input) => {
      const links = opts.links.filter((l) => l.url.trim() || l.label.trim());
      if (!links.length) throw new AiInputError(msg("Add at least one link first."));
      if (links.length !== opts.links.length) throw new AiInputError(msg("Fill in or remove the empty link rows first."));
      return [
        `Write ${links.length} labels.${input ? ` Style: ${input}` : ""}`,
        dataBlock("Links", links.map((l, i) => `${i + 1}. ${l.label || "(no label)"} -> ${l.url}`).join("\n"), 4000),
      ].join("\n\n");
    },
    output: { schema: { type: "object", properties: { labels: { type: "array", items: { type: "string" } } }, required: ["labels"] }, parse: (v) => parseLabels(v, opts.links.length) },
    apply: opts.apply,
    applyLabel: msg("Use these labels"),
    render: (r) => (
      <ol className="list-decimal space-y-1 pl-5 text-[13px] text-ink">
        {r.map((l, i) => (
          <li key={i}>{l}</li>
        ))}
      </ol>
    ),
    maxOutput: 800,
  });
}
