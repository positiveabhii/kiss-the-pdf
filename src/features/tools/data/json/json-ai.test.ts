import { describe, expect, it } from "vitest";
import { runWithReply } from "../../ai-kit/test-utils";
import { diffJson } from "./diff";
import { countJsonPathMatches, explainJsonAction, fixJsonAction, jsonOutline, refineSchemaAction, refineTypesAction, summarizeDiffAction, writeJsonPathAction } from "./json-ai";

describe("fix JSON", () => {
  it("accepts a fix only when it parses, and pretty-prints it", async () => {
    let applied = "";
    const action = fixJsonAction("{name: 'a',}", "Expected a property name", (j) => (applied = j));
    const { value, body } = await runWithReply(action, JSON.stringify({ fixed: '{"name":"a"}', explanation: "- quoted the key" }));
    expect(body.messages[1].content).toContain("Parser error: Expected a property name");
    expect(body.messages[1].content).toContain("{name: 'a',}");
    expect(value.json).toBe('{\n  "name": "a"\n}');
    action.apply!(value);
    expect(applied).toBe(value.json);
  });
  it("rejects a 'fix' that is still invalid", async () => {
    await expect(runWithReply(fixJsonAction("{a:1}", null, () => {}), JSON.stringify({ fixed: "{a:1}", explanation: "" }))).rejects.toMatchObject({ kind: "format" });
  });
  it("needs JSON to work on", async () => {
    await expect(runWithReply(explainJsonAction("  "), "x")).rejects.toThrow(/Paste some JSON first/);
  });
});

describe("schema and types", () => {
  it("returns a valid, formatted schema", async () => {
    const { value, body } = await runWithReply(
      refineSchemaAction(() => ({ input: '{"age":3}', output: '{"type":"object"}' })),
      JSON.stringify({ schema: { type: "object", properties: { age: { type: "integer", minimum: 0, description: "Age in years" } } } }),
      "age is years"
    );
    expect(JSON.parse(value).properties.age.minimum).toBe(0);
    expect(body.messages[1].content).toContain("Guidance: age is years");
  });
  it("rejects something that isn't a schema", async () => {
    await expect(runWithReply(refineSchemaAction(() => ({ input: "{}", output: "{}" })), JSON.stringify({ schema: { hello: 1 } }))).rejects.toMatchObject({ kind: "format" });
  });
  it("sends the generated code for refining", async () => {
    const { body } = await runWithReply(refineTypesAction(() => ({ input: '{"a":1}', output: "export interface Root { a: number }", zod: false })), "```ts\nexport interface Root { a: number }\n```");
    expect(body.messages[1].content).toContain("Generated TypeScript");
  });
});

describe("diff summary", () => {
  it("sends only the computed differences", async () => {
    const entries = diffJson({ price: 10, name: "x", secret: "unchanged" }, { price: 12, name: "x", secret: "unchanged" });
    const { body } = await runWithReply(summarizeDiffAction(entries), "Price went up.");
    expect(body.messages[1].content).toContain("~ $.price: 10 → 12");
    expect(body.messages[1].content).not.toContain("unchanged");
  });
  it("has nothing to do for identical documents", async () => {
    await expect(runWithReply(summarizeDiffAction([]), "x")).rejects.toThrow(/identical/);
  });
});

describe("JSONPath", () => {
  const doc = { store: { book: [{ title: "A", price: 8 }, { title: "B", price: 12 }, { title: "C", price: 5 }, { title: "D", price: 30 }] } };
  it("writes an expression that the engine can run", async () => {
    let used = "";
    const action = writeJsonPathAction(doc, (p) => (used = p));
    const { value, body } = await runWithReply(action, JSON.stringify({ path: "$.store.book[?(@.price < 10)].title", explanation: "Cheap titles" }), "cheap titles");
    expect(body.messages[1].content).toContain('"price"');
    expect(body.messages[1].content).toContain("… 1 more items");
    expect(await countJsonPathMatches(doc, value.path)).toBe(2);
    action.apply!(value);
    expect(used).toBe("$.store.book[?(@.price < 10)].title");
  });
  it("rejects an expression without a root", async () => {
    await expect(runWithReply(writeJsonPathAction(doc, () => {}), JSON.stringify({ path: "store.book" }), "x")).rejects.toMatchObject({ kind: "format" });
  });
  it("outlines big documents", () => {
    const out = jsonOutline({ items: Array.from({ length: 1000 }, (_, i) => ({ i })) });
    expect(out.length).toBeLessThan(200);
  });
});
