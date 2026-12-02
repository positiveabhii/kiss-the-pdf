import { afterEach, describe, expect, it, vi } from "vitest";
import { runWithReply } from "../ai-kit/test-utils";
import { aiRedactAction, groundFindings, withWords } from "./redact-ai";
import { CATEGORIES, redactText } from "./text-redact";

afterEach(() => vi.unstubAllGlobals());

const ORIGINAL = "Customer: Priya Sharma, priya@example.com, lives at 12 MG Road, Pune. Card 4111 1111 1111 1111.";

describe("Text Redactor AI pass", () => {
  it("sends the pattern-redacted text, not the original", async () => {
    const redacted = redactText(ORIGINAL, { categories: [...CATEGORIES], style: "label" }).output;
    const action = aiRedactAction(ORIGINAL, redacted, "", () => {});
    const { body } = await runWithReply(action, '{"items":[]}');
    const user = body.messages[1].content;
    expect(user).toContain("Priya Sharma");
    expect(user).not.toContain("priya@example.com");
    expect(user).not.toContain("4111 1111 1111 1111");
  });

  it("keeps only items found verbatim, splits on commas and adds them to custom words", async () => {
    const apply = vi.fn();
    const action = aiRedactAction(ORIGINAL, ORIGINAL, "Acme", apply);
    const reply = JSON.stringify({
      items: [
        { text: "Priya Sharma", kind: "name" },
        { text: "12 MG Road, Pune", kind: "address" },
        { text: "Rahul Verma", kind: "name" },
        { text: "[EMAIL]", kind: "other" },
        { text: "acme", kind: "organisation" },
      ],
    });
    const { value } = await runWithReply(action, reply);
    expect(value.map((f) => f.text)).toEqual(["Priya Sharma", "12 MG Road", "Pune"]);
    action.apply!(value);
    expect(apply).toHaveBeenCalledWith("Acme, Priya Sharma, 12 MG Road, Pune");
  });

  it("rejects malformed replies", async () => {
    await expect(runWithReply(aiRedactAction(ORIGINAL, ORIGINAL, "", () => {}), "Priya Sharma is a name")).rejects.toMatchObject({ kind: "format" });
    expect(() => groundFindings({ nope: [] }, ORIGINAL, "")).toThrow();
    expect(withWords("", [])).toBe("");
  });
});
