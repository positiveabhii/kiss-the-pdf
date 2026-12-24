import { msg } from "@/i18n/msg";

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
  { id: "bold", name: msg("Bold (serif)"), group: msg("Bold & italic"), support: "good", convert: alphabet(0x1d400, 0x1d41a, 0x1d7ce) },
  { id: "italic", name: msg("Italic (serif)"), group: msg("Bold & italic"), support: "good", convert: alphabet(0x1d434, 0x1d44e, null, { h: "ℎ" }) },
  { id: "bold-italic", name: msg("Bold italic (serif)"), group: msg("Bold & italic"), support: "good", convert: alphabet(0x1d468, 0x1d482, null) },
  {
    id: "script",
    name: msg("Script / cursive"),
    group: msg("Script & gothic"),
    support: "good",
    convert: alphabet(0x1d49c, 0x1d4b6, null, { B: "ℬ", E: "ℰ", F: "ℱ", H: "ℋ", I: "ℐ", L: "ℒ", M: "ℳ", R: "ℛ", e: "ℯ", g: "ℊ", o: "ℴ" }),
  },
  { id: "bold-script", name: msg("Bold script"), group: msg("Script & gothic"), support: "good", convert: alphabet(0x1d4d0, 0x1d4ea, null) },
  { id: "fraktur", name: msg("Gothic (fraktur)"), group: msg("Script & gothic"), support: "good", convert: alphabet(0x1d504, 0x1d51e, null, { C: "ℭ", H: "ℌ", I: "ℑ", R: "ℜ", Z: "ℨ" }) },
  { id: "bold-fraktur", name: msg("Bold gothic"), group: msg("Script & gothic"), support: "good", convert: alphabet(0x1d56c, 0x1d586, null) },
  {
    id: "double-struck",
    name: msg("Double-struck (outline)"),
    group: msg("Script & gothic"),
    support: "good",
    convert: alphabet(0x1d538, 0x1d552, 0x1d7d8, { C: "ℂ", H: "ℍ", N: "ℕ", P: "ℙ", Q: "ℚ", R: "ℝ", Z: "ℤ" }),
  },
  { id: "sans", name: msg("Sans serif"), group: msg("Sans & mono"), support: "good", convert: alphabet(0x1d5a0, 0x1d5ba, 0x1d7e2) },
  { id: "sans-bold", name: msg("Sans bold"), group: msg("Sans & mono"), support: "good", convert: alphabet(0x1d5d4, 0x1d5ee, 0x1d7ec) },
  { id: "sans-italic", name: msg("Sans italic"), group: msg("Sans & mono"), support: "good", convert: alphabet(0x1d608, 0x1d622, null) },
  { id: "sans-bold-italic", name: msg("Sans bold italic"), group: msg("Sans & mono"), support: "good", convert: alphabet(0x1d63c, 0x1d656, null) },
  { id: "monospace", name: msg("Monospace (typewriter)"), group: msg("Sans & mono"), support: "good", convert: alphabet(0x1d670, 0x1d68a, 0x1d7f6) },
  {
    id: "circled",
    name: msg("Bubble (circled)"),
    group: msg("Enclosed"),
    support: "good",
    convert: (t) => alphabet(0x24b6, 0x24d0, null)(t).replace(/[0-9]/g, (d) => CIRCLED_DIGITS[Number(d)]),
  },
  {
    id: "bubble-dark",
    name: msg("Bubble (filled)"),
    group: msg("Enclosed"),
    support: "patchy",
    convert: (t) => upperOnly(0x1f150)(t).replace(/[0-9]/g, (d) => NEG_CIRCLED_DIGITS[Number(d)]),
  },
  { id: "squared", name: msg("Squared"), group: msg("Enclosed"), support: "patchy", convert: upperOnly(0x1f130) },
  { id: "squared-dark", name: msg("Squared (filled)"), group: msg("Enclosed"), support: "patchy", convert: upperOnly(0x1f170) },
  {
    id: "parenthesized",
    name: msg("Parenthesized"),
    group: msg("Enclosed"),
    support: "good",
    convert: (t) =>
      Array.from(t, (ch) => {
        const l = ch.toLowerCase();
        if (/[a-z]/.test(l)) return String.fromCodePoint(0x249c + l.charCodeAt(0) - a);
        if (/[1-9]/.test(ch)) return String.fromCodePoint(0x2474 + Number(ch) - 1);
        return ch;
      }).join(""),
  },
  { id: "small-caps", name: msg("Small caps"), group: msg("Small & raised"), support: "good", convert: (t) => table(SMALL_CAPS)(t.toLowerCase()) },
  { id: "superscript", name: msg("Superscript (tiny raised)"), group: msg("Small & raised"), support: "patchy", convert: table(SUPER, (ch) => SUPER[ch.toLowerCase()] ?? ch) },
  { id: "subscript", name: msg("Subscript (tiny lowered)"), group: msg("Small & raised"), support: "patchy", convert: table(SUB) },
  { id: "strikethrough", name: msg("Strikethrough"), group: msg("Lines"), support: "good", convert: combine("̶") },
  { id: "underline", name: msg("Underline"), group: msg("Lines"), support: "good", convert: combine("̲") },
  { id: "double-underline", name: msg("Double underline"), group: msg("Lines"), support: "good", convert: combine("̳") },
  { id: "slash", name: msg("Slashed"), group: msg("Lines"), support: "good", convert: combine("̸") },
  {
    id: "wide",
    name: msg("Wide (vaporwave)"),
    group: msg("Wide & flipped"),
    support: "good",
    convert: (t) =>
      Array.from(t, (ch) => {
        const c = ch.codePointAt(0)!;
        if (c === 32) return "　";
        return c >= 0x21 && c <= 0x7e ? String.fromCodePoint(c + 0xfee0) : ch;
      }).join(""),
  },
  { id: "upside-down", name: msg("Upside down"), group: msg("Wide & flipped"), support: "good", convert: (t) => Array.from(table(FLIP)(t)).reverse().join("") },
  { id: "mirror-spaced", name: msg("Spaced out"), group: msg("Wide & flipped"), support: "good", convert: (t) => Array.from(t).join(" ") },
];

export const FANCY_BY_ID = new Map(FANCY_STYLES.map((s) => [s.id, s]));

/** Presets used by the variant pages: which styles to show first. */
export const FANCY_PRESETS: Record<string, { title: string; styles: string[] }> = {
  instagram: { title: msg("Popular for Instagram bios"), styles: ["bold", "script", "bold-script", "small-caps", "sans-bold", "fraktur", "double-struck", "circled", "wide"] },
  cursive: { title: msg("Cursive and script styles"), styles: ["script", "bold-script", "italic", "bold-italic", "sans-italic"] },
  bold: { title: msg("Bold styles"), styles: ["bold", "sans-bold", "bold-italic", "sans-bold-italic", "bold-script", "bold-fraktur"] },
  italic: { title: msg("Italic styles"), styles: ["italic", "bold-italic", "sans-italic", "sans-bold-italic"] },
  small: { title: msg("Small text styles"), styles: ["small-caps", "superscript", "subscript"] },
};

/** Characters a style left unchanged (so the UI can say "some letters have no equivalent"). */
export function unchangedLetters(styleId: string, text: string): string[] {
  const s = FANCY_BY_ID.get(styleId);
  if (!s) return [];
  return [...new Set(Array.from(text).filter((ch) => /[A-Za-z0-9]/.test(ch) && s.convert(ch) === ch))];
}
