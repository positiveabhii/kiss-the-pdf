import { afterEach, describe, expect, it, vi } from "vitest";
import { AiInputError, buildRequest } from "../ai-kit/core";
import { runWithReply } from "../ai-kit/test-utils";
import { parseBoxText, rewriteTextAction, writeTextAction } from "./text-ai";

afterEach(() => vi.unstubAllGlobals());

describe("text box AI actions", () => {
  it("rewrites the selected box with the instruction and applies the new text", async () => {
    const set = vi.fn();
    const action = rewriteTextAction("pls sign asap thx", set);
    const { value, body } = await runWithReply(action, '{"text":"Please sign at your earliest convenience. Thank you."}', "More formal");
    expect(body.messages[1].content).toContain("More formal");
    expect(body.messages[1].content).toContain("pls sign asap thx");
    action.apply!(value);
    expect(set).toHaveBeenCalledWith("Please sign at your earliest convenience. Thank you.");
  });

  it("needs an instruction, and text to rewrite", async () => {
    await expect(buildRequest(rewriteTextAction("hello", () => {}), "")).rejects.toBeInstanceOf(AiInputError);
    await expect(buildRequest(rewriteTextAction("  ", () => {}), "shorter")).rejects.toBeInstanceOf(AiInputError);
  });

  it("writes new text and keeps line breaks", async () => {
    const { value } = await runWithReply(writeTextAction("", () => {}), '```json\n{"text":"Approved\\nA. Rao"}\n```', "approval note");
    expect(value).toBe("Approved\nA. Rao");
  });

  it("rejects malformed replies", async () => {
    await expect(runWithReply(writeTextAction("", () => {}), "Sure! Here is your text: Approved", "x")).rejects.toMatchObject({ kind: "format" });
    expect(() => parseBoxText({ text: "  " })).toThrow();
    expect(parseBoxText({ text: '"Quoted"' })).toBe("Quoted");
  });
});
