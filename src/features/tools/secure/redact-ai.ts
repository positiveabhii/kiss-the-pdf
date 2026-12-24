/**
 * Optional AI pass for the Text Redactor. The built-in patterns always run
 * first; what goes to the model is the text *after* that redaction, so the
 * card numbers, keys and IDs it already masked are never sent. The model
 * points out what patterns can't find (names, street addresses, dates of
 * birth, company or project names…). Each candidate must appear verbatim in
 * the original text, or it is dropped; kept ones are added to Custom words,
 * where the person sees and can remove them.
 */

import { msg } from "@/i18n/msg";
import { AiInputError, asArray, asObject, dataBlock, defineAiAction, optString } from "../ai-kit/core";

export interface AiFinding {
  text: string;
  kind: string;
}

/** Split a candidate into custom-word-safe parts (custom words are comma-separated). */
function parts(s: string): string[] {
  return s
    .split(",")
    .map((p) => p.trim().replace(/^["'“”]+|["'“”.;:]+$/g, ""))
    .filter((p) => p.length >= 3);
}

/** Keep candidates that occur verbatim in `original`, aren't already custom words, and aren't masks. */
export function groundFindings(raw: unknown, original: string, existingWords: string): AiFinding[] {
  const have = new Set(existingWords.split(",").map((w) => w.trim().toLowerCase()).filter(Boolean));
  const lower = original.toLowerCase();
  const out: AiFinding[] = [];
  for (const item of asArray(asObject(raw, "the list of items").items, "the list of items")) {
    if (!item || typeof item !== "object") continue;
    const o = item as Record<string, unknown>;
    const kind = optString(o.kind, "other").slice(0, 40);
    for (const p of parts(optString(o.text))) {
      const key = p.toLowerCase();
      if (/^\[[A-Z_0-9]+\]$|█/.test(p) || have.has(key) || !lower.includes(key)) continue;
      have.add(key);
      out.push({ text: p, kind });
    }
  }
  return out;
}

/** The custom-words value with `found` appended. */
export function withWords(existing: string, found: AiFinding[]): string {
  const add = found.map((f) => f.text);
  return [existing.trim(), ...add].filter(Boolean).join(", ");
}

/**
 * `original` is the user's text (used only to check candidates locally);
 * `redacted` is the built-in redactor's output, which is what is sent.
 */
export function aiRedactAction(original: string, redacted: string, customWords: string, applyWords: (words: string) => void) {
  return defineAiAction({
    id: "find",
    label: msg("Find more with AI"),
    description: msg(
      "An optional second pass for what patterns miss: names, street addresses, dates of birth, company and project names. The already-redacted text (not your original) is sent to your AI provider. Each item it finds must appear exactly in your text and is added to Custom words for you to review."
    ),
    input: {
      label: msg("Anything specific to look for"),
      placeholder: msg("e.g. also customer and employee names, hospital names"),
      examples: ["Names and street addresses", "Company, client and project names", "Health information"],
    },
    system: [
      "You help redact personal and confidential information from text before it is shared.",
      "Some items are already masked as [LABEL] or [LABEL_1]; ignore those.",
      "List every remaining item that identifies a person or is confidential: personal names, street addresses, dates of birth, account or reference numbers, company, client or project names, and anything the user asks for.",
      "Copy each item exactly as it appears in the text (same spelling and case). Do not list generic words, job titles, or public organisations unless asked.",
    ].join(" "),
    prompt: (focus) => {
      if (!original.trim()) throw new AiInputError(msg("Paste some text first."));
      return `${focus ? `Also look for: ${focus}\n\n` : ""}Find the sensitive items still visible in this text.\n\n${dataBlock("Text after pattern redaction", redacted)}\n\nReturn {"items": [{"text": "<exact text>", "kind": "name | address | date of birth | number | organisation | other"}]}.`;
    },
    output: {
      schema: {
        type: "object",
        properties: { items: { type: "array", items: { type: "object", properties: { text: { type: "string" }, kind: { type: "string" } }, required: ["text"] } } },
        required: ["items"],
      },
      parse: (v) => groundFindings(v, original, customWords),
    },
    apply: (found) => applyWords(withWords(customWords, found)),
    applyLabel: (found) => (found.length ? `Add ${found.length} to Custom words` : msg("Nothing new to add")),
    maxOutput: 3000,
  });
}
