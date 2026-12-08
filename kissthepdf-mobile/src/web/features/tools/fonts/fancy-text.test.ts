// Copied from kissthepdf-web/src/features/tools/fonts/fancy-text.test.ts by scripts/sync-from-web.mjs (source sha256 e80d7c159c3a).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import { FANCY_BY_ID, FANCY_PRESETS, FANCY_STYLES, unchangedLetters } from "./fancy-text";

const conv = (id: string, t: string) => FANCY_BY_ID.get(id)!.convert(t);
const cp = (s: string) => Array.from(s).map((c) => c.codePointAt(0)!.toString(16).toUpperCase());

describe("fancy text styles", () => {
  it("maps to the Mathematical Alphanumeric Symbols block", () => {
    expect(conv("bold", "Az09")).toBe("𝐀𝐳𝟎𝟗");
    expect(cp(conv("bold", "A"))).toEqual(["1D400"]);
    expect(conv("italic", "Hello")).toBe("𝐻𝑒𝑙𝑙𝑜");
    expect(conv("bold-italic", "Ab")).toBe("𝑨𝒃");
    expect(conv("sans-bold", "Hi 7")).toBe("𝗛𝗶 𝟳");
    expect(conv("monospace", "code1")).toBe("𝚌𝚘𝚍𝚎𝟷");
    expect(conv("sans", "Ab3")).toBe("𝖠𝖻𝟥");
  });

  it("fills the holes in the block from Letterlike Symbols", () => {
    expect(conv("italic", "h")).toBe("ℎ"); // U+1D455 is unassigned
    expect(conv("script", "BEFHILMRego")).toBe("ℬℰℱℋℐℒℳℛℯℊℴ");
    expect(conv("script", "A")).toBe("𝒜");
    expect(conv("fraktur", "CHIRZ")).toBe("ℭℌℑℜℨ");
    expect(conv("double-struck", "CHNPQRZ")).toBe("ℂℍℕℙℚℝℤ");
    expect(conv("double-struck", "A1")).toBe("𝔸𝟙");
    // No style may produce an unassigned code point in the reserved holes.
    const holes = [0x1d455, 0x1d49d, 0x1d4a0, 0x1d4a1, 0x1d4a3, 0x1d4a4, 0x1d4a7, 0x1d4a8, 0x1d4ad, 0x1d4ba, 0x1d4bc, 0x1d4c4, 0x1d506, 0x1d50b, 0x1d50c, 0x1d515, 0x1d51d, 0x1d53a, 0x1d53f, 0x1d545, 0x1d547, 0x1d548, 0x1d549, 0x1d551];
    const all = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    for (const s of FANCY_STYLES) for (const ch of Array.from(s.convert(all))) expect(holes, `${s.id} ${ch}`).not.toContain(ch.codePointAt(0));
  });

  it("encloses letters and digits", () => {
    expect(conv("circled", "Ab0 9")).toBe("Ⓐⓑ⓪ ⑨");
    expect(conv("squared", "ab")).toBe("🄰🄱");
    expect(conv("bubble-dark", "a1")).toBe("🅐❶");
    expect(conv("squared-dark", "Z")).toBe("🆉");
    expect(conv("parenthesized", "aZ3")).toBe("⒜⒵⑶");
  });

  it("converts small caps, superscript and subscript where Unicode has a form", () => {
    expect(conv("small-caps", "Hello World")).toBe("ʜᴇʟʟᴏ ᴡᴏʀʟᴅ");
    expect(conv("superscript", "x2+n")).toBe("ˣ²⁺ⁿ");
    expect(conv("superscript", "q")).toBe("q");
    expect(conv("subscript", "H2O")).toBe("H₂O");
    expect(conv("subscript", "ax")).toBe("ₐₓ");
    expect(conv("subscript", "CO2")).toBe("CO₂");
  });

  it("adds combining marks and widens text", () => {
    expect(conv("strikethrough", "ab")).toBe("a̶b̶");
    expect(conv("underline", "a\nb")).toBe("a̲\nb̲");
    expect(conv("wide", "Hi !")).toBe("Ｈｉ　！");
  });

  it("turns text upside down and reverses it", () => {
    expect(conv("upside-down", "hello")).toBe("ollǝɥ");
    expect(conv("upside-down", "Yes?")).toBe("¿sǝ⅄");
  });

  it("leaves non-ASCII text, emoji and empty input alone", () => {
    for (const s of FANCY_STYLES.filter((x) => !["strikethrough", "underline", "double-underline", "slash", "upside-down", "mirror-spaced"].includes(x.id))) {
      expect(s.convert(""), s.id).toBe("");
      expect(s.convert("नमस्ते 😀"), s.id).toBe(s.id === "wide" ? "नमस्ते　😀" : "नमस्ते 😀");
    }
  });

  it("reports letters without an equivalent", () => {
    expect(unchangedLetters("italic", "a1")).toEqual(["1"]);
    expect(unchangedLetters("bold", "Az9")).toEqual([]);
    expect(unchangedLetters("superscript", "q")).toEqual(["q"]);
  });

  it("has unique ids and valid presets", () => {
    expect(FANCY_STYLES.length).toBeGreaterThanOrEqual(25);
    expect(FANCY_BY_ID.size).toBe(FANCY_STYLES.length);
    for (const p of Object.values(FANCY_PRESETS)) for (const id of p.styles) expect(FANCY_BY_ID.has(id), id).toBe(true);
  });
});
