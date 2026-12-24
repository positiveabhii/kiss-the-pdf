import { msg } from "@/i18n/msg";
import type { TemplateMeta } from "../../kit/templates/TemplateGallery";
import type { FontChoice } from "../ops/page-draw";
import type { WatermarkLayer } from "../ops/watermark";

/**
 * Text watermark presets for watermark-pdf. Each sets the look only; the
 * person's file, page range and any image they chose stay as they are.
 * Text is Latin-1 only (standard PDF fonts), so "©" is fine and "₹" is not.
 */
export interface WatermarkTemplate extends TemplateMeta {
  text: string;
  font: FontChoice;
  color: string;
  opacity: number;
  angle: number;
  layout: "center" | "tiled";
  layer: WatermarkLayer;
}

export const WATERMARK_TEMPLATES: WatermarkTemplate[] = [
  { id: "confidential", name: "Confidential", group: msg("Legal"), description: "Large red diagonal mark for sensitive documents shared outside the team.", text: "CONFIDENTIAL", font: "Helvetica-Bold", color: "#dc2626", opacity: 0.22, angle: 45, layout: "center", layer: "over" },
  { id: "strictly-confidential", name: "Strictly confidential", group: msg("Tiled"), description: "Repeated dark red mark so no page area is left clean in a screenshot.", text: "STRICTLY CONFIDENTIAL", font: "Helvetica-Bold", color: "#991b1b", opacity: 0.16, angle: 35, layout: "tiled", layer: "over" },
  { id: "internal-use-only", name: "Internal use only", group: msg("Tiled"), description: "Quiet slate tiling for handbooks, policies and internal decks.", text: "INTERNAL USE ONLY", font: "Helvetica-Bold", color: "#334155", opacity: 0.12, angle: 30, layout: "tiled", layer: "over" },
  { id: "do-not-copy", name: "Do not copy", group: msg("Legal"), description: "Bold warning for exam papers, licensed material and originals.", text: "DO NOT COPY", font: "Helvetica-Bold", color: "#b91c1c", opacity: 0.2, angle: 45, layout: "center", layer: "over" },
  { id: "under-nda", name: "Under NDA", group: msg("Tiled"), description: "Small repeated notice for material shared under a non-disclosure agreement.", text: "SHARED UNDER NDA", font: "Courier-Bold", color: "#7f1d1d", opacity: 0.14, angle: 30, layout: "tiled", layer: "over" },
  { id: "copyright-notice", name: "Copyright notice", group: msg("Tiled"), description: "Light tiled ownership line for portfolios, e-books and course notes.", text: "© Your Name - All rights reserved", font: "Helvetica", color: "#475569", opacity: 0.12, angle: 30, layout: "tiled", layer: "over" },
  { id: "prepared-for-client", name: "Prepared for client", group: msg("Tiled"), description: "Names the recipient on every page, so a leaked copy shows its source.", text: "Prepared for Client Name", font: "Helvetica", color: "#1e3a8a", opacity: 0.1, angle: 30, layout: "tiled", layer: "over" },
  { id: "draft", name: "Draft", group: msg("Status"), description: "Classic grey diagonal for work in progress.", text: "DRAFT", font: "Helvetica-Bold", color: "#64748b", opacity: 0.2, angle: 45, layout: "center", layer: "over" },
  { id: "draft-not-for-circulation", name: "Draft, not for circulation", group: msg("Status"), description: "Tiled reminder that a version must not be forwarded yet.", text: "DRAFT - NOT FOR CIRCULATION", font: "Helvetica-Bold", color: "#475569", opacity: 0.13, angle: 30, layout: "tiled", layer: "over" },
  { id: "preliminary", name: "Preliminary", group: msg("Status"), description: "Serif mark for early estimates, drawings and reports.", text: "PRELIMINARY", font: "Times-Bold", color: "#475569", opacity: 0.2, angle: 45, layout: "center", layer: "over" },
  { id: "final", name: "Final", group: msg("Status"), description: "Subtle mark for the agreed version of a document.", text: "FINAL", font: "Helvetica-Bold", color: "#0f172a", opacity: 0.12, angle: 45, layout: "center", layer: "over" },
  { id: "superseded", name: "Superseded", group: msg("Status"), description: "Document control: marks an old revision that a newer one replaces.", text: "SUPERSEDED", font: "Helvetica-Bold", color: "#6b7280", opacity: 0.25, angle: 45, layout: "center", layer: "over" },
  { id: "cancelled", name: "Cancelled", group: msg("Status"), description: "Typewriter-style red mark for cancelled orders or bookings.", text: "CANCELLED", font: "Courier-Bold", color: "#b91c1c", opacity: 0.25, angle: 30, layout: "center", layer: "over" },
  { id: "for-review", name: "For review", group: msg("Review"), description: "Blue mark for documents sent to reviewers or clients for comments.", text: "FOR REVIEW", font: "Helvetica", color: "#0369a1", opacity: 0.2, angle: 45, layout: "center", layer: "over" },
  { id: "approved", name: "Approved", group: msg("Review"), description: "Green mark for signed-off drawings, artwork and plans.", text: "APPROVED", font: "Helvetica-Bold", color: "#15803d", opacity: 0.22, angle: 30, layout: "center", layer: "over" },
  { id: "rejected", name: "Rejected", group: msg("Review"), description: "Red mark for submissions returned without approval.", text: "REJECTED", font: "Helvetica-Bold", color: "#b91c1c", opacity: 0.22, angle: 30, layout: "center", layer: "over" },
  { id: "proof", name: "Proof", group: msg("Review"), description: "Pink serif mark for print proofs and photo proofs before purchase.", text: "PROOF", font: "Times-Bold", color: "#be185d", opacity: 0.2, angle: 45, layout: "center", layer: "over" },
  { id: "paid", name: "Paid", group: msg("Finance"), description: "Green mark for settled invoices and bills.", text: "PAID", font: "Helvetica-Bold", color: "#16a34a", opacity: 0.25, angle: 30, layout: "center", layer: "over" },
  { id: "payment-due", name: "Payment due", group: msg("Finance"), description: "Amber reminder on overdue invoices and statements.", text: "PAYMENT DUE", font: "Helvetica-Bold", color: "#b45309", opacity: 0.2, angle: 30, layout: "center", layer: "over" },
  { id: "void", name: "Void", group: msg("Finance"), description: "Cancels a cheque, receipt or invoice copy at a glance.", text: "VOID", font: "Helvetica-Bold", color: "#dc2626", opacity: 0.3, angle: 45, layout: "center", layer: "over" },
  { id: "specimen", name: "Specimen", group: msg("Finance"), description: "Purple serif mark for sample cheques, certificates and forms.", text: "SPECIMEN", font: "Times-Bold", color: "#7c3aed", opacity: 0.2, angle: 45, layout: "center", layer: "over" },
  { id: "received", name: "Received", group: msg("Finance"), description: "Inward register stamp for bills and letters, slightly tilted.", text: "RECEIVED", font: "Courier-Bold", color: "#1e40af", opacity: 0.25, angle: 15, layout: "center", layer: "over" },
  { id: "copy", name: "Copy", group: msg("Copies"), description: "Blue serif mark that tells a copy from the original.", text: "COPY", font: "Times-Bold", color: "#2563eb", opacity: 0.2, angle: 45, layout: "center", layer: "over" },
  { id: "duplicate", name: "Duplicate", group: msg("Copies"), description: "For the second copy of an invoice, challan or receipt.", text: "DUPLICATE", font: "Courier-Bold", color: "#1d4ed8", opacity: 0.2, angle: 30, layout: "center", layer: "over" },
  { id: "original", name: "Original", group: msg("Copies"), description: "Marks the original of a set, such as the buyer's copy of an invoice.", text: "ORIGINAL", font: "Times-Bold", color: "#15803d", opacity: 0.18, angle: 30, layout: "center", layer: "over" },
  { id: "sample", name: "Sample", group: msg("Sales"), description: "Orange mark for sample reports, templates and previews you give away.", text: "SAMPLE", font: "Helvetica-Bold", color: "#ea580c", opacity: 0.22, angle: 45, layout: "center", layer: "over" },
  { id: "not-for-sale", name: "Not for sale", group: msg("Sales"), description: "For review copies of books, catalogues and price lists.", text: "NOT FOR SALE", font: "Helvetica-Bold", color: "#c2410c", opacity: 0.18, angle: 45, layout: "center", layer: "over" },
  { id: "evaluation-copy", name: "Evaluation copy", group: msg("Sales"), description: "Tiled Courier line for trial manuals and evaluation documents.", text: "EVALUATION COPY", font: "Courier-Bold", color: "#64748b", opacity: 0.14, angle: 30, layout: "tiled", layer: "over" },
  { id: "brand-behind", name: "Brand mark, behind", group: msg("Brand"), description: "Very faint company name behind the text, like a letterhead watermark.", text: "YOUR COMPANY", font: "Times-Bold", color: "#0f172a", opacity: 0.06, angle: 0, layout: "center", layer: "under" },
  { id: "brand-tiled-behind", name: "Brand pattern, behind", group: msg("Brand"), description: "Soft repeated brand name behind content for reports and proposals.", text: "YOUR BRAND", font: "Helvetica-Bold", color: "#0f766e", opacity: 0.07, angle: 30, layout: "tiled", layer: "under" },
];
