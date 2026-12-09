import { describe, expect, it, vi } from "vitest";
import { buildRequest } from "../ai-kit/core";
import { runWithReply } from "../ai-kit/test-utils";
import { bioAction, linkLabelsAction, youtubeDescriptionAction, youtubeTagsAction, youtubeTitlesAction } from "./profiles-ai";

const video = { title: "Vada pav at home", description: "Mumbai street food recipe. Links: https://example.com/list", tags: ["vada pav"] };
const empty = { title: "", description: "", tags: [] };

describe("YouTube AI", () => {
  it("sends the video fields and parses titles within the limit", async () => {
    const apply = vi.fn();
    const reply = JSON.stringify({ titles: ['"Vada Pav at Home in 20 Minutes"', "x".repeat(120), "Mumbai <Street> Food: Vada Pav", "Vada Pav at Home in 20 Minutes"] });
    const { value, body } = await runWithReply(youtubeTitlesAction({ video, apply }), reply, "beginner friendly");
    const user = body.messages[1].content;
    expect(user).toContain("beginner friendly");
    expect(user).toContain("Vada pav at home");
    expect(user).toContain("https://example.com/list");
    expect(value).toEqual(["Vada Pav at Home in 20 Minutes", "Mumbai Street Food: Vada Pav"]);
    youtubeTitlesAction({ video, apply }).apply!(value);
    expect(apply).toHaveBeenCalledWith("Vada Pav at Home in 20 Minutes");
  });

  it("rejects replies with no usable titles", async () => {
    await expect(runWithReply(youtubeTitlesAction({ video, apply: () => {} }), JSON.stringify({ titles: ["x".repeat(150)] }))).rejects.toMatchObject({ kind: "format" });
    await expect(runWithReply(youtubeTitlesAction({ video, apply: () => {} }), "Here are some titles")).rejects.toMatchObject({ kind: "format" });
  });

  it("needs something to work on", async () => {
    await expect(buildRequest(youtubeTitlesAction({ video: empty, apply: () => {} }), "")).rejects.toThrow("Describe the video");
    await expect(buildRequest(youtubeTagsAction({ video: empty, apply: () => {} }), "")).rejects.toThrow("Describe the video");
    const req = await buildRequest(youtubeTitlesAction({ video: empty, apply: () => {} }), "a cooking video");
    expect(req.userText).toContain("a cooking video");
  });

  it("returns a plain-text description and strips angle brackets on apply", async () => {
    const apply = vi.fn();
    const action = youtubeDescriptionAction({ video, chapters: "0:00 Intro\n1:00 Frying", apply });
    const { value, body } = await runWithReply(action, "Learn to make vada pav <fast>.\n\n0:00 Intro");
    expect(body.messages[1].content).toContain("1:00 Frying");
    expect(value).toBe("Learn to make vada pav <fast>.\n\n0:00 Intro");
    action.apply!(value);
    expect(apply).toHaveBeenCalledWith("Learn to make vada pav fast.\n\n0:00 Intro");
  });

  it("cleans and de-duplicates tags", async () => {
    const { value } = await runWithReply(youtubeTagsAction({ video, apply: () => {} }), JSON.stringify({ tags: ["#vada pav recipe", "Vada Pav Recipe", "mumbai, food", ""] }));
    expect(value).toEqual(["vada pav recipe", "mumbai food"]);
    await expect(runWithReply(youtubeTagsAction({ video, apply: () => {} }), JSON.stringify({ tags: [] }))).rejects.toMatchObject({ kind: "format" });
  });
});

describe("bio AI", () => {
  const fields = { role: "Food photographer", topics: "street food", audience: "", location: "Mumbai", proof: "", cta: "" };

  it("sends the details and limit, keeps bios that fit", async () => {
    const action = bioAction({ fields, current: "", target: { label: "Instagram bio", limit: 40 }, apply: () => {} });
    const { value, body } = await runWithReply(action, JSON.stringify({ bios: ["Food photographer in Mumbai", "A".repeat(41), "“Street food, shot in Mumbai”"] }), "witty");
    const user = body.messages[1].content;
    expect(user).toContain("Instagram bio (limit 40 characters)");
    expect(user).toContain("Role: Food photographer");
    expect(user).toContain("witty");
    expect(value).toEqual(["Food photographer in Mumbai", "Street food, shot in Mumbai"]);
  });

  it("explains when every bio is too long, and needs details", async () => {
    const action = bioAction({ fields, current: "", target: { label: "TikTok bio", limit: 10 }, apply: () => {} });
    await expect(runWithReply(action, JSON.stringify({ bios: ["Far too long for this"] }))).rejects.toThrow("over 10 characters");
    const none = { role: "", topics: "", audience: "", location: "", proof: "", cta: "" };
    await expect(buildRequest(bioAction({ fields: none, current: "", target: { label: "X bio", limit: 160 }, apply: () => {} }), "")).rejects.toThrow("Fill in");
  });
});

describe("link label AI", () => {
  const links = [
    { label: "yt", url: "https://youtube.com/@me" },
    { label: "", url: "example.com/shop" },
  ];

  it("needs one label per link", async () => {
    const apply = vi.fn();
    const action = linkLabelsAction({ links, apply });
    const { value, body } = await runWithReply(action, JSON.stringify({ labels: ["Watch my videos", "Visit the shop"] }));
    expect(body.messages[1].content).toContain("2. (no label) -> example.com/shop");
    expect(value).toEqual(["Watch my videos", "Visit the shop"]);
    action.apply!(value);
    expect(apply).toHaveBeenCalledWith(["Watch my videos", "Visit the shop"]);
    await expect(runWithReply(linkLabelsAction({ links, apply }), JSON.stringify({ labels: ["Only one"] }))).rejects.toMatchObject({ kind: "format" });
  });

  it("refuses empty rows", async () => {
    await expect(buildRequest(linkLabelsAction({ links: [], apply: () => {} }), "")).rejects.toThrow("Add at least one link");
    await expect(buildRequest(linkLabelsAction({ links: [...links, { label: "", url: "" }], apply: () => {} }), "")).rejects.toThrow("empty link rows");
  });
});
