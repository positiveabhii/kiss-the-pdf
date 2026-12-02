import { describe, expect, it, vi } from "vitest";
import { buildRequest } from "../ai-kit/core";
import { runWithReply } from "../ai-kit/test-utils";
import { explainRegexAction, writeRegexAction } from "./regex-ai";
import { explainJsonAction, fixJsonAction } from "./json-ai";
import { summarizeDiffAction } from "./diff-ai";

describe("regex AI", () => {
  it("sends the description and test text, and parses a checked pattern", async () => {
    const apply = vi.fn();
    const action = writeRegexAction({ sampleText: "Call 98765 43210 today", apply });
    const reply = JSON.stringify({ pattern: "(?:\\+91[\\s-]?)?[6-9]\\d{4}\\s?\\d{5}", flags: "g", explanation: "Optional +91, then 10 digits." });
    const { value, body } = await runWithReply(action, reply, "Indian mobile numbers");
    expect(body.messages[1].content).toContain("Indian mobile numbers");
    expect(body.messages[1].content).toContain("Call 98765 43210 today");
    expect(value).toEqual({ pattern: "(?:\\+91[\\s-]?)?[6-9]\\d{4}\\s?\\d{5}", flags: "g", explanation: "Optional +91, then 10 digits." });
    action.apply!(value);
    expect(apply).toHaveBeenCalledWith(value);
  });

  it("accepts a /literal/ and normalizes flags", async () => {
    const { value } = await runWithReply(writeRegexAction({ sampleText: "", apply: () => {} }), '```json\n{"pattern":"/#[0-9a-f]{3,6}/i","flags":"","explanation":""}\n```', "hex");
    expect(value.pattern).toBe("#[0-9a-f]{3,6}");
    expect(value.flags).toBe("i");
  });

  it("rejects a pattern that doesn't compile, and prose", async () => {
    const action = writeRegexAction({ sampleText: "", apply: () => {} });
    await expect(runWithReply(action, '{"pattern":"(abc","flags":"g"}', "x")).rejects.toMatchObject({ kind: "format" });
    await expect(runWithReply(action, "Try \\d+ maybe", "x")).rejects.toMatchObject({ kind: "format" });
  });

  it("requires a description and a pattern to explain", async () => {
    await expect(buildRequest(writeRegexAction({ sampleText: "", apply: () => {} }), "")).rejects.toThrow("Fill in “Describe the pattern” first.");
    await expect(buildRequest(explainRegexAction("", "g"), "")).rejects.toThrow("Enter a pattern");
    const { value, body } = await runWithReply(explainRegexAction("\\d{4}", "g"), "Matches four digits.");
    expect(body.messages[1].content).toContain("/\\d{4}/g");
    expect(value).toBe("Matches four digits.");
  });
});

describe("JSON AI", () => {
  it("sends the parser error and returns valid repaired JSON", async () => {
    const apply = vi.fn();
    const action = fixJsonAction({ input: "{a: 1, 'b': [1,2,],}", error: "Expected property name at line 1", apply });
    const { value, body } = await runWithReply(action, JSON.stringify({ json: '{"a":1,"b":[1,2]}', changes: "Quoted keys; removed trailing commas" }));
    expect(body.messages[1].content).toContain("{a: 1, 'b': [1,2,],}");
    expect(body.messages[1].content).toContain("Expected property name");
    expect(JSON.parse(value.json)).toEqual({ a: 1, b: [1, 2] });
    action.apply!(value);
    expect(apply).toHaveBeenCalledWith('{"a":1,"b":[1,2]}');
  });

  it("accepts an object instead of a string, rejects still-invalid JSON", async () => {
    const action = fixJsonAction({ input: "{a:1}", apply: () => {} });
    const { value } = await runWithReply(action, JSON.stringify({ json: { a: 1 }, changes: "" }));
    expect(JSON.parse(value.json)).toEqual({ a: 1 });
    await expect(runWithReply(action, JSON.stringify({ json: "{a:1}", changes: "none" }))).rejects.toMatchObject({ kind: "format" });
    await expect(runWithReply(action, "Here is your JSON")).rejects.toMatchObject({ kind: "format" });
  });

  it("needs input before sending", async () => {
    await expect(buildRequest(fixJsonAction({ input: " ", apply: () => {} }), "")).rejects.toThrow("Paste some JSON first.");
    await expect(buildRequest(explainJsonAction(""), "")).rejects.toThrow("Paste some JSON first.");
    const { body } = await runWithReply(explainJsonAction('{"id":7}'), "An object with an id.");
    expect(body.messages[1].content).toContain('{"id":7}');
  });
});

describe("diff AI", () => {
  it("sends only the unified diff with the focus", async () => {
    const action = summarizeDiffAction({ a: "version 2.3.0\nsame line", b: "version 2.4.0\nsame line", nameA: "a.txt", nameB: "b.txt" });
    const { value, body } = await runWithReply(action, "Version bumped from 2.3.0 to 2.4.0.", "versions");
    const user = body.messages[1].content;
    expect(user).toContain("Focus on: versions");
    expect(user).toContain("-version 2.3.0");
    expect(user).toContain("+version 2.4.0");
    expect(value).toBe("Version bumped from 2.3.0 to 2.4.0.");
  });

  it("refuses identical or empty texts", async () => {
    await expect(buildRequest(summarizeDiffAction({ a: "x", b: "x", nameA: "a", nameB: "b" }), "")).rejects.toThrow("identical");
    await expect(buildRequest(summarizeDiffAction({ a: "", b: "", nameA: "a", nameB: "b" }), "")).rejects.toThrow("Paste the original");
  });
});
