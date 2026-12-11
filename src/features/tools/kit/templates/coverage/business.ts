import { NO_TEMPLATES, type TemplateCoverage } from "../coverage-types";

/** Template coverage for this area (see ../coverage-types.ts). Every tool id the area owns needs an entry. */

// Document builders: templates are defined in business/doc/templates.ts (counts = templates offered for that document type,
// checked by business/doc/templates.test.ts).
const SOURCE = "src/features/tools/business/doc/templates.ts";
const doc = (templates: number): TemplateCoverage => ({ templates, source: SOURCE });

const calculators = [
  "sip-calculator", "compound-interest-calculator", "fd-calculator", "discount-calculator", "loan-calculator", "simple-interest-calculator",
  "lumpsum-calculator", "cagr-calculator", "rd-calculator", "ppf-calculator", "mortgage-calculator", "inflation-calculator",
  "savings-goal-calculator", "rule-of-72-calculator", "tip-calculator", "split-bill-calculator", "unit-price-calculator", "gst-calculator",
  "profit-margin-calculator", "markup-calculator", "break-even-calculator", "revenue-projection-calculator", "commission-calculator",
  "salary-calculator", "freelance-rate-calculator", "roi-calculator", "roas-calculator", "conversion-rate-calculator", "ctr-calculator",
  "cpm-calculator", "cpc-calculator", "loan-payoff-calculator", "credit-card-payoff-calculator", "depreciation-calculator",
  "overtime-calculator", "work-hours-calculator",
];

export const coverage: Record<string, TemplateCoverage> = {
  "invoice-generator": doc(26),
  "receipt-generator": doc(27),
  "quotation-generator": doc(24),
  "bill-generator": doc(23),
  "proforma-invoice-generator": doc(22),
  "purchase-order-generator": doc(21),
  "credit-note-generator": doc(24),
  "packing-slip-generator": doc(21),
  "expense-report-generator": doc(21),
  "timesheet-to-invoice": doc(21),
  "amount-in-words": { none: "Converts an amount into words; the output is a line of text to paste, not a designed document." },
  "number-to-words": { none: "Converts a number into words; the output is a line of text to paste, not a designed document." },
  ...Object.fromEntries(calculators.map((id) => [id, { none: NO_TEMPLATES.calculator }])),
};
