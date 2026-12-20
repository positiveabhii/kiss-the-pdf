import { describe, expect, it } from "vitest";
import {
  alignPunctuation,
  chaptersToMarkers,
  estimateWords,
  findFillers,
  fromSegments,
  importTranscript,
  joinWords,
  mergeChunks,
  mergeRanges,
  parseSubtitles,
  parseTranscriptJson,
  rangesForWords,
  rippleTranscript,
  srtTime,
  toCues,
  toJson,
  toSrt,
  toTxt,
  toVtt,
  vttTime,
  wordAt,
  wrapLines,
  type Transcript,
  type Word,
} from "./transcript";

/** A transcript from [text, start, end] words, one segment per `|` in the list. */
function tx(spec: (readonly [string, number, number] | "|")[]): Transcript {
  const segs: Word[][] = [[]];
  for (const s of spec) {
    if (s === "|") segs.push([]);
    else segs[segs.length - 1].push({ text: s[0], start: s[1], end: s[2] });
  }
  return fromSegments(
    segs.filter((w) => w.length).map((words) => ({ start: words[0].start, end: words[words.length - 1].end, text: joinWords(words), words })),
    { provider: "test", model: "m", approximateTimes: false }
  );
}

describe("times and text", () => {
  it("formats SRT and VTT timestamps", () => {
    expect(srtTime(0)).toBe("00:00:00,000");
    expect(srtTime(62.5)).toBe("00:01:02,500");
    expect(vttTime(3723.0456)).toBe("01:02:03.046");
  });

  it("joins words without spaces before punctuation or between CJK characters", () => {
    expect(joinWords([{ text: "Hello" }, { text: "," }, { text: "world" }, { text: "." }])).toBe("Hello, world.");
    expect(joinWords([{ text: "你" }, { text: "好" }])).toBe("你好");
  });

  it("wraps into two balanced lines", () => {
    expect(wrapLines("short")).toEqual(["short"]);
    const lines = wrapLines("The quick brown fox jumps over the lazy dog and keeps running");
    expect(lines).toHaveLength(2);
    expect(lines.join(" ")).toBe("The quick brown fox jumps over the lazy dog and keeps running");
    expect(Math.max(...lines.map((l) => l.length))).toBeLessThanOrEqual(42);
  });

  it("finds the word at a time", () => {
    const t = tx([["a", 0, 0.5], ["b", 1, 1.5], ["c", 2, 2.5]]);
    expect(wordAt(t.words, -1)).toBe(-1);
    expect(wordAt(t.words, 1.2)).toBe(1);
    expect(wordAt(t.words, 9)).toBe(2);
  });

  it("spreads estimated words over a segment", () => {
    const w = estimateWords("aa bb", 0, 6);
    expect(w.map((x) => x.text)).toEqual(["aa", "bb"]);
    expect(w[0].start).toBe(0);
    expect(w[1].end).toBe(5);
    expect(w[1].start).toBeGreaterThan(w[0].end - 1e-9);
  });

  it("carries segment punctuation onto bare words", () => {
    const words = [
      { text: "hello", start: 0, end: 0.4 },
      { text: "world", start: 0.5, end: 0.9 },
    ];
    expect(alignPunctuation("Hello, world.", words).map((w) => w.text)).toEqual(["Hello,", "world."]);
    // Token count differs: matched by normalized form.
    expect(alignPunctuation("Hello, — world!", words).map((w) => w.text)).toEqual(["Hello,", "world!"]);
  });
});

describe("export", () => {
  const t = tx([["Hello,", 0, 0.5], ["world.", 0.6, 1.2], "|", ["Second", 2, 2.4], ["line.", 2.5, 3.25]]);

  it("writes TXT", () => {
    expect(toTxt(t)).toBe("Hello, world.\nSecond line.\n");
  });

  it("writes exact SRT", () => {
    expect(toSrt(t)).toBe("1\n00:00:00,000 --> 00:00:01,200\nHello, world.\n\n2\n00:00:02,000 --> 00:00:03,250\nSecond line.\n");
  });

  it("writes exact VTT", () => {
    expect(toVtt(t)).toBe("WEBVTT\n\n00:00:00.000 --> 00:00:01.200\nHello, world.\n\n00:00:02.000 --> 00:00:03.250\nSecond line.\n");
  });

  it("splits a long segment by words into cues of at most two 42-character lines", () => {
    const words: [string, number, number][] = [];
    const text = "one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty";
    text.split(" ").forEach((w, i) => words.push([w, i * 0.3, i * 0.3 + 0.25]));
    const long = tx(words);
    const cues = toCues(long);
    expect(cues.length).toBeGreaterThan(1);
    for (const c of cues) {
      expect(c.lines.length).toBeLessThanOrEqual(2);
      for (const l of c.lines) expect(l.length).toBeLessThanOrEqual(42);
    }
    expect(cues.map((c) => c.lines.join(" ")).join(" ")).toBe(text);
    // Times come from the words and don't overlap.
    expect(cues[0].start).toBe(0);
    for (let i = 1; i < cues.length; i++) expect(cues[i].start).toBeGreaterThanOrEqual(cues[i - 1].end);
  });

  it("splits a segment longer than 7 seconds even when the text is short", () => {
    const cues = toCues(tx([["slow", 0, 1], ["words", 5, 6], ["here", 9, 10]]));
    expect(cues.length).toBe(2);
  });

  it("round-trips through JSON", () => {
    const back = importTranscript(toJson(t), "x.json");
    expect(back.words).toEqual(t.words);
    expect(back.segments.map((s) => s.text)).toEqual(["Hello, world.", "Second line."]);
  });
});

describe("import", () => {
  it("reads SRT with estimated word times", () => {
    const t = importTranscript("1\n00:00:01,000 --> 00:00:03,000\nHello <i>there</i>\nfriend\n\n2\n00:00:04,000 --> 00:00:05,000\nBye\n", "a.srt");
    expect(t.segments.map((s) => [s.start, s.end, s.text])).toEqual([
      [1, 3, "Hello there friend"],
      [4, 5, "Bye"],
    ]);
    expect(t.approximateTimes).toBe(true);
    expect(t.words).toHaveLength(4);
  });

  it("reads VTT with cue ids and settings", () => {
    const t = parseSubtitles("WEBVTT\n\nintro\n00:01.500 --> 00:02.000 align:start\nHi\n");
    expect(t.segments).toHaveLength(1);
    expect(t.segments[0].start).toBe(1.5);
    expect(t.segments[0].end).toBe(2);
  });

  it("reads plain text as untimed", () => {
    const t = importTranscript("First line\n\nSecond", "notes.txt");
    expect(t.untimed).toBe(true);
    expect(t.segments.map((s) => s.text)).toEqual(["First line", "Second"]);
    expect(rangesForWords(t, [0])).toEqual([]);
    expect(findFillers(t)).toEqual([]);
  });

  it("reads Whisper verbose_json, giving segments their words with punctuation", () => {
    const t = parseTranscriptJson({
      language: "english",
      text: "Hi there. Bye.",
      segments: [
        { id: 0, start: 0, end: 1, text: " Hi there." },
        { id: 1, start: 1.2, end: 2, text: " Bye." },
      ],
      words: [
        { word: "Hi", start: 0, end: 0.3 },
        { word: "there", start: 0.4, end: 0.9 },
        { word: "Bye", start: 1.3, end: 1.8 },
      ],
    });
    expect(t.language).toBe("english");
    expect(t.segments[0].words.map((w) => w.text)).toEqual(["Hi", "there."]);
    expect(t.segments[1].words.map((w) => w.text)).toEqual(["Bye."]);
    expect(t.approximateTimes).toBe(false);
  });

  it("rejects files without text", () => {
    expect(() => importTranscript("   ", "x.txt")).toThrow();
    expect(() => importTranscript("{}", "x.json")).toThrow();
  });
});

describe("mergeChunks", () => {
  it("shifts each piece by its offset and keeps times increasing", () => {
    const a = tx([["one", 0, 0.5], ["two", 1, 1.5]]);
    const b = tx([["three", 0, 0.5]]);
    const m = mergeChunks([
      { offset: 600, transcript: b },
      { offset: 0, transcript: a },
    ]);
    expect(m.words.map((w) => [w.text, w.start, w.end])).toEqual([
      ["one", 0, 0.5],
      ["two", 1, 1.5],
      ["three", 600, 600.5],
    ]);
    expect(m.segments[1].start).toBe(600);
    expect(m.segments[1].words[0]).toBe(m.words[2]);
  });

  it("marks the merge approximate if any piece is", () => {
    const a = tx([["x", 0, 1]]);
    expect(mergeChunks([{ offset: 0, transcript: a }, { offset: 5, transcript: { ...a, approximateTimes: true } }]).approximateTimes).toBe(true);
  });
});

describe("findFillers", () => {
  const t = tx([
    ["So", 0, 0.3],
    ["um,", 0.4, 0.7],
    ["I", 0.8, 0.9],
    ["I", 1.0, 1.1],
    ["think", 1.2, 1.5],
    ["you", 1.6, 1.7],
    ["know", 1.8, 2.0],
    ["the", 4.0, 4.1],
    ["the", 4.2, 4.3],
    ["plan.", 4.4, 4.9],
  ]);

  it("flags fillers, repeats and long pauses with safe ranges", () => {
    const c = findFillers(t);
    expect(c.map((x) => [x.kind, x.text])).toEqual([
      ["filler", "um,"],
      ["repeat", "I"],
      ["pause", "2.0 s pause"],
      ["repeat", "the"],
    ]);
    const um = c[0];
    expect(um.start).toBeGreaterThanOrEqual(0.3);
    expect(um.end).toBeLessThanOrEqual(0.8);
    expect(um.wordIndexes).toEqual([1]);
    expect(c.every((x) => x.selected)).toBe(true);
    const pause = c[2];
    expect(pause.start).toBeCloseTo(2.15);
    expect(pause.end).toBeCloseTo(3.85);
  });

  it("matches multi-word fillers only when asked", () => {
    const c = findFillers(t, { words: ["you know"], repeats: false, pausesOverSec: 0 });
    expect(c).toHaveLength(1);
    expect(c[0].wordIndexes).toEqual([5, 6]);
    expect(c[0].text).toBe("you know");
  });

  it("flags two-word repeats", () => {
    const r = findFillers(tx([["I", 0, 0.1], ["was", 0.2, 0.3], ["I", 0.4, 0.5], ["was", 0.6, 0.7], ["late", 0.8, 1]]), { pausesOverSec: 0 });
    expect(r.map((x) => x.wordIndexes)).toEqual([[0, 1]]);
  });
});

describe("rangesForWords", () => {
  const t = tx([["a", 0, 1], ["b", 1.02, 2], ["c", 2.5, 3], ["d", 4, 5]]);

  it("merges adjacent indexes and pads without touching neighbours", () => {
    expect(rangesForWords(t, [1, 2])).toEqual([{ start: 1, end: 3.04 }]);
    expect(rangesForWords(t, [3, 0])).toEqual([
      { start: 0, end: 1.02 },
      { start: 3.96, end: 5.04 },
    ]);
    expect(rangesForWords(t, [3], { duration: 5.01 })).toEqual([{ start: 3.96, end: 5.01 }]);
  });

  it("ignores bad indexes", () => {
    expect(rangesForWords(t, [-1, 9, 1.5])).toEqual([]);
  });

  it("merges ranges", () => {
    expect(mergeRanges([{ start: 2, end: 3 }, { start: 0, end: 1 }, { start: 0.5, end: 2 }, { start: 4, end: 4 }])).toEqual([{ start: 0, end: 3 }]);
  });
});

describe("rippleTranscript", () => {
  it("drops cut words and shifts later times", () => {
    const t = tx([["Hello", 0, 0.5], ["um", 0.6, 0.9], ["world.", 1.0, 1.5], "|", ["Next", 3, 3.5]]);
    const ranges = rangesForWords(t, [1]);
    const r = rippleTranscript(t, ranges);
    const cut = ranges[0].end - ranges[0].start;
    expect(r.words.map((w) => w.text)).toEqual(["Hello", "world.", "Next"]);
    expect(r.words[1].start).toBeCloseTo(1.0 - cut);
    expect(r.words[2].start).toBeCloseTo(3 - cut);
    expect(r.segments[0].text).toBe("Hello world.");
    expect(r.segments[1].text).toBe("Next");
    expect(r.segments[1].start).toBeCloseTo(3 - cut);
  });

  it("removes a segment whose words are all cut, and keeps text when nothing in it changed", () => {
    const t = tx([["A", 0, 1], "|", ["B", 2, 3], "|", ["C", 4, 5]]);
    const r = rippleTranscript(t, [{ start: 1.5, end: 3.5 }]);
    expect(r.segments.map((s) => s.text)).toEqual(["A", "C"]);
    expect(r.words[1].start).toBe(2);
    expect(r.segments[0]).toMatchObject({ start: 0, end: 1 });
  });

  it("keeps a word that is mostly outside the cut", () => {
    const t = tx([["long", 0, 2]]);
    expect(rippleTranscript(t, [{ start: 1.9, end: 2.5 }]).words).toHaveLength(1);
    expect(rippleTranscript(t, [{ start: 0.5, end: 2.5 }]).words).toHaveLength(0);
  });
});

describe("chaptersToMarkers", () => {
  it("sorts, clamps, trims and drops near-duplicates", () => {
    expect(
      chaptersToMarkers(
        [
          { time: 120, title: "  Second  part " },
          { time: -3, title: "Intro" },
          { time: 120.4, title: "Dup" },
          { time: 999, title: "Late" },
          { time: 50, title: "" },
        ],
        300
      )
    ).toEqual([
      { time: 0, label: "Intro" },
      { time: 120, label: "Second part" },
      { time: 300, label: "Late" },
    ]);
  });
});
