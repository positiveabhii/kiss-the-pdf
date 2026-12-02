import { describe, expect, it } from "vitest";
import { runWithReply } from "../../ai-kit/test-utils";
import { appendItems, docAiActions, draftItemsAction, notesToRowsAction, parseWording, toItems, wordingAction } from "./doc-ai";
import { createDoc, newItem, type DocData, type Item } from "./model";

const today = "2026-12-02";
const invoice = (): DocData => createDoc("invoice", { currency: "INR", today });

describe("draft line items", () => {
  it("sends the kind, currency, tax mode and existing items", async () => {
    const d = invoice();
    d.items = [{ ...newItem(d), description: "Existing consulting", qty: 2, rate: 5000 }];
    const action = draftItemsAction(d, () => {});
    const { body } = await runWithReply(action, '{"items":[]}', "Logo design 15000");
    const user = body.messages[1].content;
    expect(user).toContain("Document: invoice.");
    expect(user).toContain("Currency: INR.");
    expect(user).toContain("GST (India), default rate 18%");
    expect(user).toContain("Existing consulting | qty 2");
    expect(user).toContain("Logo design 15000");
    expect(body.messages[0].content).toContain("Never invent");
  });

  it("parses rows, keeps GST defaults and flags unpriced lines", async () => {
    const d = invoice();
    let added: Item[] = [];
    const action = draftItemsAction(d, (items) => (added = items));
    const reply = JSON.stringify({
      items: [
        { description: "Logo design", qty: 1, unit: "", unitPrice: 15000 },
        { description: "Social templates", qty: "three", unitPrice: "2,000" },
        { description: "Revision rounds", qty: 2, unitPrice: 0, taxPct: 250 },
        { description: "" },
      ],
      note: "Revisions were not priced.",
    });
    const { value } = await runWithReply(action, reply, "logo 15000, 3 templates at 2000, 2 revisions");
    expect(value.items.map((i) => [i.description, i.qty, i.rate])).toEqual([
      ["Logo design", 1, 15000],
      ["Social templates", 1, 2000],
      ["Revision rounds", 2, 0],
    ]);
    expect(value.items[0].taxPct).toBe(18);
    expect(value.items[2].taxPct).toBe(100);
    expect(value.unpriced).toBe(1);
    expect(action.applyLabel instanceof Function && action.applyLabel(value)).toBe("Add 3 items");
    action.apply!(value);
    expect(added).toHaveLength(3);
  });

  it("rejects a reply that isn't JSON", async () => {
    const action = draftItemsAction(invoice(), () => {});
    await expect(runWithReply(action, "Here are some items: logo, templates", "x")).rejects.toMatchObject({ kind: "format" });
  });

  it("gives packing slips no prices", () => {
    const d = createDoc("packing-slip", { currency: "USD", today });
    const r = toItems({ items: [{ description: "Steel bottle", qty: 24, unit: "pcs", unitPrice: 9.5, code: "SB-750" }] }, d);
    expect(r.items[0]).toMatchObject({ qty: 24, rate: 0, code: "SB-750" });
    expect(r.unpriced).toBe(0);
  });
});

describe("notes to rows", () => {
  it("builds dated expense rows with known categories", async () => {
    const d = createDoc("expense-report", { currency: "INR", today });
    const action = notesToRowsAction(d, 0, () => {});
    const reply = JSON.stringify({
      items: [
        { date: "2026-12-03", category: "transport", description: "Cab to airport", unitPrice: 640 },
        { date: "3 Dec", category: "Spa", description: "Hotel", unitPrice: 7800, qty: 2 },
      ],
    });
    const { value, body } = await runWithReply(action, reply, "3 Dec cab 640, hotel 7800");
    expect(body.messages[1].content).toContain("Document: expense report.");
    expect(value.items[0]).toMatchObject({ date: "2026-12-03", category: "Transport", rate: 640, qty: 1 });
    expect(value.items[1]).toMatchObject({ date: today, category: "Other", qty: 1 });
  });

  it("uses the hourly rate for time entries without a stated rate", () => {
    const d = createDoc("timesheet", { currency: "USD", today });
    const r = toItems({ items: [{ date: "2026-12-01", description: "API work", qty: 3.5 }, { description: "Call", qty: 1, unitPrice: 90 }] }, d, 60);
    expect(r.items.map((i) => [i.qty, i.rate, i.unit])).toEqual([
      [3.5, 60, "hrs"],
      [1, 90, "hrs"],
    ]);
  });

  it("picks the right actions per document kind", () => {
    const noop = { hourly: 0, addItems: () => {}, applyWording: () => {} };
    expect(docAiActions(invoice(), noop).map((a) => a.id)).toEqual(["items", "wording"]);
    expect(docAiActions(createDoc("timesheet", { currency: "USD", today }), noop).map((a) => a.id)).toEqual(["rows", "wording"]);
  });
});

describe("notes and terms", () => {
  it("asks for quotation validity and parses wording", async () => {
    const d = createDoc("quotation", { currency: "GBP", today });
    d.items = [{ ...newItem(d), description: "Kitchen fit-out", rate: 4000 }];
    const action = wordingAction(d, () => {});
    const { value, body } = await runWithReply(action, '{"notes":"Thanks for the opportunity.","terms":"Valid 15 days."}', "valid 15 days");
    expect(body.messages[0].content).toContain("validity of the quote");
    expect(value).toEqual({ notes: "Thanks for the opportunity.", terms: "Valid 15 days.", reason: "" });
  });

  it("refuses to run on an empty document without instructions", () => {
    const action = wordingAction(invoice(), () => {});
    expect(() => action.prompt("")).toThrow("Add a line item");
  });

  it("parses a credit-note reason", () => {
    expect(parseWording({ notes: "n", terms: null, reason: "Returned goods" })).toEqual({ notes: "n", terms: "", reason: "Returned goods" });
  });
});

describe("appendItems", () => {
  it("drops the blank starter row and keeps real ones", () => {
    const d = invoice();
    const real = { ...newItem(d), description: "Kept" };
    const out = appendItems({ ...d, items: [newItem(d), real] }, [{ ...newItem(d), description: "New" }]);
    expect(out.items.map((i) => i.description)).toEqual(["Kept", "New"]);
  });
});
