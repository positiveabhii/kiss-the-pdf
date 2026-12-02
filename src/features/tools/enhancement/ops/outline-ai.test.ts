import { afterEach, describe, expect, it, vi } from "vitest";
import { runWithReply } from "../../ai-kit/test-utils";
import { parseOutlineReply, suggestOutlineAction } from "./outline-ai";

afterEach(() => vi.unstubAllGlobals());

const pages = ["Annual Report 2026", "1 Introduction\nWe grew.", "2 Results\n2.1 Revenue\nUp 12%.", "Appendix A"];

describe("outline AI suggestions", () => {
  it("sends tagged page text and the page count", async () => {
    const action = suggestOutlineAction({ kind: "bookmarks", pageTexts: pages, pageCount: 4, apply: () => {} });
    const { body } = await runWithReply(action, '{"entries":[]}', "Chapters only");
    const user = body.messages[1].content;
    expect(user).toContain("[Page 2]\n1 Introduction");
    expect(user).toContain("The document has 4 pages.");
    expect(user).toContain("Guidance from the user: Chapters only");
  });

  it("parses entries, drops out-of-range pages and sorts by page", async () => {
    const action = suggestOutlineAction({ kind: "toc", pageTexts: pages, pageCount: 4, apply: () => {} });
    const reply = JSON.stringify({
      entries: [
        { title: "Results", page: 3, level: 0 },
        { title: "Introduction", page: 2, level: 0 },
        { title: "Revenue", page: "3", level: 1 },
        { title: "Ghost chapter", page: 12, level: 0 },
        { title: "", page: 1, level: 0 },
        { title: "Appendix A", page: 4, level: 0 },
      ],
    });
    const { value } = await runWithReply(action, reply);
    expect(value).toEqual([
      { title: "Introduction", page: 2, level: 0 },
      { title: "Results", page: 3, level: 0 },
      { title: "Revenue", page: 3, level: 1 },
      { title: "Appendix A", page: 4, level: 0 },
    ]);
  });

  it("never nests a level deeper than one below the previous entry", () => {
    expect(parseOutlineReply({ entries: [{ title: "A", page: 1, level: 2 }, { title: "B", page: 2, level: 2 }] }, 3).map((e) => e.level)).toEqual([0, 1]);
  });

  it("explains a missing text layer instead of sending", () => {
    const action = suggestOutlineAction({ kind: "bookmarks", pageTexts: ["", ""], pageCount: 2, apply: () => {} });
    expect(() => action.prompt("")).toThrow(/no text layer/);
  });

  it("rejects a malformed reply", async () => {
    const action = suggestOutlineAction({ kind: "bookmarks", pageTexts: pages, pageCount: 4, apply: () => {} });
    await expect(runWithReply(action, "Chapter 1 is on page 2")).rejects.toMatchObject({ kind: "format" });
  });
});
