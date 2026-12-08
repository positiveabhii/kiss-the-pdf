// Copied from kissthepdf-web/src/features/tools/developer/morse-core.test.ts by scripts/sync-from-web.mjs (source sha256 d7f673c76908).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import { encodeWav, looksLikeMorse, morseToText, renderPcm, schedule, textToMorse, timingUnits } from "./morse-core";

describe("Morse", () => {
  it("encodes letters, digits and punctuation", () => {
    expect(textToMorse("SOS").morse).toBe("... --- ...");
    expect(textToMorse("Hello World").morse).toBe(".... . .-.. .-.. --- / .-- --- .-. .-.. -..");
    expect(textToMorse("73?", { wordGap: "pipe" }).morse).toBe("--... ...-- ..--..");
    expect(textToMorse("a b", { symbols: "unicode" }).morse).toBe("·− / −···");
  });
  it("encodes prosigns and reports unknown characters", () => {
    expect(textToMorse("<SK>").morse).toBe("...-.-");
    const r = textToMorse("Hi ☃ #");
    expect(r.morse).toBe(".... ..");
    expect(r.unknown).toEqual(["☃", "#"]);
  });
  it("folds accents", () => {
    expect(textToMorse("Á").morse).toBe(".-");
    expect(textToMorse("é").morse).toBe("..-..");
  });
  it("decodes with any separator and symbol style", () => {
    expect(morseToText(".... . .-.. .-.. --- / .-- --- .-. .-.. -..").text).toBe("HELLO WORLD");
    expect(morseToText("····   ··").text).toBe("H I");
    expect(morseToText("−−− −·−").text).toBe("OK");
    expect(morseToText(".-.-.").text).toBe("+");
    expect(morseToText(".-.-.", true).text).toBe("<AR>");
    expect(morseToText("...---...").text).toBe("<SOS>");
  });
  it("reports unknown codes and invalid symbols", () => {
    const r = morseToText(".- .......-");
    expect(r.text).toBe("A\uFFFD");
    expect(r.unknown).toEqual([".......-"]);
    expect(() => morseToText(".- x")).toThrow(/not a Morse symbol/);
  });
  it("detects Morse input", () => {
    expect(looksLikeMorse("... --- ...")).toBe(true);
    expect(looksLikeMorse("SOS")).toBe(false);
    expect(looksLikeMorse("   ")).toBe(false);
  });
  it("PARIS timing: 50 units per word", () => {
    const t = timingUnits({ wpm: 20 });
    expect(t.dot).toBeCloseTo(0.06);
    // "PARIS " is exactly 50 dot units including the trailing word gap.
    const { total } = schedule(textToMorse("PARIS").morse, { wpm: 20 });
    expect(total + t.wordGap).toBeCloseTo(50 * t.dot);
  });
  it("Farnsworth stretches only the gaps", () => {
    const t = timingUnits({ wpm: 18, farnsworth: 5 });
    expect(t.dot).toBeCloseTo(1.2 / 18);
    expect(t.charGap).toBeGreaterThan(3 * t.dot);
    // At the effective speed, PARIS + word gap takes 60/s seconds.
    const { total } = schedule(textToMorse("PARIS").morse, { wpm: 18, farnsworth: 5 });
    expect(total + t.wordGap).toBeCloseTo(60 / 5, 5);
  });
  it("writes a valid WAV", () => {
    const { tones, total } = schedule("...", { wpm: 20 });
    const pcm = renderPcm(tones, total, { sampleRate: 8000 });
    const wav = encodeWav(pcm, 8000);
    const v = new DataView(wav.buffer);
    expect(new TextDecoder().decode(wav.slice(0, 4))).toBe("RIFF");
    expect(new TextDecoder().decode(wav.slice(8, 12))).toBe("WAVE");
    expect(v.getUint32(24, true)).toBe(8000);
    expect(v.getUint32(40, true)).toBe(pcm.length * 2);
    expect(wav.length).toBe(44 + pcm.length * 2);
    expect(Math.max(...pcm)).toBeGreaterThan(10000);
  });
});
