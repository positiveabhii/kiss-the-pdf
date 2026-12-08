import { describe, expect, it, vi } from "vitest";
import { buildRequest } from "../ai-kit/core";
import { runWithReply } from "../ai-kit/test-utils";
import {
  tidyTextAction,
  orderLinesAction,
  reconcileLines,
  extractWithAiAction,
  verifyItems,
  writeFindPatternAction,
  draftMarkdownAction,
  fillTemplateAction,
  improveMarkdownAction,
  simplifyAction,
  explainReadabilityAction,
  varyWordingAction,
  synonymsAction,
} from "./text-ai";

describe("rewrite actions", () => {
  it("send the text and instruction and apply the rewrite", async () => {
    const apply = vi.fn();
    const action = tidyTextAction("teh cat sat", apply);
    const { value, body } = await runWithReply(action, JSON.stringify({ text: "The cat sat.", notes: "Fixed spelling." }), "British spelling");
    expect(body.messages[1].content).toContain("teh cat sat");
    expect(body.messages[1].content).toContain("British spelling");
    expect(value).toEqual({ text: "The cat sat.", notes: "Fixed spelling." });
    action.apply!(value);
    expect(apply).toHaveBeenCalledWith("The cat sat.");
  });

  it("use defaults, extra context, and refuse empty input or empty replies", async () => {
    const { body } = await runWithReply(simplifyAction("Long words here.", 14.2, () => {}), JSON.stringify({ text: "Short." }));
    expect(body.messages[1].content).toContain("grade 8");
    expect(body.messages[1].content).toContain("US grade 14.2");
    await expect(buildRequest(improveMarkdownAction("  ", () => {}), "")).rejects.toThrow("Type or paste some text first.");
    await expect(runWithReply(varyWordingAction("a a", ["a"], () => {}), JSON.stringify({ text: " " }))).rejects.toMatchObject({ kind: "format" });
    await expect(runWithReply(tidyTextAction("x", () => {}), "not json")).rejects.toMatchObject({ kind: "format" });
  });

  it("fills a template's placeholders and refuses an empty document", async () => {
    const apply = vi.fn();
    const action = fillTemplateAction("# [Project name]\n\n[One sentence]", apply);
    const { value, body } = await runWithReply(action, JSON.stringify({ text: "# photosort\n\nRenames photos." }), "A CLI that renames photos");
    expect(body.messages[1].content).toContain("Fill this template for: A CLI that renames photos");
    expect(body.messages[1].content).toContain("[Project name]");
    action.apply!(value);
    expect(apply).toHaveBeenCalledWith("# photosort\n\nRenames photos.");
    await expect(buildRequest(fillTemplateAction(" ", apply), "x")).rejects.toThrow("Pick a template");
  });

  it("drafts markdown even with an empty editor", async () => {
    const { value, body } = await runWithReply(draftMarkdownAction("", () => {}), JSON.stringify({ text: "# Tool\n\nHi" }), "README");
    expect(body.messages[1].content).toContain("Write: README");
    expect(value.text).toBe("# Tool\n\nHi");
  });
});

describe("order lines", () => {
  it("keeps exactly the original lines", () => {
    expect(reconcileLines(["b", "a", "a", "c"], ["a", "x", "b", " a ", "a"])).toEqual({ lines: ["a", "b", "a", "c"], missing: 1, unknown: 2 });
  });
  it("parses a reply into a safe order", async () => {
    const apply = vi.fn();
    const action = orderLinesAction(["low: tidy", "high: fix bug"], apply);
    const { value, body } = await runWithReply(action, JSON.stringify({ lines: ["high: fix bug", "low: tidy"] }), "Most urgent first");
    expect(body.messages[1].content).toContain("low: tidy\nhigh: fix bug");
    expect(value.lines).toEqual(["high: fix bug", "low: tidy"]);
    action.apply!(value);
    expect(apply).toHaveBeenCalledWith(["high: fix bug", "low: tidy"]);
    await expect(buildRequest(orderLinesAction(["one"], apply), "x")).rejects.toThrow("at least two lines");
  });
});

describe("extract with AI", () => {
  it("keeps only items that are in the text", async () => {
    expect(verifyItems("Meet on 3 March  2026 or 5 May.", ["3 March 2026", "5 may", "June 1", "5 May"])).toEqual({ items: ["3 March 2026", "5 may"], dropped: 1 });
    const apply = vi.fn();
    const action = extractWithAiAction("Acme Ltd and Globex signed.", apply);
    const { value } = await runWithReply(action, JSON.stringify({ items: ["Acme Ltd", "Globex", "Initech"] }), "Company names");
    expect(value).toEqual({ items: ["Acme Ltd", "Globex"], dropped: 1 });
    action.apply!(value);
    expect(apply).toHaveBeenCalledWith(["Acme Ltd", "Globex"], "Company names");
  });
});

describe("find pattern", () => {
  it("returns a compiling pattern and strips /literal/ syntax", async () => {
    const apply = vi.fn();
    const action = writeFindPatternAction("Smith, John", apply);
    const { value, body } = await runWithReply(action, JSON.stringify({ find: "/(\\w+), (\\w+)/g", replace: "$2 $1", explanation: "Swap." }), "swap names");
    expect(body.messages[1].content).toContain("Smith, John");
    expect(value).toEqual({ find: "(\\w+), (\\w+)", replace: "$2 $1", explanation: "Swap." });
  });
  it("rejects a pattern that doesn't compile", async () => {
    await expect(runWithReply(writeFindPatternAction("", () => {}), JSON.stringify({ find: "(abc", replace: "" }), "x")).rejects.toMatchObject({ kind: "format" });
  });
});

describe("explanations", () => {
  it("send the hardest sentences and need input", async () => {
    const { body, value } = await runWithReply(explainReadabilityAction("Text here.", ["A very hard sentence."], 12), "Shorten sentences.", "Customers");
    expect(body.messages[1].content).toContain("A very hard sentence.");
    expect(body.messages[1].content).toContain("Audience: Customers");
    expect(value).toBe("Shorten sentences.");
    await expect(buildRequest(synonymsAction([], ""), "")).rejects.toThrow("nothing is repeated");
  });
});
