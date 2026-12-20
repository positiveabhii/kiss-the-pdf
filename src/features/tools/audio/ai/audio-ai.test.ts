import { describe, expect, it } from "vitest";
import { buildRequest } from "@/features/tools/ai-kit/core";
import { runWithReply } from "@/features/tools/ai-kit/test-utils";
import {
  chaptersAction,
  fillerReviewAction,
  mergeTranslation,
  translateAction,
  translatedTranscript,
  translationBatch,
  type Translation,
} from "./audio-ai";
import { findFillers, fromSegments, importTranscript, joinWords, toSrt, type Transcript, type Word } from "./transcript";

function tx(segs: [string, number, number][][]): Transcript {
  return fromSegments(
    segs.map((ws) => {
      const words: Word[] = ws.map(([text, start, end]) => ({ text, start, end }));
      return { start: words[0].start, end: words[words.length - 1].end, text: joinWords(words), words };
    }),
    { provider: "test", model: "m", approximateTimes: false }
  );
}

const T = tx([
  [["Welcome", 0, 0.5], ["to", 0.6, 0.7], ["the", 0.8, 0.9], ["show.", 1, 1.4]],
  [["Today", 65, 65.5], ["we", 65.6, 65.8], ["talk", 66, 66.4], ["budgets.", 66.5, 67]],
  [["So", 130, 130.2], ["I", 130.3, 130.4], ["went", 130.5, 130.8], ["I", 130.9, 131], ["drove", 131.1, 131.5], ["home.", 131.6, 132]],
]);

const userText = (body: { messages: { role: string; content: string }[] }) => body.messages.filter((m) => m.role === "user").map((m) => m.content).join("\n");

describe("chaptersAction", () => {
  it("sends timestamped transcript text and parses chapters", async () => {
    let applied = 0;
    const action = chaptersAction(T, (r) => (applied = r.chapters.length));
    const { value, body } = await runWithReply(
      action,
      JSON.stringify({
        title: "Budgets",
        summary: "A chat about budgets.",
        chapters: [
          { time: "1:05", title: "Budgets" },
          { time: 0, title: "Intro" },
          { time: 9999, title: "Late" },
          { time: "x", title: "Bad" },
        ],
        showNotes: "## Notes\n- budgets",
      })
    );
    const prompt = userText(body);
    expect(prompt).toContain("[1:05] Today we talk budgets.");
    expect(prompt).toContain("<data label=\"transcript\">");
    expect(value.chapters).toEqual([
      { time: 0, title: "Intro" },
      { time: 65, title: "Budgets" },
      { time: 132, title: "Late" },
    ]);
    expect(value.showNotes).toContain("## Notes");
    action.apply!(value);
    expect(applied).toBe(3);
  });

  it("needs a transcript", async () => {
    await expect(buildRequest(chaptersAction(null, () => {}), "")).rejects.toThrow("Transcribe or import a transcript first.");
  });

  it("rejects an empty reply", async () => {
    await expect(runWithReply(chaptersAction(T, () => {}), '{"chapters": []}')).rejects.toThrow(/no title, summary or chapters/);
  });

  it("has no marker apply for untimed transcripts", () => {
    expect(chaptersAction(importTranscript("plain text", "a.txt"), () => {}).apply).toBeUndefined();
  });
});

describe("translateAction", () => {
  it("sends segment ids and maps the reply back by id with the same timing", async () => {
    let stored: Translation | null = null;
    const action = translateAction(T, null, (tr) => (stored = tr));
    const { value, body } = await runWithReply(
      action,
      JSON.stringify({ segments: [{ id: 2, text: "Alors je suis rentré." }, { id: 0, text: "Bienvenue." }, { id: 1, text: "Aujourd'hui, les budgets." }] }),
      "French"
    );
    const prompt = userText(body);
    expect(prompt).toContain('{"id":1,"text":"Today we talk budgets."}');
    expect(prompt).toContain("into French");
    expect(value.done).toBe(3);
    expect(value.translation.texts).toEqual(["Bienvenue.", "Aujourd'hui, les budgets.", "Alors je suis rentré."]);
    action.apply!(value);
    expect(stored).toEqual(value.translation);
    const out = translatedTranscript(T, value.translation);
    expect(out.segments.map((s) => [s.start, s.end])).toEqual(T.segments.map((s) => [s.start, s.end]));
    expect(toSrt(out)).toContain("00:01:05,000 --> 00:01:07,000\nAujourd'hui, les budgets.");
  });

  it("rejects a reply with missing segments", async () => {
    await expect(runWithReply(translateAction(T, null, () => {}), JSON.stringify({ segments: [{ id: 0, text: "Hola." }] }), "Spanish")).rejects.toThrow(/1 of 3 segments/);
  });

  it("requires a target language", async () => {
    await expect(buildRequest(translateAction(T, null, () => {}), "")).rejects.toThrow(/Translate to/);
  });

  it("batches long transcripts and continues where it stopped", () => {
    const long = tx(Array.from({ length: 10 }, (_, i) => [["x".repeat(100), i, i + 0.5]]));
    const first = translationBatch(long, null, "Hindi", 450);
    expect(first).toEqual([0, 1, 2, 3]);
    const partial = mergeTranslation(long, null, "Hindi", new Map(first.map((i) => [i, `t${i}`])));
    expect(translationBatch(long, partial, "Hindi", 450)).toEqual([4, 5, 6, 7]);
    // Another language starts over.
    expect(translationBatch(long, partial, "Tamil", 450)).toEqual([0, 1, 2, 3]);
  });
});

describe("fillerReviewAction", () => {
  it("sends indexed words, skips already flagged ones and never pre-selects", async () => {
    const rules = findFillers(T);
    let added = 0;
    const action = fillerReviewAction(T, rules, (c) => (added = c.length));
    const { value, body } = await runWithReply(
      action,
      JSON.stringify({ flags: [{ from: 8, to: 10, reason: "false start" }, { from: 99, to: 100 }, { from: 3, to: 1 }] })
    );
    const prompt = userText(body);
    expect(prompt).toContain("0:Welcome 1:to");
    expect(prompt).toContain("8:So 9:I 10:went");
    expect(value).toHaveLength(1);
    expect(value[0]).toMatchObject({ kind: "filler", text: "So I went", wordIndexes: [8, 9, 10], selected: false, source: "ai", note: "false start" });
    expect(value[0].start).toBeGreaterThanOrEqual(T.words[7].end);
    expect(value[0].end).toBeLessThanOrEqual(T.words[11].start);
    action.apply!(value);
    expect(added).toBe(1);
  });

  it("refuses untimed transcripts", async () => {
    await expect(buildRequest(fillerReviewAction(importTranscript("a b", "a.txt"), [], () => {}), "")).rejects.toThrow(/no word times/);
  });
});
