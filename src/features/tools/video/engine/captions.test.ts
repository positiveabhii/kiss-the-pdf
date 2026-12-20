import { describe, expect, it } from "vitest";
import { breakLines, buildCues, cueTime, parseCueTime, parseSubtitles, segmentWords, shiftCues, toSrt, toVtt, transcriptText } from "./captions";

const cues = [
  { id: "1", start: 1, end: 2.5, text: "Hello there" },
  { id: "2", start: 0, end: 0.9, text: "First" },
];

describe("caption formats", () => {
  it("formats and parses cue times", () => {
    expect(cueTime(3723.25, ",")).toBe("01:02:03,250");
    expect(cueTime(0.0004, ".")).toBe("00:00:00.000");
    expect(parseCueTime("01:02:03,250")).toBeCloseTo(3723.25);
    expect(parseCueTime("02:03.5")).toBeCloseTo(123.5);
    expect(parseCueTime("nope")).toBeNull();
  });

  it("writes SRT in time order", () => {
    expect(toSrt(cues)).toBe("1\n00:00:00,000 --> 00:00:00,900\nFirst\n\n2\n00:00:01,000 --> 00:00:02,500\nHello there\n");
  });

  it("writes VTT", () => {
    expect(toVtt(cues).startsWith("WEBVTT\n\n00:00:00.000 --> 00:00:00.900\nFirst\n")).toBe(true);
  });

  it("round-trips SRT and reads VTT with tags and settings", () => {
    const back = parseSubtitles(toSrt(cues));
    expect(back.map((c) => [c.start, c.end, c.text])).toEqual([[0, 0.9, "First"], [1, 2.5, "Hello there"]]);
    const vtt = "\uFEFFWEBVTT\r\n\r\nNOTE hi\r\n\r\nintro\r\n00:01.000 --> 00:02.000 align:center\r\n<b>Bold</b> &amp; <i>more</i>\r\n\r\n00:03.000 --> 00:02.000\r\nbad\r\n";
    expect(parseSubtitles(vtt).map((c) => [c.start, c.end, c.text])).toEqual([[1, 2, "Bold & more"]]);
  });
});

describe("cue building", () => {
  it("spreads words without timings", () => {
    const w = segmentWords({ start: 0, end: 2, text: "ab cd" });
    expect(w.map((x) => x.text)).toEqual(["ab", "cd"]);
    expect(w[1].end).toBeCloseTo(2);
  });

  it("balances two lines", () => {
    expect(breakLines("the quick brown fox jumps over the lazy dog again", 30, 2)).toBe("the quick brown fox jumps\nover the lazy dog again");
    expect(breakLines("short", 30, 2)).toBe("short");
  });

  it("splits at sentence ends, pauses and length", () => {
    const words = "This is one sentence. And then another one follows here".split(" ").map((t, i) => ({ text: t, start: i * 0.4, end: i * 0.4 + 0.35 }));
    // A pause before "another".
    for (let i = 6; i < words.length; i++) {
      words[i].start += 2;
      words[i].end += 2;
    }
    const out = buildCues([{ start: 0, end: 10, text: "", words }], { maxChars: 20, lines: 2, maxDuration: 6, minDuration: 0.8 });
    expect(out.map((c) => c.text.replace(/\n/g, " "))).toEqual(["This is one sentence.", "And then", "another one follows here"]);
    for (let i = 1; i < out.length; i++) expect(out[i].start).toBeGreaterThanOrEqual(out[i - 1].end);
  });

  it("shifts and prints transcripts", () => {
    const shifted = shiftCues(cues, -0.95);
    expect(shifted).toHaveLength(1);
    expect(shifted[0].start).toBeCloseTo(0.05);
    expect(transcriptText(cues)).toBe("[0:00] First\n[0:01] Hello there");
  });
});
