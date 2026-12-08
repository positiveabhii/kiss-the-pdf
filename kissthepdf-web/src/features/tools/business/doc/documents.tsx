"use client";

import DocumentBuilder from "./DocumentBuilder";

/** One entry point per document page; variant pages pass `taxMode` (e.g. /gst-invoice-generator). */
type Props = { taxMode?: string };

export function InvoiceGenerator({ taxMode }: Props) {
  return <DocumentBuilder kind="invoice" taxMode={taxMode} />;
}
export function ReceiptGenerator({ taxMode }: Props) {
  return <DocumentBuilder kind="receipt" taxMode={taxMode} />;
}
export function QuotationGenerator({ taxMode }: Props) {
  return <DocumentBuilder kind="quotation" taxMode={taxMode} />;
}
export function BillGenerator({ taxMode }: Props) {
  return <DocumentBuilder kind="bill" taxMode={taxMode} />;
}
export function ProformaInvoiceGenerator({ taxMode }: Props) {
  return <DocumentBuilder kind="proforma" taxMode={taxMode} />;
}
export function PurchaseOrderGenerator({ taxMode }: Props) {
  return <DocumentBuilder kind="purchase-order" taxMode={taxMode} />;
}
export function CreditNoteGenerator({ taxMode }: Props) {
  return <DocumentBuilder kind="credit-note" taxMode={taxMode} />;
}
export function PackingSlipGenerator() {
  return <DocumentBuilder kind="packing-slip" />;
}
export function ExpenseReportGenerator() {
  return <DocumentBuilder kind="expense-report" />;
}
export function TimesheetToInvoice({ taxMode }: Props) {
  return <DocumentBuilder kind="timesheet" taxMode={taxMode} />;
}
