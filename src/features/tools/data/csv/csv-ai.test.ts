import { describe, expect, it } from "vitest";
import { runWithReply } from "../../ai-kit/test-utils";
import { askCsvAction, cleanPlanAction, explainProfileAction, runCleanPlan, suggestChartAction, tableSample, type CleanPlan } from "./csv-ai";
import { profileColumn } from "./profile";
import type { Table } from "./csv-core";

const table: Table = {
  headers: ["name", "email", "city", "amount"],
  rows: [
    [" Ada Lovelace ", "ADA@EXAMPLE.COM", "London", "120"],
    ["Alan Turing", "alan@example.com", "", "80"],
    [" Ada Lovelace ", "ADA@EXAMPLE.COM", "London", "120"],
    ["Grace Hopper", "grace@example.com", "N/A", "200"],
  ],
};

describe("tableSample", () => {
  it("sends the header, types and only the first rows", () => {
    const big: Table = { headers: ["n"], rows: Array.from({ length: 100 }, (_, i) => [String(i)]) };
    const s = tableSample(big, 5);
    expect(s).toContain("n (integer)");
    expect(s).toContain("Total rows: 100. Showing the first 5");
    expect(s).toContain("\n4");
    expect(s).not.toContain("\n5\n");
  });
});

describe("csv viewer", () => {
  it("puts the sample and question in the prompt", async () => {
    const { value, body } = await runWithReply(askCsvAction(table), "It's a customer list.", "What is this?");
    expect(value).toBe("It's a customer list.");
    expect(body.messages[1].content).toContain("grace@example.com");
    expect(body.messages[1].content).toContain("Question: What is this?");
  });
});

describe("csv cleaner", () => {
  const reply = JSON.stringify({
    steps: [
      { op: "trim", columns: ["name"] },
      { op: "case", columns: ["email"], mode: "lower" },
      { op: "dedupe", columns: ["Email"] },
      { op: "replace", columns: ["city"], find: "N/A", replace: "", wholeCell: true },
      { op: "fillMissing", columns: ["city"], mode: "value", value: "Unknown" },
    ],
    summary: "Tidy names and emails, drop duplicates, fill missing cities.",
  });

  it("parses steps that the cleaner can run and applies them", async () => {
    let applied: CleanPlan | null = null;
    const action = cleanPlanAction(table, (p) => (applied = p));
    const { value, body } = await runWithReply(action, reply, "tidy it");
    expect(body.messages[0].content).toContain("dropEmptyColumns");
    expect(value.steps).toHaveLength(5);
    action.apply!(value);
    expect(applied).toBe(value);
    const out = runCleanPlan(table, value.steps).table;
    expect(out.rows).toEqual([
      ["Ada Lovelace", "ada@example.com", "London", "120"],
      ["Alan Turing", "alan@example.com", "Unknown", "80"],
      ["Grace Hopper", "grace@example.com", "Unknown", "200"],
    ]);
  });

  it("rejects a step on a column that doesn't exist", async () => {
    const bad = JSON.stringify({ steps: [{ op: "trim", columns: ["phone"] }], summary: "" });
    await expect(runWithReply(cleanPlanAction(table, () => {}), bad, "trim phone")).rejects.toMatchObject({ kind: "format" });
  });

  it("rejects an unknown operation and non-JSON replies", async () => {
    await expect(runWithReply(cleanPlanAction(table, () => {}), JSON.stringify({ steps: [{ op: "sortRows" }] }), "sort")).rejects.toMatchObject({ kind: "format" });
    await expect(runWithReply(cleanPlanAction(table, () => {}), "Sure! First trim the names.", "x")).rejects.toMatchObject({ kind: "format" });
  });
});

describe("csv analyzer", () => {
  it("sends the computed profile, not the rows", async () => {
    const profiles = table.headers.map((_, i) => profileColumn(table, i));
    const { body } = await runWithReply(explainProfileAction(() => ({ profiles, rows: 4, duplicates: 1, done: true })), "Looks fine.", "");
    const sent = body.messages[1].content;
    expect(sent).toContain("Duplicate rows: 1");
    expect(sent).toContain("- amount: type integer");
    expect(sent).not.toContain("Alan Turing,alan@example.com");
  });
  it("waits for profiling", async () => {
    await expect(runWithReply(explainProfileAction(() => ({ profiles: [], rows: 0, duplicates: 0, done: false })), "x")).rejects.toBeTruthy();
  });
});

describe("chart maker", () => {
  it("maps column names to the chart settings", async () => {
    const reply = JSON.stringify({ type: "bar", x: "City", y: ["amount"], agg: "sum", sort: "value-desc", top: 0, title: "Sales by city", reason: "Totals per city." });
    const { value } = await runWithReply(suggestChartAction(table, [3], () => {}), reply, "Which city spends most?");
    expect(value).toMatchObject({ type: "bar", x: 2, ys: [3], agg: "sum", sort: "value-desc", title: "Sales by city" });
  });
  it("refuses a text column as the value axis", async () => {
    const reply = JSON.stringify({ type: "bar", x: "city", y: ["name"], agg: "sum" });
    await expect(runWithReply(suggestChartAction(table, [3], () => {}), reply, "q")).rejects.toMatchObject({ kind: "format" });
  });
});
