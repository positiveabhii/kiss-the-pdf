// Copied from kissthepdf-web/src/features/tools/business/doc/templates.test.ts by scripts/sync-from-web.mjs (source sha256 212e98b0cd08).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies say @mobile-adapted.
import { describe, expect, it } from "vitest";
import { coverage } from "@web/features/tools/kit/templates/coverage/business";
import { applyTemplate, computeTotals, createDoc, KINDS, normalizeDoc, validateGstin, type DocKind } from "./model";
import { docTools } from "./registry";
import { sampleDoc } from "./samples";
import { EXTRA_FIELDS, getTemplate, templateDeclaration, templateFields, TEMPLATES, templatesFor } from "./templates";
import { parseTemplatePick } from "./doc-ai";

const today = "2026-12-02";
const KIND_OF: Record<string, DocKind> = {
  "invoice-generator": "invoice", "receipt-generator": "receipt", "quotation-generator": "quotation", "bill-generator": "bill",
  "proforma-invoice-generator": "proforma", "purchase-order-generator": "purchase-order", "credit-note-generator": "credit-note",
  "packing-slip-generator": "packing-slip", "expense-report-generator": "expense-report", "timesheet-to-invoice": "timesheet",
};

describe("template data", () => {
  it("has unique ids and complete metadata", () => {
    const ids = TEMPLATES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const t of TEMPLATES) {
      expect(t.name && t.group && t.description.length > 30, t.id).toBeTruthy();
      expect(t.kinds.length, t.id).toBeGreaterThan(0);
      expect(/^#[0-9a-f]{6}$/i.test(t.accent), t.id).toBe(true);
    }
  });
  it("offers at least 20 templates for every document type, matching the coverage table", () => {
    for (const [tool, kind] of Object.entries(KIND_OF)) {
      expect(docTools[tool], tool).toBeTypeOf("function");
      const n = templatesFor(kind).length;
      expect(n, kind).toBeGreaterThanOrEqual(20);
      const c = coverage[tool];
      expect("templates" in c && c.templates, tool).toBe(n);
    }
  });
  it("uses only known fields and sensible per-kind field lists", () => {
    for (const t of TEMPLATES) for (const k of t.kinds) for (const f of templateFields(t, k)) expect(EXTRA_FIELDS[f], `${t.id}.${f}`).toBeTruthy();
    expect(templateFields(getTemplate("medical", "invoice"), "invoice")).toContain("patient");
    expect(templateFields(getTemplate("medical", "purchase-order"), "purchase-order")).not.toContain("patient");
    expect(templateFields(getTemplate("export", "packing-slip"), "packing-slip")).toContain("netWeight");
  });
  it("thermal layouts are only offered for receipts and bills", () => {
    for (const t of TEMPLATES.filter((x) => x.style.roll)) expect([...t.kinds].sort()).toEqual(["bill", "receipt"]);
  });
  it("falls back to Classic for unknown or unsupported templates", () => {
    expect(getTemplate("nope", "invoice").id).toBe("classic");
    expect(getTemplate("thermal-80", "invoice").id).toBe("classic");
    expect(normalizeDoc({ template: "thermal-58" }, "invoice", "INR", today).template).toBe("classic");
    expect(normalizeDoc({ template: "thermal-58" }, "receipt", "INR", today).template).toBe("thermal-58");
  });
});

describe("applyTemplate", () => {
  it("keeps the person's data and swaps only defaults", () => {
    const d = { ...createDoc("receipt", { currency: "INR", today }), notes: "My note" };
    d.to.name = "Asha";
    const r = applyTemplate(d, "rental");
    expect(r.template).toBe("rental");
    expect(r.title).toBe("Rent Receipt");
    expect(r.accent).toBe(getTemplate("rental", "receipt").accent);
    expect(r.notes).toBe("My note");
    expect(r.to.name).toBe("Asha");
    expect(r.items).toBe(d.items);
  });
  it("keeps a custom title", () => {
    const d = { ...createDoc("invoice", { currency: "USD", today }), title: "Statement of Work" };
    expect(applyTemplate(d, "legal").title).toBe("Statement of Work");
  });
  it("uses Tax Invoice under GST whatever the template", () => {
    expect(applyTemplate(createDoc("invoice", { currency: "INR", today, taxMode: "gst" }), "medical").title).toBe("Tax Invoice");
    expect(applyTemplate(createDoc("invoice", { currency: "USD", today, taxMode: "none" }), "medical").title).toBe("Medical Invoice");
  });
  it("fills template defaults and swaps an untouched declaration, but keeps an edited one", () => {
    const d = applyTemplate(createDoc("invoice", { currency: "INR", today }), "export");
    expect(d.declaration).toBe(templateDeclaration(getTemplate("export", "invoice"), "invoice"));
    const g = applyTemplate(d, "gst-tax-invoice");
    expect(g.extras.copyLabel).toBe("Original for recipient");
    expect(g.extras.reverseCharge).toBe("No");
    expect(g.declaration).toBe("");
    const edited = applyTemplate({ ...d, declaration: "My own statement" }, "classic");
    expect(edited.declaration).toBe("My own statement");
  });
  it("keeps template fields when switching away and back", () => {
    const d = applyTemplate(createDoc("invoice", { currency: "INR", today }), "transport");
    const filled = { ...d, extras: { ...d.extras, vehicleNo: "MP09 HG 4417" } };
    expect(applyTemplate(applyTemplate(filled, "classic"), "transport").extras.vehicleNo).toBe("MP09 HG 4417");
  });
});

describe("samples", () => {
  for (const t of TEMPLATES) {
    it(`${t.id} has use-case sample data for every kind`, () => {
      for (const kind of t.kinds) {
        const d = sampleDoc(applyTemplate(createDoc(kind, { currency: "INR", today, taxMode: KINDS[kind].taxes ? "gst" : undefined }), t.id));
        expect(d.template).toBe(t.id);
        expect(d.items.length, kind).toBeGreaterThan(0);
        expect(d.from.name, kind).not.toBe("");
        for (const p of [d.from, d.to]) expect(validateGstin(p.taxId).ok, `${kind} ${p.taxId}`).toBe(true);
        const tot = computeTotals(d);
        if (KINDS[kind].itemMode !== "packing") expect(tot.total, kind).toBeGreaterThan(0);
        if (kind === "receipt") expect(tot.balance).toBe(0);
        for (const k of Object.keys(d.extras)) expect(templateFields(t, kind), `${kind} extra ${k}`).toContain(k);
      }
    });
  }
  it("keeps the currency and uses local addresses", () => {
    const d = sampleDoc(applyTemplate(createDoc("invoice", { currency: "USD", today }), "saas"));
    expect(d.currency).toBe("USD");
    expect(d.from.address).toMatch(/CA 94104/);
    expect(d.items[0].rate).toBe(15);
  });
});

describe("AI template pick", () => {
  it("accepts only templates offered for the document", () => {
    expect(parseTemplatePick({ templateId: "thermal-80", reason: "POS" }, { kind: "receipt" }).template.id).toBe("thermal-80");
    expect(() => parseTemplatePick({ templateId: "thermal-80" }, { kind: "invoice" })).toThrow(/doesn't exist/);
    expect(() => parseTemplatePick({ templateId: "made-up" }, { kind: "invoice" })).toThrow();
  });
});
