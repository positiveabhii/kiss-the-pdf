import { describe, expect, it } from "vitest";
import { runWithReply } from "@/features/tools/ai-kit/test-utils";
import { writeDocumentHtml, writePlayground, type PlaygroundCode } from "./play-ai";

describe("writePlayground", () => {
  it("sends the current code and the request, and applies html/css/js", async () => {
    let applied: PlaygroundCode | null = null;
    const action = writePlayground(() => ({ html: "<h1>Hi</h1>", css: "h1{color:red}", js: "" }), (c) => (applied = c));
    const reply = { html: "<h1>Hi</h1><button>Toggle</button>", css: "body{background:#111}", js: "document.querySelector('button')" };
    const { value, body } = await runWithReply(action, JSON.stringify(reply), "add a dark mode toggle");
    expect(body.messages[1].content).toContain("add a dark mode toggle");
    expect(body.messages[1].content).toContain("h1{color:red}");
    expect(value).toEqual(reply);
    action.apply!(value);
    expect(applied).toEqual(reply);
  });

  it("fills missing parts with empty strings and rejects empty or non-JSON replies", async () => {
    const action = writePlayground(() => ({ html: "", css: "", js: "" }), () => {});
    const { value, body } = await runWithReply(action, '{"html":"<p>x</p>"}', "a paragraph");
    expect(body.messages[1].content).toContain("The editors are empty.");
    expect(value).toEqual({ html: "<p>x</p>", css: "", js: "" });
    await expect(runWithReply(action, '{"html":"","css":"","js":""}', "x")).rejects.toMatchObject({ kind: "format" });
    await expect(runWithReply(action, "Sure! <p>x</p>", "x")).rejects.toMatchObject({ kind: "format" });
  });
});

describe("writeDocumentHtml", () => {
  it("returns a full document and replaces the HTML box", async () => {
    let applied = "";
    const action = writeDocumentHtml(() => "<p>old</p>", (h) => (applied = h));
    const doc = "<!doctype html><html><head><title>CV</title><style>body{}</style></head><body><h1>[Name]</h1></body></html>";
    const { value, body } = await runWithReply(action, JSON.stringify({ html: doc }), "a one-page CV");
    expect(body.messages[1].content).toContain("<p>old</p>");
    expect(body.messages[0].content).toContain("No <script>");
    action.apply!(value);
    expect(applied).toBe(doc);
  });

  it("rejects a reply without markup", async () => {
    const action = writeDocumentHtml(() => "", () => {});
    await expect(runWithReply(action, '{"html":"just text"}', "x")).rejects.toMatchObject({ kind: "format" });
  });
});
