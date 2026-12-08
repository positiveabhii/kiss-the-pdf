import { describe, expect, it } from "vitest";
import { runWithReply } from "@/features/tools/ai-kit/test-utils";
import { branchAction, commitAction, cronAction, dangerFor, gitHowToAction, gitignoreAction } from "./git-ai";
import type { BranchOptions } from "./branch-core";

const noop = () => {};

describe("cron action", () => {
  it("sends the schedule, current expression and zone, and validates the reply", async () => {
    const { value, body } = await runWithReply(cronAction({ current: "0 9 * * 1-5", timeZone: "Asia/Kolkata" }, noop), JSON.stringify({ expression: "30 9,17 * * 1-5", explanation: "Weekdays" }), "weekdays 9:30 and 17:30");
    const user = body.messages[1].content;
    expect(user).toContain("weekdays 9:30 and 17:30");
    expect(user).toContain("0 9 * * 1-5");
    expect(user).toContain("Asia/Kolkata");
    expect(value.expression).toBe("30 9,17 * * 1-5");
    expect(value.description.toLowerCase()).toContain("monday through friday");
  });
  it("rejects an expression the cron parser refuses", async () => {
    await expect(runWithReply(cronAction({ current: "", timeZone: "UTC" }, noop), JSON.stringify({ expression: "61 25 * * *" }), "x")).rejects.toMatchObject({ kind: "format" });
  });
  it("rejects a malformed reply", async () => {
    await expect(runWithReply(cronAction({ current: "", timeZone: "UTC" }, noop), "every day at nine", "x")).rejects.toMatchObject({ kind: "format" });
  });
});

describe("gitignore action", () => {
  it("lists available templates and keeps only known ids", async () => {
    const { value, body } = await runWithReply(gitignoreAction(noop), JSON.stringify({ templates: ["nextjs", "node", "Prisma", "vscode"], custom: ["/prisma/dev.db", "  "] }), "next + prisma");
    expect(body.messages[1].content).toContain("nextjs: ");
    expect(value.templates).toEqual(["nextjs", "node", "vscode"]);
    expect(value.unknown).toEqual(["prisma"]);
    expect(value.custom).toEqual(["/prisma/dev.db"]);
  });
  it("rejects a reply with nothing usable", async () => {
    await expect(runWithReply(gitignoreAction(noop), JSON.stringify({ templates: ["cobol"] }), "x")).rejects.toMatchObject({ kind: "format" });
  });
});

describe("git how-to action", () => {
  it("adds warnings to destructive commands the model didn't flag", async () => {
    const { value } = await runWithReply(
      gitHowToAction(),
      JSON.stringify({ steps: [{ cmd: "git branch rescue", desc: "Save" }, { cmd: "$ git reset --hard HEAD~3", desc: "Move main back" }] }),
      "move commits"
    );
    expect(value.steps[0].danger).toBeUndefined();
    expect(value.steps[1].cmd).toBe("git reset --hard HEAD~3");
    expect(value.steps[1].danger).toBeTruthy();
  });
  it("prefers the cheat sheet's own warning", () => {
    expect(dangerFor("git push --force", "")).toMatch(/remote|overwrite/i);
  });
  it("rejects an empty answer", async () => {
    await expect(runWithReply(gitHowToAction(), JSON.stringify({ steps: [] }), "x")).rejects.toMatchObject({ kind: "format" });
  });
});

describe("commit action", () => {
  it("sends the diff and normalises the message", async () => {
    const diff = "diff --git a/login.ts b/login.ts\n- if (email.includes('+')) throw";
    const { value, body } = await runWithReply(
      commitAction(noop),
      JSON.stringify({ type: "Fix", scope: "Auth Form", subject: "fix(auth): Allow plus signs in email.", body: "Emails with + crashed.", breaking: false }),
      diff
    );
    expect(body.messages[1].content).toContain("email.includes('+')");
    expect(value).toMatchObject({ type: "fix", scope: "auth-form", subject: "allow plus signs in email", breaking: false, breakingNote: "" });
  });
  it("maps an unknown type to chore and rejects an empty subject", async () => {
    const { value } = await runWithReply(commitAction(noop), JSON.stringify({ type: "update", subject: "bump deps" }), "x");
    expect(value.type).toBe("chore");
    await expect(runWithReply(commitAction(noop), JSON.stringify({ type: "feat", subject: " " }), "x")).rejects.toMatchObject({ kind: "format" });
  });
});

describe("branch action", () => {
  const options: BranchOptions = { prefix: "feature", ticket: "", title: "", user: "", separator: "-", prefixSeparator: "/", lowercase: true, maxLength: 60, stopWords: false };
  it("builds a valid branch with the current options", async () => {
    const { value } = await runWithReply(branchAction(options, noop), JSON.stringify({ prefix: "bugfix", ticket: "PAY-318", title: "Wrong currency symbol at checkout" }), "PAY-318 currency bug");
    expect(value.name).toBe("bugfix/pay-318-wrong-currency-symbol-at-checkout");
  });
  it("rejects a reply without a title", async () => {
    await expect(runWithReply(branchAction(options, noop), JSON.stringify({ prefix: "feature" }), "x")).rejects.toMatchObject({ kind: "format" });
  });
});
