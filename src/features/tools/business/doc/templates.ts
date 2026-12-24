import type { DocKind } from "./model";
import { msg } from "@/i18n/msg";

/**
 * Document templates: pure data. Each entry is a layout recipe that the PDF
 * engine (pdf.ts) and the gallery thumbnail (TemplateThumb.tsx) both read, so
 * the picker shows exactly what the PDF draws. Every template renders every
 * tax mode (GST, VAT, sales tax, none), A4 and Letter, and many pages; thermal
 * templates print on a continuous 80 mm or 58 mm roll instead.
 *
 * All designs are original. Use-case templates add their own optional fields
 * (EXTRA_FIELDS) and their own sample data (samples.ts).
 */

/** Font families (all OFL, all with ₹ and €), embedded in the PDF. */
export type FontSet = "noto" | "serif" | "garamond" | "mono" | "geo" | "rounded" | "dm" | "display";

export type TemplateStyle = {
  /** Page-top layout. */
  header: "split" | "band" | "centered" | "rail" | "framed" | "letterhead" | "stripe" | "panel";
  /** Rule under a split/stripe/panel/centered header. */
  divider?: "accent" | "ink" | "double" | "none";
  /** Header band colour ("band" header). */
  band?: "accent" | "ink";
  /** Title strip under a letterhead (Indian tax-invoice style). */
  titleBar?: boolean;
  /** Body font and (optionally) a different title font. */
  font: FontSet;
  title?: FontSet;
  titleCase?: "upper" | "title";
  titleColor?: "accent" | "ink";
  /** Bold (default) or regular title weight. */
  titleWeight?: "bold" | "regular";
  titleSize?: number;
  /** Number / date block: label-value list or a grid of boxes. */
  meta?: "list" | "grid";
  table: "ruled" | "zebra" | "grid" | "plain";
  head: "fill" | "soft" | "ink" | "rule";
  totals: "fill" | "soft" | "rule" | "boxed" | "double";
  parties?: "plain" | "boxed" | "cards" | "rule";
  footer?: "plain" | "bar" | "band";
  /** Body text size in pt (default 9). */
  size?: number;
  /** Per-line taxable value and tax amounts (GST: CGST/SGST or IGST columns). */
  lineTax?: boolean;
  /** HSN/SAC-wise GST summary instead of rate-wise. */
  hsnSummary?: boolean;
  /** Ship-to / deliver-to block drawn large, for sticking on a parcel. */
  bigAddress?: boolean;
  /** Continuous thermal roll (mm). */
  roll?: 80 | 58;
};

/** Optional fields that use-case templates add to the document. */
export const EXTRA_FIELDS = {
  copyLabel: { label: msg("Copy marking"), hint: msg("Printed top right, e.g. Original for recipient, Duplicate for transporter."), place: "top" },
  reverseCharge: { label: msg("Reverse charge"), hint: msg("Yes or No (CGST Rule 46)."), place: "meta" },
  transportMode: { label: msg("Transport mode"), hint: msg("Road, rail, air, courier, hand delivery."), place: "meta" },
  vehicleNo: { label: msg("Vehicle no."), place: "meta" },
  ewayBill: { label: msg("E-way bill no."), place: "meta" },
  lrNo: { label: msg("LR / consignment no."), place: "meta" },
  transporter: { label: msg("Transporter"), place: "meta" },
  fromPlace: { label: msg("From"), hint: msg("Loading point"), place: "meta" },
  toPlace: { label: msg("To"), hint: msg("Unloading point"), place: "meta" },
  driver: { label: msg("Driver"), place: "meta" },
  iec: { label: msg("IEC"), hint: msg("Importer-Exporter Code"), place: "meta" },
  lut: { label: msg("LUT / bond ARN"), hint: msg("For zero-rated exports without IGST."), place: "meta" },
  portLoading: { label: msg("Port of loading"), place: "meta" },
  portDischarge: { label: msg("Port of discharge"), place: "meta" },
  incoterm: { label: msg("Incoterms"), hint: msg("e.g. FOB Nhava Sheva, CIF Rotterdam"), place: "meta" },
  originCountry: { label: msg("Country of origin"), place: "meta" },
  destCountry: { label: msg("Final destination"), place: "meta" },
  packages: { label: msg("No. of packages"), place: "meta" },
  netWeight: { label: msg("Net weight"), place: "meta" },
  grossWeight: { label: msg("Gross weight"), place: "meta" },
  patient: { label: msg("Patient"), place: "meta" },
  patientInfo: { label: msg("Age / sex"), place: "meta" },
  doctor: { label: msg("Consultant"), place: "meta" },
  regNo: { label: msg("Registration no."), hint: msg("Medical council or clinic registration."), place: "meta" },
  matter: { label: msg("Matter"), place: "meta" },
  caseNo: { label: msg("Case / file no."), place: "meta" },
  student: { label: msg("Student"), place: "meta" },
  batch: { label: msg("Class / batch"), place: "meta" },
  term: { label: msg("Fee period"), place: "meta" },
  tableNo: { label: msg("Table"), place: "meta" },
  covers: { label: msg("Guests"), place: "meta" },
  server: { label: msg("Served by"), place: "meta" },
  orderNo: { label: msg("Order ID"), place: "meta" },
  channel: { label: msg("Sales channel"), hint: msg("Your store, marketplace or app."), place: "meta" },
  awb: { label: msg("AWB / tracking no."), place: "meta" },
  property: { label: msg("Property"), place: "meta" },
  rentPeriod: { label: msg("Rent period"), place: "meta" },
  plan: { label: msg("Plan"), place: "meta" },
  billingPeriod: { label: msg("Billing period"), place: "meta" },
  accountId: { label: msg("Account ID"), place: "meta" },
  eventDate: { label: msg("Event date"), place: "meta" },
  venue: { label: msg("Venue"), place: "meta" },
  package: { label: msg("Package"), place: "meta" },
  site: { label: msg("Site"), place: "meta" },
  workOrder: { label: msg("Work order no."), place: "meta" },
  raBill: { label: msg("Running bill no."), place: "meta" },
  donorPan: { label: msg("Donor PAN"), place: "meta" },
  reg80g: { label: msg("80G registration no."), place: "meta" },
  engagement: { label: msg("Engagement"), place: "meta" },
  sprint: { label: msg("Sprint / milestone"), place: "meta" },
  retainerHours: { label: msg("Hours included"), place: "meta" },
  weekEnding: { label: msg("Week ending"), place: "meta" },
  approver: { label: msg("Approver"), place: "meta" },
  trip: { label: msg("Trip"), place: "meta" },
  costCentre: { label: msg("Cost centre"), place: "meta" },
  distance: { label: msg("Distance"), hint: msg("e.g. 412 km"), place: "meta" },
  ratePerKm: { label: msg("Rate per km"), place: "meta" },
  voucherRef: { label: msg("Cash book ref."), place: "meta" },
  cardLast4: { label: msg("Card ending"), place: "meta" },
  statementPeriod: { label: msg("Statement period"), place: "meta" },
  reasonTransport: { label: msg("Reason for transport"), hint: msg("Job work, supply on approval, branch transfer…"), place: "meta" },
  packedBy: { label: msg("Packed by"), place: "meta" },
  giftMessage: { label: msg("Gift message"), hint: msg("Printed in a box on the slip."), place: "box" },
} as const satisfies Record<string, { label: string; hint?: string; place: "meta" | "top" | "box" }>;

export type ExtraKey = keyof typeof EXTRA_FIELDS;

/** Sample business profiles (samples.ts). */
export type SampleId =
  | "studio" | "writer" | "systems" | "devshop" | "interiors" | "marketing" | "photo" | "trading" | "agency"
  | "gst" | "freelance" | "consulting" | "construction" | "clinic" | "legal" | "tuition" | "restaurant" | "ecommerce"
  | "export" | "rental" | "saas" | "transport" | "events" | "nonprofit" | "retail" | "cafe" | "kirana"
  | "warehouse" | "gift" | "challan" | "wholesale" | "parcel" | "weekly" | "retainer" | "sprint"
  | "travel" | "mileage" | "pettycash" | "card";

export type DocTemplate = {
  id: string;
  name: string;
  group: string;
  description: string;
  tags?: string[];
  kinds: readonly DocKind[];
  /** Accent colour applied when the template is chosen (the person can still change it). */
  accent: string;
  style: TemplateStyle;
  /** Optional fields this template adds, for every kind unless `fieldsFor` overrides it. */
  fields?: ExtraKey[];
  fieldsFor?: Partial<Record<DocKind, ExtraKey[]>>;
  /** Values filled into empty fields when the template is chosen. */
  defaults?: Partial<Record<ExtraKey, string>>;
  /** Default declaration (a boxed statement near the end), per kind or for all. */
  declaration?: string | Partial<Record<DocKind, string>>;
  /** Default document titles per kind. */
  titles?: Partial<Record<DocKind, string>>;
  /** Packing slips: show a bin / location column (stored in the item's category). */
  binColumn?: boolean;
  /** Column label for the item code in standard and time rows (default HSN/SAC under GST, else "Code"). */
  codeLabel?: string;
  sample: SampleId;
};

const ALL: readonly DocKind[] = ["invoice", "receipt", "quotation", "bill", "proforma", "purchase-order", "credit-note", "packing-slip", "expense-report", "timesheet"];
const TAXED: readonly DocKind[] = ["invoice", "receipt", "quotation", "bill", "proforma", "purchase-order", "credit-note", "timesheet"];

const GST_FIELDS: ExtraKey[] = ["copyLabel", "reverseCharge", "transportMode", "vehicleNo", "ewayBill"];

export const TEMPLATES: DocTemplate[] = [
  // ---------------- Essentials (every document type) ----------------
  {
    id: "classic",
    name: "Classic",
    group: msg("Essentials"),
    description: "Logo and details on the left, title and numbers on the right, a solid colour table header. Safe for any business.",
    tags: ["standard", "simple", "default"],
    kinds: ALL,
    accent: "#5b3df5",
    style: { header: "split", divider: "accent", font: "noto", titleCase: "upper", titleColor: "accent", table: "zebra", head: "fill", totals: "fill", parties: "plain", footer: "plain" },
    sample: "studio",
  },
  {
    id: "modern",
    name: "Modern Band",
    group: msg("Essentials"),
    description: "A full-width colour band with the title, a tinted strip of key numbers and three address columns.",
    tags: ["colour", "band", "contemporary"],
    kinds: ALL,
    accent: "#0f766e",
    style: { header: "band", band: "accent", font: "noto", titleCase: "upper", meta: "grid", table: "ruled", head: "soft", totals: "soft", parties: "plain", footer: "bar" },
    sample: "studio",
  },
  {
    id: "minimal",
    name: "Minimal",
    group: msg("Essentials"),
    description: "Black text, thin rules and lots of white space. Prints well in greyscale.",
    tags: ["clean", "simple", "black and white", "print"],
    kinds: ALL,
    accent: "#111827",
    style: { header: "split", divider: "ink", font: "noto", titleCase: "title", titleColor: "ink", titleWeight: "regular", titleSize: 24, table: "plain", head: "rule", totals: "rule", parties: "plain", footer: "plain" },
    sample: "writer",
  },
  {
    id: "corporate",
    name: "Corporate",
    group: msg("Essentials"),
    description: "Centred letterhead, boxed address panels and a navy table: the formal look large clients expect.",
    tags: ["company", "formal", "enterprise", "b2b", "navy"],
    kinds: ALL,
    accent: "#1e3a5f",
    style: { header: "letterhead", divider: "double", font: "noto", titleCase: "upper", titleColor: "ink", meta: "grid", table: "ruled", head: "ink", totals: "boxed", parties: "boxed", footer: "bar" },
    sample: "systems",
  },
  {
    id: "minimal-mono",
    name: "Minimal Mono",
    group: msg("Essentials"),
    description: "Monospaced type, no colour and accounting-style double rules under the total. For developers and studios.",
    tags: ["monospace", "typewriter", "developer", "black and white"],
    kinds: ALL,
    accent: "#111111",
    style: { header: "split", divider: "ink", font: "mono", titleCase: "upper", titleColor: "ink", titleSize: 20, size: 8.4, table: "plain", head: "rule", totals: "double", parties: "plain", footer: "plain" },
    sample: "devshop",
  },
  {
    id: "elegant-serif",
    name: "Elegant Serif",
    group: msg("Essentials"),
    description: "Garamond type, a centred title and fine double rules. Suits boutiques, designers and premium services.",
    tags: ["serif", "luxury", "boutique", "premium", "classic"],
    kinds: ALL,
    accent: "#7a5c2e",
    style: { header: "centered", divider: "double", font: "garamond", titleCase: "title", titleColor: "accent", titleSize: 26, size: 10, table: "ruled", head: "rule", totals: "double", parties: "plain", footer: "plain" },
    sample: "interiors",
  },
  {
    id: "bold-band",
    name: "Bold Colour Band",
    group: msg("Essentials"),
    description: "Big geometric type in a strong colour band, tinted address cards and a coloured footer.",
    tags: ["bold", "bright", "marketing", "brand"],
    kinds: ALL,
    accent: "#c2410c",
    style: { header: "band", band: "accent", font: "geo", titleCase: "upper", meta: "grid", titleSize: 26, table: "zebra", head: "ink", totals: "fill", parties: "cards", footer: "band" },
    sample: "marketing",
  },
  {
    id: "sidebar",
    name: "Sidebar",
    group: msg("Essentials"),
    description: "A coloured rail down the left edge with the document title, and accent-ruled address blocks.",
    tags: ["side bar", "rail", "creative", "vertical"],
    kinds: ALL,
    accent: "#7c3aed",
    style: { header: "rail", divider: "none", font: "noto", titleCase: "upper", titleColor: "accent", table: "ruled", head: "soft", totals: "soft", parties: "rule", footer: "plain" },
    sample: "photo",
  },
  {
    id: "boxed-ledger",
    name: "Boxed Ledger",
    group: msg("India GST"),
    description: "Everything in a ruled grid, the way Indian accounting software prints: HSN-wise tax summary, amount in words, declaration and signatory box.",
    tags: ["tally style", "grid", "boxed", "gst", "accounting", "trader"],
    kinds: ALL,
    accent: "#111827",
    style: { header: "framed", font: "noto", titleCase: "upper", titleColor: "ink", size: 8.4, meta: "grid", table: "grid", head: "rule", totals: "boxed", parties: "boxed", footer: "plain", hsnSummary: true },
    fields: GST_FIELDS,
    fieldsFor: { "packing-slip": ["copyLabel", "transportMode", "vehicleNo", "ewayBill"], "expense-report": [] },
    defaults: { copyLabel: "Original for recipient", reverseCharge: "No" },
    declaration: { invoice: "We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct.", bill: "We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct." },
    sample: "trading",
  },
  {
    id: "agency",
    name: "Agency",
    group: msg("Creative"),
    description: "Dark header band with a colour stripe, striped table and a strong total. For studios billing retainers and projects.",
    tags: ["dark", "studio", "creative agency", "marketing"],
    kinds: ALL,
    accent: "#15803d",
    style: { header: "band", band: "ink", font: "geo", titleCase: "upper", meta: "grid", table: "zebra", head: "soft", totals: "fill", parties: "plain", footer: "bar" },
    sample: "agency",
  },

  // ---------------- India GST ----------------
  {
    id: "gst-tax-invoice",
    name: "GST Tax Invoice",
    group: msg("India GST"),
    description: "Classic Indian tax invoice with every CGST Rule 46 field: GSTINs, place of supply, HSN/SAC, per-line CGST/SGST or IGST, reverse charge and copy marking.",
    tags: ["gst", "tax invoice", "rule 46", "cgst", "sgst", "igst", "hsn", "india"],
    kinds: TAXED,
    accent: "#1e40af",
    style: { header: "letterhead", titleBar: true, divider: "none", font: "noto", titleCase: "upper", meta: "grid", size: 8.3, table: "grid", head: "soft", totals: "boxed", parties: "boxed", footer: "plain", lineTax: true, hsnSummary: true },
    fields: GST_FIELDS,
    fieldsFor: { quotation: ["copyLabel"], "purchase-order": ["copyLabel"], receipt: ["copyLabel", "reverseCharge"], timesheet: ["copyLabel", "reverseCharge"] },
    defaults: { copyLabel: "Original for recipient", reverseCharge: "No" },
    titles: { invoice: "Tax Invoice", bill: "Tax Invoice", timesheet: "Tax Invoice", receipt: "Receipt Voucher" },
    sample: "gst",
  },

  // ---------------- Professional ----------------
  {
    id: "consulting",
    name: "Consulting",
    group: msg("Professional"),
    description: "Quiet serif type on a tinted header panel, with an engagement reference. For consultants, CAs and advisers.",
    tags: ["consultant", "advisory", "professional services", "chartered accountant", "serif"],
    kinds: ["invoice", "receipt", "quotation", "proforma", "purchase-order", "credit-note", "timesheet", "expense-report"],
    accent: "#334155",
    style: { header: "panel", divider: "none", font: "serif", titleCase: "title", titleColor: "ink", titleSize: 24, size: 9.4, table: "ruled", head: "rule", totals: "rule", parties: "plain", footer: "plain" },
    fields: ["engagement"],
    titles: { quotation: "Fee Proposal" },
    sample: "consulting",
  },
  {
    id: "legal",
    name: "Legal",
    group: msg("Professional"),
    description: "Formal serif fee note with matter and case numbers, double rules and a signature line. For advocates and law firms.",
    tags: ["lawyer", "advocate", "law firm", "fee note", "attorney", "serif"],
    kinds: ["invoice", "receipt", "quotation", "proforma", "credit-note", "timesheet", "expense-report"],
    accent: "#7f1d1d",
    style: { header: "centered", divider: "double", font: "serif", titleCase: "upper", titleColor: "ink", titleSize: 20, size: 9.4, table: "ruled", head: "rule", totals: "double", parties: "plain", footer: "plain" },
    fields: ["matter", "caseNo"],
    titles: { invoice: "Fee Note", quotation: "Fee Estimate", "expense-report": "Disbursements" },
    sample: "legal",
  },
  {
    id: "medical",
    name: "Medical / Clinic",
    group: msg("Professional"),
    description: "Clean clinic bill with patient, age/sex, consultant and registration number. Medical services usually carry no GST.",
    tags: ["doctor", "clinic", "hospital", "dental", "physiotherapy", "pharmacy", "patient"],
    kinds: ["invoice", "receipt", "quotation", "bill", "proforma", "purchase-order", "credit-note", "timesheet"],
    accent: "#0e7490",
    style: { header: "panel", divider: "none", font: "noto", titleCase: "upper", titleColor: "accent", table: "ruled", head: "soft", totals: "soft", parties: "cards", footer: "bar" },
    fields: ["patient", "patientInfo", "doctor", "regNo"],
    fieldsFor: { "purchase-order": ["regNo"], timesheet: ["patient", "doctor"] },
    titles: { bill: "Medical Bill", invoice: "Medical Invoice", quotation: "Treatment Estimate", timesheet: "Care Visits Invoice" },
    sample: "clinic",
  },
  {
    id: "education",
    name: "Education / Tuition",
    group: msg("Professional"),
    description: "Friendly rounded type with student, class and fee period. For coaching centres, tutors and schools.",
    tags: ["school", "tuition", "coaching", "fees", "student", "academy"],
    kinds: ["invoice", "receipt", "quotation", "bill", "proforma", "credit-note", "timesheet"],
    accent: "#2563eb",
    style: { header: "stripe", divider: "accent", font: "rounded", titleCase: "upper", titleColor: "accent", table: "zebra", head: "fill", totals: "fill", parties: "cards", footer: "bar" },
    fields: ["student", "batch", "term"],
    titles: { invoice: "Fee Invoice", receipt: "Fee Receipt", bill: "Fee Bill", quotation: "Fee Quote", timesheet: "Tuition Invoice" },
    sample: "tuition",
  },

  // ---------------- Creative ----------------
  {
    id: "freelancer",
    name: "Freelancer",
    group: msg("Creative"),
    description: "A display serif title, tinted address cards and a colour stripe. For designers, writers and other solo creatives.",
    tags: ["freelance", "designer", "creative", "solo", "portfolio"],
    kinds: ["invoice", "receipt", "quotation", "bill", "proforma", "credit-note", "timesheet", "expense-report"],
    accent: "#be185d",
    style: { header: "stripe", divider: "none", font: "noto", title: "display", titleCase: "title", titleColor: "accent", titleSize: 28, table: "plain", head: "rule", totals: "soft", parties: "cards", footer: "bar" },
    sample: "freelance",
  },
  {
    id: "event",
    name: "Event / Photography",
    group: msg("Creative"),
    description: "Elegant centred header with event date, venue and package. For photographers, decorators and planners.",
    tags: ["wedding", "photographer", "event planner", "decor", "dj", "videography"],
    kinds: ["invoice", "receipt", "quotation", "proforma", "credit-note", "timesheet", "expense-report"],
    accent: "#a16207",
    style: { header: "centered", divider: "accent", font: "noto", title: "display", titleCase: "title", titleColor: "accent", titleSize: 28, table: "plain", head: "rule", totals: "rule", parties: "plain", footer: "plain" },
    fields: ["eventDate", "venue", "package"],
    sample: "events",
  },

  // ---------------- Industry ----------------
  {
    id: "construction",
    name: "Construction / Contractor",
    group: msg("Industry"),
    description: "Heavy dark header, ruled grid and site, work order and running-bill numbers. For contractors, builders and site work.",
    tags: ["contractor", "builder", "civil", "interior works", "site", "ra bill", "work order"],
    kinds: ALL,
    accent: "#a16207",
    style: { header: "band", band: "ink", font: "geo", titleCase: "upper", meta: "grid", table: "grid", head: "ink", totals: "boxed", parties: "boxed", footer: "bar", size: 8.6 },
    fields: ["site", "workOrder", "raBill"],
    fieldsFor: { quotation: ["site"], "purchase-order": ["site", "workOrder"], "packing-slip": ["site", "vehicleNo"], "expense-report": ["site"], timesheet: ["site", "workOrder"], receipt: ["site"] },
    titles: { invoice: "Running Bill", "packing-slip": "Material Delivery Note", timesheet: "Labour Invoice", "expense-report": "Site Expense Report", quotation: "Estimate" },
    sample: "construction",
  },
  {
    id: "restaurant",
    name: "Restaurant",
    group: msg("Industry"),
    description: "Warm display type with table, guests and server, for dine-in bills, catering invoices and supplier orders.",
    tags: ["cafe", "food", "catering", "hotel", "bar", "dine in"],
    kinds: ["invoice", "receipt", "quotation", "bill", "purchase-order"],
    accent: "#9f1239",
    style: { header: "centered", divider: "ink", font: "noto", title: "display", titleCase: "title", titleColor: "accent", titleSize: 26, table: "plain", head: "rule", totals: "double", parties: "plain", footer: "plain" },
    fields: ["tableNo", "covers", "server"],
    fieldsFor: { invoice: ["eventDate", "covers", "venue"], quotation: ["eventDate", "covers", "venue"], "purchase-order": [] },
    titles: { invoice: "Catering Invoice", quotation: "Catering Quote" },
    sample: "restaurant",
  },
  {
    id: "rental",
    name: "Rental",
    group: msg("Industry"),
    description: "Rent invoices and receipts with the property and rent period up front. For landlords and equipment hire.",
    tags: ["rent", "landlord", "tenant", "lease", "property", "hire"],
    kinds: ["invoice", "receipt", "quotation", "bill", "proforma", "credit-note"],
    accent: "#4d7c0f",
    style: { header: "split", divider: "accent", font: "noto", title: "serif", titleCase: "title", titleColor: "accent", titleSize: 24, table: "ruled", head: "rule", totals: "boxed", parties: "rule", footer: "plain" },
    fields: ["property", "rentPeriod"],
    titles: { invoice: "Rent Invoice", receipt: "Rent Receipt", quotation: "Rental Quote" },
    sample: "rental",
  },
  {
    id: "saas",
    name: "Subscription / SaaS",
    group: msg("Industry"),
    description: "Crisp product-style invoice with plan, billing period and account ID. For software, memberships and subscriptions.",
    tags: ["software", "subscription", "membership", "recurring", "startup", "cloud"],
    kinds: ["invoice", "receipt", "quotation", "proforma", "purchase-order", "credit-note"],
    accent: "#4f46e5",
    style: { header: "stripe", divider: "none", font: "dm", titleCase: "title", titleColor: "ink", titleSize: 24, table: "ruled", head: "rule", totals: "soft", parties: "plain", footer: "plain" },
    fields: ["plan", "billingPeriod", "accountId"],
    fieldsFor: { "purchase-order": ["plan", "billingPeriod"] },
    sample: "saas",
  },
  {
    id: "nonprofit",
    name: "Non-profit",
    group: msg("Industry"),
    description: "Donation receipt with the donor's PAN and an optional section 80G note, plus matching invoices and claims for trusts and NGOs.",
    tags: ["ngo", "trust", "donation", "charity", "80g", "society"],
    kinds: ["receipt", "invoice", "bill", "purchase-order", "packing-slip", "expense-report"],
    accent: "#15803d",
    style: { header: "letterhead", divider: "accent", font: "serif", titleCase: "upper", titleColor: "accent", meta: "grid", table: "ruled", head: "soft", totals: "rule", parties: "plain", footer: "plain" },
    fields: ["reg80g"],
    fieldsFor: { receipt: ["donorPan", "reg80g"], "packing-slip": ["vehicleNo"], "expense-report": [] },
    declaration: { receipt: "Donations to this organisation qualify for deduction under section 80G of the Income-tax Act, 1961, subject to the limits and conditions of that section. Delete this note if it does not apply." },
    titles: { receipt: "Donation Receipt", "packing-slip": "Relief Dispatch Note", "expense-report": "Volunteer Expense Claim" },
    sample: "nonprofit",
  },

  // ---------------- Retail & receipts ----------------
  {
    id: "retail",
    name: "Retail / Shop",
    group: msg("Retail & receipts"),
    description: "Compact shop bill on A4 or Letter: dark table header, boxed total, return policy at the bottom.",
    tags: ["shop", "store", "kirana", "cash memo", "counter", "estimate"],
    kinds: ["invoice", "receipt", "quotation", "bill", "purchase-order", "credit-note", "packing-slip"],
    accent: "#b45309",
    style: { header: "split", divider: "ink", font: "noto", titleCase: "upper", titleColor: "ink", size: 8.6, table: "ruled", head: "ink", totals: "boxed", parties: "plain", footer: "plain" },
    titles: { receipt: "Cash Memo", quotation: "Estimate", "credit-note": "Sales Return", "packing-slip": "Delivery Note" },
    sample: "retail",
  },
  {
    id: "ecommerce",
    name: "E-commerce",
    group: msg("Retail & receipts"),
    description: "Order ID, sales channel and tracking number on the invoice, return note and parcel slip. For online sellers.",
    tags: ["online store", "marketplace", "d2c", "shopify", "seller", "order"],
    kinds: ["invoice", "receipt", "bill", "proforma", "purchase-order", "credit-note", "packing-slip"],
    accent: "#c2410c",
    style: { header: "split", divider: "accent", font: "noto", titleCase: "upper", titleColor: "accent", table: "zebra", head: "soft", totals: "soft", parties: "cards", footer: "bar" },
    fields: ["orderNo", "channel", "awb"],
    fieldsFor: { "purchase-order": [], proforma: ["orderNo", "channel"], "packing-slip": ["channel", "awb"] },
    titles: { "credit-note": "Return Credit Note" },
    sample: "ecommerce",
  },
  {
    id: "thermal-80",
    name: "Thermal 80 mm",
    group: msg("Retail & receipts"),
    description: "Till-roll receipt for 80 mm thermal printers: centred shop header, item lines, tax summary and a thank-you line.",
    tags: ["pos", "till", "thermal printer", "roll", "counter", "80mm"],
    kinds: ["receipt", "bill"],
    accent: "#111111",
    style: { header: "split", font: "mono", table: "plain", head: "rule", totals: "rule", roll: 80, size: 7.6 },
    sample: "cafe",
  },
  {
    id: "thermal-58",
    name: "Thermal 58 mm",
    group: msg("Retail & receipts"),
    description: "Narrow 58 mm roll for pocket and Bluetooth receipt printers. Short lines, nothing cut off.",
    tags: ["pos", "mobile printer", "bluetooth", "roll", "58mm", "kirana"],
    kinds: ["receipt", "bill"],
    accent: "#111111",
    style: { header: "split", font: "mono", table: "plain", head: "rule", totals: "rule", roll: 58, size: 6.6 },
    sample: "kirana",
  },

  // ---------------- Trade & shipping ----------------
  {
    id: "export",
    name: "Export",
    group: msg("Trade & shipping"),
    description: "Export invoice and packing list with IEC, LUT, ports, Incoterms, origin and destination in a ruled grid.",
    tags: ["export invoice", "commercial invoice", "lut", "iec", "packing list", "shipping", "international"],
    kinds: ["invoice", "quotation", "proforma", "purchase-order", "credit-note", "packing-slip"],
    accent: "#1e3a8a",
    style: { header: "letterhead", titleBar: true, font: "noto", titleCase: "upper", meta: "grid", size: 8.4, table: "grid", head: "ink", totals: "boxed", parties: "boxed", footer: "plain" },
    fields: ["iec", "lut", "portLoading", "portDischarge", "incoterm", "originCountry", "destCountry"],
    fieldsFor: {
      "packing-slip": ["iec", "portLoading", "portDischarge", "destCountry", "packages", "netWeight", "grossWeight"],
      quotation: ["incoterm", "portLoading", "originCountry"],
      "purchase-order": ["incoterm", "portLoading", "portDischarge"],
    },
    declaration: {
      invoice: "Supply meant for export under LUT without payment of integrated tax. We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct.",
      "packing-slip": "We declare that the contents, quantities and weights shown in this packing list are true and correct.",
    },
    titles: { invoice: "Export Invoice", "packing-slip": "Packing List", quotation: "Export Quotation" },
    sample: "export",
  },
  {
    id: "transport",
    name: "Transport / Logistics",
    group: msg("Trade & shipping"),
    description: "Freight bill with LR number, vehicle, route, driver and e-way bill. For transporters, fleet owners and couriers.",
    tags: ["freight", "truck", "lorry receipt", "gta", "courier", "fleet", "logistics"],
    kinds: ["invoice", "receipt", "quotation", "bill", "purchase-order", "credit-note", "packing-slip", "expense-report"],
    accent: "#0369a1",
    style: { header: "band", band: "accent", font: "noto", titleCase: "upper", meta: "grid", table: "grid", head: "fill", totals: "boxed", parties: "boxed", footer: "bar", size: 8.6 },
    fields: ["lrNo", "vehicleNo", "fromPlace", "toPlace", "driver", "ewayBill"],
    fieldsFor: { quotation: ["fromPlace", "toPlace"], "purchase-order": ["fromPlace", "toPlace"], "packing-slip": ["lrNo", "vehicleNo", "transporter", "ewayBill"], "expense-report": ["vehicleNo", "fromPlace", "toPlace", "driver"], receipt: ["lrNo"] },
    titles: { invoice: "Freight Invoice", bill: "Freight Bill", quotation: "Freight Quote", "packing-slip": "Delivery Note", "expense-report": "Trip Expense Sheet" },
    sample: "transport",
  },
  {
    id: "delivery-challan",
    name: "Delivery Challan",
    group: msg("Trade & shipping"),
    description: "GST delivery challan (Rule 55) for goods moved without a sale: job work, approval, branch transfer. Copy marking and vehicle details.",
    tags: ["challan", "rule 55", "job work", "gst", "dispatch", "transfer"],
    kinds: ["packing-slip"],
    accent: "#7c2d12",
    style: { header: "letterhead", titleBar: true, font: "noto", titleCase: "upper", meta: "grid", table: "grid", head: "soft", totals: "boxed", parties: "boxed", footer: "plain" },
    fields: ["copyLabel", "reasonTransport", "transportMode", "vehicleNo", "ewayBill"],
    defaults: { copyLabel: "Original for consignee", reasonTransport: "Job work" },
    declaration: "Goods are sent for the reason stated above and not as a sale. Please sign and return the duplicate copy.",
    titles: { "packing-slip": "Delivery Challan" },
    sample: "challan",
  },
  {
    id: "dispatch-note",
    name: "B2B Dispatch Note",
    group: msg("Trade & shipping"),
    description: "Wholesale dispatch with transporter, LR number, package count and gross weight, signed on receipt.",
    tags: ["wholesale", "distributor", "b2b", "dispatch", "consignment"],
    kinds: ["packing-slip"],
    accent: "#155e75",
    style: { header: "band", band: "accent", font: "noto", titleCase: "upper", meta: "grid", table: "zebra", head: "soft", totals: "soft", parties: "cards", footer: "bar" },
    fields: ["transporter", "lrNo", "packages", "grossWeight"],
    titles: { "packing-slip": "Dispatch Note" },
    sample: "wholesale",
  },
  {
    id: "pick-pack",
    name: "Pick and Pack List",
    group: msg("Trade & shipping"),
    description: "Warehouse list with a bin / location column and tick boxes, sorted for picking, with packer and package count.",
    tags: ["warehouse", "picking", "fulfilment", "bin location", "checklist"],
    kinds: ["packing-slip"],
    accent: "#334155",
    style: { header: "split", divider: "ink", font: "noto", titleCase: "upper", titleColor: "ink", table: "grid", head: "ink", totals: "boxed", parties: "plain", footer: "plain" },
    fields: ["packedBy", "packages"],
    binColumn: true,
    titles: { "packing-slip": "Pick and Pack List" },
    sample: "warehouse",
  },
  {
    id: "parcel-slip",
    name: "Parcel Slip",
    group: msg("Trade & shipping"),
    description: "A large, boxed delivery address you can cut out and stick on the parcel, with the packing list underneath.",
    tags: ["shipping label", "courier", "parcel", "address label", "online order"],
    kinds: ["packing-slip"],
    accent: "#111827",
    style: { header: "split", divider: "ink", font: "geo", titleCase: "upper", titleColor: "ink", table: "ruled", head: "rule", totals: "rule", parties: "boxed", footer: "plain", bigAddress: true },
    fields: ["awb", "channel"],
    sample: "parcel",
  },
  {
    id: "gift-slip",
    name: "Gift Packing Slip",
    group: msg("Trade & shipping"),
    description: "A gift slip with no prices, an elegant serif header and a boxed personal message.",
    tags: ["gift", "present", "message", "boutique", "no prices"],
    kinds: ["packing-slip"],
    accent: "#9d174d",
    style: { header: "centered", divider: "accent", font: "garamond", titleCase: "title", titleColor: "accent", titleSize: 26, size: 10, table: "plain", head: "rule", totals: "rule", parties: "plain", footer: "plain" },
    fields: ["giftMessage"],
    titles: { "packing-slip": "Gift Packing Slip" },
    sample: "gift",
  },

  // ---------------- Time & expenses ----------------
  {
    id: "weekly-timesheet",
    name: "Weekly Timesheet",
    group: msg("Time & expenses"),
    description: "Day-by-day hours in a ruled grid with week ending and approver, billed at your hourly rate.",
    tags: ["weekly", "hours", "contractor", "staffing", "approval"],
    kinds: ["timesheet"],
    accent: "#0f766e",
    style: { header: "split", divider: "accent", font: "noto", titleCase: "upper", titleColor: "accent", table: "grid", head: "fill", totals: "boxed", parties: "plain", footer: "plain" },
    fields: ["weekEnding", "approver"],
    titles: { timesheet: "Timesheet Invoice" },
    sample: "weekly",
  },
  {
    id: "retainer",
    name: "Retainer",
    group: msg("Time & expenses"),
    description: "Monthly retainer invoice that shows the hours included and the work logged against them.",
    tags: ["retainer", "monthly", "support hours", "agency", "overage"],
    kinds: ["timesheet"],
    accent: "#9333ea",
    style: { header: "stripe", divider: "none", font: "dm", titleCase: "title", titleColor: "accent", titleSize: 26, table: "ruled", head: "soft", totals: "soft", parties: "cards", footer: "bar" },
    fields: ["retainerHours", "billingPeriod"],
    titles: { timesheet: "Retainer Invoice" },
    sample: "retainer",
  },
  {
    id: "dev-sprint",
    name: "Developer Sprint",
    group: msg("Time & expenses"),
    description: "Monospaced, ticket-numbered time log for software contractors, grouped by sprint or milestone.",
    tags: ["developer", "software", "it contractor", "tickets", "sprint", "jira"],
    kinds: ["timesheet"],
    accent: "#0f172a",
    style: { header: "split", divider: "ink", font: "mono", titleCase: "upper", titleColor: "ink", size: 8.2, table: "zebra", head: "ink", totals: "double", parties: "plain", footer: "plain" },
    fields: ["sprint"],
    codeLabel: "Ticket",
    sample: "sprint",
  },
  {
    id: "travel-claim",
    name: "Travel Claim",
    group: msg("Time & expenses"),
    description: "Business-trip expense claim with trip purpose, cost centre and a category summary for finance.",
    tags: ["travel", "business trip", "reimbursement", "per diem", "claim"],
    kinds: ["expense-report"],
    accent: "#0369a1",
    style: { header: "band", band: "accent", font: "noto", titleCase: "upper", meta: "grid", table: "zebra", head: "soft", totals: "fill", parties: "plain", footer: "bar" },
    fields: ["trip", "costCentre"],
    titles: { "expense-report": "Travel Expense Claim" },
    sample: "travel",
  },
  {
    id: "mileage-claim",
    name: "Mileage Claim",
    group: msg("Time & expenses"),
    description: "Fuel and mileage reimbursement with vehicle, distance and rate per km in a ruled grid.",
    tags: ["mileage", "fuel", "conveyance", "km", "vehicle"],
    kinds: ["expense-report"],
    accent: "#4d7c0f",
    style: { header: "split", divider: "accent", font: "noto", titleCase: "upper", titleColor: "accent", table: "grid", head: "fill", totals: "boxed", parties: "plain", footer: "plain" },
    fields: ["vehicleNo", "distance", "ratePerKm"],
    titles: { "expense-report": "Mileage Claim" },
    sample: "mileage",
  },
  {
    id: "petty-cash",
    name: "Petty Cash Voucher",
    group: msg("Time & expenses"),
    description: "Boxed voucher for small cash spends, with a cash book reference and receiver and approver signatures.",
    tags: ["petty cash", "voucher", "cash book", "office", "small expenses"],
    kinds: ["expense-report"],
    accent: "#111827",
    style: { header: "framed", font: "noto", titleCase: "upper", titleColor: "ink", meta: "grid", table: "grid", head: "rule", totals: "boxed", parties: "boxed", footer: "plain" },
    fields: ["voucherRef", "costCentre"],
    titles: { "expense-report": "Petty Cash Voucher" },
    sample: "pettycash",
  },
  {
    id: "card-expenses",
    name: "Company Card Report",
    group: msg("Time & expenses"),
    description: "Corporate card statement reconciliation: card ending, statement period and cost centre on a formal letterhead.",
    tags: ["corporate card", "credit card", "statement", "reconciliation"],
    kinds: ["expense-report"],
    accent: "#1e3a5f",
    style: { header: "letterhead", divider: "double", font: "noto", titleCase: "upper", titleColor: "ink", meta: "grid", table: "ruled", head: "ink", totals: "boxed", parties: "boxed", footer: "bar" },
    fields: ["cardLast4", "statementPeriod", "costCentre"],
    titles: { "expense-report": "Card Expense Report" },
    sample: "card",
  },
];

const BY_ID = new Map(TEMPLATES.map((t) => [t.id, t]));

/** Templates offered for one document type, in gallery order. */
export function templatesFor(kind: DocKind): DocTemplate[] {
  return TEMPLATES.filter((t) => t.kinds.includes(kind));
}

/** The template to use: the saved id if it exists and supports this kind, else Classic. */
export function getTemplate(id: string | undefined, kind: DocKind): DocTemplate {
  const t = id ? BY_ID.get(id) : undefined;
  return t && t.kinds.includes(kind) ? t : BY_ID.get("classic")!;
}

/** Optional fields a template shows for a kind. */
export function templateFields(t: DocTemplate, kind: DocKind): ExtraKey[] {
  return t.fieldsFor?.[kind] ?? t.fields ?? [];
}

export function templateDeclaration(t: DocTemplate, kind: DocKind): string {
  if (!t.declaration) return "";
  return typeof t.declaration === "string" ? t.declaration : (t.declaration[kind] ?? "");
}

/** Every default title any template uses (to know when a title is still a default one). */
export const TEMPLATE_TITLES = new Set(TEMPLATES.flatMap((t) => Object.values(t.titles ?? {})));
