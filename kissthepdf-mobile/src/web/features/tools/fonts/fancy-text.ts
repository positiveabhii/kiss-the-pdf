// Copied from kissthepdf-web/src/features/tools/fonts/fancy-text.ts by scripts/sync-from-web.mjs (source sha256 7641335f849d).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Unicode "fonts": each style maps ASCII letters/digits to look-alike Unicode characters.
 * Characters without an equivalent are left unchanged. Pure and synchronous.
 */

export type FancyGroup = "Bold & italic" | "Script & gothic" | "Sans & mono" | "Enclosed" | "Small & raised" | "Lines" | "Wide & flipped";

export type FancyStyle = {
  id: string;
  name: string;
  group: FancyGroup;
  /** "good": shows on current phones and desktops; "patchy": older devices or some apps show boxes or emoji. */
  support: "good" | "patchy";
  convert: (text: string) => string;
};

const A = 65;
const a = 97;
const ZERO = 48;

/** Maps A–Z, a–z and 0–9 by offset into a Unicode block, with per-letter exceptions (holes in the block). */
function alphabet(upper: number | null, lower: number | null, digit: number | null, exceptions: Record<string, string> = {}) {
  return (text: string) =>
    Array.from(text, (ch) => {
      if (exceptions[ch]) return exceptions[ch];
      const c = ch.codePointAt(0)!;
      if (c >= A && c <= 90 && upper != null) return String.fromCodePoint(upper + c - A);
      if (c >= a && c <= 122 && lower != null) return String.fromCodePoint(lower + c - a);
      if (c >= ZERO && c <= 57 && digit != null) return String.fromCodePoint(digit + c - ZERO);
      return ch;
    }).join("");
}

/** Character-by-character table lookup. */
function table(map: Record<string, string>, fallback: (ch: string) => string = (ch) => ch) {
  return (text: string) => Array.from(text, (ch) => map[ch] ?? fallback(ch)).join("");
}

/** Adds a combining mark after every character except line breaks. */
function combine(mark: string) {
  return (text: string) => Array.from(text, (ch) => (ch === "\n" || ch === "\r" ? ch : ch + mark)).join("");
}

const zip = (from: string, to: string): Record<string, string> => {
  const f = Array.from(from);
  const t = Array.from(to);
  if (f.length !== t.length) throw new Error(`table length mismatch: ${f.length} vs ${t.length}`);
  return Object.fromEntries(f.map((c, i) => [c, t[i]]));
};

const LOWER = "abcdefghijklmnopqrstuvwxyz";
const UPPER = LOWER.toUpperCase();

const SMALL_CAPS = zip(LOWER, "ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ");
const SUPER = {
  ...zip(LOWER.replace("q", ""), "ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖʳˢᵗᵘᵛʷˣʸᶻ"),
  ...zip("ABDEGHIJKLMNOPRTUVW", "ᴬᴮᴰᴱᴳᴴᴵᴶᴷᴸᴹᴺᴼᴾᴿᵀᵁⱽᵂ"),
  ...zip("0123456789+-=()", "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾"),
};
const SUB = { ...zip("aehijklmnoprstuvx", "ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓ"), ...zip("0123456789+-=()", "₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎") };
const FLIP = {
  ...zip(LOWER, "ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz"),
  ...zip(UPPER, "∀ꓭƆꓷƎℲ⅁HIſꓘ˥WNOԀῸꓤS⊥∩ΛMX⅄Z"),
  ...zip("1234567890", "ƖᄅƐㄣϛ9ㄥ860"),
  ...zip(".,?!'\"()[]{}<>_&;", "˙'¿¡,„)(][}{><‾⅋؛"),
};

const upperOnly = (base: number) => (text: string) =>
  Array.from(text, (ch) => {
    const c = ch.toUpperCase().codePointAt(0)!;
    return c >= A && c <= 90 && /[a-z]/i.test(ch) ? String.fromCodePoint(base + c - A) : ch;
  }).join("");

const CIRCLED_DIGITS = ["⓪", "①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨"];
const NEG_CIRCLED_DIGITS = ["⓿", "❶", "❷", "❸", "❹", "❺", "❻", "❼", "❽", "❾"];

export const FANCY_STYLES: FancyStyle[] = [
  { id: "bold", name: "Bold (serif)", group: "Bold & italic", support: "good", convert: alphabet(0x1d400, 0x1d41a, 0x1d7ce) },
  { id: "italic", name: "Italic (serif)", group: "Bold & italic", support: "good", convert: alphabet(0x1d434, 0x1d44e, null, { h: "ℎ" }) },
  { id: "bold-italic", name: "Bold italic (serif)", group: "Bold & italic", support: "good", convert: alphabet(0x1d468, 0x1d482, null) },
  {
    id: "script",
    name: "Script / cursive",
    group: "Script & gothic",
    support: "good",
    convert: alphabet(0x1d49c, 0x1d4b6, null, { B: "ℬ", E: "ℰ", F: "ℱ", H: "ℋ", I: "ℐ", L: "ℒ", M: "ℳ", R: "ℛ", e: "ℯ", g: "ℊ", o: "ℴ" }),
  },
  { id: "bold-script", name: "Bold script", group: "Script & gothic", support: "good", convert: alphabet(0x1d4d0, 0x1d4ea, null) },
  { id: "fraktur", name: "Gothic (fraktur)", group: "Script & gothic", support: "good", convert: alphabet(0x1d504, 0x1d51e, null, { C: "ℭ", H: "ℌ", I: "ℑ", R: "ℜ", Z: "ℨ" }) },
  { id: "bold-fraktur", name: "Bold gothic", group: "Script & gothic", support: "good", convert: alphabet(0x1d56c, 0x1d586, null) },
  {
    id: "double-struck",
    name: "Double-struck (outline)",
    group: "Script & gothic",
    support: "good",
    convert: alphabet(0x1d538, 0x1d552, 0x1d7d8, { C: "ℂ", H: "ℍ", N: "ℕ", P: "ℙ", Q: "ℚ", R: "ℝ", Z: "ℤ" }),
  },
  { id: "sans", name: "Sans serif", group: "Sans & mono", support: "good", convert: alphabet(0x1d5a0, 0x1d5ba, 0x1d7e2) },
  { id: "sans-bold", name: "Sans bold", group: "Sans & mono", support: "good", convert: alphabet(0x1d5d4, 0x1d5ee, 0x1d7ec) },
  { id: "sans-italic", name: "Sans italic", group: "Sans & mono", support: "good", convert: alphabet(0x1d608, 0x1d622, null) },
  { id: "sans-bold-italic", name: "Sans bold italic", group: "Sans & mono", support: "good", convert: alphabet(0x1d63c, 0x1d656, null) },
  { id: "monospace", name: "Monospace (typewriter)", group: "Sans & mono", support: "good", convert: alphabet(0x1d670, 0x1d68a, 0x1d7f6) },
  {
    id: "circled",
    name: "Bubble (circled)",
    group: "Enclosed",
    support: "good",
    convert: (t) => alphabet(0x24b6, 0x24d0, null)(t).replace(/[0-9]/g, (d) => CIRCLED_DIGITS[Number(d)]),
  },
  {
    id: "bubble-dark",
    name: "Bubble (filled)",
    group: "Enclosed",
    support: "patchy",
    convert: (t) => upperOnly(0x1f150)(t).replace(/[0-9]/g, (d) => NEG_CIRCLED_DIGITS[Number(d)]),
  },
  { id: "squared", name: "Squared", group: "Enclosed", support: "patchy", convert: upperOnly(0x1f130) },
  { id: "squared-dark", name: "Squared (filled)", group: "Enclosed", support: "patchy", convert: upperOnly(0x1f170) },
  {
    id: "parenthesized",
    name: "Parenthesized",
    group: "Enclosed",
    support: "good",
    convert: (t) =>
      Array.from(t, (ch) => {
        const l = ch.toLowerCase();
        if (/[a-z]/.test(l)) return String.fromCodePoint(0x249c + l.charCodeAt(0) - a);
        if (/[1-9]/.test(ch)) return String.fromCodePoint(0x2474 + Number(ch) - 1);
        return ch;
      }).join(""),
  },
  { id: "small-caps", name: "Small caps", group: "Small & raised", support: "good", convert: (t) => table(SMALL_CAPS)(t.toLowerCase()) },
  { id: "superscript", name: "Superscript (tiny raised)", group: "Small & raised", support: "patchy", convert: table(SUPER, (ch) => SUPER[ch.toLowerCase()] ?? ch) },
  { id: "subscript", name: "Subscript (tiny lowered)", group: "Small & raised", support: "patchy", convert: table(SUB) },
  { id: "strikethrough", name: "Strikethrough", group: "Lines", support: "good", convert: combine("̶") },
  { id: "underline", name: "Underline", group: "Lines", support: "good", convert: combine("̲") },
  { id: "double-underline", name: "Double underline", group: "Lines", support: "good", convert: combine("̳") },
  { id: "slash", name: "Slashed", group: "Lines", support: "good", convert: combine("̸") },
  {
    id: "wide",
    name: "Wide (vaporwave)",
    group: "Wide & flipped",
    support: "good",
    convert: (t) =>
      Array.from(t, (ch) => {
        const c = ch.codePointAt(0)!;
        if (c === 32) return "　";
        return c >= 0x21 && c <= 0x7e ? String.fromCodePoint(c + 0xfee0) : ch;
      }).join(""),
  },
  { id: "upside-down", name: "Upside down", group: "Wide & flipped", support: "good", convert: (t) => Array.from(table(FLIP)(t)).reverse().join("") },
  { id: "mirror-spaced", name: "Spaced out", group: "Wide & flipped", support: "good", convert: (t) => Array.from(t).join(" ") },
];

export const FANCY_BY_ID = new Map(FANCY_STYLES.map((s) => [s.id, s]));

/** Presets used by the variant pages: which styles to show first. */
export const FANCY_PRESETS: Record<string, { title: string; styles: string[] }> = {
  instagram: { title: "Popular for Instagram bios", styles: ["bold", "script", "bold-script", "small-caps", "sans-bold", "fraktur", "double-struck", "circled", "wide"] },
  cursive: { title: "Cursive and script styles", styles: ["script", "bold-script", "italic", "bold-italic", "sans-italic"] },
  bold: { title: "Bold styles", styles: ["bold", "sans-bold", "bold-italic", "sans-bold-italic", "bold-script", "bold-fraktur"] },
  italic: { title: "Italic styles", styles: ["italic", "bold-italic", "sans-italic", "sans-bold-italic"] },
  small: { title: "Small text styles", styles: ["small-caps", "superscript", "subscript"] },
};

/** Characters a style left unchanged (so the UI can say "some letters have no equivalent"). */
export function unchangedLetters(styleId: string, text: string): string[] {
  const s = FANCY_BY_ID.get(styleId);
  if (!s) return [];
  return [...new Set(Array.from(text).filter((ch) => /[A-Za-z0-9]/.test(ch) && s.convert(ch) === ch))];
}
