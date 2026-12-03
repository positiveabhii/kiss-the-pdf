import { describe, expect, it, vi } from "vitest";
import { buildRequest } from "../ai-kit/core";
import { runWithReply } from "../ai-kit/test-utils";
import { adaptPostAction, captionToneAction, hookCtaAction, shortenCaptionAction, suggestHashtagsAction, threadFromNotesAction, threadHookAction } from "./posts-ai";

const ig = { label: "Instagram caption", limit: 2200, visible: 125 };

describe("caption AI", () => {
  it("sends the caption, tone and limit, and parses the rewrite", async () => {
    const apply = vi.fn();
    const action = captionToneAction({ text: "New menu drops Friday. #food", target: ig, apply });
    const { value, body } = await runWithReply(action, JSON.stringify({ caption: '"Our new menu lands this Friday! #food"' }), "Playful");
    const user = body.messages[1].content;
    expect(user).toContain("Playful");
    expect(user).toContain("New menu drops Friday.");
    expect(user).toContain("2,200");
    expect(user).toContain("125");
    expect(value).toBe("Our new menu lands this Friday! #food");
    action.apply!(value);
    expect(apply).toHaveBeenCalledWith(value);
  });

  it("asks to shorten with the current length, and adds a hook", async () => {
    const { body } = await runWithReply(shortenCaptionAction({ text: "x".repeat(300), target: { label: "X post", limit: 280, weighted: true }, length: 300, apply: () => {} }), '{"caption":"short"}', "the code SAVE10");
    expect(body.messages[1].content).toContain("It is 300 characters; bring it under 280.");
    expect(body.messages[1].content).toContain("SAVE10");
    const { value } = await runWithReply(hookCtaAction({ text: "Body", target: ig, apply: () => {} }), '```json\n{"caption":"Hook\\n\\nBody\\n\\nSave this."}\n```');
    expect(value).toBe("Hook\n\nBody\n\nSave this.");
  });

  it("refuses an empty caption and rejects bad replies", async () => {
    await expect(buildRequest(captionToneAction({ text: " ", target: ig, apply: () => {} }), "Warm")).rejects.toThrow("Paste a caption first.");
    await expect(buildRequest(captionToneAction({ text: "Hi", target: ig, apply: () => {} }), "")).rejects.toThrow("Fill in “Tone” first.");
    const action = hookCtaAction({ text: "Body", target: ig, apply: () => {} });
    await expect(runWithReply(action, '{"caption":""}')).rejects.toMatchObject({ kind: "format" });
    await expect(runWithReply(action, "Sure! Here is a better caption.")).rejects.toMatchObject({ kind: "format" });
  });
});

describe("hashtag AI", () => {
  it("normalises and de-duplicates suggested tags and respects the cap in the prompt", async () => {
    const apply = vi.fn();
    const action = suggestHashtagsAction({ text: "", existing: ["Travel"], platform: "Instagram", cap: 5, apply });
    const reply = JSON.stringify({ hashtags: [{ tag: "#Goa Beaches", why: "Place" }, { tag: "goabeaches" }, "monsoon travel", { tag: "2026" }, { tag: "" }] });
    const { value, body } = await runWithReply(action, reply, "A monsoon trip to Goa");
    const user = body.messages[1].content;
    expect(user).toContain("Suggest 5 hashtags");
    expect(user).toContain("at most 5 hashtags");
    expect(user).toContain("#Travel");
    expect(user).toContain("A monsoon trip to Goa");
    expect(value).toEqual([
      { tag: "GoaBeaches", why: "Place" },
      { tag: "monsoontravel", why: "" },
    ]);
    action.apply!(value);
    expect(apply).toHaveBeenCalledWith(["GoaBeaches", "monsoontravel"]);
  });

  it("needs a description or text, and rejects a reply with no valid tags", async () => {
    const action = suggestHashtagsAction({ text: "", existing: [], platform: "TikTok", apply: () => {} });
    await expect(buildRequest(action, "")).rejects.toThrow("Describe the post");
    await expect(runWithReply(action, '{"hashtags":["123"]}', "x")).rejects.toMatchObject({ kind: "format" });
    await expect(runWithReply(action, '{"tags":[]}', "x")).rejects.toMatchObject({ kind: "format" });
  });
});

describe("thread AI", () => {
  it("sends the notes and budget, strips numbers and re-splits overlong posts", async () => {
    const apply = vi.fn();
    const action = threadFromNotesAction({ text: "My notes on hiring", platform: "X (Twitter)", limit: 280, weighted: true, reserve: 6, apply });
    const long = Array.from({ length: 12 }, (_, i) => `Point ${i + 1} is short.`).join(" ") + " " + "Another long sentence goes here. ".repeat(6);
    const { value, body } = await runWithReply(action, JSON.stringify({ posts: ["1/3 Hiring is hard.", long, "Thanks for reading (3/3)"] }), "for founders");
    expect(body.messages[1].content).toContain("at most 274 characters");
    expect(body.messages[1].content).toContain("My notes on hiring");
    expect(value[0]).toBe("Hiring is hard.");
    expect(value[value.length - 1]).toBe("Thanks for reading");
    expect(value.length).toBeGreaterThan(3);
    for (const p of value) expect(p.length).toBeLessThanOrEqual(274);
  });

  it("returns hooks within the budget and needs text", async () => {
    const apply = vi.fn();
    const action = threadHookAction({ text: "Thread body", platform: "Threads", limit: 500, weighted: false, reserve: 0, apply });
    const { value } = await runWithReply(action, JSON.stringify({ hooks: ["1. Most people get this wrong.", "x".repeat(600), "Here is what I learned."] }));
    expect(value).toEqual(["Most people get this wrong.", "Here is what I learned."]);
    action.apply!(value);
    expect(apply).toHaveBeenCalledWith("Most people get this wrong.");
    await expect(buildRequest(threadHookAction({ text: "", platform: "X", limit: 280, weighted: true, reserve: 0, apply }), "")).rejects.toThrow("Paste your thread text first.");
    await expect(runWithReply(action, '{"hooks":[]}')).rejects.toMatchObject({ kind: "format" });
  });
});

describe("post preview AI", () => {
  it("sends the platform and text and returns the adapted post", async () => {
    const { value, body } = await runWithReply(adaptPostAction({ text: "We shipped dark mode.", target: { label: "LinkedIn post", limit: 3000, visible: 210 }, apply: () => {} }), '{"text":"Dark mode is here."}', "more formal");
    expect(body.messages[1].content).toContain("LinkedIn post");
    expect(body.messages[1].content).toContain("We shipped dark mode.");
    expect(body.messages[1].content).toContain("more formal");
    expect(value).toBe("Dark mode is here.");
    await expect(buildRequest(adaptPostAction({ text: "", target: ig, apply: () => {} }), "")).rejects.toThrow("Write the post text first.");
  });
});
