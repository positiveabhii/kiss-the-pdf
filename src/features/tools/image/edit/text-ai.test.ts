import { describe, expect, it } from "vitest";
import { runWithReply } from "../../ai-kit/test-utils";
import { parseTextOptions, suggestTextAction } from "./text-ai";

describe("suggest text action", () => {
  it("sends the description and current text, and parses options", async () => {
    let applied = "";
    const action = suggestTextAction("Old caption", (t) => (applied = t));
    const { value, body } = await runWithReply(action, JSON.stringify({ options: ["Golden hour", " Golden hour ", "See you\nat sunset"] }), "beach at sunset");
    expect(value).toEqual(["Golden hour", "See you\nat sunset"]);
    const user = body.messages.map((m) => m.content).join("\n");
    expect(user).toContain("beach at sunset");
    expect(user).toContain("Old caption");
    action.apply!(value);
    expect(applied).toBe("Golden hour");
  });

  it("rejects malformed or empty replies", () => {
    expect(() => parseTextOptions({ options: [] })).toThrow();
    expect(() => parseTextOptions({ nope: 1 })).toThrow();
    expect(parseTextOptions({ options: [{ text: "A" }, "B"] })).toEqual(["A", "B"]);
  });
});
