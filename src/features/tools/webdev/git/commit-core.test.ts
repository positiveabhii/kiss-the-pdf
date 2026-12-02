import { describe, expect, it } from "vitest";
import { buildMessage, gitCommand, impliedBump, lint, shellQuote, wrapText, type CommitInput } from "./commit-core";

const base: CommitInput = {
  type: "feat",
  scope: "",
  subject: "add dark mode toggle",
  body: "",
  breaking: false,
  breakingNote: "",
  issues: "",
  issueKeyword: "Closes",
  coAuthors: "",
  wrap: 72,
};

describe("buildMessage", () => {
  it("builds a plain header", () => {
    expect(buildMessage(base).full).toBe("feat: add dark mode toggle");
  });
  it("adds scope, breaking marker and footers", () => {
    const m = buildMessage({ ...base, scope: "api", breaking: true, breakingNote: "The /v1 endpoints are removed.", issues: "123, #45", coAuthors: "Ana Lima <ana@example.com>" });
    expect(m.full).toBe("feat(api)!: add dark mode toggle\n\nBREAKING CHANGE: The /v1 endpoints are removed.\nCloses #123\nCloses #45\nCo-authored-by: Ana Lima <ana@example.com>");
  });
  it("uses one Refs footer", () => {
    expect(buildMessage({ ...base, issues: "PROJ-12 PROJ-13", issueKeyword: "Refs" }).footer).toBe("Refs: PROJ-12, PROJ-13");
  });
});

describe("wrapText", () => {
  it("wraps at the width and keeps paragraphs", () => {
    const out = wrapText("one two three four five six\n\nseven", 10);
    expect(out).toBe("one two\nthree four\nfive six\n\nseven");
  });
  it("keeps long words and list items", () => {
    expect(wrapText("see https://example.com/a/very/long/path ok", 10)).toBe("see\nhttps://example.com/a/very/long/path\nok");
    expect(wrapText("- first item here\n- second", 12)).toBe("- first item\n  here\n- second");
  });
});

describe("shell quoting", () => {
  it("escapes single quotes and keeps $ and backticks literal", () => {
    expect(shellQuote("it's $HOME `x`")).toBe("'it'\\''s $HOME `x`'");
    expect(gitCommand({ header: "fix: don't crash", body: "", footer: "Closes #1" })).toBe("git commit -m 'fix: don'\\''t crash' -m 'Closes #1'");
  });
});

describe("lint", () => {
  it("flags style problems", () => {
    const msgs = lint({ ...base, subject: "Added dark mode." }).map((l) => l.message);
    expect(msgs.some((m) => m.includes("full stop"))).toBe(true);
    expect(msgs.some((m) => m.includes("lower case"))).toBe(true);
    expect(msgs.some((m) => m.includes("imperative"))).toBe(true);
  });
  it("checks header length", () => {
    expect(lint({ ...base, subject: "x".repeat(70) })[0].message).toMatch(/76 characters/);
    expect(lint({ ...base, subject: "x".repeat(100) })[0].level).toBe("error");
  });
  it("is clean for a good message", () => {
    expect(lint(base)).toEqual([]);
  });
});

describe("impliedBump", () => {
  it("follows semantic-release defaults", () => {
    expect(impliedBump({ type: "feat", breaking: false })).toBe("minor");
    expect(impliedBump({ type: "fix", breaking: false })).toBe("patch");
    expect(impliedBump({ type: "docs", breaking: true })).toBe("major");
    expect(impliedBump({ type: "chore", breaking: false })).toBe("none");
  });
});
