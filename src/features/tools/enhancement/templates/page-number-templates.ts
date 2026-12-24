import { msg } from "@/i18n/msg";
import type { TemplateMeta } from "../../kit/templates/TemplateGallery";
import type { FontChoice } from "../ops/page-draw";
import type { HAlign, VAlign } from "../ops/stamp-text";

/**
 * Page-numbering styles for page-numbers. `template` uses {page}, {total}
 * and number styles ({page:roman}, {page:ROMAN}, {page:000000}).
 * `mirror` puts the number on the outer edge of a book spread.
 */
export interface PageNumberTemplate extends TemplateMeta {
  valign: VAlign;
  halign: HAlign;
  mirror: boolean;
  template: string;
  font: FontChoice;
  size: number;
  color: string;
  margin: number;
  start: number;
  skip: number;
}

const base = { mirror: false, start: 1, skip: 0 };

export const PAGE_NUMBER_TEMPLATES: PageNumberTemplate[] = [
  { ...base, id: "simple-centre", name: "Simple centred", group: msg("Everyday"), description: "A plain number at the bottom centre. Works for almost anything.", valign: "bottom", halign: "center", template: "{page}", font: "Helvetica", size: 10, color: "#1e293b", margin: 28 },
  { ...base, id: "page-of-total", name: "Page X of Y", group: msg("Everyday"), description: "Bottom centre with the total, so a missing page is obvious.", valign: "bottom", halign: "center", template: "Page {page} of {total}", font: "Helvetica", size: 9, color: "#334155", margin: 28 },
  { ...base, id: "report-top-right", name: "Report, top right", group: msg("Business"), description: "Small grey number in the top-right corner of business reports.", valign: "top", halign: "right", template: "{page}", font: "Helvetica", size: 9, color: "#64748b", margin: 30 },
  { ...base, id: "slide-corner", name: "Slide deck corner", group: msg("Business"), description: "Discreet 3 / 24 in the bottom-right of exported slides.", valign: "bottom", halign: "right", template: "{page} / {total}", font: "Helvetica", size: 9, color: "#94a3b8", margin: 18 },
  { ...base, id: "proposal-folio", name: "Zero-padded folio", group: msg("Business"), description: "Bold teal 01, 02, 03 for designed proposals and brochures.", valign: "bottom", halign: "right", template: "{page:00}", font: "Helvetica-Bold", size: 14, color: "#0f766e", margin: 30 },
  { ...base, id: "letter-continuation", name: "Letter continuation", group: msg("Business"), description: "First page unnumbered, then Page 2, Page 3 on continuation sheets.", valign: "top", halign: "right", template: "Page {page}", font: "Times-Roman", size: 10, color: "#111827", margin: 36, start: 2, skip: 1 },
  { ...base, id: "form-reference", name: "Form reference", group: msg("Business"), description: "Form code with page count in small type at the bottom left.", valign: "bottom", halign: "left", template: "Form ABC-12  |  Page {page} of {total}", font: "Helvetica", size: 7.5, color: "#475569", margin: 24 },
  { ...base, id: "legal-page-of", name: "Legal, page of total", group: msg("Legal"), description: "Times, bottom right, Page X of Y, as on contracts and agreements.", valign: "bottom", halign: "right", template: "Page {page} of {total}", font: "Times-Roman", size: 10, color: "#000000", margin: 36 },
  { ...base, id: "bates", name: "Bates numbering", group: msg("Legal"), description: "Prefix and six-digit sequence (DOC-000001) for document productions.", valign: "bottom", halign: "right", template: "DOC-{page:000000}", font: "Courier-Bold", size: 9, color: "#000000", margin: 18 },
  { ...base, id: "exhibit", name: "Exhibit pages", group: msg("Legal"), description: "Exhibit A-1, A-2… for annexures filed with a main document.", valign: "bottom", halign: "center", template: "Exhibit A-{page}", font: "Helvetica-Bold", size: 10, color: "#111827", margin: 28 },
  { ...base, id: "court-dashes", name: "Dashed centre", group: msg("Legal"), description: "Traditional - 1 - style, centred, for filings and judgments.", valign: "bottom", halign: "center", template: "- {page} -", font: "Times-Roman", size: 11, color: "#000000", margin: 32 },
  { ...base, id: "thesis-body", name: "Thesis body", group: msg("Academic"), description: "Times 11 pt, bottom centre, 1/2-inch from the edge.", valign: "bottom", halign: "center", template: "{page}", font: "Times-Roman", size: 11, color: "#000000", margin: 36 },
  { ...base, id: "thesis-front", name: "Thesis front matter", group: msg("Academic"), description: "Lower-case roman numerals for the abstract, preface and contents.", valign: "bottom", halign: "center", template: "{page:roman}", font: "Times-Roman", size: 11, color: "#000000", margin: 36 },
  { ...base, id: "preface-roman", name: "Preface, capital roman", group: msg("Academic"), description: "I, II, III for prefaces and forewords in formal reports.", valign: "bottom", halign: "center", template: "{page:ROMAN}", font: "Times-Bold", size: 10, color: "#1f2937", margin: 32 },
  { ...base, id: "chapter-page", name: "Chapter-page (3-1)", group: msg("Academic"), description: "Chapter-relative numbers for manuals split into separate files.", valign: "bottom", halign: "center", template: "3-{page}", font: "Helvetica", size: 9, color: "#1e293b", margin: 28 },
  { ...base, id: "appendix", name: "Appendix (A-1)", group: msg("Academic"), description: "Appendix-relative numbers so appendices can be added later.", valign: "bottom", halign: "center", template: "A-{page}", font: "Helvetica", size: 9, color: "#1e293b", margin: 28 },
  { ...base, id: "exam-paper", name: "Exam paper", group: msg("Academic"), description: "Bold Page X of Y so candidates can check they have every sheet.", valign: "bottom", halign: "center", template: "Page {page} of {total}", font: "Helvetica-Bold", size: 10, color: "#000000", margin: 26 },
  { ...base, id: "book-outer", name: "Book, outer bottom", group: msg("Books"), description: "Numbers on the outer edge of each spread, title page unnumbered.", valign: "bottom", halign: "right", mirror: true, template: "{page}", font: "Times-Roman", size: 10, color: "#1f2937", margin: 30, skip: 1, start: 2 },
  { ...base, id: "book-top-outer", name: "Book, outer top", group: msg("Books"), description: "Folio in the top outer corner, as in many novels and journals.", valign: "top", halign: "right", mirror: true, template: "{page}", font: "Times-Roman", size: 10, color: "#1f2937", margin: 30 },
  { ...base, id: "magazine-folio", name: "Magazine folio", group: msg("Books"), description: "Bold violet number on the outer edge for zines and magazines.", valign: "bottom", halign: "right", mirror: true, template: "{page}", font: "Helvetica-Bold", size: 12, color: "#6d28d9", margin: 24 },
  { ...base, id: "engineering-sheet", name: "Drawing sheet", group: msg("Technical"), description: "Sheet X of Y in Courier for drawing sets and schedules.", valign: "bottom", halign: "right", template: "Sheet {page} of {total}", font: "Courier", size: 8, color: "#111827", margin: 20 },
  { ...base, id: "scan-batch", name: "Scan batch", group: msg("Technical"), description: "Short p. 12 in the top-right corner of scanned paperwork.", valign: "top", halign: "right", template: "p. {page}", font: "Courier", size: 8, color: "#374151", margin: 16 },
  { ...base, id: "bracketed", name: "Bracketed", group: msg("Technical"), description: "[ 7 ] in Courier, centred, for code listings and logs.", valign: "bottom", halign: "center", template: "[ {page} ]", font: "Courier", size: 9, color: "#334155", margin: 24 },
];
