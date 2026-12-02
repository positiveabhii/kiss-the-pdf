import { afterEach, describe, expect, it, vi } from "vitest";
import { runWithReply } from "../../ai-kit/test-utils";
import { taggedPages } from "./page-texts";
import { explainDiffAction, explainPageAction } from "./reading-ai";

afterEach(() => vi.unstubAllGlobals());

describe("PDF Reader AI", () => {
  it("sends only the current page's text", async () => {
    const [explain] = explainPageAction({ page: 3, pageCount: 9, fileName: "lease.pdf", text: "4.2 Rent is due on the 5th." });
    const { value, body } = await runWithReply(explain, "Rent must be paid by the 5th of each month.", "what is due?");
    expect(body.messages[1].content).toContain('<data label="Page 3 of 9 of \'lease.pdf\'">');
    expect(body.messages[1].content).toContain("4.2 Rent is due on the 5th.");
    expect(body.messages[1].content).toContain("Question: what is due?");
    expect(value).toBe("Rent must be paid by the 5th of each month.");
  });
  it("explains an empty page instead of sending it", () => {
    const [, summarize] = explainPageAction({ page: 2, pageCount: 2, fileName: "scan.pdf", text: "  " });
    expect(() => summarize.prompt("")).toThrow(/no selectable text/);
  });
});

describe("Compare PDF Text AI", () => {
  it("sends the report and the focus", async () => {
    const action = explainDiffAction({ report: "--- Change 1 of 1 (changed) · A p.2 → B p.2\n  In context: Rent [-₹20,000-] {+₹22,000+}", changes: 1 });
    const { body } = await runWithReply(action, "Rent went up.", "money");
    expect(body.messages[1].content).toContain("[-₹20,000-] {+₹22,000+}");
    expect(body.messages[1].content).toContain("Focus on: money");
  });
  it("has nothing to explain without changes", () => {
    expect(() => explainDiffAction({ report: "", changes: 0 }).prompt("")).toThrow(/no differences/);
  });
});

describe("taggedPages", () => {
  it("skips empty pages and stops at the budget", () => {
    expect(taggedPages(["a", "", "b", "c".repeat(100)], 30)).toEqual({ text: "[Page 1]\na\n\n[Page 3]\nb", included: [1, 3] });
    expect(taggedPages(["x".repeat(50)], 20).included).toEqual([1]);
  });
});
