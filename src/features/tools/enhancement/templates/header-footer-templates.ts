import { msg } from "@/i18n/msg";
import type { TemplateMeta } from "../../kit/templates/TemplateGallery";
import type { FontChoice } from "../ops/page-draw";
import type { HAlign } from "../ops/stamp-text";

/**
 * Header & footer layouts for header-footer. Placeholder words such as
 * "Company Name" are meant to be overwritten; tokens ({page}, {total},
 * {date}, {filename}, and number styles like {page:roman}) fill themselves.
 * Latin-1 text only: the standard PDF fonts can't draw "₹".
 */
export interface HeaderFooterTemplate extends TemplateMeta {
  header: Record<HAlign, string>;
  footer: Record<HAlign, string>;
  font: FontChoice;
  size: number;
  color: string;
  marginX: number;
  marginY: number;
  divider: boolean;
  skipFirst: boolean;
}

const slots = (left = "", center = "", right = ""): Record<HAlign, string> => ({ left, center, right });

export const HEADER_FOOTER_TEMPLATES: HeaderFooterTemplate[] = [
  { id: "report-standard", name: "Standard report", group: msg("Reports"), description: "File name and date on top, page X of Y below. A safe default.", header: slots("{filename}", "", "{date}"), footer: slots("", "Page {page} of {total}"), font: "Helvetica", size: 9, color: "#334155", marginX: 36, marginY: 24, divider: false, skipFirst: false },
  { id: "board-report", name: "Board pack", group: msg("Reports"), description: "Company and confidentiality on top, date and page below, cover left clean.", header: slots("Company Name", "", "Board pack - confidential"), footer: slots("{date}", "", "Page {page} of {total}"), font: "Helvetica", size: 8.5, color: "#1e293b", marginX: 42, marginY: 26, divider: true, skipFirst: true },
  { id: "draft-review", name: "Draft for review", group: msg("Reports"), description: "Amber typewriter header so nobody mistakes a draft for the final.", header: slots("DRAFT - for review", "", "{date}"), footer: slots("{filename}", "", "{page}/{total}"), font: "Courier", size: 9, color: "#b45309", marginX: 36, marginY: 22, divider: false, skipFirst: false },
  { id: "financial-statements", name: "Financial statements", group: msg("Finance"), description: "Entity and period on top, the notes reminder and page number below.", header: slots("Company Name Ltd.", "", "Financial statements FY 2025-26"), footer: slots("The accompanying notes form part of these statements.", "", "{page}"), font: "Times-Roman", size: 8.5, color: "#111827", marginX: 48, marginY: 28, divider: true, skipFirst: false },
  { id: "invoice-footer", name: "Invoice footer", group: msg("Finance"), description: "Business contact line and page count at the foot of every invoice page.", header: slots(), footer: slots("Company Name  |  www.example.com  |  hello@example.com", "", "Page {page} of {total}"), font: "Helvetica", size: 8, color: "#475569", marginX: 36, marginY: 22, divider: true, skipFirst: false },
  { id: "tender", name: "Tender document", group: msg("Business"), description: "Tender number and bidder on top, a signature-and-seal reminder below.", header: slots("Tender No. ________", "", "Bidder: ________"), footer: slots("Signature and seal of bidder", "", "Page {page} of {total}"), font: "Helvetica", size: 8.5, color: "#1f2937", marginX: 40, marginY: 24, divider: true, skipFirst: false },
  { id: "confidential-memo", name: "Confidential memo", group: msg("Business"), description: "Red CONFIDENTIAL header and a no-distribution footer for internal memos.", header: slots("", "CONFIDENTIAL"), footer: slots("Internal memo - not for distribution", "", "{page}/{total}"), font: "Helvetica-Bold", size: 8, color: "#b91c1c", marginX: 40, marginY: 22, divider: false, skipFirst: false },
  { id: "proposal", name: "Client proposal", group: msg("Business"), description: "Teal running header with client and company, cover page skipped.", header: slots("Proposal for Client Name", "", "Your Company"), footer: slots("", "Page {page}"), font: "Helvetica", size: 8.5, color: "#0f766e", marginX: 44, marginY: 26, divider: true, skipFirst: true },
  { id: "meeting-minutes", name: "Meeting minutes", group: msg("Business"), description: "Title and meeting date on top, who prepared it and page count below.", header: slots("Minutes of Meeting", "", "{date}"), footer: slots("Prepared by: ________", "", "Page {page} of {total}"), font: "Helvetica", size: 9, color: "#334155", marginX: 40, marginY: 24, divider: true, skipFirst: false },
  { id: "contract-initials", name: "Contract with initials", group: msg("Legal"), description: "Initial boxes for both parties on every page, plus the agreement reference.", header: slots("", "", "Agreement ref. ________"), footer: slots("Initials:  ______   ______", "", "Page {page} of {total}"), font: "Times-Roman", size: 9, color: "#111827", marginX: 48, marginY: 26, divider: true, skipFirst: false },
  { id: "legal-brief", name: "Legal brief", group: msg("Legal"), description: "Short title and case number on top, a centred page number below.", header: slots("Brief of the Appellant", "", "Case No. ________"), footer: slots("", "{page}"), font: "Times-Roman", size: 10, color: "#111827", marginX: 54, marginY: 30, divider: false, skipFirst: true },
  { id: "court-filing", name: "Court filing", group: msg("Legal"), description: "Filed-on date in the corner and a dashed page number at the foot.", header: slots("", "", "Filed: {date}"), footer: slots("", "- {page} -"), font: "Times-Roman", size: 10, color: "#000000", marginX: 54, marginY: 30, divider: false, skipFirst: false },
  { id: "exhibit", name: "Exhibit pages", group: msg("Legal"), description: "Bold exhibit label on top and exhibit-relative page numbers.", header: slots("", "", "EXHIBIT A"), footer: slots("", "Exhibit A - Page {page} of {total}"), font: "Helvetica-Bold", size: 9, color: "#111827", marginX: 40, marginY: 24, divider: false, skipFirst: false },
  { id: "thesis", name: "Thesis body", group: msg("Academic"), description: "Plain centred number in Times, title page left clean, as most universities ask.", header: slots(), footer: slots("", "{page}"), font: "Times-Roman", size: 11, color: "#000000", marginX: 72, marginY: 36, divider: false, skipFirst: true },
  { id: "thesis-front-matter", name: "Thesis front matter", group: msg("Academic"), description: "Lower-case roman numerals (i, ii, iii) for the preface and contents pages.", header: slots(), footer: slots("", "{page:roman}"), font: "Times-Roman", size: 11, color: "#000000", marginX: 72, marginY: 36, divider: false, skipFirst: false },
  { id: "journal-article", name: "Journal article", group: msg("Academic"), description: "Author and short title running head with a divider, page number below.", header: slots("Author et al.", "", "Short title of the paper"), footer: slots("", "{page}"), font: "Times-Roman", size: 9, color: "#1f2937", marginX: 54, marginY: 28, divider: true, skipFirst: false },
  { id: "assignment", name: "Assignment submission", group: msg("Academic"), description: "Name, roll number and course code on every page of coursework.", header: slots("Student Name - Roll No. ____", "", "Course Code"), footer: slots("", "Page {page} of {total}"), font: "Helvetica", size: 9, color: "#1e293b", marginX: 40, marginY: 24, divider: false, skipFirst: false },
  { id: "lecture-handout", name: "Lecture handout", group: msg("Academic"), description: "Lecture and course names on top, date and page below, for printed slides.", header: slots("Lecture 5: Topic", "", "Course Name"), footer: slots("{date}", "", "{page}"), font: "Helvetica", size: 8, color: "#475569", marginX: 32, marginY: 20, divider: true, skipFirst: false },
  { id: "book-running-head", name: "Book running head", group: msg("Publishing"), description: "Centred book title over the text and a centred folio, title page skipped.", header: slots("", "BOOK TITLE"), footer: slots("", "{page}"), font: "Times-Roman", size: 9, color: "#1f2937", marginX: 54, marginY: 32, divider: false, skipFirst: true },
  { id: "user-manual", name: "User manual", group: msg("Publishing"), description: "Product and chapter on top with a rule; file and page at the foot.", header: slots("User Manual v2.1", "", "Chapter 3 - Setup"), footer: slots("{filename}", "", "{page}"), font: "Helvetica", size: 8.5, color: "#0f172a", marginX: 40, marginY: 24, divider: true, skipFirst: false },
  { id: "newsletter", name: "Newsletter", group: msg("Publishing"), description: "Bold violet masthead line and issue number, centred page below.", header: slots("Newsletter Name", "", "Issue 12"), footer: slots("", "{page}"), font: "Helvetica-Bold", size: 8, color: "#6d28d9", marginX: 36, marginY: 22, divider: true, skipFirst: true },
  { id: "sop-controlled", name: "Controlled SOP", group: msg("Quality"), description: "Document number, revision and effective date, with the uncontrolled-print notice.", header: slots("SOP-QA-012  Rev. 03", "", "Effective {date}"), footer: slots("Uncontrolled when printed", "", "Page {page} of {total}"), font: "Helvetica", size: 8, color: "#1f2937", marginX: 36, marginY: 22, divider: true, skipFirst: false },
  { id: "scanned-records", name: "Scanned records", group: msg("Quality"), description: "File name, scan date and a zero-padded sheet number for archives.", header: slots("{filename}", "", "Scanned {date}"), footer: slots("", "", "Sheet {page:000}"), font: "Courier", size: 8, color: "#374151", marginX: 28, marginY: 18, divider: false, skipFirst: false },
  { id: "medical-report", name: "Medical report", group: msg("Healthcare"), description: "Clinic and patient ID on every page, with a confidentiality footer.", header: slots("Clinic Name", "", "Patient ID: ________"), footer: slots("Confidential medical record", "", "Page {page} of {total}"), font: "Helvetica", size: 8.5, color: "#0369a1", marginX: 40, marginY: 24, divider: true, skipFirst: false },
  { id: "cv", name: "CV / resume", group: msg("Personal"), description: "Your name and page count on later pages, so loose pages stay together.", header: slots(), footer: slots("Your Name - CV", "", "Page {page} of {total}"), font: "Helvetica", size: 8, color: "#475569", marginX: 40, marginY: 22, divider: false, skipFirst: false },
];
