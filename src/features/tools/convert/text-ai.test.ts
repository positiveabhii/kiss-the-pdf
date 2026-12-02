import { afterEach, describe, expect, it, vi } from "vitest";
import { AiInputError, buildRequest, DATA_LIMIT } from "../ai-kit/core";
import { runWithReply } from "../ai-kit/test-utils";
import { cleanOcrAction, stripFences, summarizeTextAction, tidyTextAction } from "./text-ai";

afterEach(() => vi.unstubAllGlobals());

describe("PDF text AI actions", () => {
  it("sends the extracted text and returns the tidied text", async () => {
    const { value, body } = await runWithReply(tidyTextAction("Page 1\nThe quick brown\nfox jumps."), "The quick brown fox jumps.");
    expect(body.messages[1].content).toContain("The quick brown\nfox jumps.");
    expect(body.messages[0].content).toContain("remove running headers");
    expect(value).toBe("The quick brown fox jumps.");
  });

  it("tells OCR clean-up the languages and not to guess", async () => {
    const { body } = await runWithReply(cleanOcrAction("Inv0ice 2O24", ["eng", "hin"]), "Invoice 2024");
    expect(body.messages[1].content).toContain("eng, hin");
    expect(body.messages[1].content).toContain("Inv0ice 2O24");
    expect(body.messages[0].content).toContain("never guess");
  });

  it("refuses empty text and text too long to rewrite whole", async () => {
    await expect(buildRequest(tidyTextAction("   "), "")).rejects.toBeInstanceOf(AiInputError);
    await expect(buildRequest(cleanOcrAction("x".repeat(DATA_LIMIT + 1), []), "")).rejects.toThrow(/fewer pages/);
  });

  it("summarizes with an optional focus", async () => {
    const { body, value } = await runWithReply(summarizeTextAction("Rent is due on the 5th."), "- Rent due on the 5th", "deadlines");
    expect(body.messages[1].content).toContain("Focus: deadlines");
    expect(value).toBe("- Rent due on the 5th");
  });

  it("strips a code fence around plain text", () => {
    expect(stripFences("```text\nHello\nworld\n```")).toBe("Hello\nworld");
    expect(stripFences("Hello")).toBe("Hello");
  });
});
