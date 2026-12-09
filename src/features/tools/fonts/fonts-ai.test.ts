import { describe, expect, it } from "vitest";
import { runWithReply } from "../ai-kit/test-utils";
import { alternativesAction, librarySlug, libraryList, pairingAction, recommendFontsAction } from "./fonts-ai";

describe("font library helpers", () => {
  it("lists every family with its slug", () => {
    const list = libraryList();
    expect(list).toContain("inter | Inter | Sans serif");
    expect(list.split("\n").length).toBeGreaterThan(100);
  });
  it("maps slugs and family names, rejects unknown fonts", () => {
    expect(librarySlug("inter")).toBe("inter");
    expect(librarySlug("Playfair Display")).toBe("playfair-display");
    expect(librarySlug("Gotham")).toBeUndefined();
    expect(librarySlug(null)).toBeUndefined();
  });
});

describe("recommend fonts", () => {
  it("sends the brief and the library, keeps only library fonts", async () => {
    const reply = JSON.stringify({ fonts: [{ slug: "lora", reason: "Warm serif" }, { slug: "gotham", reason: "Paid" }, { slug: "Inter", reason: "UI" }, { slug: "lora", reason: "dup" }] });
    const { value, body } = await runWithReply(recommendFontsAction(() => {}), reply, "calm wellness app");
    expect(body.messages[1].content).toContain("calm wellness app");
    expect(body.messages[1].content).toContain("montserrat | Montserrat");
    expect(value).toEqual([
      { slug: "lora", reason: "Warm serif" },
      { slug: "inter", reason: "UI" },
    ]);
  });
  it("rejects a reply with no library font", async () => {
    await expect(runWithReply(recommendFontsAction(() => {}), JSON.stringify({ fonts: [{ slug: "helvetica" }] }), "x")).rejects.toMatchObject({ kind: "format" });
  });
  it("rejects malformed replies", async () => {
    await expect(runWithReply(recommendFontsAction(() => {}), "Try Inter, it's great", "x")).rejects.toMatchObject({ kind: "format" });
  });
});

describe("premium alternatives", () => {
  it("keeps match levels and the query", async () => {
    const reply = JSON.stringify({ fonts: [{ slug: "montserrat", match: "close", reason: "Geometric" }, { slug: "nope", match: "very-close" }, { slug: "poppins", match: "weird" }] });
    const { value, body } = await runWithReply(alternativesAction(() => {}), reply, "Proxima Nova");
    expect(body.messages[1].content).toContain("Font to match: Proxima Nova");
    expect(value.query).toBe("Proxima Nova");
    expect(value.picks).toEqual([
      { slug: "montserrat", reason: "Geometric", match: "close" },
      { slug: "poppins", reason: "", match: "similar-feel" },
    ]);
  });
});

describe("font pairing", () => {
  it("drops unknown fonts and display body faces", async () => {
    const reply = JSON.stringify({
      pairs: [
        { heading: "playfair-display", body: "lato", reason: "Classic" },
        { heading: "inter", body: "bebas-neue", reason: "Display body" },
        { heading: "gotham", body: "inter", reason: "Paid" },
      ],
    });
    const { value, body } = await runWithReply(pairingAction(() => {}, { heading: "fraunces", body: "inter" }), reply, "restaurant menu");
    expect(body.messages[1].content).toContain("Currently previewing: heading fraunces, body inter.");
    expect(value).toEqual([{ heading: "playfair-display", body: "lato", reason: "Classic" }]);
  });
  it("rejects a reply without pairs", async () => {
    await expect(runWithReply(pairingAction(() => {}), JSON.stringify({ pairs: [] }), "x")).rejects.toMatchObject({ kind: "format" });
  });
});
