import { describe, expect, it, vi } from "vitest";
import { buildRequest } from "../ai-kit/core";
import { runWithReply } from "../ai-kit/test-utils";
import { altTextAction, memeCaptionsAction, postTextAction, templateFillAction } from "./images-ai";

const img = async () => [{ mediaType: "image/jpeg" as const, data: "AAAA" }];

describe("alt text AI", () => {
  it("attaches the image, sends the context and cleans the reply", async () => {
    const action = altTextAction({ hasImage: true, image: img, platform: "Instagram" });
    const built = await buildRequest(action, "Team photo for a hiring post");
    expect(built.images).toHaveLength(1);
    const { value, body } = await runWithReply(action, JSON.stringify({ alt: "image of five people laughing around a desk", long: "An office." }), "Team photo for a hiring post");
    const user = JSON.stringify(body.messages[1].content);
    expect(user).toContain("Instagram");
    expect(user).toContain("Team photo for a hiring post");
    expect(user).toContain("data:image/jpeg;base64,AAAA");
    expect(value).toEqual({ alt: "Five people laughing around a desk", long: "An office." });
  });

  it("needs a photo and rejects bad replies", async () => {
    await expect(buildRequest(altTextAction({ hasImage: false, image: img, platform: "X" }), "")).rejects.toThrow("Add a photo first.");
    const action = altTextAction({ hasImage: true, image: img, platform: "X" });
    await expect(runWithReply(action, '{"alt":""}')).rejects.toMatchObject({ kind: "format" });
    await expect(runWithReply(action, "A dog on a beach.")).rejects.toMatchObject({ kind: "format" });
  });
});

describe("post text AI", () => {
  it("sends the request and current text, and applies the headline", async () => {
    const apply = vi.fn();
    const action = postTextAction({ headline: "Old", subtext: "", handle: "@shop", format: "Instagram portrait post 1080×1350", layout: "centered" }, apply);
    const { value, body } = await runWithReply(action, '```json\n{"headline":"30% off every plant.","subtext":"This weekend only"}\n```', "Weekend plant sale");
    expect(body.messages[0].content).toContain("1080×1350");
    expect(body.messages[1].content).toContain("Weekend plant sale");
    expect(body.messages[1].content).toContain("@shop");
    expect(value).toEqual({ headline: "30% off every plant", subtext: "This weekend only" });
    action.apply!(value);
    expect(apply).toHaveBeenCalledWith(value);
  });

  it("requires a topic and a headline", async () => {
    const action = postTextAction({ headline: "", subtext: "", handle: "", format: "X post", layout: "quote" }, () => {});
    expect(action.label).toBe("Write a quote");
    await expect(buildRequest(action, " ")).rejects.toThrow("Fill in");
    await expect(runWithReply(action, '{"subtext":"x"}', "topic")).rejects.toMatchObject({ kind: "format" });
  });
});

describe("meme captions AI", () => {
  it("parses objects and plain strings, and applies the first", async () => {
    const apply = vi.fn();
    const action = memeCaptionsAction({ mode: "meme", hasImage: false, sendImage: false, image: img, apply });
    const reply = JSON.stringify({ captions: [{ top: "Me at 9 am", bottom: "Standup at 9:01" }, "Just one line", { top: "", bottom: "" }] });
    const { value, body } = await runWithReply(action, reply, "cat at laptop; standups");
    expect(body.messages[1].content).toContain("cat at laptop");
    expect(value).toEqual([
      { top: "Me at 9 am", bottom: "Standup at 9:01" },
      { top: "Just one line", bottom: "" },
    ]);
    action.apply!(value);
    expect(apply).toHaveBeenCalledWith({ top: "Me at 9 am", bottom: "Standup at 9:01" });
  });

  it("only attaches the picture when allowed, and needs a description without one", async () => {
    const off = memeCaptionsAction({ mode: "caption", hasImage: true, sendImage: false, image: img, apply: () => {} });
    await expect(buildRequest(off, "")).rejects.toThrow("Fill in");
    expect((await buildRequest(off, "a dog")).images).toHaveLength(0);
    const on = memeCaptionsAction({ mode: "caption", hasImage: true, sendImage: true, image: img, apply: () => {} });
    const built = await buildRequest(on, "");
    expect(built.images).toHaveLength(1);
    expect(built.userText).toContain("attached picture");
  });

  it("rejects replies without captions", async () => {
    const action = memeCaptionsAction({ mode: "meme", hasImage: false, sendImage: false, image: img, apply: () => {} });
    await expect(runWithReply(action, '{"captions":[]}', "a dog")).rejects.toMatchObject({ kind: "format" });
    await expect(runWithReply(action, '{"ideas":["x"]}', "a dog")).rejects.toMatchObject({ kind: "format" });
  });
});

describe("template fill AI", () => {
  const fields = { eyebrow: true, cta: true, badge: "Offer on the badge", subLabel: "Supporting text", headLabel: "Headline", multiline: false } as const;
  const sample = { headline: "Every notebook and planner", subtext: "Ends Sunday", eyebrow: "48 hours only", cta: "Shop the sale", badge: "40%\nOFF" };
  it("sends the template, its sample text and the request, and returns every slot", async () => {
    const apply = vi.fn();
    const action = templateFillAction({ template: "Flash sale", useCase: "short sale", layout: "badge", format: "Instagram 1080x1350", fields, sample }, apply);
    const reply = { headline: "All yoga mats.", subtext: "This weekend only", eyebrow: "Weekend deal", cta: "Shop now", badge: "25%\nOFF" };
    const { value, body } = await runWithReply(action, JSON.stringify(reply), "a yoga shop");
    const all = JSON.stringify(body);
    expect(all).toContain("Flash sale");
    expect(all).toContain("Every notebook and planner");
    expect(all).toContain("a yoga shop");
    expect(value).toEqual({ ...reply, headline: "All yoga mats" });
    action.apply?.(value);
    expect(apply).toHaveBeenCalledWith(value);
  });

  it("rejects an empty headline", async () => {
    const action = templateFillAction({ template: "Flash sale", useCase: "", layout: "badge", format: "X", fields, sample }, () => undefined);
    await expect(runWithReply(action, JSON.stringify({ headline: "", subtext: "", eyebrow: "", cta: "", badge: "" }), "shop")).rejects.toMatchObject({ kind: "format" });
  });
});
