/**
 * AI actions for the post tools (caption formatter, hashtag generator,
 * thread splitter, post preview). Prompt building and reply parsing only;
 * the UI is AiAssist. Unit-tested with mocked replies in posts-ai.test.ts.
 */

import { AiError } from "../ai-kit/providers";
import { AiInputError, asArray, asObject, asString, dataBlock, defineAiAction, optString } from "../ai-kit/core";
import { toHashtag } from "./hashtag-core";
import { counter, splitThread, stripNumbering } from "./thread-core";
import { msg } from "@/i18n/msg";

const TEXT_LIMIT = 12_000;

/** Validates a `{ text }` reply and strips quotes a model sometimes wraps around it. */
export function parseTextReply(v: unknown, field = "text"): string {
  const o = asObject(v, `the rewritten ${field}`);
  const t = asString(o[field], `the rewritten ${field}`)
    .trim()
    .replace(/^["“]([\s\S]*)["”]$/, "$1")
    .trim();
  if (!t) throw new AiError(msg("The model returned an empty text. Try again."), "format");
  return t;
}

const TEXT_SCHEMA = (field: string, description: string) => ({
  type: "object" as const,
  properties: { [field]: { type: "string", description } },
  required: [field],
});

const KEEP_RULES =
  "Keep the author's facts, links, @mentions and hashtags unless told otherwise. Keep line breaks between paragraphs. Write in the same language as the original. Do not add facts, prices, dates or claims that aren't in the original.";

export type PlatformTarget = { label: string; limit: number; visible?: number; weighted?: boolean };

const limitLine = (p: PlatformTarget) =>
  `Target: ${p.label}. Hard limit ${p.limit.toLocaleString("en-US")} characters${p.weighted ? " (links count as 23, emoji and CJK characters as 2)" : ""}${p.visible ? `; only about the first ${p.visible} characters show before "more", so the opening must work on its own` : ""}.`;

/* ----------------------------------------------------------- Caption formatter */

/** "Rewrite in a tone": same caption, different voice. */
export function captionToneAction(opts: { text: string; target: PlatformTarget; apply: (text: string) => void }) {
  return defineAiAction<string>({
    id: "tone",
    label: msg("Rewrite in a tone"),
    description: msg("Sends your caption and the platform limit; you get the same message in the tone you pick."),
    input: { label: msg("Tone"), required: true, placeholder: msg("e.g. warm and friendly"), examples: ["Warm and friendly", "Professional", "Playful", "Short and punchy", "Calm and reassuring"] },
    system: `You rewrite social media captions in a requested tone. ${KEEP_RULES} Stay within the character limit.`,
    prompt: (tone) => {
      if (!opts.text.trim()) throw new AiInputError(msg("Paste a caption first."));
      return [`Rewrite this caption in this tone: ${tone}`, limitLine(opts.target), dataBlock("Caption", opts.text, TEXT_LIMIT)].join("\n\n");
    },
    output: { schema: TEXT_SCHEMA("caption", "The rewritten caption, plain text with line breaks"), parse: (v) => parseTextReply(v, "caption") },
    apply: opts.apply,
    applyLabel: msg("Replace my caption"),
    render: (r) => <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-ink">{r}</p>,
    maxOutput: 2500,
  });
}

/** "Shorten to fit": cut to the platform limit without losing the point. */
export function shortenCaptionAction(opts: { text: string; target: PlatformTarget; length: number; apply: (text: string) => void }) {
  return defineAiAction<string>({
    id: "shorten",
    label: msg("Shorten to fit"),
    description: msg("Sends your caption with its current length and the limit; you get a tighter version that fits."),
    input: { label: msg("Anything to keep (optional)"), placeholder: msg("e.g. keep the discount code") },
    system: `You shorten social media captions so they fit a character limit, keeping the main message and call to action. ${KEEP_RULES} Cut filler first, then merge sentences. Never exceed the limit.`,
    prompt: (keep) => {
      if (!opts.text.trim()) throw new AiInputError(msg("Paste a caption first."));
      const goal = opts.length > opts.target.limit ? `It is ${opts.length} characters; bring it under ${opts.target.limit}.` : `It already fits (${opts.length} characters); make it about 30% shorter.`;
      return [`Shorten this caption. ${goal}`, limitLine(opts.target), keep ? `Make sure to keep: ${keep}` : "", dataBlock("Caption", opts.text, TEXT_LIMIT)].filter(Boolean).join("\n\n");
    },
    output: { schema: TEXT_SCHEMA("caption", "The shortened caption"), parse: (v) => parseTextReply(v, "caption") },
    apply: opts.apply,
    applyLabel: msg("Replace my caption"),
    render: (r) => <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-ink">{r}</p>,
    maxOutput: 2500,
  });
}

/** "Add a hook and call to action". */
export function hookCtaAction(opts: { text: string; target: PlatformTarget; apply: (text: string) => void }) {
  return defineAiAction<string>({
    id: "hook-cta",
    label: msg("Add hook and CTA"),
    description: msg("Sends your caption; you get it back with a stronger first line and a clear call to action at the end."),
    input: { label: msg("What should people do? (optional)"), placeholder: msg("e.g. save this post, visit the link in bio"), examples: ["Save this for later", "Comment your answer", "Tap the link in bio", "Share with a friend"] },
    system: `You improve social media captions: write a first line that makes people stop scrolling, without clickbait or false claims, and end with one clear call to action. Change the middle as little as possible. ${KEEP_RULES} Stay within the limit.`,
    prompt: (cta) => {
      if (!opts.text.trim()) throw new AiInputError(msg("Paste a caption first."));
      return ["Add a hook as the first line and a call to action at the end.", cta ? `Call to action: ${cta}` : "", limitLine(opts.target), dataBlock("Caption", opts.text, TEXT_LIMIT)].filter(Boolean).join("\n\n");
    },
    output: { schema: TEXT_SCHEMA("caption", "The caption with a hook and a call to action"), parse: (v) => parseTextReply(v, "caption") },
    apply: opts.apply,
    applyLabel: msg("Replace my caption"),
    render: (r) => <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-ink">{r}</p>,
    maxOutput: 2500,
  });
}

/* ----------------------------------------------------------- Hashtags */

export type SuggestedTag = { tag: string; why: string };

export function parseSuggestedTags(v: unknown): SuggestedTag[] {
  const o = asObject(v, "a list of hashtags");
  const out: SuggestedTag[] = [];
  const keys = new Set<string>();
  for (const it of asArray(o.hashtags, "a list of hashtags")) {
    const item = it && typeof it === "object" ? (it as Record<string, unknown>) : { tag: it };
    const tag = toHashtag(optString(item.tag), "keep");
    if (!tag || keys.has(tag.toLocaleLowerCase())) continue;
    keys.add(tag.toLocaleLowerCase());
    out.push({ tag, why: optString(item.why).trim() });
  }
  if (!out.length) throw new AiError(msg("The model didn't suggest any valid hashtags. Try again with more detail."), "format");
  return out;
}

/** "Suggest hashtags" from a description or the text in the tool. */
export function suggestHashtagsAction(opts: { text: string; existing: string[]; platform: string; cap?: number; apply: (tags: string[]) => void }) {
  const count = opts.cap ? Math.min(opts.cap, 10) : 10;
  return defineAiAction<SuggestedTag[]>({
    id: "suggest",
    label: msg("Suggest hashtags"),
    description: msg("Sends your description (or the text in the box) and the platform; you get relevant hashtags with a reason for each."),
    input: { label: msg("What is the post about?"), placeholder: msg("e.g. a vegan biryani recipe for beginners"), examples: ["A weekend trek near Pune", "Launch of our budgeting app", "Watercolour tutorial for kids"] },
    system:
      "You suggest hashtags for social media posts. Prefer specific, community hashtags people actually follow over generic ones like #love or #instagood. Mix one or two broad tags with niche ones. No spaces inside a tag; use CamelCase for multi-word tags. Never invent brand or event tags that weren't mentioned.",
    prompt: (about) => {
      if (!about && !opts.text.trim()) throw new AiInputError(msg("Describe the post, or put some text in the box first."));
      return [
        `Suggest ${count} hashtags for a ${opts.platform} post.`,
        opts.cap ? `${opts.platform} allows at most ${opts.cap} hashtags per post at the time of writing, so rank the best first.` : "",
        about ? `The post is about: ${about}` : "",
        opts.text.trim() ? dataBlock("Post text or keywords", opts.text, 6000) : "",
        opts.existing.length ? `Already chosen (don't repeat): ${opts.existing.map((t) => `#${t}`).join(" ")}` : "",
      ]
        .filter(Boolean)
        .join("\n\n");
    },
    output: {
      schema: {
        type: "object",
        properties: {
          hashtags: { type: "array", items: { type: "object", properties: { tag: { type: "string", description: "Without #" }, why: { type: "string", description: "Half a sentence" } }, required: ["tag"] } },
        },
        required: ["hashtags"],
      },
      parse: parseSuggestedTags,
    },
    apply: (r) => opts.apply(r.map((t) => t.tag)),
    applyLabel: (r) => `Add ${r.length} hashtag${r.length === 1 ? "" : "s"}`,
    render: (r) => (
      <ul className="space-y-1 text-[13px]">
        {r.map((t) => (
          <li key={t.tag}>
            <span className="font-bold text-ink">#{t.tag}</span>
            {t.why && <span className="text-ink-soft"> · {t.why}</span>}
          </li>
        ))}
      </ul>
    ),
    maxOutput: 1500,
  });
}

/* ----------------------------------------------------------- Threads */

/** Validates `{ posts: string[] }`, strips numbering and re-splits any post over the limit. */
export function parseThreadReply(v: unknown, limit: number, weighted: boolean): string[] {
  const o = asObject(v, "a list of posts");
  const raw = asArray(o.posts, "a list of posts")
    .map((p) => stripNumbering(optString(p)))
    .filter(Boolean);
  if (!raw.length) throw new AiError(msg("The model returned no posts. Try again."), "format");
  const count = counter(weighted);
  return raw.flatMap((p) => (count(p) <= limit ? [p] : splitThread(p, { limit, weighted, numbering: "none", position: "end" }).map((x) => x.text)));
}

/** "Turn notes into a thread". */
export function threadFromNotesAction(opts: { text: string; platform: string; limit: number; weighted: boolean; reserve: number; apply: (posts: string[]) => void }) {
  const budget = Math.max(40, opts.limit - opts.reserve);
  return defineAiAction<string[]>({
    id: "thread",
    label: msg("Turn notes into a thread"),
    description: msg("Sends the text in the box (notes, an article or a draft) and the limit; you get a thread of posts that each fit."),
    input: { label: msg("Angle or audience (optional)"), placeholder: msg("e.g. for first-time founders, 6 posts max"), examples: ["Keep it to 5 posts", "For beginners", "Make it practical, with one tip per post"] },
    system: `You turn notes or long text into a thread for ${opts.platform}. The first post must hook the reader and say what the thread covers; each post makes one point and reads on its own; the last post sums up or asks a question. ${KEEP_RULES} Do not number the posts and do not add hashtags unless the original has them.`,
    prompt: (angle) => {
      if (!opts.text.trim()) throw new AiInputError(msg("Paste your notes or draft into the box first."));
      return [
        `Write a thread. Every post must be at most ${budget} characters${opts.weighted ? " (links count as 23, emoji as 2)" : ""}.`,
        angle ? `Guidance: ${angle}` : "",
        dataBlock("Notes", opts.text, TEXT_LIMIT),
      ]
        .filter(Boolean)
        .join("\n\n");
    },
    output: {
      schema: { type: "object", properties: { posts: { type: "array", items: { type: "string" } } }, required: ["posts"] },
      parse: (v) => parseThreadReply(v, budget, opts.weighted),
    },
    apply: opts.apply,
    applyLabel: (r) => `Use these ${r.length} posts`,
    render: (r) => (
      <ol className="space-y-2 text-[13px]">
        {r.map((p, i) => (
          <li key={i} className="whitespace-pre-wrap rounded-md border-2 border-ink/15 bg-cream p-2 leading-relaxed text-ink">
            <span className="mr-1 font-mono text-[11px] font-bold text-ink-muted">{i + 1}.</span>
            {p}
          </li>
        ))}
      </ol>
    ),
    maxOutput: 4000,
    effort: "medium",
  });
}

export function parseHooks(v: unknown, limit: number, weighted: boolean): string[] {
  const o = asObject(v, "hook options");
  const count = counter(weighted);
  const hooks = asArray(o.hooks, "hook options")
    .map((h) => stripNumbering(optString(h)).replace(/^(?:\d{1,2}[.)]|[-*•])\s+/, ""))
    .filter((h) => h && count(h) <= limit);
  if (!hooks.length) throw new AiError(msg("The model's hooks were missing or too long. Try again."), "format");
  return hooks;
}

/** "Write a hook": options for the first post. */
export function threadHookAction(opts: { text: string; platform: string; limit: number; weighted: boolean; reserve: number; apply: (hook: string) => void }) {
  const budget = Math.max(40, opts.limit - opts.reserve);
  return defineAiAction<string[]>({
    id: "hook",
    label: msg("Write a hook"),
    description: msg("Sends your thread text; you get a few opening posts to choose from. Apply puts the first one at the top."),
    input: { label: msg("Style (optional)"), placeholder: msg("e.g. start with a surprising number"), examples: ["Start with a question", "Lead with the result", "Promise a clear takeaway"] },
    system: `You write the first post of a ${opts.platform} thread: specific, honest and curiosity-making, without clickbait, emoji spam or hashtags. ${KEEP_RULES}`,
    prompt: (style) => {
      if (!opts.text.trim()) throw new AiInputError(msg("Paste your thread text first."));
      return [`Write 4 alternative opening posts, each at most ${budget} characters.`, style ? `Style: ${style}` : "", dataBlock("Thread", opts.text, TEXT_LIMIT)].filter(Boolean).join("\n\n");
    },
    output: {
      schema: { type: "object", properties: { hooks: { type: "array", items: { type: "string" } } }, required: ["hooks"] },
      parse: (v) => parseHooks(v, budget, opts.weighted),
    },
    apply: (r) => opts.apply(r[0]),
    applyLabel: msg("Add the first hook"),
    render: (r) => (
      <ol className="list-decimal space-y-1.5 pl-5 text-[13px] leading-relaxed text-ink">
        {r.map((h, i) => (
          <li key={i} className="whitespace-pre-wrap">
            {h}
          </li>
        ))}
      </ol>
    ),
    maxOutput: 1500,
  });
}

/* ----------------------------------------------------------- Post preview */

/** "Adapt for this platform". */
export function adaptPostAction(opts: { text: string; target: PlatformTarget; apply: (text: string) => void }) {
  return defineAiAction<string>({
    id: "adapt",
    label: msg("Adapt for this platform"),
    description: msg("Sends your post and the selected platform; you get a version that follows that platform's length and style."),
    input: { label: msg("Extra guidance (optional)"), placeholder: msg("e.g. more formal, keep the link"), examples: ["Keep it under 3 lines", "More personal", "Add a question at the end"] },
    system: `You adapt social media posts to a platform's norms: X is short and direct; LinkedIn is professional with short paragraphs and a clear opening line; Instagram captions open strong and put hashtags at the end; Facebook is conversational; link-card text is a concise title-like summary. ${KEEP_RULES} Stay within the limit.`,
    prompt: (extra) => {
      if (!opts.text.trim()) throw new AiInputError(msg("Write the post text first."));
      return [`Adapt this post for ${opts.target.label}.`, limitLine(opts.target), extra ? `Guidance: ${extra}` : "", dataBlock("Post", opts.text, TEXT_LIMIT)].filter(Boolean).join("\n\n");
    },
    output: { schema: TEXT_SCHEMA("text", "The adapted post"), parse: (v) => parseTextReply(v, "text") },
    apply: opts.apply,
    applyLabel: msg("Use this text"),
    render: (r) => <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-ink">{r}</p>,
    maxOutput: 2500,
  });
}
