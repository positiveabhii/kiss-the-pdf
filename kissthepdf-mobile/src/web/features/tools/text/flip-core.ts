// Copied from kissthepdf-web/src/features/tools/text/flip-core.ts by scripts/sync-from-web.mjs (source sha256 b393e32c7fca).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Upside-down, mirrored and backwards text, plus combining-mark line styles
 * (strikethrough, underline…). Pure functions over grapheme clusters, so
 * emoji, accented letters and flags are never split.
 */

type SegmenterLike = { segment: (s: string) => Iterable<{ segment: string }> };

/** Split into user-perceived characters (grapheme clusters). */
export function graphemes(text: string): string[] {
  const S = (Intl as unknown as { Segmenter?: new (l?: string, o?: { granularity: string }) => SegmenterLike }).Segmenter;
  if (S) return Array.from(new S(undefined, { granularity: "grapheme" }).segment(text), (s) => s.segment);
  return Array.from(text);
}

const pairs = (from: string, to: string): Record<string, string> => {
  const a = Array.from(from);
  const b = Array.from(to);
  const map: Record<string, string> = {};
  a.forEach((ch, i) => (map[ch] = b[i]));
  return map;
};

/** Characters rotated 180°. Letters without a Unicode look-alike stay as they are. */
export const UPSIDE_DOWN: Record<string, string> = {
  ...pairs("abcdefghijklmnopqrstuvwxyz", "ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz"),
  ...pairs("ABCDEFGHIJKLMNOPQRSTUVWXYZ", "∀ꓭƆꓷƎℲ⅁HIſꓘ⅂WNOԀΌꓤS⊥∩ΛMX⅄Z"),
  ...pairs("0123456789", "0ƖᘔƐㄣϛ9ㄥ86"),
  ...pairs(".,!?'\"()[]{}<>_&;‿⁅⁆∴", "˙'¡¿,„)(][}{><‾⅋؛⁀⁆⁅∵"),
};
const UPSIDE_BACK: Record<string, string> = Object.fromEntries(
  Object.entries(UPSIDE_DOWN)
    .filter(([k, v]) => k !== v && !/[A-Z]/.test(k) && !["'", ","].includes(k))
    .map(([k, v]) => [v, k])
);
// Ambiguous pairs: make the reverse mapping round-trip the common cases.
Object.assign(UPSIDE_BACK, { "'": ",", ",": "'", "„": '"', "˙": ".", ɯ: "m", W: "M", M: "W", l: "l", H: "H", I: "I", N: "N", O: "O", S: "S", X: "X", Z: "Z" });
for (const [k, v] of Object.entries(UPSIDE_DOWN)) if (/[A-Z]/.test(k) && !(v in UPSIDE_BACK)) UPSIDE_BACK[v] = k;

/** Horizontally mirrored look-alikes. */
export const MIRROR: Record<string, string> = {
  ...pairs("abcdefghijklmnopqrstuvwxyz", "ɒdɔbɘʇϱʜiįʞlmnoqpɿƨƚυvwxγz"),
  ...pairs("ABCDEFGHIJKLMNOPQRSTUVWXYZ", "AᗺƆᗡƎꟻᎮHIႱꓘ⅃MИOꟼϘЯƧTUVWXYƸ"),
  ...pairs("()[]{}<>?/\\", ")(][}{><⸮\\/"),
  ...pairs("0123456789", "0ƖςƐμटმ٢8୧"),
};

export type FlipMode = "upside-down" | "mirror" | "backwards" | "reverse-words" | "reverse-each-word" | "flip-only";

export const FLIP_MODES: { value: FlipMode; label: string; hint: string }[] = [
  { value: "upside-down", label: "Upside down", hint: "Rotated 180°: flipped and read from the end" },
  { value: "flip-only", label: "Flip letters", hint: "Upside-down letters, original order" },
  { value: "mirror", label: "Mirror", hint: "Mirrored letters, right to left" },
  { value: "backwards", label: "Backwards", hint: "Characters in reverse order" },
  { value: "reverse-words", label: "Reverse words", hint: "Word order reversed on each line" },
  { value: "reverse-each-word", label: "Reverse each word", hint: "Each word spelled backwards, order kept" },
];

export const isFlipMode = (v: string): v is FlipMode => FLIP_MODES.some((m) => m.value === v);

const mapChars = (chars: string[], table: Record<string, string>) => chars.map((c) => table[c] ?? c);

/** Apply a mode line by line (line order is kept, except for upside down, which also turns the lines over). */
export function flipText(text: string, mode: FlipMode): string {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  switch (mode) {
    case "upside-down":
      return lines
        .map((l) => mapChars(graphemes(l), UPSIDE_DOWN).reverse().join(""))
        .reverse()
        .join("\n");
    case "flip-only":
      return lines.map((l) => mapChars(graphemes(l), UPSIDE_DOWN).join("")).join("\n");
    case "mirror":
      return lines.map((l) => mapChars(graphemes(l), MIRROR).reverse().join("")).join("\n");
    case "backwards":
      return lines.map((l) => graphemes(l).reverse().join("")).join("\n");
    case "reverse-words":
      return lines.map((l) => l.split(/(\s+)/).reverse().join("")).join("\n");
    case "reverse-each-word":
      return lines.map((l) => l.split(/(\s+)/).map((w) => (/\s/.test(w) ? w : graphemes(w).reverse().join(""))).join("")).join("\n");
  }
}

/** Turn upside-down text back to normal (best effort: some letters are shared, e.g. l and I). */
export function unflip(text: string): string {
  return text
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((l) => mapChars(graphemes(l), UPSIDE_BACK).reverse().join(""))
    .reverse()
    .join("\n");
}

/** Letters the chosen table can't transform, so the UI can say so. */
export function untransformed(text: string, mode: FlipMode): string[] {
  const table = mode === "mirror" ? MIRROR : mode === "upside-down" || mode === "flip-only" ? UPSIDE_DOWN : null;
  if (!table) return [];
  const out = new Set<string>();
  for (const c of graphemes(text)) if (/\p{L}/u.test(c) && !(c in table)) out.add(c);
  return [...out];
}

// --- Combining-mark line styles -------------------------------------------------

export type LineStyle = "strike" | "short-strike" | "underline" | "double-underline" | "overline" | "slash" | "cross" | "wavy" | "dotted";

export const LINE_STYLES: { value: LineStyle; label: string; mark: string }[] = [
  { value: "strike", label: "Strikethrough", mark: "̶" },
  { value: "short-strike", label: "Short strike", mark: "̵" },
  { value: "slash", label: "Slashed", mark: "̸" },
  { value: "cross", label: "Crossed (X)", mark: "͓" },
  { value: "underline", label: "Underline", mark: "̲" },
  { value: "double-underline", label: "Double underline", mark: "̳" },
  { value: "dotted", label: "Dotted underline", mark: "̤" },
  { value: "wavy", label: "Wavy underline", mark: "̰" },
  { value: "overline", label: "Overline", mark: "̅" },
];

export const isLineStyle = (v: string): v is LineStyle => LINE_STYLES.some((s) => s.value === v);

/**
 * Add a combining mark after every character. `spaces` decides whether the
 * line continues across spaces (a continuous strike) or breaks between words.
 */
export function lineStyle(text: string, style: LineStyle, spaces = true): string {
  const mark = LINE_STYLES.find((s) => s.value === style)!.mark;
  return graphemes(text.replace(/\r\n?/g, "\n"))
    .map((g) => (g === "\n" || g === "\t" || (!spaces && /\s/.test(g)) ? g : g + mark))
    .join("");
}

/** Remove every combining line mark this tool (and similar ones) adds. */
export function removeLineStyles(text: string): string {
  return text.replace(/[̵̶̷̸⃥̤̰̲̳͓͇̅]/g, "");
}
