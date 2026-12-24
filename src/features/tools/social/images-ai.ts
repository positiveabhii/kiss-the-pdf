/**
 * AI actions for the Social image tools. Prompt building and reply parsing
 * live here so they can be tested without a provider (images-ai.test.ts).
 */

import type { AiImage } from "../ai-kit/providers";
import { AiInputError, asArray, asObject, asString, dataBlock, defineAiAction, optString } from "../ai-kit/core";
import { AiError } from "../ai-kit/providers";
import { msg } from "@/i18n/msg";

/* ------------------------------------------------------------- Alt text */

/**
 * "Write alt text": the photo (downscaled JPEG) goes to a vision model and
 * comes back as one alt text line plus a longer description. Needs a model
 * that accepts images.
 */
export function altTextAction(opts: { hasImage: boolean; image: () => Promise<AiImage[]>; platform: string }) {
  return defineAiAction<{ alt: string; long: string }>({
    id: "alt-text",
    label: msg("Write alt text"),
    description: msg("Sends a small copy of your photo to your AI provider and returns alt text for screen readers. Needs a model that can see images."),
    input: {
      label: msg("Context (optional)"),
      placeholder: msg("e.g. product launch post for our coffee brand"),
      examples: ["Team photo for a hiring post", "Product shot for a shop listing", "Travel photo, keep it short"],
    },
    system: [
      "You write alt text for images posted on social media, following accessibility good practice.",
      "Alt text: one or two plain sentences, at most 250 characters, describing what matters in the picture for someone who can't see it: people, action, setting, any visible text (quoted exactly).",
      "Don't start with 'Image of' or 'Picture of'. Don't guess identities, ages, ethnicity or feelings that aren't evident. No hashtags or emoji.",
      "Long description: up to 4 sentences with useful extra detail, for platforms that allow more.",
    ].join(" "),
    prompt: (input) => {
      if (!opts.hasImage) throw new AiInputError(msg("Add a photo first."));
      return [`Write alt text for the attached image, which will be posted on ${opts.platform}.`, input ? `Context from the poster: ${dataBlock("context", input, 1000)}` : ""].filter(Boolean).join("\n\n");
    },
    images: opts.image,
    output: {
      schema: { type: "object", properties: { alt: { type: "string", description: "Alt text, at most 250 characters" }, long: { type: "string" } }, required: ["alt"] },
      parse: (v) => {
        const o = asObject(v, "alt text");
        const alt = asString(o.alt, "alt text").trim().replace(/^(an? )?(image|picture|photo) of\s+/i, "");
        if (!alt) throw new AiError(msg("The model's reply had empty alt text. Try again."), "format");
        return { alt: alt.charAt(0).toUpperCase() + alt.slice(1), long: optString(o.long).trim() };
      },
    },
    maxOutput: 800,
  });
}

/* ------------------------------------------------------------ Post text */

export type PostText = { headline: string; subtext: string };

export function parsePostText(v: unknown): PostText {
  const o = asObject(v, "a headline");
  const headline = asString(o.headline, "a headline").trim().replace(/\.$/, "");
  if (!headline) throw new AiError(msg("The model's reply had an empty headline. Try again."), "format");
  return { headline, subtext: optString(o.subtext).trim() };
}

/** "Write the text": headline and supporting line for a post image, sized for the chosen layout. */
export function postTextAction(current: { headline: string; subtext: string; handle: string; format: string; layout: string }, apply: (r: PostText) => void) {
  const quote = current.layout === "quote";
  return defineAiAction<PostText>({
    id: "post-text",
    label: quote ? msg("Write a quote") : msg("Write the text"),
    description: quote
      ? "Describe the theme; you get a short quote and an attribution line for the card."
      : "Describe the post; you get a short headline and a supporting line that fit the image.",
    input: {
      label: quote ? msg("Theme of the quote") : msg("What is the post about?"),
      required: true,
      placeholder: quote ? msg("e.g. starting small and staying consistent") : msg("e.g. 5 ways to cut your grocery bill this month"),
      examples: quote
        ? ["Consistency over motivation", "Learning from failure", "Customer service"]
        : ["Weekend sale: 30% off all plants", "New episode: interview with a bootstrapped founder", "Tips for a first marathon"],
    },
    system: [
      `You write the text for a social media image (${current.format}).`,
      quote
        ? "headline: an original, quotable line of at most 120 characters (do not attribute invented quotes to real people). subtext: the attribution, e.g. the brand or handle given, or empty."
        : "headline: at most 60 characters, concrete and readable at a glance, no clickbait, no emoji, no hashtags. subtext: at most 110 characters supporting it, or empty.",
      "Match the language of the request.",
    ].join(" "),
    prompt: (input) =>
      [`Write text for this post: ${input}`, dataBlock("current image text", JSON.stringify({ headline: current.headline, subtext: current.subtext, handle: current.handle }), 2000)].join("\n\n"),
    output: {
      schema: { type: "object", properties: { headline: { type: "string" }, subtext: { type: "string" } }, required: ["headline", "subtext"] },
      parse: parsePostText,
    },
    apply,
    applyLabel: msg("Use this text"),
    maxOutput: 600,
  });
}

/* --------------------------------------------------------- Meme captions */

export type MemeCaption = { top: string; bottom: string };

export function parseMemeCaptions(v: unknown): MemeCaption[] {
  const o = asObject(v, "captions");
  const list = asArray(o.captions, "a list of captions")
    .map((c) => {
      if (typeof c === "string") return { top: c.trim(), bottom: "" };
      const x = asObject(c, "a caption");
      return { top: optString(x.top).trim(), bottom: optString(x.bottom).trim() };
    })
    .filter((c) => c.top || c.bottom);
  if (!list.length) throw new AiError(msg("The model didn't return any captions. Try again with more detail."), "format");
  return list.slice(0, 6);
}

/**
 * "Write captions": several top/bottom meme captions (or one-line captions for
 * caption mode) from a description of the picture, optionally with the image.
 */
export function memeCaptionsAction(opts: {
  mode: "meme" | "caption";
  hasImage: boolean;
  sendImage: boolean;
  image: () => Promise<AiImage[]>;
  apply: (c: MemeCaption) => void;
}) {
  const caption = opts.mode === "caption";
  return defineAiAction<MemeCaption[]>({
    id: "captions",
    label: msg("Write captions"),
    description: opts.sendImage && opts.hasImage
      ? "Describe the joke or topic; a small copy of the picture is sent too, so the model can see it."
      : "Describe the picture and the joke or topic; you get several options to pick from.",
    input: {
      label: msg("Picture and topic"),
      required: !(opts.sendImage && opts.hasImage),
      placeholder: msg("e.g. cat staring at a laptop; topic: Monday standup meetings"),
      examples: ["Dog in sunglasses; topic: Friday at 5 pm", "Empty fridge; topic: payday is next week", "Person running late; topic: CI pipeline"],
    },
    system: [
      caption
        ? "You write short, witty captions for an image, one or two lines each, at most 120 characters. Put the caption in 'top' and leave 'bottom' empty unless a two-part caption is clearly better."
        : "You write classic two-part meme captions: 'top' sets up, 'bottom' delivers the punchline. Each part at most 60 characters.",
      "Give 5 different options. Keep them good-natured: no slurs, no punching down, nothing about real private people. No emoji or hashtags.",
      "Match the language of the request.",
    ].join(" "),
    prompt: (input) => {
      const withImage = opts.sendImage && opts.hasImage;
      if (!withImage && input.length < 4) throw new AiInputError(msg("Describe the picture and the topic first."));
      return [withImage ? "The picture is attached." : "There is no picture attached; rely on the description.", input ? `Picture and topic: ${dataBlock("request", input, 1500)}` : "Write captions that fit the attached picture."].join("\n\n");
    },
    images: () => (opts.sendImage && opts.hasImage ? opts.image() : Promise.resolve([])),
    output: {
      schema: {
        type: "object",
        properties: { captions: { type: "array", items: { type: "object", properties: { top: { type: "string" }, bottom: { type: "string" } }, required: ["top", "bottom"] } } },
        required: ["captions"],
      },
      parse: parseMemeCaptions,
    },
    apply: (list) => opts.apply(list[0]),
    applyLabel: msg("Use the first"),
    maxOutput: 900,
  });
}

/* ------------------------------------------------- Fill a post template */

export type TemplateFill = { headline: string; subtext: string; eyebrow: string; cta: string; badge: string };

export function parseTemplateFill(v: unknown): TemplateFill {
  const o = asObject(v, "template text");
  const headline = asString(o.headline, "a headline").trim().replace(/\.$/, "");
  if (!headline) throw new AiError(msg("The model's reply had an empty headline. Try again."), "format");
  const clip = (x: unknown, n: number) => optString(x).trim().slice(0, n);
  return { headline, subtext: optString(o.subtext).trim(), eyebrow: clip(o.eyebrow, 32), cta: clip(o.cta, 32), badge: clip(o.badge, 24) };
}

/**
 * "Fill this template for…": rewrites every text slot of the chosen post
 * template (label, headline, supporting text, button, badge) for the user's
 * own business or topic, keeping each slot's purpose and length.
 */
export function templateFillAction(
  current: { template: string; useCase: string; layout: string; format: string; fields: { eyebrow: boolean; cta: boolean; badge: string | false; subLabel: string; headLabel: string; multiline: boolean }; sample: Omit<TemplateFill, never> },
  apply: (r: TemplateFill) => void
) {
  return defineAiAction<TemplateFill>({
    id: "template-fill",
    label: msg("Fill this template for…"),
    description: `Rewrites the text of the "${current.template}" template for your business, event or topic.`,
    input: {
      label: msg("Who or what is it for?"),
      required: true,
      placeholder: msg("e.g. a bakery in Jaipur launching a sourdough subscription"),
      examples: ["A yoga studio opening a morning batch", "My podcast about personal finance, episode 12", "A small IT firm hiring two React developers"],
    },
    system: [
      `You write the text for a social media image made from a template called "${current.template}" (${current.useCase}), size ${current.format}.`,
      "Fill every slot with original, specific copy for the request, keeping the slot's purpose and roughly the sample's length.",
      `headline (${current.fields.headLabel}): at most 60 characters. subtext (${current.fields.subLabel}): at most 110 characters${current.fields.multiline ? "; write 3 to 5 short points separated by \\n" : ""}.`,
      current.fields.eyebrow ? "eyebrow: a 1 to 4 word label." : "eyebrow: empty.",
      current.fields.cta ? "cta: a 1 to 4 word call to action." : "cta: empty.",
      current.fields.badge ? `badge (${current.fields.badge}): at most 12 characters; a \\n may split it into two short lines.` : "badge: empty.",
      "Never invent prices, dates, discounts or facts the request doesn't give: use a clear placeholder like [date] instead. No emoji, no hashtags, no clickbait. Match the language of the request.",
    ].join(" "),
    prompt: (input) => [`Fill the template for: ${input}`, dataBlock("template sample text", JSON.stringify(current.sample), 2000)].join("\n\n"),
    output: {
      schema: {
        type: "object",
        properties: { eyebrow: { type: "string" }, headline: { type: "string" }, subtext: { type: "string" }, cta: { type: "string" }, badge: { type: "string" } },
        required: ["headline", "subtext", "eyebrow", "cta", "badge"],
      },
      parse: parseTemplateFill,
    },
    apply,
    applyLabel: msg("Use this text"),
    maxOutput: 700,
  });
}
