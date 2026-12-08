// Copied from kissthepdf-web/src/features/tools/text/plain-core.ts by scripts/sync-from-web.mjs (source sha256 198f0d7b86f1).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Fancy text → plain text. Undoes the Unicode "fonts" used in social bios
 * (𝐛𝐨𝐥𝐝, 𝓈𝒸𝓇𝒾𝓅𝓉, ⓑⓤⓑⓑⓛⓔ, ꜱᴍᴀʟʟ ᴄᴀᴘꜱ, ｗｉｄｅ, s̶t̶r̶i̶k̶e̶…) so the text can be
 * searched, read by screen readers and pasted into forms.
 */

import { FANCY_STYLES } from "@web/features/tools/fonts/fancy-text";
import { removeLineStyles, unflip, graphemes } from "./flip-core";

const STYLE_SKIP = new Set(["upside-down", "mirror-spaced", "strikethrough", "underline", "double-underline", "slash"]);

/** Styled character → plain ASCII, built from the same tables the Fancy Text Generator uses. */
export const REVERSE: Map<string, string> = (() => {
  const map = new Map<string, string>();
  const plain = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  for (const style of FANCY_STYLES) {
    if (STYLE_SKIP.has(style.id)) continue;
    for (const ch of plain) {
      const out = style.convert(ch);
      if (out !== ch && !map.has(out)) map.set(out, style.id === "small-caps" ? ch.toLowerCase() : ch);
    }
  }
  // Extra look-alikes seen in the wild.
  for (const [k, v] of Object.entries({ "ɢ": "g", "ʜ": "h", "ɪ": "i", "ʟ": "l", "ɴ": "n", "ʀ": "r", "ʏ": "y", "ᴀ": "a", "ꜱ": "s", "ǫ": "q", "ꜰ": "f" })) if (!map.has(k)) map.set(k, v);
  return map;
})();

export type PlainOptions = {
  /** Also apply Unicode NFKC normalisation (fullwidth, ligatures ﬁ, ½, ², ①…). */
  nfkc: boolean;
  /** Remove strikethrough / underline combining marks. */
  lines: boolean;
  /** Turn upside-down text back over. */
  upsideDown: boolean;
  /** Remove decorative symbols such as ★ ♡ ✿ ꧁ ꧂. */
  decorations: boolean;
};

export const DEFAULT_PLAIN: PlainOptions = { nfkc: true, lines: true, upsideDown: false, decorations: false };

const DECORATIONS = /[☀-➿⭐-⭕꧁꧂⸜⸝༺-༽•·∙⋆✩-❋♡-♧ღ―⇢→「-』【】࿐-࿔️]/gu;

export function toPlainText(text: string, o: PlainOptions): { output: string; changed: number } {
  let t = text;
  if (o.lines) t = removeLineStyles(t);
  if (o.upsideDown) t = unflip(t);
  let changed = 0;
  t = graphemes(t)
    .map((g) => {
      const hit = REVERSE.get(g);
      if (hit) {
        changed++;
        return hit;
      }
      if (o.nfkc) {
        const n = g.normalize("NFKC");
        if (n !== g) {
          changed++;
          return n;
        }
      }
      return g;
    })
    .join("");
  if (o.decorations) t = t.replace(DECORATIONS, "").replace(/[ \t]{2,}/g, " ").replace(/^[ \t]+|[ \t]+$/gm, "");
  return { output: t, changed };
}

/** Does the text contain styled characters at all? (Used to show a hint.) */
export function looksFancy(text: string): boolean {
  for (const g of graphemes(text)) if (REVERSE.has(g) || /[̶̸̲̳]/.test(g)) return true;
  return false;
}
