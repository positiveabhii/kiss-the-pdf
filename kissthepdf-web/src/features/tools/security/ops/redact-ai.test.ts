import { afterEach, describe, expect, it, vi } from "vitest";
import { runWithReply } from "../../ai-kit/test-utils";
import { findSensitiveAction, keepVerbatim } from "./redact-ai";

afterEach(() => vi.unstubAllGlobals());

const pages = ["Lease agreement between Asha Verma and Rao Estates.", "Tenant address: 12 MG Road, Pune 411001. Phone +91 98765 43210.", ""];

describe("redact AI pass", () => {
  it("sends tagged page text and what is already marked", async () => {
    const action = findSensitiveAction({ pageTexts: pages, already: ["+91 98765 43210"], apply: () => {} });
    const { body } = await runWithReply(action, '{"items":[]}', "names");
    const user = body.messages[1].content;
    expect(user).toContain("[Page 1]\nLease agreement between Asha Verma");
    expect(user).toContain("[Page 2]");
    expect(user).not.toContain("[Page 3]");
    expect(user).toContain("Already marked by the built-in search (skip these): +91 98765 43210");
    expect(user).toContain("What to look for: names");
  });

  it("keeps only text found verbatim on the page it names", async () => {
    const action = findSensitiveAction({ pageTexts: pages, already: [], apply: () => {} });
    const reply = JSON.stringify({
      items: [
        { page: 1, text: "Asha  Verma", reason: "name" },
        { page: 2, text: "Asha Verma", reason: "wrong page" },
        { page: 2, text: "12 MG Road, Pune 411001", reason: "address" },
        { page: 9, text: "Rao Estates", reason: "page out of range" },
        { page: 1, text: "Ravi Kumar", reason: "invented" },
        { page: 1, text: "Asha Verma", reason: "duplicate" },
      ],
    });
    const { value } = await runWithReply(action, reply);
    expect(value).toEqual([
      { page: 1, text: "Asha Verma", reason: "name" },
      { page: 2, text: "12 MG Road, Pune 411001", reason: "address" },
    ]);
  });

  it("ignores items on pages that weren't sent", () => {
    expect(keepVerbatim([{ page: 2, text: "MG Road", reason: "" }], pages, [1])).toEqual([]);
  });

  it("refuses scanned PDFs and unread text before sending", async () => {
    const scanned = findSensitiveAction({ pageTexts: ["", ""], already: [], apply: () => {} });
    expect(() => scanned.prompt("")).toThrow(/no text layer/);
    const loading = findSensitiveAction({ pageTexts: null, already: [], apply: () => {} });
    expect(() => loading.prompt("")).toThrow(/Still reading/);
  });

  it("rejects a reply that isn't JSON", async () => {
    const action = findSensitiveAction({ pageTexts: pages, already: [], apply: () => {} });
    await expect(runWithReply(action, "Asha Verma looks sensitive")).rejects.toMatchObject({ kind: "format" });
  });
});
