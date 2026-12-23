import { AiError } from "../ai-kit/providers";
import { AiInputError, asObject, asString, dataBlock, defineAiAction, optString } from "../ai-kit/core";
import { compileRegex, normalizeFlags } from "./regex-core";
import { msg } from "@/i18n/msg";

/** A regex suggested by the model, already checked to compile in this browser. */
export interface AiRegex {
  pattern: string;
  flags: string;
  explanation: string;
}

const SAMPLE_LIMIT = 4000;

/** Validate a `{ pattern, flags, explanation }` reply; a pattern that doesn't compile is a format error. */
export function parseAiRegex(v: unknown): AiRegex {
  const o = asObject(v, "a pattern");
  let pattern = asString(o.pattern, "a pattern").trim();
  let flags = optString(o.flags);
  // Models sometimes answer with a /literal/flags.
  const lit = /^\/([\s\S]+)\/([a-z]*)$/.exec(pattern);
  if (lit) {
    pattern = lit[1];
    flags = flags || lit[2];
  }
  if (!pattern) throw new AiError(msg("The model's reply had an empty pattern. Try again with more detail."), "format");
  flags = normalizeFlags(flags);
  try {
    compileRegex(pattern, flags);
  } catch (e) {
    throw new AiError(`The suggested pattern doesn't compile in JavaScript (${e instanceof Error ? e.message : "syntax error"}). Try again.`, "format");
  }
  return { pattern, flags, explanation: optString(o.explanation).trim() };
}

const REGEX_SCHEMA = {
  type: "object" as const,
  properties: {
    pattern: { type: "string", description: "The regex source without slashes" },
    flags: { type: "string", description: "JavaScript flags, e.g. g, gi, gm, gu" },
    explanation: { type: "string", description: "One or two sentences on how it works and its limits" },
  },
  required: ["pattern", "flags", "explanation"],
};

/**
 * "Write regex": a JavaScript pattern from a plain-English description. The
 * current test text (trimmed) is sent so the pattern fits real data.
 */
export function writeRegexAction(opts: { sampleText: string; extract?: boolean; apply: (r: AiRegex) => void }) {
  return defineAiAction<AiRegex>({
    id: "write",
    label: opts.extract ? msg("Write pattern") : msg("Write regex"),
    description: opts.extract
      ? msg("Describe what to pull out of the text. The pattern is checked and goes into the Pattern box when you apply it.")
      : msg("Describe what to match. The pattern is checked to compile and goes straight into the tester when you apply it."),
    input: {
      label: opts.extract ? msg("Describe what to extract") : msg("Describe the pattern"),
      required: true,
      placeholder: opts.extract ? msg("e.g. order numbers like ORD-12345") : msg("e.g. Indian mobile numbers with or without +91"),
      examples: opts.extract
        ? ["Order IDs like ORD-12345", "Prices in rupees, e.g. ₹1,299.00", "Twitter handles"]
        : ["Indian mobile numbers with optional +91", "Dates like 2026-12-02", "Hex colours like #fff or #a1b2c3", "Lines that start with TODO"],
    },
    system: [
      "You write JavaScript (ECMAScript) regular expressions for the RegExp constructor.",
      "Prefer clear patterns that run in linear time; avoid nested quantifiers that can backtrack catastrophically.",
      "Use named groups when the user will want parts of the match. Use the u flag for Unicode classes such as \\p{L}.",
      opts.extract ? "The pattern is used to extract every match, so include the g flag." : "Include the g flag unless only the first match matters.",
      "The pattern string must not include surrounding slashes. Escape backslashes as JSON requires.",
    ].join(" "),
    prompt: (input) =>
      [
        `Write a regex for: ${input}`,
        opts.sampleText.trim() ? `It should work on text like this:\n${dataBlock("Test text", opts.sampleText, SAMPLE_LIMIT)}` : "",
      ]
        .filter(Boolean)
        .join("\n\n"),
    output: { schema: REGEX_SCHEMA, parse: parseAiRegex },
    apply: opts.apply,
    applyLabel: opts.extract ? msg("Use this pattern") : msg("Use this regex"),
    maxOutput: 1500,
  });
}

/** "Explain regex": a token-by-token explanation of the current pattern. */
export function explainRegexAction(pattern: string, flags: string) {
  return defineAiAction({
    id: "explain",
    label: msg("Explain regex"),
    description: msg("A step-by-step explanation of the pattern in the box, with examples of what it matches and misses."),
    system:
      "You explain JavaScript regular expressions to developers. Walk through the pattern part by part in a list, then give two strings it matches and two it doesn't, and point out pitfalls (catastrophic backtracking, missing anchors, Unicode).",
    prompt: () => {
      if (!pattern.trim()) throw new AiInputError(msg("Enter a pattern to explain first."));
      return `Explain this regex:\n${dataBlock("Regex", `/${pattern}/${flags}`, SAMPLE_LIMIT)}`;
    },
    maxOutput: 2000,
  });
}
