import { describe, expect, it } from "vitest";
import { buildRequest } from "../ai-kit/core";
import { runWithReply } from "../ai-kit/test-utils";
import { formatPlaceholder, placeholderAction, rewriteAction, summarizeAction } from "./text-ai";
import type { LoremOptions } from "./text-core";

describe("word counter AI", () => {
  it("rewrites the current text with the instruction", async () => {
    const { value, body } = await runWithReply(rewriteAction("Ths is a draft.", () => {}), JSON.stringify({ text: " This is a draft. " }), "Fix grammar");
    expect(body.messages[1].content).toContain("Instruction: Fix grammar");
    expect(body.messages[1].content).toContain("Ths is a draft.");
    expect(value).toBe("This is a draft.");
  });
  it("refuses empty text without sending", async () => {
    await expect(buildRequest(rewriteAction("  ", () => {}), "shorter")).rejects.toThrow("Type or paste some text first.");
  });
  it("rejects a malformed rewrite", async () => {
    await expect(runWithReply(rewriteAction("Hello", () => {}), "Here is your text: Hello!", "")).rejects.toMatchObject({ kind: "format" });
  });
  it("summarizes as text", async () => {
    const { value } = await runWithReply(summarizeAction("Long text about cats."), "- Cats are great.", "3 bullets");
    expect(value).toBe("- Cats are great.");
  });
});

describe("lorem ipsum AI", () => {
  const o = (unit: LoremOptions["unit"], count: number, html = false): LoremOptions => ({ unit, count, classicStart: true, html });

  it("formats paragraphs, sentences, lists and word counts", () => {
    expect(formatPlaceholder(["One.", "Two.", "Three."], o("paragraphs", 2))).toBe("One.\n\nTwo.");
    expect(formatPlaceholder(["A <b>.", "B."], o("paragraphs", 2, true))).toBe("<p>A &lt;b&gt;.</p>\n\n<p>B.</p>");
    expect(formatPlaceholder(["- Fast delivery", "2. Easy returns"], o("list", 5))).toBe("• Fast delivery\n• Easy returns");
    expect(formatPlaceholder(["Handmade cups for slow mornings, glazed"], o("words", 5))).toBe("Handmade cups for slow mornings.");
    expect(formatPlaceholder(["First one.", "Second one."], o("sentences", 2, true))).toBe("<p>First one. Second one.</p>");
  });

  it("asks for the configured amount and applies the formatted text", async () => {
    const { value, body } = await runWithReply(placeholderAction(o("list", 3), () => {}), JSON.stringify({ items: ["Free shipping", "30-day returns", "Made in India"] }), "pottery shop");
    expect(body.messages[1].content).toContain("Topic: pottery shop");
    expect(body.messages[1].content).toContain("exactly 3 short list items");
    expect(value).toBe("• Free shipping\n• 30-day returns\n• Made in India");
  });

  it("rejects replies without items", async () => {
    await expect(runWithReply(placeholderAction(o("paragraphs", 2), () => {}), JSON.stringify({ items: [] }), "x")).rejects.toMatchObject({ kind: "format" });
    await expect(runWithReply(placeholderAction(o("paragraphs", 2), () => {}), "Lorem ipsum", "x")).rejects.toMatchObject({ kind: "format" });
  });
});
