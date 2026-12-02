import { describe, expect, it } from "vitest";
import { runWithReply } from "@/features/tools/ai-kit/test-utils";
import { buildRequestAction, emptyForm, toForm, utmNamesAction, writeCurlAction } from "./http-ai";

const noop = () => {};

describe("cURL action", () => {
  it("sends the description and returns a parseable command", async () => {
    const { value, body } = await runWithReply(
      writeCurlAction(noop),
      JSON.stringify({ command: "$ curl -X POST 'https://api.example.com/v1/orders' -H 'Authorization: Bearer YOUR_API_TOKEN' --data-raw '{\"a\":1}'", notes: "Assumed JSON." }),
      "post an order"
    );
    expect(body.messages[1].content).toContain("post an order");
    expect(value.command.startsWith("curl -X POST")).toBe(true);
  });
  it("rejects something that isn't a cURL command", async () => {
    await expect(runWithReply(writeCurlAction(noop), JSON.stringify({ command: "fetch('https://x')" }), "x")).rejects.toMatchObject({ kind: "format" });
  });
  it("rejects prose", async () => {
    await expect(runWithReply(writeCurlAction(noop), "Sure! Here is how you do it.", "x")).rejects.toMatchObject({ kind: "format" });
  });
});

describe("request action", () => {
  it("parses a structured request and fills the form", async () => {
    const reply = {
      method: "post",
      url: "https://api.stripe.com/v1/customers",
      headers: [{ key: "Idempotency-Key", value: "abc" }],
      auth: "bearer",
      token: "YOUR_API_TOKEN",
      bodyMode: "form",
      form: [{ key: "email", value: "a@b.co" }, { name: "name", value: "Ann" }],
    };
    const { value, body } = await runWithReply(buildRequestAction(noop), JSON.stringify(reply), "create a stripe customer");
    expect(body.messages[1].content).toContain("create a stripe customer");
    expect(value.method).toBe("POST");
    const form = toForm(value, { ...emptyForm(), password: "keep-me" });
    expect(form.form.map((r) => r.key)).toEqual(["email", "name"]);
    expect(form.authMode).toBe("bearer");
    expect(form.password).toBe("keep-me");
  });
  it("rejects an invalid URL and invalid JSON body", async () => {
    await expect(runWithReply(buildRequestAction(noop), JSON.stringify({ method: "GET", url: "https://exa mple.com/ x" }), "x")).rejects.toMatchObject({ kind: "format" });
    await expect(runWithReply(buildRequestAction(noop), JSON.stringify({ method: "POST", url: "https://a.com", bodyMode: "json", json: "{oops" }), "x")).rejects.toMatchObject({
      kind: "format",
    });
  });
});

describe("UTM action", () => {
  it("includes the URL and fields and normalises the names", async () => {
    const action = utmNamesAction({ url: "https://shop.example/diwali", fields: { source: "", medium: "", campaign: "", term: "", content: "", id: "" } }, noop);
    const { value, body } = await runWithReply(action, JSON.stringify({ source: "Newsletter", medium: "email", campaign: "Diwali Sale 2026", content: "hero banner" }), "diwali email");
    expect(body.messages[1].content).toContain("https://shop.example/diwali");
    expect(value).toMatchObject({ source: "newsletter", medium: "email", campaign: "diwali_sale_2026", content: "hero_banner" });
  });
  it("requires a source", async () => {
    const action = utmNamesAction({ url: "", fields: { source: "", medium: "", campaign: "", term: "", content: "", id: "" } }, noop);
    await expect(runWithReply(action, JSON.stringify({ medium: "email" }), "x")).rejects.toMatchObject({ kind: "format" });
  });
});
