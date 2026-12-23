/**
 * AI assist actions for the design tools: each turns a plain-English brief
 * ("calm fintech brand", "soft floating card") into the tool's own settings,
 * validated (real colours only) and clamped to the tool's slider ranges, so
 * applying a result just updates the live preview.
 */

import { AiInputError, asArray, asEnum, asObject, asString, dataBlock, defineAiAction, optNumber, optString, type AiAction } from "../ai-kit/core";
import { AiError } from "../ai-kit/providers";
import { toHex } from "./color";
import { HARMONIES, type Harmony } from "./color-palette";
import type { ButtonOptions, ButtonState, ShadowKind, ShadowLayer } from "./css-core";
import type { MeshPoint } from "./gen-mesh";
import { msg } from "@/i18n/msg";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const round = (n: number, step = 1) => Math.round(n / step) * step;
/** A valid colour as "#rrggbb", or null. */
const hexOrNull = (v: unknown): string | null => (typeof v === "string" ? toHex(v.trim()) : null);
const num = (v: unknown, fallback: number, min: number, max: number, step = 1) => clamp(round(optNumber(v, fallback), step), min, max);
/** A reply that parsed but isn't usable: shown with "Try again". */
const formatError = (msg: string) => new AiError(msg, "format");
const describe = (label: string) => ({ label, required: true as const });

// ---------------------------------------------------------------- gradient

export type GradientKind = "linear" | "radial" | "conic";
export type GradientStop = { color: string; at: number };
export type GradientResult = { kind: GradientKind; angle: number; stops: GradientStop[]; name: string };

export function parseGradient(v: unknown): GradientResult {
  const o = asObject(v);
  const stops = asArray(o.stops, "colour stops")
    .map((s) => {
      const so = s && typeof s === "object" ? (s as Record<string, unknown>) : {};
      const color = hexOrNull(so.color);
      return color ? { color, at: num(so.at, 0, 0, 100) } : null;
    })
    .filter((s): s is GradientStop => s !== null)
    .slice(0, 6)
    .sort((a, b) => a.at - b.at);
  if (stops.length < 2) throw formatError(msg("The model didn't return at least two valid colours. Try again or reword the description."));
  return { kind: asEnum(o.kind, ["linear", "radial", "conic"] as const, "linear"), angle: num(o.angle, 135, 0, 360), stops, name: optString(o.name).slice(0, 60) };
}

export function gradientAction(current: { kind: GradientKind; angle: number; stops: GradientStop[] }, apply: (r: GradientResult) => void): AiAction<GradientResult> {
  return defineAiAction({
    id: "gradient",
    label: msg("Gradient from a description"),
    description: msg("Describe a mood, brand or scene; you get a gradient you can keep editing. Only your description and the current stops are sent."),
    input: { ...describe("Describe the gradient"), placeholder: "e.g. sunrise over the sea, calm and warm", examples: ["Calm fintech brand, trustworthy", "Neon night city", "Fresh mint and lemon summer drink"] },
    system:
      "You design CSS gradients. Pick 2 to 6 colour stops (hex #rrggbb) with positions 0-100, a type (linear, radial or conic) and an angle 0-360. Favour harmonious, readable gradients without muddy middles.",
    prompt: (input) => `${dataBlock("current gradient", JSON.stringify(current))}\n\nDesign a gradient for: ${input}`,
    output: {
      schema: {
        type: "object",
        properties: {
          name: { type: "string" },
          kind: { type: "string", enum: ["linear", "radial", "conic"] },
          angle: { type: "number" },
          stops: { type: "array", items: { type: "object", properties: { color: { type: "string" }, at: { type: "number" } }, required: ["color", "at"] } },
        },
        required: ["kind", "angle", "stops"],
      },
      parse: parseGradient,
    },
    apply,
    applyLabel: "Use this gradient",
  });
}

// ---------------------------------------------------------------- palette

export type PaletteResult = { name: string; base: string; harmony: Harmony; swatches: { name: string; hex: string }[]; notes: string };

export function parsePalette(v: unknown): PaletteResult {
  const o = asObject(v);
  const base = hexOrNull(o.base);
  if (!base) throw formatError(msg("The model didn't return a valid base colour. Try again."));
  const swatches = (Array.isArray(o.swatches) ? o.swatches : [])
    .map((s) => {
      const so = s && typeof s === "object" ? (s as Record<string, unknown>) : {};
      const hex = hexOrNull(so.hex);
      return hex ? { name: optString(so.name).slice(0, 30) || hex, hex } : null;
    })
    .filter((s): s is { name: string; hex: string } => s !== null)
    .slice(0, 8);
  const name = (optString(o.name).toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "") || "brand").slice(0, 40);
  const values = HARMONIES.map((h) => h.value);
  return { name, base, harmony: asEnum(o.harmony, values, "complementary"), swatches, notes: optString(o.notes).slice(0, 400) };
}

export function paletteAction(current: { base: string; harmony: Harmony; name: string }, apply: (r: PaletteResult) => void): AiAction<PaletteResult> {
  return defineAiAction({
    id: "palette",
    label: msg("Palette from a description"),
    description: msg("Describe a mood, brand or product; you get a base colour, a harmony and named swatches. The tool then builds the full 50–950 scale."),
    input: { ...describe("Describe the brand or mood"), placeholder: "e.g. organic skincare, calm and earthy", examples: ["Kids' coding school, playful", "Luxury watch brand, dark and gold", "Healthcare app, calm and trustworthy"] },
    system: `You are a brand colour designer. Choose one base colour (hex #rrggbb), the harmony that suits it (one of: ${HARMONIES.map((h) => h.value).join(", ")}), a short kebab-case palette name, 4 to 6 named swatches (hex) that work together, and one or two sentences of usage notes (which colour for backgrounds, text, accents). Keep text colours readable against the backgrounds you suggest.`,
    prompt: (input) => `${dataBlock("current palette", JSON.stringify(current))}\n\nCreate a palette for: ${input}`,
    output: {
      schema: {
        type: "object",
        properties: {
          name: { type: "string" },
          base: { type: "string" },
          harmony: { type: "string", enum: HARMONIES.map((h) => h.value) },
          swatches: { type: "array", items: { type: "object", properties: { name: { type: "string" }, hex: { type: "string" } }, required: ["name", "hex"] } },
          notes: { type: "string" },
        },
        required: ["base", "harmony", "swatches"],
      },
      parse: parsePalette,
    },
    apply,
    applyLabel: "Use this base and harmony",
  });
}

// ---------------------------------------------------------------- box shadow

export type ShadowResult = { layers: ShadowLayer[]; box: string | null; stage: string | null };

export function parseShadow(v: unknown): ShadowResult {
  const o = asObject(v);
  const layers = asArray(o.layers, "shadow layers")
    .map((l): ShadowLayer => {
      const lo = l && typeof l === "object" ? (l as Record<string, unknown>) : {};
      return {
        x: num(lo.x, 0, -100, 100),
        y: num(lo.y, 4, -100, 100),
        blur: num(lo.blur, 8, 0, 150),
        spread: num(lo.spread, 0, -50, 50),
        color: hexOrNull(lo.color) ?? "#000000",
        opacity: num(lo.opacity, 15, 0, 100),
        inset: lo.inset === true,
      };
    })
    .slice(0, 8);
  if (!layers.length) throw formatError(msg("The model didn't return any shadow layers. Try again."));
  return { layers, box: hexOrNull(o.box), stage: hexOrNull(o.background) };
}

export function shadowAction(current: ShadowLayer[], apply: (r: ShadowResult) => void): AiAction<ShadowResult> {
  return defineAiAction({
    id: "shadow",
    label: msg("Shadow from a description"),
    description: msg("Describe the look; you get layered box-shadow values you can fine-tune with the sliders."),
    input: { ...describe("Describe the shadow"), placeholder: "e.g. soft floating card on a light background", examples: ["Soft floating card", "Crisp Material-style elevation 3", "Purple neon glow button", "Subtle pressed-in input field"] },
    system:
      "You design CSS box-shadows. Return 1 to 8 layers. Each layer: x and y offset (-100 to 100 px), blur (0-150 px), spread (-50 to 50 px), colour as hex #rrggbb, opacity 0-100 (percent), inset true/false. Layer several low-opacity shadows for realistic depth. Optionally suggest a box colour and a page background colour (hex).",
    prompt: (input) => `${dataBlock("current layers", JSON.stringify(current))}\n\nDesign a box-shadow for: ${input}`,
    output: {
      schema: {
        type: "object",
        properties: {
          layers: {
            type: "array",
            items: {
              type: "object",
              properties: { x: { type: "number" }, y: { type: "number" }, blur: { type: "number" }, spread: { type: "number" }, color: { type: "string" }, opacity: { type: "number" }, inset: { type: "boolean" } },
              required: ["x", "y", "blur", "spread", "color", "opacity"],
            },
          },
          box: { type: "string" },
          background: { type: "string" },
        },
        required: ["layers"],
      },
      parse: parseShadow,
    },
    apply,
    applyLabel: (r) => `Use these ${r.layers.length} layer${r.layers.length === 1 ? "" : "s"}`,
  });
}

// ---------------------------------------------------------------- button

const SHADOW_KINDS = ["none", "soft", "medium", "hard", "glow"] as const satisfies readonly ShadowKind[];

function parseState(v: unknown, fallback: ButtonState): ButtonState {
  const o = v && typeof v === "object" ? (v as Record<string, unknown>) : {};
  return {
    bg: hexOrNull(o.bg) ?? fallback.bg,
    text: hexOrNull(o.text) ?? fallback.text,
    border: hexOrNull(o.border) ?? fallback.border,
    shadow: asEnum(o.shadow, SHADOW_KINDS, fallback.shadow),
    lift: num(o.lift, fallback.lift, -4, 6),
  };
}

export type ButtonResult = { options: ButtonOptions; label: string };

export function parseButton(v: unknown, current: ButtonOptions): ButtonResult {
  const o = asObject(v);
  const normal = parseState(o.normal, current.normal);
  if (!hexOrNull(asObject(o.normal, "the normal state").bg)) throw formatError(msg("The model didn't return a valid background colour. Try again."));
  const pill = o.pill === true || optNumber(o.radius, 0) >= 999;
  return {
    label: optString(o.label).slice(0, 30),
    options: {
      normal,
      hover: parseState(o.hover, normal),
      active: parseState(o.active, normal),
      focusRing: hexOrNull(o.focusRing) ?? current.focusRing,
      ringWidth: num(o.ringWidth, current.ringWidth, 1, 6),
      ringOffset: num(o.ringOffset, current.ringOffset, 0, 6),
      borderWidth: num(o.borderWidth, current.borderWidth, 0, 6),
      radius: pill ? 999 : num(o.radius, current.radius, 0, 39),
      padX: num(o.padX, current.padX, 4, 60),
      padY: num(o.padY, current.padY, 2, 30),
      fontSize: num(o.fontSize, current.fontSize, 11, 28),
      fontWeight: num(o.fontWeight, current.fontWeight, 300, 900, 100),
      uppercase: typeof o.uppercase === "boolean" ? o.uppercase : current.uppercase,
      duration: num(o.duration, current.duration, 0, 500, 10),
    },
  };
}

export function buttonAction(current: ButtonOptions, label: string, apply: (r: ButtonResult) => void): AiAction<ButtonResult> {
  const stateSchema = {
    type: "object",
    properties: { bg: { type: "string" }, text: { type: "string" }, border: { type: "string" }, shadow: { type: "string", enum: [...SHADOW_KINDS] }, lift: { type: "number" } },
    required: ["bg", "text", "border", "shadow", "lift"],
  };
  return defineAiAction({
    id: "button",
    label: msg("Button from a description"),
    description: msg("Describe the brand or style; you get colours for every state, shape and type settings, all editable afterwards."),
    input: { ...describe("Describe the button"), placeholder: "e.g. friendly green call-to-action for a gardening shop", examples: ["Bold brutalist yellow CTA", "Minimal black pill for a fashion store", "Accessible blue primary button for a bank"] },
    system:
      "You design accessible CSS buttons. Colours are hex #rrggbb with at least 4.5:1 contrast between text and background in every state. shadow is one of none, soft, medium, hard, glow. lift is -4 to 6 px. radius 0-39 px, or pill: true for fully rounded. padX 4-60, padY 2-30, borderWidth 0-6, fontSize 11-28, fontWeight 300-900, duration 0-500 ms. Also suggest a short button label.",
    prompt: (input) => `${dataBlock("current button", JSON.stringify({ label, ...current }))}\n\nDesign a button for: ${input}`,
    output: {
      schema: {
        type: "object",
        properties: {
          label: { type: "string" },
          normal: stateSchema,
          hover: stateSchema,
          active: stateSchema,
          focusRing: { type: "string" },
          radius: { type: "number" },
          pill: { type: "boolean" },
          padX: { type: "number" },
          padY: { type: "number" },
          borderWidth: { type: "number" },
          fontSize: { type: "number" },
          fontWeight: { type: "number" },
          uppercase: { type: "boolean" },
          duration: { type: "number" },
        },
        required: ["normal", "hover", "active"],
      },
      parse: (v) => parseButton(v, current),
    },
    apply,
    applyLabel: "Use this style",
  });
}

// ---------------------------------------------------------------- mesh

export type MeshResult = { points: MeshPoint[]; softness: number; grain: number };

export function parseMesh(v: unknown): MeshResult {
  const o = asObject(v);
  const points = asArray(o.points, "colour points")
    .map((p) => {
      const po = p && typeof p === "object" ? (p as Record<string, unknown>) : {};
      const color = hexOrNull(po.color);
      return color ? { x: clamp(round(optNumber(po.x, 0.5), 0.001), 0, 1), y: clamp(round(optNumber(po.y, 0.5), 0.001), 0, 1), color } : null;
    })
    .filter((p): p is MeshPoint => p !== null)
    .slice(0, 8);
  if (points.length < 2) throw formatError(msg("The model didn't return at least two valid colour points. Try again."));
  return { points, softness: num(o.softness, 0.55, 0.15, 1.2, 0.05), grain: num(o.grain, 0.12, 0, 0.6, 0.02) };
}

export function meshAction(current: MeshResult, apply: (r: MeshResult) => void): AiAction<MeshResult> {
  return defineAiAction({
    id: "mesh",
    label: msg("Mesh from a description"),
    description: msg("Describe a mood or brand; you get colour points, softness and grain. Drag the points afterwards to adjust."),
    input: { ...describe("Describe the mood"), placeholder: "e.g. dreamy pastel dawn for a meditation app", examples: ["Dreamy pastel dawn", "Deep ocean blues with a hint of teal", "Warm desert sunset"] },
    system:
      "You design mesh gradients. Return 3 to 8 colour points; each has x and y between 0 and 1 (0,0 is the top-left corner) and a hex colour #rrggbb. Spread points across the canvas. softness is 0.15-1.2 (higher blends more), grain 0-0.6 (a little hides banding).",
    prompt: (input) => `${dataBlock("current mesh", JSON.stringify(current))}\n\nDesign a mesh gradient for: ${input}`,
    output: {
      schema: {
        type: "object",
        properties: {
          points: { type: "array", items: { type: "object", properties: { x: { type: "number" }, y: { type: "number" }, color: { type: "string" } }, required: ["x", "y", "color"] } },
          softness: { type: "number" },
          grain: { type: "number" },
        },
        required: ["points"],
      },
      parse: parseMesh,
    },
    apply,
    applyLabel: "Use this mesh",
  });
}

// ---------------------------------------------------------------- OG image

export type OgTextResult = { title: string; subtitle: string; tag: string };

export function parseOgText(v: unknown): OgTextResult {
  const o = asObject(v);
  const title = asString(o.title, "a title").trim().slice(0, 90);
  if (!title) throw formatError(msg("The model returned an empty title. Try again."));
  return { title, subtitle: optString(o.subtitle).trim().slice(0, 160), tag: optString(o.tag).trim().slice(0, 30) };
}

export function ogTextAction(current: { title: string; subtitle: string; tag: string; site: string }, apply: (r: OgTextResult) => void): AiAction<OgTextResult> {
  return defineAiAction({
    id: "og-text",
    label: msg("Write the card text"),
    description: msg("Describe the page (or paste its opening paragraph); you get a short title, subtitle and tag that fit the card."),
    input: { ...describe("Describe the page"), placeholder: "e.g. blog post about cutting our AWS bill by 40% with spot instances", examples: ["Launch post for a habit-tracking app", "Recipe: 20-minute vegan ramen", "Pricing page for a design agency"] },
    system:
      "You write social share card text (Open Graph). Title: at most 60 characters, specific and compelling, no clickbait, no emoji, no trailing full stop. Subtitle: at most 120 characters. Tag: a 1-3 word category label. Match the language of the description.",
    prompt: (input) => {
      if (input.length < 8) throw new AiInputError(msg("Describe the page in a few more words first."));
      return `${dataBlock("current card", JSON.stringify(current))}\n\nWrite card text for this page: ${input}`;
    },
    output: {
      schema: { type: "object", properties: { title: { type: "string" }, subtitle: { type: "string" }, tag: { type: "string" } }, required: ["title", "subtitle", "tag"] },
      parse: parseOgText,
    },
    apply,
    applyLabel: "Use this text",
  });
}
