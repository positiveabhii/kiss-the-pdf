import type { ToolLoaders } from "../../types";

/** Tool id → lazy component import (wired into ../registry.ts). All documents share one builder chunk. */
const load = (name: keyof typeof import("./documents")) => () => import("./documents").then((m) => ({ default: m[name] }));

export const docTools: ToolLoaders = {
  "invoice-generator": load("InvoiceGenerator"),
  "receipt-generator": load("ReceiptGenerator"),
  "quotation-generator": load("QuotationGenerator"),
  "bill-generator": load("BillGenerator"),
  "proforma-invoice-generator": load("ProformaInvoiceGenerator"),
  "purchase-order-generator": load("PurchaseOrderGenerator"),
  "credit-note-generator": load("CreditNoteGenerator"),
  "packing-slip-generator": load("PackingSlipGenerator"),
  "expense-report-generator": load("ExpenseReportGenerator"),
  "timesheet-to-invoice": load("TimesheetToInvoice"),
};
