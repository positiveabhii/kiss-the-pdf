import { describe, expect, it } from "vitest";
import { runWithReply } from "../../ai-kit/test-utils";
import { chapterLine, cleanChapters, polishCaptions, suggestChapters, suggestMeta } from "./video-ai";

const cues = [
  { id: "1", start: 0, end: 4, text: "welcome to the channel" },
  { id: "2", start: 65, end: 70, text: "now lets cook" },
];

describe("video AI actions", () => {
  it("sends the transcript for titles and parses the reply", async () => {
    const { value, body } = await runWithReply(suggestMeta(() => cues), JSON.stringify({ titles: ["Cooking Basics"], description: "A short intro.", tags: ["#cooking", "food"] }), "YouTube");
    expect(body.messages.at(-1)!.content).toContain("[1:05] now lets cook");
    expect(body.messages.at(-1)!.content).toContain("Context: YouTube");
    expect(value).toEqual({ titles: ["Cooking Basics"], description: "A short intro.", tags: ["cooking", "food"] });
  });

  it("refuses without captions", async () => {
    await expect(runWithReply(suggestMeta(() => []), "{}")).rejects.toThrow(/captions first/);
  });

  it("cleans chapters", () => {
    expect(cleanChapters([{ time: 30, title: "B" }, { time: 5, title: "A" }, { time: 35, title: "C" }, { time: 999, title: "End" }], 120)).toEqual([
      { time: 0, title: "A" },
      { time: 30, title: "B" },
      { time: 120, title: "End" },
    ]);
    expect(chapterLine({ time: 3725, title: "Late" })).toBe("1:02:05 Late");
    expect(chapterLine({ time: 65, title: "Cook" })).toBe("1:05 Cook");
  });

  it("parses chapters and rejects unusable ones", async () => {
    const action = suggestChapters(() => cues, () => 120, () => {});
    const { value } = await runWithReply(action, JSON.stringify({ chapters: [{ time: 2, title: "Intro" }, { time: 65, title: "Cooking" }] }));
    expect(value).toEqual([{ time: 0, title: "Intro" }, { time: 65, title: "Cooking" }]);
    await expect(runWithReply(action, JSON.stringify({ chapters: [{ time: 2, title: "Only" }] }))).rejects.toThrow();
  });

  it("keeps caption lines matched one to one", async () => {
    const action = polishCaptions(() => cues, () => {});
    const { value, body } = await runWithReply(action, JSON.stringify({ lines: ["1. Welcome to the channel.", "Now let's cook."] }));
    expect(body.messages.at(-1)!.content).toContain("2. now lets cook");
    expect(value).toEqual(["Welcome to the channel.", "Now let's cook."]);
    await expect(runWithReply(action, JSON.stringify({ lines: ["one"] }))).rejects.toThrow();
  });
});
