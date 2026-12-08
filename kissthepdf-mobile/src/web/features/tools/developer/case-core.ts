// Copied from kissthepdf-web/src/features/tools/developer/case-core.ts by scripts/sync-from-web.mjs (source sha256 8642fd6644ca).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Case conversion engine. Programmer cases (camel, snake…) work on a word
 * list split from any input style; prose cases (Title, Sentence…) keep the
 * original spacing and punctuation.
 */

export type CaseId =
  | "camel"
  | "pascal"
  | "snake"
  | "kebab"
  | "constant"
  | "dot"
  | "path"
  | "train"
  | "lower"
  | "upper"
  | "title"
  | "sentence"
  | "alternating"
  | "inverse";

/** Splits identifiers and prose into words: "XMLHttpRequest" → XML, Http, Request. */
export function splitWords(input: string): string[] {
  const s = input
    .replace(/['’]/g, "")
    .replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, "$1 $2")
    .replace(/(\p{Lu})(\p{Lu}\p{Ll})/gu, "$1 $2");
  return s.match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
}

const cap = (w: string) => (w ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : w);
// Capitalise by code point so astral letters are handled.
const capFirst = (w: string) => {
  const first = Array.from(w)[0] ?? "";
  return first.toUpperCase() + w.slice(first.length);
};

function joinCase(words: string[], id: CaseId): string {
  const lower = words.map((w) => w.toLowerCase());
  switch (id) {
    case "camel":
      return lower.map((w, i) => (i === 0 ? w : cap(w))).join("");
    case "pascal":
      return lower.map(cap).join("");
    case "snake":
      return lower.join("_");
    case "kebab":
      return lower.join("-");
    case "constant":
      return words.map((w) => w.toUpperCase()).join("_");
    case "dot":
      return lower.join(".");
    case "path":
      return lower.join("/");
    case "train":
      return lower.map(cap).join("-");
    default:
      return words.join(" ");
  }
}

/** Articles, coordinating conjunctions and short prepositions kept lowercase in titles. */
export const SMALL_WORDS = new Set(["a", "an", "the", "and", "but", "or", "nor", "for", "so", "yet", "as", "at", "by", "en", "if", "in", "of", "off", "on", "per", "to", "up", "via", "vs", "v"]);

const hasLower = (s: string) => /\p{Ll}/u.test(s);
/** "iPhone", "NASA", "McDonald": an uppercase letter after the first one means intentional casing. */
const hasInnerUpper = (core: string) => /\p{Lu}/u.test(Array.from(core).slice(1).join(""));
const isTechnical = (core: string) => /[./@\\]|:\/\//.test(core) && /\p{L}[./@\\]\p{L}/u.test(core);

function splitCore(token: string): [string, string, string] {
  const m = token.match(/^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u);
  return m ? [m[1], m[2], m[3]] : ["", token, ""];
}

/** Title Case with small-word rules: small words stay lowercase unless first, last or after a colon. */
export function titleCase(input: string): string {
  return input
    .split("\n")
    .map((raw) => {
      const line = hasLower(raw) ? raw : raw.toLowerCase();
      const tokens = line.split(/(\s+)/);
      const wordIdx = tokens.map((t, i) => (t && !/^\s+$/.test(t) ? i : -1)).filter((i) => i >= 0);
      const first = wordIdx[0];
      const last = wordIdx[wordIdx.length - 1];
      let afterBreak = false;
      return tokens
        .map((tok, i) => {
          if (!tok || /^\s+$/.test(tok)) return tok;
          const forceCap = i === first || i === last || afterBreak;
          afterBreak = /[:.!?—]["'”’)]?$/.test(tok) || tok === "-" || tok === "–" || tok === "—";
          const compound = /\p{L}-\p{L}/u.test(tok);
          return tok
            .split(/(-)/)
            .map((part, pi) => {
              if (part === "-" || !part) return part;
              const [pre, core, post] = splitCore(part);
              if (!core) return part;
              if (hasInnerUpper(core) || isTechnical(core)) return part;
              const lower = core.toLowerCase();
              const small = SMALL_WORDS.has(lower);
              if (small && !(pi === 0 && (forceCap || compound))) return pre + lower + post;
              return pre + capFirst(lower) + post;
            })
            .join("");
        })
        .join("");
    })
    .join("\n");
}

/** Sentence case: lowercase everything except intentional casing, capitalise sentence starts and "I". */
export function sentenceCase(input: string): string {
  // A sentence typed entirely in capitals is shouting, not a run of acronyms: lowercase it all.
  const lowered = input
    .split(/(?<=[.!?\n])/)
    .map((sentence) => {
      const allCaps = !hasLower(sentence);
      return sentence.replace(/[^\s]+/g, (tok) => {
        const [pre, core, post] = splitCore(tok);
        if (!allCaps && (hasInnerUpper(core) || isTechnical(core))) return tok;
        return pre + core.toLowerCase() + post;
      });
    })
    .join("");
  return lowered
    .replace(/(^|[.!?]["'”’)]*\s+|\n\s*)(\P{L}*?)(\p{L})/gu, (_m, a: string, b: string, c: string) => a + b + c.toUpperCase())
    .replace(/(^|[^\p{L}\p{N}])i(?=$|[^\p{L}\p{N}])/gu, "$1I");
}

export function alternatingCase(input: string): string {
  let n = 0;
  return Array.from(input)
    .map((ch) => {
      if (ch.toLowerCase() === ch.toUpperCase()) return ch;
      return n++ % 2 === 0 ? ch.toLowerCase() : ch.toUpperCase();
    })
    .join("");
}

export function inverseCase(input: string): string {
  return Array.from(input)
    .map((ch) => {
      const lo = ch.toLowerCase();
      return ch === lo ? ch.toUpperCase() : lo;
    })
    .join("");
}

export const PROGRAMMER_CASES: CaseId[] = ["camel", "pascal", "snake", "kebab", "constant", "dot", "path", "train"];

/** Converts `input` to the given case. Programmer cases treat each line as one identifier when `perLine`. */
export function convertCase(input: string, id: CaseId, perLine = true): string {
  if (PROGRAMMER_CASES.includes(id)) {
    if (!perLine) return joinCase(splitWords(input), id);
    return input
      .split(/\r?\n/)
      .map((line) => joinCase(splitWords(line), id))
      .join("\n");
  }
  switch (id) {
    case "lower":
      return input.toLowerCase();
    case "upper":
      return input.toUpperCase();
    case "title":
      return titleCase(input);
    case "sentence":
      return sentenceCase(input);
    case "alternating":
      return alternatingCase(input);
    case "inverse":
      return inverseCase(input);
    default:
      return input;
  }
}

export const CASES: { id: CaseId; label: string; example: string }[] = [
  { id: "camel", label: "camelCase", example: "userAccountId" },
  { id: "pascal", label: "PascalCase", example: "UserAccountId" },
  { id: "snake", label: "snake_case", example: "user_account_id" },
  { id: "kebab", label: "kebab-case", example: "user-account-id" },
  { id: "constant", label: "CONSTANT_CASE", example: "USER_ACCOUNT_ID" },
  { id: "dot", label: "dot.case", example: "user.account.id" },
  { id: "path", label: "path/case", example: "user/account/id" },
  { id: "train", label: "Train-Case", example: "User-Account-Id" },
  { id: "title", label: "Title Case", example: "The Lord of the Rings" },
  { id: "sentence", label: "Sentence case", example: "The lord of the rings" },
  { id: "lower", label: "lowercase", example: "the lord of the rings" },
  { id: "upper", label: "UPPERCASE", example: "THE LORD OF THE RINGS" },
  { id: "alternating", label: "aLtErNaTiNg", example: "tHe LoRd" },
  { id: "inverse", label: "iNVERSE", example: "tHE lORD" },
];

export function isCaseId(v: string): v is CaseId {
  return CASES.some((c) => c.id === v);
}
