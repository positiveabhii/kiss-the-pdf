import type { ToolSeo } from "./tool-metadata";

/** Search copy for tools added in the AI-visibility round. Same rules as tool-metadata.data.ts. */
export const TOOL_SEO_NEWTOOLS: Record<string, ToolSeo> = {
  "word-to-pdf": {
    title: "Word to PDF Without Office – Free, No Upload",
    description: "Convert Word to PDF without Microsoft Office: open a .docx, preview every page and save a PDF with selectable text. Nothing is uploaded.",
    h1: "Word to PDF Converter Without Microsoft Office",
    subtitle: "Open a .docx, check every page in the preview and save it as a PDF with your browser — no Office, no upload.",
    aboutHeading: "About Converting Word to PDF in Your Browser",
    h2s: ["How to Convert Word to PDF Without Office", "Word to PDF: Questions & Answers", "More Convert Tools"],
    primaryKeyword: "word to pdf",
    secondaryKeywords: ["docx to pdf", "convert word to pdf without office", "word to pdf without uploading"],
    lead: "Convert Word to PDF in your browser, with no Microsoft Office and no upload.",
  },
  "csv-to-pdf": {
    title: "CSV to PDF Report Online Free – No Upload",
    description: "Convert CSV to PDF online: pick columns, page size and one of 24 report styles, with the header row on every page. Nothing is uploaded.",
    h1: "CSV to PDF: Turn Data into a Printable Report",
    subtitle: "Choose columns, page size and a report style, repeat the header on every page, and download a real-text PDF — no upload.",
    aboutHeading: "About Converting CSV Data to a PDF Report",
    h2s: ["How to Convert CSV to a PDF Report", "CSV to PDF: Questions & Answers", "More Convert Tools"],
    primaryKeyword: "csv to pdf",
    secondaryKeywords: ["convert csv to pdf", "csv to pdf report", "print csv as table"],
    lead: "Convert CSV to PDF and get a styled, printable report with the header row on every page.",
  },
  "pdf-to-excel": {
    title: "PDF to Excel Free Without Uploading – XLSX",
    description: "Free PDF to Excel converter that never uploads your file: preview the rows and columns, then download .xlsx or CSV. Scans need OCR first.",
    h1: "PDF to Excel Converter: Tables to XLSX, No Upload",
    subtitle: "Pull the tables out of a PDF into an Excel workbook or CSV, with a preview grid before you download — all in your browser.",
    aboutHeading: "About Converting PDF Tables to Excel Without Uploading",
    h2s: ["How to Convert PDF to Excel", "PDF to Excel: Questions & Answers", "More Convert Tools"],
    primaryKeyword: "pdf to excel",
    secondaryKeywords: ["pdf to xlsx", "convert pdf to excel without uploading", "pdf table to excel"],
    lead: "Convert PDF to Excel in your browser and get the tables as rows and columns in an .xlsx file.",
  },
};
