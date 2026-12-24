import { makeTranslate, type Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";
import { getTemplate, TEMPLATE_TITLES, templateDeclaration, templateFields, TEMPLATES, type DocTemplate, type ExtraKey } from "./templates";

/**
 * Data model and pure maths for the document builder (invoices, receipts,
 * quotations, purchase orders, packing slips, expense reports…). Everything
 * here is framework-free so it can be unit-tested and shared by the form, the
 * PDF renderer and the totals panel.
 */

export type DocKind =
  | "invoice"
  | "receipt"
  | "quotation"
  | "bill"
  | "proforma"
  | "purchase-order"
  | "credit-note"
  | "packing-slip"
  | "expense-report"
  | "timesheet";

export type TaxMode = "gst" | "vat" | "sales" | "none";
export type GstSplit = "auto" | "intra" | "inter";
/** A template id from templates.ts ("classic", "gst-tax-invoice", "thermal-80"…). */
export type Template = string;
export type ItemMode = "standard" | "time" | "expense" | "packing";

export type Party = { name: string; address: string; taxId: string; email: string; phone: string; state: string };
export type Item = {
  id: string;
  date: string;
  category: string;
  description: string;
  /** HSN/SAC code (GST), SKU (packing slip) or item code. */
  code: string;
  qty: number;
  unit: string;
  rate: number;
  taxPct: number;
  discountPct: number;
};
export type Bank = { accountName: string; bankName: string; accountNumber: string; code: string; upi: string };

export type DocData = {
  v: 1;
  kind: DocKind;
  title: string;
  template: Template;
  accent: string;
  pageSize: "A4" | "Letter";
  currency: string;
  number: string;
  issueDate: string;
  dueDate: string;
  reference: string;
  extra1: string;
  extra2: string;
  from: Party;
  to: Party;
  shipTo: Party;
  showShipTo: boolean;
  taxMode: TaxMode;
  gstSplit: GstSplit;
  /** Sales-tax label, e.g. "Sales tax" or "HST". */
  taxLabel: string;
  pricesIncludeTax: boolean;
  items: Item[];
  shipping: number;
  roundOff: boolean;
  amountPaid: number;
  notes: string;
  terms: string;
  bank: Bank;
  showBank: boolean;
  logo: string;
  signature: string;
  signatory: string;
  showWords: boolean;
  /** Template-specific optional fields (templates.ts EXTRA_FIELDS), kept when switching templates. */
  extras: Partial<Record<ExtraKey, string>>;
  /** Boxed declaration near the end (export LUT, 80G note, challan statement…). */
  declaration: string;
};

export type KindConfig = {
  title: string;
  /** Title used when GST is on (e.g. "Tax Invoice"). */
  gstTitle?: string;
  prefix: string;
  numberLabel: string;
  dateLabel: string;
  dueLabel: string | null;
  dueDays: number;
  referenceLabel: string | null;
  extra1Label: string | null;
  extra2Label: string | null;
  fromLabel: string;
  toLabel: string;
  shipToLabel: string | null;
  itemMode: ItemMode;
  /** Shows a tax section at all. */
  taxes: boolean;
  totalLabel: string;
  paidLabel: string | null;
  balanceLabel: string;
  /** Receipts default to "paid in full". */
  paidByDefault: boolean;
  bank: boolean;
  defaultNotes: string;
  defaultTerms: string;
  fileStem: string;
};

export const KINDS: Record<DocKind, KindConfig> = {
  invoice: {
    title: msg("Invoice"), gstTitle: "Tax Invoice", prefix: "INV-", numberLabel: msg("Invoice no."), dateLabel: msg("Invoice date"), dueLabel: msg("Due date"), dueDays: 15,
    referenceLabel: msg("PO number"), extra1Label: null, extra2Label: null, fromLabel: msg("From"), toLabel: msg("Bill to"), shipToLabel: msg("Ship to"),
    itemMode: "standard", taxes: true, totalLabel: msg("Total"), paidLabel: msg("Amount paid"), balanceLabel: msg("Balance due"), paidByDefault: false, bank: true,
    defaultNotes: "Thank you for your business.", defaultTerms: "Payment is due within 15 days of the invoice date.", fileStem: "invoice",
  },
  receipt: {
    title: msg("Receipt"), prefix: "RCPT-", numberLabel: msg("Receipt no."), dateLabel: msg("Date"), dueLabel: null, dueDays: 0,
    referenceLabel: msg("Invoice no."), extra1Label: msg("Payment method"), extra2Label: msg("Transaction ID"), fromLabel: msg("Received by"), toLabel: msg("Received from"), shipToLabel: null,
    itemMode: "standard", taxes: true, totalLabel: msg("Total"), paidLabel: msg("Amount received"), balanceLabel: msg("Balance due"), paidByDefault: true, bank: false,
    defaultNotes: "Thank you for your payment.", defaultTerms: "", fileStem: "receipt",
  },
  quotation: {
    title: msg("Quotation"), prefix: "QT-", numberLabel: msg("Quote no."), dateLabel: msg("Quote date"), dueLabel: msg("Valid until"), dueDays: 30,
    referenceLabel: msg("Project"), extra1Label: null, extra2Label: null, fromLabel: msg("From"), toLabel: msg("Quote for"), shipToLabel: null,
    itemMode: "standard", taxes: true, totalLabel: msg("Estimated total"), paidLabel: null, balanceLabel: "", paidByDefault: false, bank: false,
    defaultNotes: "We look forward to working with you.", defaultTerms: "Prices are valid until the date above. 50% advance on acceptance, balance on delivery.", fileStem: "quotation",
  },
  bill: {
    title: msg("Bill"), prefix: "BILL-", numberLabel: msg("Bill no."), dateLabel: msg("Date"), dueLabel: null, dueDays: 0,
    referenceLabel: null, extra1Label: msg("Payment mode"), extra2Label: null, fromLabel: msg("From"), toLabel: msg("Customer"), shipToLabel: null,
    itemMode: "standard", taxes: true, totalLabel: msg("Total"), paidLabel: msg("Amount paid"), balanceLabel: msg("Balance due"), paidByDefault: false, bank: false,
    defaultNotes: "Thank you. Visit again.", defaultTerms: "Goods once sold will not be taken back.", fileStem: "bill",
  },
  proforma: {
    title: msg("Proforma Invoice"), prefix: "PI-", numberLabel: msg("Proforma no."), dateLabel: msg("Date"), dueLabel: msg("Valid until"), dueDays: 15,
    referenceLabel: msg("Your reference"), extra1Label: msg("Delivery terms"), extra2Label: null, fromLabel: msg("From"), toLabel: msg("Bill to"), shipToLabel: msg("Ship to"),
    itemMode: "standard", taxes: true, totalLabel: msg("Total"), paidLabel: null, balanceLabel: "", paidByDefault: false, bank: true,
    defaultNotes: "This proforma invoice is not a demand for payment and is not a tax invoice.", defaultTerms: "Advance payment confirms the order. A final invoice will follow on dispatch.", fileStem: "proforma-invoice",
  },
  "purchase-order": {
    title: msg("Purchase Order"), prefix: "PO-", numberLabel: msg("PO no."), dateLabel: msg("PO date"), dueLabel: msg("Delivery by"), dueDays: 7,
    referenceLabel: msg("Quote reference"), extra1Label: msg("Shipping method"), extra2Label: msg("Payment terms"), fromLabel: msg("Buyer"), toLabel: msg("Vendor"), shipToLabel: msg("Ship to"),
    itemMode: "standard", taxes: true, totalLabel: msg("Order total"), paidLabel: null, balanceLabel: "", paidByDefault: false, bank: false,
    defaultNotes: "Please quote the PO number on your invoice and delivery note.", defaultTerms: "Goods must match the specification and quantity above. Payment within 30 days of receiving a correct invoice.", fileStem: "purchase-order",
  },
  "credit-note": {
    title: msg("Credit Note"), prefix: "CN-", numberLabel: msg("Credit note no."), dateLabel: msg("Date"), dueLabel: null, dueDays: 0,
    referenceLabel: msg("Original invoice no."), extra1Label: msg("Reason"), extra2Label: null, fromLabel: msg("From"), toLabel: msg("Credit to"), shipToLabel: null,
    itemMode: "standard", taxes: true, totalLabel: msg("Total credit"), paidLabel: null, balanceLabel: "", paidByDefault: false, bank: false,
    defaultNotes: "This amount has been credited to your account and will be adjusted against future invoices or refunded.", defaultTerms: "", fileStem: "credit-note",
  },
  "packing-slip": {
    title: msg("Packing Slip"), prefix: "PS-", numberLabel: msg("Packing slip no."), dateLabel: msg("Ship date"), dueLabel: null, dueDays: 0,
    referenceLabel: msg("Order no."), extra1Label: msg("Shipping method"), extra2Label: msg("Tracking no."), fromLabel: msg("Ship from"), toLabel: msg("Ship to"), shipToLabel: null,
    itemMode: "packing", taxes: false, totalLabel: msg("Total items"), paidLabel: null, balanceLabel: "", paidByDefault: false, bank: false,
    defaultNotes: "Please check the contents on arrival and contact us within 7 days about anything missing or damaged.", defaultTerms: "", fileStem: "packing-slip",
  },
  "expense-report": {
    title: msg("Expense Report"), prefix: "EXP-", numberLabel: msg("Report no."), dateLabel: msg("Report date"), dueLabel: null, dueDays: 0,
    referenceLabel: msg("Period"), extra1Label: msg("Department"), extra2Label: msg("Purpose"), fromLabel: msg("Employee"), toLabel: msg("Submitted to"), shipToLabel: null,
    itemMode: "expense", taxes: false, totalLabel: msg("Total expenses"), paidLabel: msg("Less advance"), balanceLabel: msg("Amount to reimburse"), paidByDefault: false, bank: true,
    defaultNotes: "Receipts for each expense are attached.", defaultTerms: "", fileStem: "expense-report",
  },
  timesheet: {
    title: msg("Invoice"), gstTitle: "Tax Invoice", prefix: "INV-", numberLabel: msg("Invoice no."), dateLabel: msg("Invoice date"), dueLabel: msg("Due date"), dueDays: 15,
    referenceLabel: msg("Project"), extra1Label: msg("Period"), extra2Label: null, fromLabel: msg("From"), toLabel: msg("Bill to"), shipToLabel: null,
    itemMode: "time", taxes: true, totalLabel: msg("Total"), paidLabel: msg("Amount paid"), balanceLabel: msg("Balance due"), paidByDefault: false, bank: true,
    defaultNotes: "Thank you for your business.", defaultTerms: "Payment is due within 15 days of the invoice date.", fileStem: "timesheet-invoice",
  },
};

export const EXPENSE_CATEGORIES = [msg("Travel"), msg("Lodging"), msg("Meals"), msg("Fuel / Mileage"), msg("Transport"), msg("Office supplies"), msg("Software"), msg("Phone / Internet"), msg("Client entertainment"), msg("Training"), msg("Other")];

export const ACCENTS = ["#5b3df5", "#0f766e", "#1d4ed8", "#be123c", "#c2410c", "#111827", "#7c3aed", "#15803d"];

/** GST state codes (first two digits of a GSTIN). */
export const GST_STATES: [string, string][] = [
  ["01", "Jammu and Kashmir"], ["02", "Himachal Pradesh"], ["03", "Punjab"], ["04", "Chandigarh"], ["05", "Uttarakhand"], ["06", "Haryana"],
  ["07", "Delhi"], ["08", "Rajasthan"], ["09", "Uttar Pradesh"], ["10", "Bihar"], ["11", "Sikkim"], ["12", "Arunachal Pradesh"],
  ["13", "Nagaland"], ["14", "Manipur"], ["15", "Mizoram"], ["16", "Tripura"], ["17", "Meghalaya"], ["18", "Assam"], ["19", "West Bengal"],
  ["20", "Jharkhand"], ["21", "Odisha"], ["22", "Chhattisgarh"], ["23", "Madhya Pradesh"], ["24", "Gujarat"], ["26", "Dadra and Nagar Haveli and Daman and Diu"],
  ["27", "Maharashtra"], ["29", "Karnataka"], ["30", "Goa"], ["31", "Lakshadweep"], ["32", "Kerala"], ["33", "Tamil Nadu"], ["34", "Puducherry"],
  ["35", "Andaman and Nicobar Islands"], ["36", "Telangana"], ["37", "Andhra Pradesh"], ["38", "Ladakh"], ["97", "Other Territory"],
];

export const stateName = (code: string) => GST_STATES.find(([c]) => c === code)?.[1] ?? "";

const GSTIN_CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** Checks a GSTIN's format and its mod-36 check digit. */
export function validateGstin(raw: string, t: Translate = makeTranslate(undefined)): { ok: boolean; message?: string; state?: string } {
  const g = raw.trim().toUpperCase();
  if (!g) return { ok: true };
  if (g.length !== 15) return { ok: false, message: t("A GSTIN has 15 characters (this has {count}).", { count: g.length }) };
  if (!/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(g)) return { ok: false, message: t("That doesn't look like a GSTIN (2-digit state code, 10-character PAN, entity number, Z, check digit).") };
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const p = GSTIN_CHARS.indexOf(g[i]) * (i % 2 === 0 ? 1 : 2);
    sum += Math.floor(p / 36) + (p % 36);
  }
  const check = GSTIN_CHARS[(36 - (sum % 36)) % 36];
  if (check !== g[14]) return { ok: false, message: t("The check digit doesn't match (expected {check}). Check for a typo.", { check }) };
  if (!stateName(g.slice(0, 2))) return { ok: false, message: t("The first two digits are not a valid GST state code.") };
  return { ok: true, state: g.slice(0, 2) };
}

export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
const fin = (n: number) => (Number.isFinite(n) ? n : 0);

export type LineCalc = { gross: number; discount: number; taxable: number; tax: number; amount: number };
export type TaxRow = { label: string; amount: number };
export type RateGroup = { rate: number; taxable: number; tax: number; cgst: number; sgst: number; igst: number };
export type Totals = {
  lines: LineCalc[];
  gross: number;
  discount: number;
  taxable: number;
  tax: number;
  taxRows: TaxRow[];
  groups: RateGroup[];
  shipping: number;
  roundOff: number;
  total: number;
  paid: number;
  balance: number;
  /** Sum of quantities (hours on a timesheet, units on a packing slip). */
  qty: number;
  interState: boolean;
  byCategory: { category: string; amount: number }[];
};

/** Is this GST supply inter-state (IGST) rather than intra-state (CGST + SGST)? */
export function isInterState(d: Pick<DocData, "gstSplit" | "from" | "to" | "shipTo" | "showShipTo">): boolean {
  if (d.gstSplit === "intra") return false;
  if (d.gstSplit === "inter") return true;
  const supplier = d.from.state || validateGstin(d.from.taxId).state || "";
  const pos = (d.showShipTo && d.shipTo.state) || d.to.state || validateGstin(d.to.taxId).state || "";
  return !!supplier && !!pos && supplier !== pos;
}

/** Tax label for one rate, e.g. "VAT @ 20%". */
function pctLabel(rate: number) {
  return `${Number(rate.toFixed(3))}%`;
}

/** Line, tax and grand totals. Tax is rounded per line to 2 decimals, as accounting software does. */
export function computeTotals(d: DocData): Totals {
  const cfg = KINDS[d.kind];
  const taxOn = cfg.taxes && d.taxMode !== "none";
  const interState = d.taxMode === "gst" && isInterState(d);
  // Intra-state GST: CGST and SGST are each rounded, so the two halves always match on the invoice.
  const splitHalves = d.taxMode === "gst" && !interState;
  const lines: LineCalc[] = d.items.map((it) => {
    const qty = cfg.itemMode === "expense" ? 1 : fin(it.qty);
    const gross = round2(qty * fin(it.rate));
    const discount = cfg.itemMode === "standard" ? round2((gross * Math.min(100, Math.max(0, fin(it.discountPct)))) / 100) : 0;
    const net = round2(gross - discount);
    const t = taxOn ? Math.max(0, fin(it.taxPct)) / 100 : 0;
    let taxable = net;
    let tax = 0;
    if (t > 0) {
      if (d.pricesIncludeTax) {
        taxable = round2(net / (1 + t));
        tax = round2(net - taxable);
      } else {
        tax = splitHalves ? round2(2 * round2((net * t) / 2)) : round2(net * t);
      }
    }
    return { gross, discount, taxable, tax, amount: d.pricesIncludeTax ? net : taxable };
  });

  const map = new Map<number, RateGroup>();
  d.items.forEach((it, i) => {
    if (!taxOn) return;
    const rate = Math.max(0, fin(it.taxPct));
    const g = map.get(rate) ?? { rate, taxable: 0, tax: 0, cgst: 0, sgst: 0, igst: 0 };
    g.taxable = round2(g.taxable + lines[i].taxable);
    g.tax = round2(g.tax + lines[i].tax);
    map.set(rate, g);
  });
  const groups = [...map.values()].sort((a, b) => a.rate - b.rate);
  for (const g of groups) {
    if (d.taxMode === "gst" && !interState) {
      g.cgst = round2(g.tax / 2);
      g.sgst = round2(g.tax - g.cgst);
    } else if (d.taxMode === "gst") g.igst = g.tax;
  }

  const taxRows: TaxRow[] = [];
  for (const g of groups) {
    if (g.tax === 0 && g.rate === 0) continue;
    if (d.taxMode === "gst") {
      if (interState) taxRows.push({ label: `IGST @ ${pctLabel(g.rate)}`, amount: g.igst });
      else {
        taxRows.push({ label: `CGST @ ${pctLabel(g.rate / 2)}`, amount: g.cgst });
        taxRows.push({ label: `SGST @ ${pctLabel(g.rate / 2)}`, amount: g.sgst });
      }
    } else if (d.taxMode === "vat") taxRows.push({ label: `VAT @ ${pctLabel(g.rate)}`, amount: g.tax });
    else if (d.taxMode === "sales") taxRows.push({ label: `${d.taxLabel.trim() || "Sales tax"} @ ${pctLabel(g.rate)}`, amount: g.tax });
  }

  const sum = (f: (l: LineCalc) => number) => round2(lines.reduce((s, l) => s + f(l), 0));
  const gross = sum((l) => l.gross);
  const discount = sum((l) => l.discount);
  const taxable = sum((l) => l.taxable);
  const tax = sum((l) => l.tax);
  const shipping = cfg.itemMode === "packing" ? 0 : round2(Math.max(0, fin(d.shipping)));
  const raw = round2(taxable + tax + shipping);
  const roundOff = d.roundOff ? round2(Math.round(raw) - raw) : 0;
  const total = cfg.itemMode === "packing" ? 0 : round2(raw + roundOff);
  const paid = cfg.paidLabel ? round2(Math.max(0, fin(d.amountPaid))) : 0;

  const cats = new Map<string, number>();
  if (cfg.itemMode === "expense") d.items.forEach((it, i) => cats.set(it.category || "Other", round2((cats.get(it.category || "Other") ?? 0) + lines[i].gross)));

  return {
    lines,
    gross,
    discount,
    taxable,
    tax,
    taxRows,
    groups,
    shipping,
    roundOff,
    total,
    paid,
    balance: round2(total - paid),
    qty: round2(d.items.reduce((s, it) => s + (cfg.itemMode === "expense" ? 0 : fin(it.qty)), 0)),
    interState,
    byCategory: [...cats.entries()].map(([category, amount]) => ({ category, amount })),
  };
}

/** "INV-009" → "INV-010"; "2026/7" → "2026/8"; "ABC" → "ABC-2". */
export function nextNumber(n: string): string {
  const m = /^(.*?)(\d+)(\D*)$/.exec(n);
  if (!m) return n ? `${n}-2` : "1";
  const next = String(Number(m[2]) + 1).padStart(m[2].length, "0");
  return `${m[1]}${next}${m[3]}`;
}

export function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  d.setDate(d.getDate() + days);
  const p = (x: number) => String(x).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

let seq = 0;
export const uid = () => `i${Date.now().toString(36)}${(seq++).toString(36)}`;

export const emptyParty = (): Party => ({ name: "", address: "", taxId: "", email: "", phone: "", state: "" });

export function defaultTaxRate(mode: TaxMode): number {
  return mode === "gst" ? 18 : mode === "vat" ? 20 : 0;
}

export function newItem(d: Pick<DocData, "kind" | "taxMode" | "issueDate">, rate = 0): Item {
  const mode = KINDS[d.kind].itemMode;
  return {
    id: uid(),
    date: mode === "time" || mode === "expense" ? d.issueDate : "",
    category: mode === "expense" ? "Travel" : "",
    description: "",
    code: "",
    qty: 1,
    unit: mode === "time" ? "hrs" : "",
    rate,
    taxPct: KINDS[d.kind].taxes ? defaultTaxRate(d.taxMode) : 0,
    discountPct: 0,
  };
}

/** The tax mode a new document starts with, from the currency. */
export function defaultTaxMode(kind: DocKind, currency: string): TaxMode {
  if (!KINDS[kind].taxes || kind === "receipt" || kind === "purchase-order") return "none";
  if (currency === "INR") return "gst";
  if (["EUR", "GBP", "AED", "SAR", "ZAR", "CHF", "NZD", "AUD"].includes(currency)) return "vat";
  return "none";
}

export function createDoc(kind: DocKind, opts: { currency: string; today: string; taxMode?: TaxMode }): DocData {
  const cfg = KINDS[kind];
  const taxMode = opts.taxMode ?? defaultTaxMode(kind, opts.currency);
  const base: DocData = {
    v: 1,
    kind,
    title: defaultTitle(kind, taxMode),
    template: "classic",
    accent: ACCENTS[0],
    pageSize: opts.currency === "USD" || opts.currency === "CAD" ? "Letter" : "A4",
    currency: opts.currency,
    number: `${cfg.prefix}001`,
    issueDate: opts.today,
    dueDate: cfg.dueLabel ? addDays(opts.today, cfg.dueDays) : "",
    reference: "",
    extra1: kind === "receipt" || kind === "bill" ? (opts.currency === "INR" ? "UPI" : "Card") : "",
    extra2: "",
    from: emptyParty(),
    to: emptyParty(),
    shipTo: emptyParty(),
    showShipTo: kind === "purchase-order",
    taxMode,
    gstSplit: "auto",
    taxLabel: "Sales tax",
    pricesIncludeTax: false,
    items: [],
    shipping: 0,
    roundOff: opts.currency === "INR" && taxMode === "gst",
    amountPaid: 0,
    notes: cfg.defaultNotes,
    terms: cfg.defaultTerms,
    bank: { accountName: "", bankName: "", accountNumber: "", code: "", upi: "" },
    showBank: cfg.bank,
    logo: "",
    signature: "",
    signatory: "",
    showWords: true,
    extras: {},
    declaration: "",
  };
  base.items = [newItem(base, 0)];
  return base;
}

/** Fills in any field missing from an older saved draft. */
export function normalizeDoc(raw: Partial<DocData>, kind: DocKind, currency: string, today: string): DocData {
  const base = createDoc(kind, { currency: raw.currency ?? currency, today });
  return {
    ...base,
    ...raw,
    kind,
    template: getTemplate(raw.template, kind).id,
    extras: raw.extras && typeof raw.extras === "object" ? { ...raw.extras } : {},
    declaration: typeof raw.declaration === "string" ? raw.declaration : "",
    from: { ...base.from, ...raw.from },
    to: { ...base.to, ...raw.to },
    shipTo: { ...base.shipTo, ...raw.shipTo },
    bank: { ...base.bank, ...raw.bank },
    items: Array.isArray(raw.items) ? raw.items.map((it) => ({ ...newItem(base), ...it })) : base.items,
  };
}

/** The default title of a kind under a template and tax mode ("Tax Invoice", "Rent Receipt"…). */
export function defaultTitle(kind: DocKind, taxMode: TaxMode, tpl?: DocTemplate): string {
  const cfg = KINDS[kind];
  if (taxMode === "gst" && cfg.gstTitle && cfg.taxes) return cfg.gstTitle;
  return tpl?.titles?.[kind] ?? cfg.title;
}

/** Is this title one the tool set (so it may be replaced), rather than one the person typed? */
export function isDefaultTitle(title: string): boolean {
  const t = title.trim();
  return !t || TEMPLATE_TITLES.has(t) || Object.values(KINDS).some((k) => k.title === t || k.gstTitle === t);
}

/**
 * Switches template and keeps everything the person entered. Only things
 * still at a default change: the title, the accent (always: it is part of
 * the look), empty template fields and an untouched declaration.
 */
export function applyTemplate(d: DocData, id: string): DocData {
  const next = getTemplate(id, d.kind);
  const prev = getTemplate(d.template, d.kind);
  const extras = { ...d.extras };
  for (const k of templateFields(next, d.kind)) if (!extras[k]?.trim() && next.defaults?.[k]) extras[k] = next.defaults[k];
  const prevDecl = templateDeclaration(prev, d.kind);
  const declaration = !d.declaration.trim() || d.declaration === prevDecl ? templateDeclaration(next, d.kind) : d.declaration;
  return {
    ...d,
    template: next.id,
    accent: next.accent,
    title: isDefaultTitle(d.title) ? defaultTitle(d.kind, d.taxMode, next) : d.title,
    extras,
    declaration,
  };
}

/** Number of templates each document type offers (for the coverage table and copy). */
export const templateCount = (kind: DocKind) => TEMPLATES.filter((t) => t.kinds.includes(kind)).length;
