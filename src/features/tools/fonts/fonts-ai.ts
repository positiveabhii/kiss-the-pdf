/**
 * AI actions for the font tools. The model only ever chooses from this site's
 * own library (the list is sent with the request), and anything it names that
 * isn't in the library is dropped, so every suggestion can be previewed and
 * downloaded here.
 */

import { AiError } from "../ai-kit/providers";
import { asArray, asEnum, asObject, dataBlock, defineAiAction, optString } from "../ai-kit/core";
import { CATEGORY_LABELS, FONTS, FONT_BY_SLUG, type FontFamily } from "./catalog";
import type { PremiumMatch } from "./types";
import { msg } from "@/i18n/msg";

/** One line per family: "slug | Family | Category | Style | scripts". */
export function libraryList(fonts: FontFamily[] = FONTS): string {
  return fonts
    .map((f) => {
      const scripts = f.subsets.filter((s) => !/-ext$|^latin$|vietnamese|greek|cyrillic/.test(s));
      return `${f.slug} | ${f.family} | ${CATEGORY_LABELS[f.cat]} | ${f.style}${scripts.length ? ` | ${scripts.join(", ")}` : ""}${f.variable ? " | variable" : ""}`;
    })
    .join("\n");
}

const BY_FAMILY = new Map(FONTS.map((f) => [f.family.toLowerCase(), f.slug]));

/** A slug from the library for whatever the model wrote (slug or family name), or undefined. */
export function librarySlug(v: unknown): string | undefined {
  const s = optString(v).trim();
  if (!s) return undefined;
  if (FONT_BY_SLUG.has(s)) return s;
  const lower = s.toLowerCase();
  if (FONT_BY_SLUG.has(lower)) return lower;
  return BY_FAMILY.get(lower) ?? (FONT_BY_SLUG.has(lower.replace(/\s+/g, "-")) ? lower.replace(/\s+/g, "-") : undefined);
}

const LIBRARY_RULES =
  "Choose only from the font library below; use each font's slug (the first column) exactly. Never suggest fonts that are not in the list, including paid fonts.";

export type FontPick = { slug: string; reason: string };

function parsePicks(v: unknown, key: string, max: number): FontPick[] {
  const seen = new Set<string>();
  const out: FontPick[] = [];
  for (const item of asArray(asObject(v)[key], "a list of fonts")) {
    const o = item && typeof item === "object" ? (item as Record<string, unknown>) : { slug: item };
    const slug = librarySlug(o.slug ?? o.font ?? o.family);
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);
    out.push({ slug, reason: optString(o.reason) });
  }
  return out.slice(0, max);
}

// --- Free fonts: recommend from the library -----------------------------------

export function recommendFontsAction(apply: (picks: FontPick[]) => void) {
  return defineAiAction({
    id: "recommend",
    label: msg("Recommend fonts"),
    description: msg("Describe the project; AI picks fonts from this library and the list shows just those."),
    input: {
      label: msg("Describe your project"),
      required: true,
      placeholder: msg("e.g. a calm wellness app for older readers, needs Hindi too"),
      examples: ["Bold sports club poster", "Readable font for a long Hindi article", "Elegant wedding invitation", "Modern SaaS dashboard"],
    },
    system: `You are a typography adviser. Recommend 4 to 8 fonts for the user's brief, best first, with one short reason each (style, readability, script coverage). ${LIBRARY_RULES}`,
    prompt: (brief) => `Brief: ${brief}\n\n${dataBlock("Font library (slug | family | category | style | scripts)", libraryList())}`,
    output: {
      schema: {
        type: "object",
        properties: { fonts: { type: "array", items: { type: "object", properties: { slug: { type: "string" }, reason: { type: "string" } }, required: ["slug", "reason"] } } },
        required: ["fonts"],
      },
      parse: (v) => {
        const picks = parsePicks(v, "fonts", 8);
        if (!picks.length) throw new AiError(msg("The model didn't name any font from this library. Try describing the project differently."), "format");
        return picks;
      },
    },
    apply,
    applyLabel: msg("Show these fonts"),
  });
}

// --- Premium alternatives: free look-alikes for a described font --------------

export type AltPick = FontPick & { match: PremiumMatch };

export function alternativesAction(apply: (r: { query: string; picks: AltPick[] }) => void) {
  let lastQuery = "";
  return defineAiAction({
    id: "alternatives",
    label: msg("Find alternatives"),
    description: msg("Name or describe a font (even one not in the list on the left); AI picks the closest free fonts from this library."),
    input: {
      label: msg("Font name or description"),
      required: true,
      placeholder: msg("e.g. Circular, or a rounded geometric sans with a single-storey a"),
      examples: ["Proxima Nova", "The font in the Spotify logo", "A high-contrast fashion serif like Didot"],
    },
    system: `You are a typography expert. For the font the user names or describes, pick 2 to 5 free fonts that look closest, best first. For each say how close it is ("very-close", "close" or "similar-feel") and the visible similarities and differences in one sentence. Be honest: if nothing is close, use "similar-feel". ${LIBRARY_RULES}`,
    prompt: (query) => {
      lastQuery = query;
      return `Font to match: ${query}\n\n${dataBlock("Font library (slug | family | category | style | scripts)", libraryList())}`;
    },
    output: {
      schema: {
        type: "object",
        properties: {
          fonts: {
            type: "array",
            items: {
              type: "object",
              properties: { slug: { type: "string" }, match: { type: "string", enum: ["very-close", "close", "similar-feel"] }, reason: { type: "string" } },
              required: ["slug", "match", "reason"],
            },
          },
        },
        required: ["fonts"],
      },
      parse: (v) => {
        const raw = asArray(asObject(v).fonts, "a list of fonts");
        const picks = parsePicks(v, "fonts", 5).map((p) => {
          const src = raw.find((x) => x && typeof x === "object" && librarySlug((x as Record<string, unknown>).slug ?? (x as Record<string, unknown>).family) === p.slug) as
            | Record<string, unknown>
            | undefined;
          return { ...p, match: asEnum(src?.match, ["very-close", "close", "similar-feel"] as const, "similar-feel") };
        });
        if (!picks.length) throw new AiError(msg("The model didn't name any font from this library. Try a different description."), "format");
        return { query: lastQuery, picks };
      },
    },
    apply,
    applyLabel: msg("Show these alternatives"),
  });
}

// --- Font pairing: heading/body pairs for a brief -----------------------------

export type PairPick = { heading: string; body: string; reason: string };

export function parsePairs(v: unknown): PairPick[] {
  const out: PairPick[] = [];
  for (const item of asArray(asObject(v).pairs, "a list of pairs")) {
    if (!item || typeof item !== "object") continue;
    const o = item as Record<string, unknown>;
    const heading = librarySlug(o.heading);
    const body = librarySlug(o.body);
    if (!heading || !body) continue;
    // Body text must stay readable: no display or handwriting faces.
    const bf = FONT_BY_SLUG.get(body)!;
    if (bf.cat === "display" || bf.cat === "handwriting") continue;
    if (out.some((p) => p.heading === heading && p.body === body)) continue;
    out.push({ heading, body, reason: optString(o.reason) });
  }
  return out.slice(0, 5);
}

export function pairingAction(apply: (pairs: PairPick[]) => void, current?: { heading: string; body: string }) {
  return defineAiAction({
    id: "pairs",
    label: msg("Suggest pairings"),
    description: msg("Describe the project; AI suggests heading and body pairs from this library. Apply previews the first one."),
    input: {
      label: msg("Describe your project"),
      required: true,
      placeholder: msg("e.g. a farm-to-table restaurant menu, warm and a little rustic"),
      examples: ["Fintech landing page", "Children's book in Hindi and English", "Law firm website", "Indie music festival poster"],
    },
    system: `You are a typography adviser. Suggest 3 to 5 heading + body font pairs for the brief, best first, with one sentence on why each works. Body fonts must be comfortable for paragraphs (sans, serif or mono, never display or handwriting). If the brief needs an Indian script, both fonts must cover it. ${LIBRARY_RULES}`,
    prompt: (brief) =>
      [
        `Brief: ${brief}`,
        current ? `Currently previewing: heading ${current.heading}, body ${current.body}.` : "",
        dataBlock("Font library (slug | family | category | style | scripts)", libraryList()),
      ]
        .filter(Boolean)
        .join("\n\n"),
    output: {
      schema: {
        type: "object",
        properties: {
          pairs: {
            type: "array",
            items: { type: "object", properties: { heading: { type: "string" }, body: { type: "string" }, reason: { type: "string" } }, required: ["heading", "body", "reason"] },
          },
        },
        required: ["pairs"],
      },
      parse: (v) => {
        const pairs = parsePairs(v);
        if (!pairs.length) throw new AiError(msg("The model didn't suggest a usable pair from this library. Try describing the project differently."), "format");
        return pairs;
      },
    },
    apply,
    applyLabel: msg("Preview the first pair"),
  });
}
