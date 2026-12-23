import type { TemplateMeta } from "@/features/tools/kit/templates/TemplateGallery";
import type { ReportStyle } from "../ops/csv-pdf";
import { msg } from "@/i18n/msg";

/**
 * Report styles for CSV to PDF. A style sets fonts, colours, borders and
 * spacing for a real use (board pack, invoice list, ink-saving print,
 * journal table…). It never touches the data, the columns or the page
 * setup the person chose. All palettes are our own.
 */
export type ReportTemplate = TemplateMeta & { style: ReportStyle };

const BASE: ReportStyle = {
  font: "noto",
  fontSize: 9,
  padding: 4,
  ink: "#1d2330",
  muted: "#5d6677",
  paper: "#ffffff",
  headBg: "#1f3a5f",
  headInk: "#ffffff",
  headUpper: false,
  zebra: "#f2f5f9",
  borders: "rows",
  rule: "#d5dbe4",
  titleAlign: "left",
  titleColor: "#1f3a5f",
  band: false,
  accent: null,
};

const style = (s: Partial<ReportStyle>): ReportStyle => ({ ...BASE, ...s });

export const REPORT_TEMPLATES: ReportTemplate[] = [
  // ------------------------------------------------------------ business
  {
    id: "board-navy",
    name: "Board navy",
    group: msg("Business"),
    description: "Navy header row, soft stripes and a navy title for board papers.",
    tags: ["report", "executive", "default"],
    style: style({}),
  },
  {
    id: "corporate-band",
    name: "Corporate band",
    group: msg("Business"),
    description: "A full-width colour band behind the title, then a clean striped table.",
    tags: ["company", "monthly", "banner"],
    style: style({ band: true, headBg: "#24415f", titleColor: "#24415f", zebra: "#eef2f7" }),
  },
  {
    id: "slate-grid",
    name: "Slate grid",
    group: msg("Business"),
    description: "Every cell boxed in light slate lines: easy to read across wide tables.",
    tags: ["grid", "borders", "spreadsheet"],
    style: style({ headBg: "#334155", borders: "grid", rule: "#cbd5e1", zebra: null, titleColor: "#334155" }),
  },
  {
    id: "teal-ops",
    name: "Teal operations",
    group: msg("Business"),
    description: "Teal header and accent rule for stock lists and operations reports.",
    tags: ["inventory", "stock", "orders"],
    style: style({ headBg: "#0f766e", titleColor: "#0f766e", accent: "#0f766e", zebra: "#effaf8", rule: "#cde8e4" }),
  },
  {
    id: "sales-coral",
    name: "Sales coral",
    group: msg("Business"),
    description: "Warm coral header for sales and pipeline exports.",
    tags: ["crm", "pipeline", "leads"],
    style: style({ headBg: "#c2410c", titleColor: "#9a3412", zebra: "#fff4ed", rule: "#f4d6c4" }),
  },
  // ------------------------------------------------------------ finance
  {
    id: "ledger",
    name: "Ledger",
    group: msg("Finance"),
    description: "Green-bar ledger stripes and a serif face for accounts and statements.",
    tags: ["accounts", "bank", "statement", "transactions"],
    style: style({ font: "times", fontSize: 10, headBg: "#2f4f3a", titleColor: "#2f4f3a", zebra: "#e9f3ea", rule: "#c9dccb", ink: "#1f2a22" }),
  },
  {
    id: "invoice-list",
    name: "Invoice list",
    group: msg("Finance"),
    description: "Compact rows with a thin accent line under the title for invoice and payment lists.",
    tags: ["invoices", "payments", "gst", "receivables"],
    style: style({ fontSize: 8.5, padding: 3, headBg: "#f1f5f9", headInk: "#0f172a", titleColor: "#0f172a", accent: "#4f46e5", zebra: null, rule: "#e2e8f0" }),
  },
  {
    id: "audit-mono",
    name: "Audit mono",
    group: msg("Finance"),
    description: "Monospaced figures that line up digit by digit, boxed for audit trails.",
    tags: ["audit", "log", "monospace", "figures"],
    style: style({ font: "courier", fontSize: 8.5, headBg: "#111827", borders: "grid", rule: "#d1d5db", zebra: null, titleColor: "#111827" }),
  },
  {
    id: "expense-claim",
    name: "Expense claim",
    group: msg("Finance"),
    description: "Amber header and light stripes for expense and reimbursement sheets.",
    tags: ["expenses", "claims", "travel"],
    style: style({ headBg: "#b45309", titleColor: "#92400e", zebra: "#fffbeb", rule: "#f3e1b8" }),
  },
  // ------------------------------------------------------------ minimal
  {
    id: "clean-lines",
    name: "Clean lines",
    group: msg("Minimal"),
    description: "No fills at all: a bold header and hairline rules between rows.",
    tags: ["simple", "plain", "light"],
    style: style({ headBg: "#ffffff", headInk: "#111827", zebra: null, rule: "#e5e7eb", titleColor: "#111827", accent: "#111827" }),
  },
  {
    id: "airy",
    name: "Airy",
    group: msg("Minimal"),
    description: "Generous padding and a centred title for short tables people read slowly.",
    tags: ["spacious", "summary", "centred"],
    style: style({ fontSize: 10, padding: 7, headBg: "#f8fafc", headInk: "#334155", zebra: null, rule: "#eef2f6", titleAlign: "center", titleColor: "#334155" }),
  },
  {
    id: "compact-data",
    name: "Compact data",
    group: msg("Minimal"),
    description: "Small type and tight rows to fit long exports on fewer pages.",
    tags: ["dense", "many rows", "small"],
    style: style({ fontSize: 7, padding: 2, headBg: "#e5e7eb", headInk: "#111827", zebra: "#f9fafb", rule: "#eceef1", titleColor: "#111827" }),
  },
  {
    id: "caps-header",
    name: "Caps header",
    group: msg("Minimal"),
    description: "Small-caps style column names in grey above an unfilled table.",
    tags: ["uppercase", "modern"],
    style: style({ headBg: "#ffffff", headInk: "#6b7280", headUpper: true, zebra: null, rule: "#e5e7eb", titleColor: "#111827" }),
  },
  // ------------------------------------------------------------ print & ink saving
  {
    id: "ink-saver",
    name: "Ink saver",
    group: msg("Print"),
    description: "Black text, no fills, thin grey lines: cheapest to print.",
    tags: ["printer", "black and white", "economy"],
    style: style({ headBg: "#ffffff", headInk: "#000000", ink: "#000000", muted: "#444444", zebra: null, rule: "#9ca3af", titleColor: "#000000" }),
  },
  {
    id: "fax-grid",
    name: "Black and white grid",
    group: msg("Print"),
    description: "Full black grid that survives photocopying and fax.",
    tags: ["photocopy", "monochrome", "grid"],
    style: style({ headBg: "#e5e5e5", headInk: "#000000", ink: "#000000", muted: "#333333", zebra: null, borders: "grid", rule: "#000000", titleColor: "#000000" }),
  },
  {
    id: "large-print",
    name: "Large print",
    group: msg("Print"),
    description: "12-point text and roomy rows for easier reading on paper.",
    tags: ["accessibility", "low vision", "big text"],
    style: style({ fontSize: 12, padding: 6, headBg: "#1e293b", zebra: "#f1f5f9", titleColor: "#1e293b" }),
  },
  {
    id: "outline-box",
    name: "Outline box",
    group: msg("Print"),
    description: "One frame around the table with row rules inside, nothing filled.",
    tags: ["frame", "border"],
    style: style({ headBg: "#ffffff", headInk: "#1f2937", zebra: null, borders: "outer", rule: "#6b7280", titleColor: "#1f2937" }),
  },
  // ------------------------------------------------------------ academic
  {
    id: "journal",
    name: "Journal table",
    group: msg("Academic"),
    description: "Serif type, no fills and a rule under the header, like a table in a paper.",
    tags: ["research", "thesis", "paper", "apa"],
    style: style({ font: "times", fontSize: 10, headBg: "#ffffff", headInk: "#000000", ink: "#000000", zebra: null, rule: "#bdbdbd", titleColor: "#000000", titleAlign: "center", accent: "#000000" }),
  },
  {
    id: "lab-results",
    name: "Lab results",
    group: msg("Academic"),
    description: "Cool blue grid for measurements and experiment logs.",
    tags: ["science", "measurements", "experiment"],
    style: style({ headBg: "#1d4ed8", titleColor: "#1e3a8a", borders: "grid", rule: "#c7d2fe", zebra: "#f5f7ff" }),
  },
  {
    id: "gradebook",
    name: "Gradebook",
    group: msg("Academic"),
    description: "Plum header and stripes for marks, attendance and class lists.",
    tags: ["school", "marks", "attendance", "teacher"],
    style: style({ headBg: "#6b21a8", titleColor: "#581c87", zebra: "#faf5ff", rule: "#e9d5ff" }),
  },
  // ------------------------------------------------------------ colour
  {
    id: "violet-pop",
    name: "Violet pop",
    group: msg("Colour"),
    description: "Bright violet band and stripes for newsletters and team updates.",
    tags: ["bright", "team", "fun"],
    style: style({ band: true, headBg: "#6d28d9", titleColor: "#6d28d9", zebra: "#f5f3ff", rule: "#ddd6fe" }),
  },
  {
    id: "forest",
    name: "Forest",
    group: msg("Colour"),
    description: "Deep green header on a faint sage page.",
    tags: ["green", "nature", "calm"],
    style: style({ paper: "#fbfdf9", headBg: "#166534", titleColor: "#14532d", zebra: "#f0f7ee", rule: "#d6e7d2" }),
  },
  {
    id: "rose",
    name: "Rose",
    group: msg("Colour"),
    description: "Soft rose header and stripes for event and guest lists.",
    tags: ["events", "guests", "wedding", "pink"],
    style: style({ headBg: "#be185d", titleColor: "#9d174d", zebra: "#fdf2f8", rule: "#fbcfe8", titleAlign: "center" }),
  },
  {
    id: "sunrise",
    name: "Sunrise",
    group: msg("Colour"),
    description: "Golden band over a cream page for menus, price lists and schedules.",
    tags: ["price list", "menu", "schedule", "warm"],
    style: style({ band: true, paper: "#fffdf7", headBg: "#ca8a04", headInk: "#1c1917", titleColor: "#854d0e", zebra: "#fef9e7", rule: "#f1e3b5" }),
  },
];

export const DEFAULT_REPORT_TEMPLATE = REPORT_TEMPLATES[0];
