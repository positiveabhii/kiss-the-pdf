import { describe, expect, it } from "vitest";
import { faker } from "@faker-js/faker/locale/en";
import { runWithReply } from "../../ai-kit/test-utils";
import { describeDatasetAction } from "./mock-ai";
import { generateRows } from "./mock-core";

describe("describe a dataset", () => {
  it("turns a reply into fields the generator can use", async () => {
    const reply = JSON.stringify({
      table: "Orders",
      fields: [
        { name: "orderId", type: "sequence", prefix: "ORD-", start: 1000 },
        { name: "customer", type: "fullName" },
        { name: "qty", type: "integer", min: 10, max: 1 },
        { name: "price", type: "price", min: 99, max: 4999 },
        { name: "status", type: "enum", options: ["pending", "shipped", "delivered"] },
        { name: "customer", type: "email", blankPct: 10 },
      ],
    });
    const { value, body } = await runWithReply(describeDatasetAction(() => {}), reply, "online orders");
    expect(body.messages[0].content).toContain("enum: One of a list [params: options]");
    expect(body.messages[1].content).toBe("Dataset: online orders");
    expect(value.table).toBe("orders");
    expect(value.fields.map((f) => f.name)).toEqual(["order_id", "customer", "qty", "price", "status", "customer_2"]);
    expect(value.fields[2]).toMatchObject({ min: 1, max: 10 });
    expect(value.fields[4].options).toBe("pending, shipped, delivered");
    const rows = generateRows(faker, value.fields, 3, 1);
    expect(rows).toHaveLength(3);
    expect(String(rows[0].order_id)).toMatch(/^ORD-/);
  });

  it("rejects field types the generator doesn't have", async () => {
    await expect(runWithReply(describeDatasetAction(() => {}), JSON.stringify({ fields: [{ name: "x", type: "creditCard" }] }), "cards")).rejects.toMatchObject({ kind: "format" });
  });

  it("rejects a list field without values and an empty plan", async () => {
    await expect(runWithReply(describeDatasetAction(() => {}), JSON.stringify({ fields: [{ name: "x", type: "enum" }] }), "x")).rejects.toMatchObject({ kind: "format" });
    await expect(runWithReply(describeDatasetAction(() => {}), JSON.stringify({ fields: [] }), "x")).rejects.toMatchObject({ kind: "format" });
  });
});
