/**
 * AI assist for the document builder (invoices, quotations, receipts, POs,
 * packing slips, expense reports, timesheet invoices…). Framework-free so the
 * prompt building and reply parsing are unit-tested (doc-ai.test.ts).
 *
 * The model only drafts line items and wording. It is told never to invent
 * names, addresses, tax registration numbers or bank details, and prices are
 * only filled when the description states them; everything is reviewed and
 * applied by the person.
 */

import {
  AiInputError,
  asArray,
  asObject,
  dataBlock,
  defineAiAction,
  optNumber,
  optString,
  type AnyAiAction,
  type JsonSchema,
} from "../../ai-kit/core";
import { defaultTaxRate, EXPENSE_CATEGORIES, KINDS, newItem, round2, type DocData, type Item } from "./model";
import { templatesFor, type DocTemplate } from "./templates";
import { makeTranslate, type Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

const IDENTITY_RULES =
  "Never invent people's or companies' names, addresses, phone numbers, emails, tax registration numbers (GSTIN, VAT, EIN), bank details or invoice numbers. Only use prices, dates and quantities that the user's text states or clearly implies.";

/** Kind-specific wording for the prompt ("an invoice", "a purchase order"…). */
function kindName(d: DocData): string {
  return d.kind === "timesheet" ? "timesheet invoice (time entries)" : KINDS[d.kind].title.toLowerCase();
}

function taxLine(d: DocData): string {
  const cfg = KINDS[d.kind];
  if (!cfg.taxes || d.taxMode === "none") return "Tax: none on this document.";
  const label = d.taxMode === "gst" ? "GST (India)" : d.taxMode === "vat" ? "VAT" : d.taxLabel || "Sales tax";
  return `Tax: ${label}, default rate ${defaultTaxRate(d.taxMode)}% per line${d.pricesIncludeTax ? " (prices include tax)" : " (prices exclude tax)"}.`;
}

/** What the model is told about the document: kind, currency, tax and existing items. */
export function docContext(d: DocData): string {
  const mode = KINDS[d.kind].itemMode;
  const items = d.items.filter((it) => it.description.trim() || it.rate);
  const list = items.length
    ? items
        .map((it) =>
          mode === "packing"
            ? `- ${it.description} | SKU ${it.code || "-"} | qty ${it.qty} ${it.unit}`
            : mode === "expense"
              ? `- ${it.date} | ${it.category} | ${it.description} | ${it.rate}`
              : mode === "time"
                ? `- ${it.date} | ${it.description} | ${it.qty} h @ ${it.rate}`
                : `- ${it.description} | qty ${it.qty} ${it.unit} | unit price ${it.rate}${it.taxPct ? ` | tax ${it.taxPct}%` : ""}`
        )
        .join("\n")
    : "(none yet)";
  return [
    `Document: ${kindName(d)}.`,
    `Currency: ${d.currency}.`,
    mode !== "packing" ? taxLine(d) : "Packing slip: quantities only, no prices.",
    `Document date: ${d.issueDate || "not set"}.`,
    "Existing lines:",
    list,
  ].join("\n");
}

// ---------------------------------------------------------------------------
// Line items
// ---------------------------------------------------------------------------

export type DraftItems = { items: Item[]; unpriced: number; note: string };

const ITEMS_SCHEMA: JsonSchema = {
  type: "object",
  properties: {
    items: {
      type: "array",
      items: {
        type: "object",
        properties: {
          description: { type: "string" },
          qty: { type: "number", description: "Quantity, or hours for time entries" },
          unit: { type: "string", description: "e.g. pcs, hrs, kg, month; empty if none" },
          unitPrice: { type: "number", description: "Price per unit in the document currency; 0 if the text doesn't state it" },
          taxPct: { type: "number", description: "Only when the text states a different rate" },
          code: { type: "string", description: "HSN/SAC or SKU, only if given in the text" },
          date: { type: "string", description: "YYYY-MM-DD, for time entries and expenses" },
          category: { type: "string", description: `Expenses only: one of ${EXPENSE_CATEGORIES.join(", ")}` },
        },
        required: ["description"],
      },
    },
    note: { type: "string", description: "One short sentence about assumptions or anything you couldn't price" },
  },
  required: ["items"],
};

/** Turn the model's rows into builder items for `d`, validating every number. */
export function toItems(value: unknown, d: DocData, hourly = 0): DraftItems {
  const o = asObject(value, "a list of items");
  const mode = KINDS[d.kind].itemMode;
  const rows = asArray(o.items, "a list of items").slice(0, 100);
  const items: Item[] = [];
  let unpriced = 0;
  for (const raw of rows) {
    if (!raw || typeof raw !== "object") continue;
    const r = raw as Record<string, unknown>;
    const description = optString(r.description).trim().slice(0, 300);
    if (!description) continue;
    const base = newItem(d, mode === "time" ? hourly : 0);
    const qty = round2(clamp(optNumber(r.qty, 1), 0, 1e7)) || (mode === "expense" ? 1 : 0);
    const price = round2(clamp(optNumber(r.unitPrice ?? r.rate ?? r.amount, 0), 0, 1e12));
    const date = optString(r.date).trim();
    const item: Item = {
      ...base,
      description,
      qty: mode === "expense" ? 1 : qty || 1,
      unit: optString(r.unit, base.unit).trim().slice(0, 20) || base.unit,
      rate: mode === "packing" ? 0 : mode === "time" && !price ? hourly : price,
      code: optString(r.code).trim().slice(0, 40),
      date: mode === "time" || mode === "expense" ? (ISO.test(date) ? date : base.date) : "",
    };
    if (mode === "expense") {
      const cat = optString(r.category).trim();
      item.category = EXPENSE_CATEGORIES.find((c) => c.toLowerCase() === cat.toLowerCase()) ?? "Other";
    }
    if (KINDS[d.kind].taxes && d.taxMode !== "none" && r.taxPct !== undefined && r.taxPct !== null) {
      item.taxPct = clamp(optNumber(r.taxPct, base.taxPct), 0, 100);
    }
    if (mode !== "packing" && item.rate === 0) unpriced++;
    items.push(item);
  }
  return { items, unpriced, note: optString(o.note).trim() };
}

const ENGLISH = makeTranslate(undefined);

function itemsLabel(mode: string, n: number, t: Translate): string {
  if (mode === "time") return t(n === 1 ? msg("Add {count} time entry") : msg("Add {count} time entries"), { count: n });
  if (mode === "expense") return t(n === 1 ? msg("Add {count} expense") : msg("Add {count} expenses"), { count: n });
  return t(n === 1 ? msg("Add {count} item") : msg("Add {count} items"), { count: n });
}

/** "Draft line items" from a description of the work, sale or order. */
export function draftItemsAction(doc: DocData, addItems: (items: Item[]) => void, t: Translate = ENGLISH) {
  const mode = KINDS[doc.kind].itemMode;
  return defineAiAction<DraftItems>({
    id: "items",
    label: mode === "packing" ? msg("Draft item list") : msg("Draft line items"),
    description:
      mode === "packing"
        ? msg("Describe the shipment in your own words. You get lines to review; they are added below the existing ones.")
        : doc.kind === "purchase-order"
          ? msg("Describe the order in your own words. You get lines to review; they are added below the existing ones.")
          : msg("Describe the work or sale in your own words. You get lines to review; they are added below the existing ones."),
    input: {
      label: msg("Describe what to list"),
      required: true,
      placeholder:
        mode === "packing"
          ? msg("e.g. 3 cartons: 24 steel water bottles 750ml, 12 bamboo lids, 6 gift boxes")
          : msg("e.g. Logo design 15,000, 3 social media templates at 2,000 each, 2 revision rounds included"),
      examples:
        mode === "packing"
          ? ["20 cotton T-shirts (10 M, 10 L), 5 tote bags"]
          : doc.kind === "purchase-order"
            ? ["50 reams A4 paper at 280 each, 10 boxes of blue pens at 150"]
            : ["Website redesign: 5 pages at 8,000 each, hosting setup 2,500, 1 year maintenance"],
    },
    system: [
      `You turn a plain description into line items for a ${kindName(doc)}.`,
      "One line per distinct product or service. Keep descriptions short and professional.",
      "If the text gives a total for several units, divide it into a unit price. If it gives no price for a line, set unitPrice to 0 and mention it in note.",
      mode === "packing" ? "This is a packing slip: give quantities and units only, unitPrice 0." : "",
      IDENTITY_RULES,
    ]
      .filter(Boolean)
      .join(" "),
    prompt: (input) => `${docContext(doc)}\n\nDescription of what to list:\n${dataBlock("description", input, 8000)}`,
    output: { schema: ITEMS_SCHEMA, parse: (v) => toItems(v, doc) },
    apply: (r) => addItems(r.items),
    applyLabel: (r) => itemsLabel(mode, r.items.length, t),
    maxOutput: 6000,
  });
}

/** "Turn pasted notes into rows" for expense reports and timesheet invoices. */
export function notesToRowsAction(doc: DocData, hourly: number, addItems: (items: Item[]) => void, t: Translate = ENGLISH) {
  const mode = KINDS[doc.kind].itemMode;
  const time = mode === "time";
  return defineAiAction<DraftItems>({
    id: "rows",
    label: time ? msg("Notes to time entries") : msg("Notes to expenses"),
    description: time
      ? msg("Paste a timesheet, calendar export or rough notes. You get dated time entries with hours as decimals, added below the existing ones.")
      : msg("Paste trip notes, a card statement or text copied from receipts. You get dated expense rows with categories and amounts."),
    input: {
      label: time ? msg("Paste your time notes") : msg("Paste your expense notes"),
      required: true,
      placeholder: time ? msg("e.g. Mon 1 Dec: 9-12:30 API work, 2-4 client call\nTue: 6h testing") : msg("e.g. 3 Dec cab to airport 640\n3 Dec hotel 2 nights 7,800\n4 Dec lunch with client 1,250"),
      examples: time ? ["1 Dec 3.5h design review; 2 Dec 2h15m bug fixes; 3 Dec 6h build"] : ["2 Dec flight DEL-BOM 5,400; 2 Dec taxi 450; 3 Dec dinner 1,100"],
    },
    system: [
      time
        ? "You turn rough time notes into timesheet entries: one entry per task per day, hours as a decimal number (2h15m = 2.25), a short task description."
        : `You turn rough notes into expense report rows: one row per expense, the amount as a number, and a category from: ${EXPENSE_CATEGORIES.join(", ")}.`,
      `Dates as YYYY-MM-DD; if a year is missing assume the year of the document date (${doc.issueDate || "unknown"}). If a date is missing, leave it empty.`,
      time ? "Only set unitPrice when the notes state a rate for that entry; otherwise 0." : "Put the amount in unitPrice and set qty to 1.",
      IDENTITY_RULES,
    ].join(" "),
    prompt: (input) => `${docContext(doc)}\n\nNotes to convert:\n${dataBlock("notes", input, 20000)}`,
    output: { schema: ITEMS_SCHEMA, parse: (v) => toItems(v, doc, hourly) },
    apply: (r) => addItems(r.items),
    applyLabel: (r) => itemsLabel(mode, r.items.length, t),
    maxOutput: 8000,
  });
}

// ---------------------------------------------------------------------------
// Notes and terms
// ---------------------------------------------------------------------------

export type DraftWording = { notes: string; terms: string; reason: string };

const WORDING_HINTS: Record<DocData["kind"], string> = {
  invoice: "Notes: a short thank-you or delivery remark. Terms: payment due period, late payment, accepted payment methods (generic, no account numbers).",
  receipt: "Notes: a short acknowledgement of payment. Terms: refund or return policy, only if the user asks; otherwise empty.",
  quotation: "Notes: what's included and excluded, assumptions. Terms: validity of the quote, advance and payment schedule, delivery timeline, what changes the price.",
  bill: "Notes: a short thank-you. Terms: return or exchange policy.",
  proforma: "Notes: state it is not a tax invoice or demand for payment. Terms: advance payment, dispatch on payment, validity.",
  "purchase-order": "Notes: instructions to the vendor (quote the PO number, delivery address reference). Terms: delivery date, inspection and acceptance, payment terms, cancellation.",
  "credit-note": "Notes: how the credit will be applied (adjusted or refunded). Reason: a one-line reason for the credit (returned goods, overcharge, discount).",
  "packing-slip": "Notes: check contents on arrival and how to report missing or damaged items. Other details: handling instructions.",
  "expense-report": "Notes: a short statement that receipts are attached and the purpose of the expenses. Other details: anything the approver needs.",
  timesheet: "Notes: a short thank-you and the work period. Terms: payment due period and late payment.",
};

const WORDING_SCHEMA: JsonSchema = {
  type: "object",
  properties: {
    notes: { type: "string" },
    terms: { type: "string" },
    reason: { type: "string", description: "Credit notes only: the reason for the credit" },
  },
  required: ["notes", "terms"],
};

export function parseWording(value: unknown): DraftWording {
  const o = asObject(value, "notes and terms");
  const clean = (v: unknown, max: number) => optString(v).trim().slice(0, max);
  return { notes: clean(o.notes, 1500), terms: clean(o.terms, 3000), reason: clean(o.reason, 200) };
}

/** "Write notes & terms" suited to the document kind. */
export function wordingAction(doc: DocData, apply: (w: DraftWording) => void, t: Translate = ENGLISH) {
  const slip = doc.kind === "packing-slip" || doc.kind === "expense-report";
  const otherLabel = slip ? "other details" : "terms";
  return defineAiAction<DraftWording>({
    id: "wording",
    label: slip ? msg("Write notes") : msg("Write notes & terms"),
    description: t(
      slip
        ? msg("Writes the notes and other details for this document, using the lines above. They replace the current text, which you can still edit.")
        : msg("Writes the notes and terms for this document, using the lines above. They replace the current text, which you can still edit.")
    ),
    input: {
      label: msg("Anything to include"),
      placeholder: msg("e.g. 50% advance, delivery in 3 weeks, net 30, formal tone"),
      examples: doc.kind === "quotation" ? ["Valid 15 days, 40% advance, 2 revisions included"] : ["Net 30, 2% monthly late fee, friendly tone"],
    },
    system: [
      `You write the notes and ${otherLabel} section of a ${kindName(doc)}. Plain, professional, short: notes under 40 words, terms as 2 to 5 short sentences or lines.`,
      WORDING_HINTS[doc.kind],
      "Follow the user's instructions about terms. Use generic wording where they give none; never state legal or tax claims you can't know.",
      IDENTITY_RULES,
    ].join(" "),
    prompt: (input) => {
      if (!doc.items.some((it) => it.description.trim()) && !input.trim()) {
        throw new AiInputError(msg("Add a line item or say what to include first."));
      }
      return `${docContext(doc)}\n\nCurrent notes: ${doc.notes || "(empty)"}\nCurrent ${otherLabel}: ${doc.terms || "(empty)"}\n\nUser's instructions:\n${dataBlock("instructions", input || "(none)", 2000)}`;
    },
    output: { schema: WORDING_SCHEMA, parse: parseWording },
    apply,
    applyLabel: doc.kind === "credit-note" ? msg("Use notes and reason") : slip ? msg("Use notes and other details") : msg("Use notes and terms"),
    maxOutput: 2000,
  });
}

// ---------------------------------------------------------------------------
// Template choice
// ---------------------------------------------------------------------------

export type TemplatePick = { template: DocTemplate; reason: string };

/** Parses the model's pick, accepting only a template this document type offers. */
export function parseTemplatePick(value: unknown, doc: Pick<DocData, "kind">): TemplatePick {
  const o = asObject(value, "a template choice");
  const id = optString(o.templateId).trim();
  const template = templatesFor(doc.kind).find((t) => t.id === id);
  if (!template) throw new Error(msg("The AI suggested a template that doesn't exist for this document. Try again or pick one from the gallery."));
  return { template, reason: optString(o.reason).trim().slice(0, 400) };
}

/** "Pick a template for my business": matches a description of the business to one of the templates. */
export function templateAction(doc: DocData, apply: (tpl: DocTemplate) => void, t: Translate = ENGLISH) {
  const list = templatesFor(doc.kind);
  return defineAiAction<TemplatePick>({
    id: "template",
    label: msg("Pick a template for my business"),
    description: t("Describe your business and who you send this document to; you get one of the {count} templates and why.", { count: list.length }),
    input: {
      label: msg("Your business"),
      required: true,
      placeholder: msg("e.g. dental clinic in Pune, patients pay at the counter"),
      examples: ["Freelance photographer, weddings and events", "Spice exporter shipping to Europe", "Kirana shop with a Bluetooth receipt printer"],
    },
    system: [
      `You choose the best document template for a small business. Answer with one templateId from the list and a one-sentence reason.`,
      "Prefer a use-case template when the business clearly matches one; otherwise pick a general style that suits its tone.",
    ].join(" "),
    prompt: (input) =>
      [
        `Document: ${kindName(doc)}. Tax: ${doc.taxMode}. Currency: ${doc.currency}.`,
        "Templates (id: name, use):",
        ...list.map((tpl) => `- ${tpl.id}: ${tpl.name}. ${tpl.description}`),
        "",
        "The business:",
        dataBlock("business", input, 1500),
      ].join("\n"),
    output: {
      schema: { type: "object", properties: { templateId: { type: "string", enum: list.map((t) => t.id) }, reason: { type: "string" } }, required: ["templateId"] },
      parse: (v) => parseTemplatePick(v, doc),
    },
    apply: (r) => apply(r.template),
    applyLabel: (r) => t("Use {name}", { name: r.template.name }),
    maxOutput: 400,
  });
}

/** The AI actions for a document: rows from notes (time / expense) or drafted items, wording and a template pick. */
export function docAiActions(
  doc: DocData,
  opts: { hourly: number; addItems: (items: Item[]) => void; applyWording: (w: DraftWording) => void; applyTemplate?: (tpl: DocTemplate) => void; t?: Translate }
): AnyAiAction[] {
  const mode = KINDS[doc.kind].itemMode;
  const rows = mode === "time" || mode === "expense" ? notesToRowsAction(doc, opts.hourly, opts.addItems, opts.t) : draftItemsAction(doc, opts.addItems, opts.t);
  const out: AnyAiAction[] = [rows, wordingAction(doc, opts.applyWording, opts.t)];
  if (opts.applyTemplate) out.push(templateAction(doc, opts.applyTemplate, opts.t));
  return out;
}

/** Append drafted items, dropping the empty placeholder row a fresh document starts with. */
export function appendItems(d: DocData, items: Item[]): DocData {
  const kept = d.items.filter((it) => it.description.trim() || it.rate || it.code.trim());
  return { ...d, items: [...kept, ...items] };
}
