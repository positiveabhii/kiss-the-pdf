import { describe, expect, it } from "vitest";
import { buildRequest } from "@/features/tools/ai-kit/core";
import { runWithReply } from "@/features/tools/ai-kit/test-utils";
import { explainCode, fixCode, reviewJs, type CodeSource } from "./format-ai";

const sql = (text: string, error: string | null = null): CodeSource => ({ lang: "sql", getText: () => text, getError: () => error, dialect: "PostgreSQL" });

describe("fixCode", () => {
  it("sends the code, dialect and formatter error, and parses the fix", async () => {
    let applied = "";
    const action = fixCode(sql("selec id form users", "Parse error at line 1"), (t) => (applied = t));
    const { value, body } = await runWithReply(action, JSON.stringify({ fixed: "SELECT id FROM users;", changes: ["selec → SELECT", "form → FROM"] }));
    const user = body.messages[1].content;
    expect(user).toContain("selec id form users");
    expect(user).toContain("Parse error at line 1");
    expect(body.messages[0].content).toContain("SQL (PostgreSQL)");
    expect(value).toEqual({ fixed: "SELECT id FROM users;", changes: ["selec → SELECT", "form → FROM"] });
    action.apply!(value);
    expect(applied).toBe("SELECT id FROM users;");
    expect(typeof action.applyLabel === "function" && action.applyLabel(value)).toBe("Replace input (2 fixes)");
  });

  it("accepts a fenced reply and a missing changes list", async () => {
    const action = fixCode({ lang: "yaml", getText: () => "a: [1, 2" }, () => {});
    const { value } = await runWithReply(action, '```json\n{"fixed":"a: [1, 2]"}\n```');
    expect(value).toEqual({ fixed: "a: [1, 2]", changes: [] });
  });

  it("rejects a reply that isn't JSON or has no code", async () => {
    const action = fixCode({ lang: "xml", getText: () => "<a><b></a>" }, () => {});
    await expect(runWithReply(action, "Here is the fixed XML: <a><b/></a>")).rejects.toMatchObject({ kind: "format" });
    await expect(runWithReply(action, '{"fixed":"  ","changes":[]}')).rejects.toMatchObject({ kind: "format" });
  });

  it("sends nothing when the input is empty", async () => {
    await expect(buildRequest(fixCode({ lang: "html", getText: () => "  " }, () => {}), "")).rejects.toThrow("Paste some HTML first");
  });
});

describe("explain and review", () => {
  it("explains with the optional question and returns text", async () => {
    const action = explainCode({ lang: "css", getText: () => ".a{color:red}" }, { label: "Explain stylesheet" });
    const { value, body } = await runWithReply(action, "It colours .a red.", "why red?");
    expect(body.messages[1].content).toContain(".a{color:red}");
    expect(body.messages[1].content).toContain("why red?");
    expect(value).toBe("It colours .a red.");
    expect(action.label).toBe("Explain stylesheet");
  });

  it("reviews JavaScript for bugs", async () => {
    const action = reviewJs({ lang: "js", getText: () => "if (a = 1) {}" });
    const { value, body } = await runWithReply(action, "Line 1 assigns instead of comparing.");
    expect(body.messages[1].content).toContain("if (a = 1) {}");
    expect(body.messages[0].content).toContain("bugs");
    expect(value).toContain("assigns");
  });
});
